package com.cartoon.shooter3d;

import android.app.Activity;
import android.os.Bundle;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.*;
import java.net.*;
import java.util.*;

public class MainActivity extends Activity {
    private WebView webView;
    private ServerSocket serverSocket;
    private Socket peerSocket;
    private BufferedReader in;
    private BufferedWriter out;
    private volatile boolean running = false;
    private DatagramSocket udpResponder;
    private volatile boolean udpHostRunning = false;
    private DatagramSocket udpDiscover;
    private volatile boolean discovering = false;
    private static final int TCP_PORT = 8080;
    private static final int UDP_PORT = 8888;
    private static final String DISCOVER_MSG = "DISCOVER_POOP_RACE_3D";

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        webView = new WebView(this);
        WebSettings s = webView.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(true);
        s.setCacheMode(WebSettings.LOAD_NO_CACHE);
        s.setMediaPlaybackRequiresUserGesture(false);
        webView.setWebViewClient(new WebViewClient());
        webView.setWebChromeClient(new WebChromeClient());
        webView.setKeepScreenOn(true);
        webView.setBackgroundColor(0xFF10201A);
        webView.addJavascriptInterface(new LanBridge(), "Android");
        webView.clearCache(true);
        webView.loadUrl("file:///android_asset/index.html?v=230");
        setContentView(webView);
    }

    private void toJs(String fn, String arg) {
        if (webView == null) return;
        final String js = "window." + fn + " && window." + fn + "(" + org.json.JSONObject.quote(arg) + ");";
        webView.post(() -> webView.evaluateJavascript(js, null));
    }

    private String getLocalIp() {
        try {
            Enumeration<NetworkInterface> ifs = NetworkInterface.getNetworkInterfaces();
            while (ifs.hasMoreElements()) {
                NetworkInterface ni = ifs.nextElement();
                if (!ni.isUp() || ni.isLoopback()) continue;
                Enumeration<InetAddress> addrs = ni.getInetAddresses();
                while (addrs.hasMoreElements()) {
                    InetAddress a = addrs.nextElement();
                    if (a instanceof Inet4Address && a.isSiteLocalAddress()) return a.getHostAddress();
                }
            }
        } catch (Exception ignored) {}
        return "127.0.0.1";
    }

    private List<InetAddress> getBroadcastTargets() {
        List<InetAddress> list = new ArrayList<>();
        try { list.add(InetAddress.getByName("255.255.255.255")); } catch (Exception ignored) {}
        try {
            Enumeration<NetworkInterface> ifs = NetworkInterface.getNetworkInterfaces();
            while (ifs.hasMoreElements()) {
                NetworkInterface ni = ifs.nextElement();
                if (!ni.isUp() || ni.isLoopback()) continue;
                for (InterfaceAddress ia : ni.getInterfaceAddresses()) {
                    if (ia.getBroadcast() != null) list.add(ia.getBroadcast());
                }
            }
        } catch (Exception ignored) {}
        return list;
    }

    private void closeTcp() {
        running = false;
        try { if (in != null) in.close(); } catch (Exception ignored) {}
        try { if (out != null) out.close(); } catch (Exception ignored) {}
        try { if (peerSocket != null) peerSocket.close(); } catch (Exception ignored) {}
        try { if (serverSocket != null) serverSocket.close(); } catch (Exception ignored) {}
        in = null; out = null; peerSocket = null; serverSocket = null;
    }
    private void closeUdpHost() {
        udpHostRunning = false;
        try { if (udpResponder != null) udpResponder.close(); } catch (Exception ignored) {}
        udpResponder = null;
    }
    private void closeDiscovery() {
        discovering = false;
        try { if (udpDiscover != null) udpDiscover.close(); } catch (Exception ignored) {}
        udpDiscover = null;
    }
    private void closeAll() { closeTcp(); closeUdpHost(); closeDiscovery(); }

    private void startReadLoop() {
        new Thread(() -> {
            try {
                String line;
                while (running && (line = in.readLine()) != null) toJs("onNetMessage", line);
            } catch (Exception e) {
                if (running) toJs("onNetStatus", "disconnected:" + e.getMessage());
            }
            running = false;
        }).start();
    }

    private void startUdpResponder() {
        closeUdpHost();
        udpHostRunning = true;
        new Thread(() -> {
            try {
                udpResponder = new DatagramSocket(null);
                udpResponder.setReuseAddress(true);
                udpResponder.setBroadcast(true);
                udpResponder.bind(new InetSocketAddress(UDP_PORT));
                byte[] buf = new byte[256];
                while (udpHostRunning) {
                    DatagramPacket pkt = new DatagramPacket(buf, buf.length);
                    udpResponder.receive(pkt);
                    String msg = new String(pkt.getData(), 0, pkt.getLength(), "UTF-8").trim();
                    if (DISCOVER_MSG.equals(msg)) {
                        String reply = "ROOM:" + getLocalIp() + ":" + TCP_PORT;
                        byte[] outBytes = reply.getBytes("UTF-8");
                        DatagramPacket replyPkt = new DatagramPacket(outBytes, outBytes.length, pkt.getAddress(), pkt.getPort());
                        udpResponder.send(replyPkt);
                    }
                }
            } catch (Exception e) {
                if (udpHostRunning) toJs("onNetStatus", "udp-host-error:" + e.getMessage());
            }
        }).start();
    }

    private void startDiscovery() {
        closeDiscovery();
        discovering = true;
        new Thread(() -> {
            DatagramSocket sock = null;
            try {
                sock = new DatagramSocket();
                sock.setBroadcast(true);
                sock.setSoTimeout(900);
                udpDiscover = sock;
                byte[] data = DISCOVER_MSG.getBytes("UTF-8");
                List<InetAddress> targets = getBroadcastTargets();
                long end = System.currentTimeMillis() + 10000;
                while (discovering && System.currentTimeMillis() < end) {
                    for (InetAddress addr : targets) {
                        try {
                            DatagramPacket p = new DatagramPacket(data, data.length, addr, UDP_PORT);
                            sock.send(p);
                        } catch (Exception ignored) {}
                    }
                    byte[] buf = new byte[256];
                    try {
                        DatagramPacket rp = new DatagramPacket(buf, buf.length);
                        sock.receive(rp);
                        String reply = new String(rp.getData(), 0, rp.getLength(), "UTF-8").trim();
                        if (reply.startsWith("ROOM:")) {
                            String rest = reply.substring(5);
                            int colon = rest.indexOf(':');
                            String ip = colon > 0 ? rest.substring(0, colon) : rest;
                            discovering = false;
                            toJs("onRoomFound", ip);
                            return;
                        }
                    } catch (SocketTimeoutException ignored) {}
                }
                if (discovering) {
                    discovering = false;
                    toJs("onNetStatus", "notfound");
                }
            } catch (Exception e) {
                if (discovering) {
                    discovering = false;
                    toJs("onNetStatus", "discover-error:" + e.getMessage());
                }
            } finally {
                try { if (sock != null) sock.close(); } catch (Exception ignored) {}
                udpDiscover = null;
            }
        }).start();
    }

    class LanBridge {
        @JavascriptInterface public String getIp() { return getLocalIp(); }

        @JavascriptInterface public void host() {
            closeAll();
            startUdpResponder();
            new Thread(() -> {
                try {
                    serverSocket = new ServerSocket();
                    serverSocket.setReuseAddress(true);
                    serverSocket.bind(new InetSocketAddress(TCP_PORT));
                    running = true;
                    toJs("onNetStatus", "hosting:" + getLocalIp());
                    peerSocket = serverSocket.accept();
                    in = new BufferedReader(new InputStreamReader(peerSocket.getInputStream(), "UTF-8"));
                    out = new BufferedWriter(new OutputStreamWriter(peerSocket.getOutputStream(), "UTF-8"));
                    toJs("onNetConnected", "host");
                    startReadLoop();
                } catch (Exception e) {
                    toJs("onNetStatus", "error:" + e.getMessage());
                }
            }).start();
        }

        @JavascriptInterface public void discover() {
            closeTcp();
            toJs("onNetStatus", "discovering");
            startDiscovery();
        }

        @JavascriptInterface public void join(final String ip) {
            closeAll();
            new Thread(() -> {
                try {
                    running = true;
                    peerSocket = new Socket();
                    String cip = ip.trim();
                    int ci = cip.indexOf(':');
                    if (ci > 0) cip = cip.substring(0, ci);
                    peerSocket.connect(new InetSocketAddress(cip, TCP_PORT), 4500);
                    in = new BufferedReader(new InputStreamReader(peerSocket.getInputStream(), "UTF-8"));
                    out = new BufferedWriter(new OutputStreamWriter(peerSocket.getOutputStream(), "UTF-8"));
                    toJs("onNetConnected", "client");
                    startReadLoop();
                } catch (Exception e) {
                    running = false;
                    toJs("onNetStatus", "error:" + e.getMessage());
                }
            }).start();
        }

        @JavascriptInterface public void send(String msg) {
            if (!running || out == null) return;
            try {
                synchronized (this) {
                    out.write(msg);
                    out.write("\n");
                    out.flush();
                }
            } catch (Exception e) {
                running = false;
                toJs("onNetStatus", "disconnected:send");
            }
        }

        @JavascriptInterface public void disconnect() {
            closeAll();
            toJs("onNetStatus", "closed");
        }
    }

    @Override
    public void onBackPressed() {
        if (webView != null) {
            webView.evaluateJavascript("(window.onBackPressed && window.onBackPressed()) ? 'exit' : 'handled'", value -> {
                if (value != null && value.contains("exit")) MainActivity.super.onBackPressed();
            });
        } else {
            super.onBackPressed();
        }
    }

    @Override
    protected void onPause() {
        super.onPause();
        if (webView != null) {
            webView.evaluateJavascript("window.onAppBackground && window.onAppBackground();", null);
            webView.onPause();
        }
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (webView != null) {
            webView.onResume();
            webView.evaluateJavascript("window.onAppForeground && window.onAppForeground();", null);
        }
    }

    @Override
    protected void onDestroy() {
        closeAll();
        if (webView != null) {
            webView.destroy();
            webView = null;
        }
        super.onDestroy();
    }
}
