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
import java.util.Enumeration;

public class MainActivity extends Activity {
    private WebView webView;
    private ServerSocket serverSocket;
    private Socket peerSocket;
    private BufferedReader in;
    private BufferedWriter out;
    private volatile boolean running = false;

    @Override protected void onCreate(Bundle savedInstanceState) {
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
        webView.loadUrl("file:///android_asset/index.html?v=180");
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

    private void closeAll() {
        running = false;
        try { if (in != null) in.close(); } catch (Exception ignored) {}
        try { if (out != null) out.close(); } catch (Exception ignored) {}
        try { if (peerSocket != null) peerSocket.close(); } catch (Exception ignored) {}
        try { if (serverSocket != null) serverSocket.close(); } catch (Exception ignored) {}
        in = null; out = null; peerSocket = null; serverSocket = null;
    }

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

    class LanBridge {
        @JavascriptInterface public String getIp() { return getLocalIp(); }

        @JavascriptInterface public void host() {
            closeAll();
            new Thread(() -> {
                try {
                    serverSocket = new ServerSocket();
                    serverSocket.setReuseAddress(true);
                    serverSocket.bind(new InetSocketAddress(8080));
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

        @JavascriptInterface public void join(final String ip) {
            closeAll();
            new Thread(() -> {
                try {
                    running = true;
                    peerSocket = new Socket();
                    peerSocket.connect(new InetSocketAddress(ip.trim(), 8080), 4000);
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

        @JavascriptInterface public void disconnect() { closeAll(); toJs("onNetStatus", "closed"); }
    }

    @Override protected void onPause() {
        super.onPause();
        if (webView != null) {
            webView.evaluateJavascript("window.onAppBackground && window.onAppBackground();", null);
            webView.onPause();
        }
    }

    @Override protected void onResume() {
        super.onResume();
        if (webView != null) {
            webView.onResume();
            webView.evaluateJavascript("window.onAppForeground && window.onAppForeground();", null);
        }
    }

    @Override protected void onDestroy() {
        closeAll();
        if (webView != null) { webView.destroy(); webView = null; }
        super.onDestroy();
    }
}
