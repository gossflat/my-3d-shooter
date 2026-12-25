set -e
mkdir -p app/src/main/java/com/cartoon/shooter3d
mkdir -p app/src/main/assets
mkdir -p .github/workflows

# 1. Настройки Gradle
cat > settings.gradle << 'EOF_SET'
pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}
dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}
rootProject.name = "Shooter3D"
include ':app'
EOF_SET

cat > build.gradle << 'EOF_ROOT'
plugins {
    id 'com.android.application' version '8.2.2' apply false
}
EOF_ROOT

cat > app/build.gradle << 'EOF_APP'
plugins {
    id 'com.android.application'
}
android {
    namespace 'com.cartoon.shooter3d'
    compileSdk 34
    defaultConfig {
        applicationId "com.cartoon.shooter3d"
        minSdk 24
        targetSdk 34
        versionCode 1
        versionName "1.0"
    }
    buildTypes {
        release {
            minifyEnabled false
        }
    }
    compileOptions {
        sourceCompatibility JavaVersion.VERSION_17
        targetCompatibility JavaVersion.VERSION_17
    }
}
EOF_APP

# 2. Манифест Android
cat > app/src/main/AndroidManifest.xml << 'EOF_MAN'
<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
    <application
        android:allowBackup="true"
        android:label="3D Shooter"
        android:theme="@android:style/Theme.NoTitleBar.Fullscreen"
        android:hardwareAccelerated="true">
        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:screenOrientation="landscape"
            android:configChanges="orientation|screenSize|keyboardHidden">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>
EOF_MAN

# 3. Java-обёртка WebView
cat > app/src/main/java/com/cartoon/shooter3d/MainActivity.java << 'EOF_JAVA'
package com.cartoon.shooter3d;

import android.app.Activity;
import android.os.Bundle;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

public class MainActivity extends Activity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        WebView webView = new WebView(this);
        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(true);
        webView.setWebViewClient(new WebViewClient());
        webView.setKeepScreenOn(true);
        webView.loadUrl("file:///android_asset/index.html");
        setContentView(webView);
    }
}
EOF_JAVA

# 4. Скачиваем Three.js локально (игра будет работать офлайн)
curl -L https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js -o app/src/main/assets/three.min.js

# 5. Сама 3D-игра
cat > app/src/main/assets/index.html << 'EOF_HTML'
<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
<title>3D Shooter</title>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; user-select: none; -webkit-user-select: none; touch-action: none; }
  body { overflow: hidden; background: #87CEEB; font-family: Arial, sans-serif; }
  canvas { display: block; }
  #hud {
    position: fixed; top: 12px; left: 16px; right: 16px;
    display: flex; justify-content: space-between;
    color: #fff; font-weight: bold; font-size: 20px;
    text-shadow: 0 2px 4px rgba(0,0,0,0.6); pointer-events: none; z-index: 10;
  }
  #crosshair {
    position: fixed; left: 50%; top: 50%; transform: translate(-50%, -50%);
    width: 28px; height: 28px; pointer-events: none; z-index: 10;
  }
  #crosshair::before, #crosshair::after {
    content: ""; position: absolute; background: #fff; box-shadow: 0 0 4px #000;
  }
  #crosshair::before { left: 13px; top: 2px; width: 2px; height: 24px; }
  #crosshair::after { top: 13px; left: 2px; height: 2px; width: 24px; }
  #joystick {
    position: fixed; left: 30px; bottom: 30px; width: 130px; height: 130px;
    border-radius: 50%; background: rgba(255,255,255,0.2);
    border: 3px solid rgba(255,255,255,0.5); z-index: 20;
  }
  #stick {
    position: absolute; left: 40px; top: 40px; width: 50px; height: 50px;
    border-radius: 50%; background: rgba(255,255,255,0.75);
    box-shadow: 0 2px 8px rgba(0,0,0,0.4);
  }
  #fireBtn {
    position: fixed; right: 35px; bottom: 35px; width: 100px; height: 100px;
    border-radius: 50%; background: rgba(255, 60, 60, 0.85);
    border: 4px solid #fff; color: #fff; font-weight: bold;
    display: flex; align-items: center; justify-content: center;
    font-size: 16px; z-index: 20; box-shadow: 0 4px 14px rgba(0,0,0,0.4);
  }
  #fireBtn:active { transform: scale(0.92); background: rgba(255, 120, 40, 0.95); }
  .overlay {
    position: fixed; inset: 0; background: rgba(15, 25, 40, 0.82);
    display: flex; flex-direction: column; align-items: center; justify-content: center;
    color: #fff; z-index: 50; text-align: center; padding: 20px;
  }
  .overlay h1 { font-size: 36px; margin-bottom: 12px; color: #FFD166; text-shadow: 0 3px 0 #C1121F; }
  .overlay p { font-size: 17px; margin-bottom: 18px; line-height: 1.5; max-width: 420px; }
  .overlay button {
    padding: 14px 38px; font-size: 22px; font-weight: bold; border: none;
    border-radius: 14px; background: #06D6A0; color: #073B4C;
    box-shadow: 0 5px 0 #048F6B; cursor: pointer;
  }
  .overlay button:active { transform: translateY(3px); box-shadow: 0 2px 0 #048F6B; }
  .hidden { display: none !important; }
</style>
</head>
<body>
<div id="hud">
  <div>❤️ <span id="hpText">100</span></div>
  <div>⭐ <span id="scoreText">0</span></div>
</div>
<div id="crosshair"></div>
<div id="joystick"><div id="stick"></div></div>
<div id="fireBtn">🔥 ОГОНЬ</div>

<div id="startOverlay" class="overlay">
  <h1>МОНСТРЫ АТАКУЮТ!</h1>
  <p>Левый джойстик — движение.<br>Свайп по экрану — обзор.<br>Кнопка 🔥 — стрельба.</p>
  <button id="startBtn">В БОЙ!</button>
</div>

<div id="gameOverOverlay" class="overlay hidden">
  <h1>ТЕБЯ ПОБЕДИЛИ...</h1>
  <p>Счёт: <span id="finalScore">0</span></p>
  <button id="restartBtn">ЕЩЁ РАЗ</button>
</div>

<script src="three.min.js"></script>
<script>
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87CEEB);
scene.fog = new THREE.Fog(0x87CEEB, 25, 75);

const camera = new THREE.PerspectiveCamera(72, window.innerWidth / window.innerHeight, 0.1, 200);
camera.rotation.order = 'YXZ';

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
document.body.appendChild(renderer.domElement);

// Свет
scene.add(new THREE.HemisphereLight(0xffffff, 0x44aa88, 0.9));
const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
dirLight.position.set(20, 40, 15);
scene.add(dirLight);

// Пол
const floorMat = new THREE.MeshLambertMaterial({ color: 0x6BCB77 });
const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), floorMat);
floor.rotation.x = -Math.PI / 2;
scene.add(floor);

// Разноцветные препятствия
const colors = [0xFF6B6B, 0x4D96FF, 0xFFD93D, 0xC77DFF, 0xFF9F1C];
for (let i = 0; i < 24; i++) {
  const w = 1.5 + Math.random() * 2.5;
  const h = 1.2 + Math.random() * 3.5;
  const d = 1.5 + Math.random() * 2.5;
  const box = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshLambertMaterial({ color: colors[i % colors.length] })
  );
  let bx, bz;
  do {
    bx = (Math.random() - 0.5) * 44;
    bz = (Math.random() - 0.5) * 44;
  } while (Math.hypot(bx, bz) < 6);
  box.position.set(bx, h / 2, bz);
  scene.add(box);
}

// Состояние игрока
const player = { x: 0, z: 8, yaw: 0, pitch: 0, hp: 100, score: 0 };
let gameActive = false;

// Монстры
const enemies = [];
const enemyHitMeshes = [];

function createEnemy() {
  const group = new THREE.Group();
  const bodyColor = [0xE63946, 0x9B5DE5, 0xFF7B00][Math.floor(Math.random() * 3)];
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(1.3, 1.4, 1.1),
    new THREE.MeshLambertMaterial({ color: bodyColor })
  );
  body.position.y = 0.9;
  group.add(body);

  const eyeMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const pupilMat = new THREE.MeshBasicMaterial({ color: 0x000000 });
  [-0.3, 0.3].forEach(ex => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), eyeMat);
    eye.position.set(ex, 1.15, -0.56);
    group.add(eye);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), pupilMat);
    pupil.position.set(ex, 1.15, -0.75);
    group.add(pupil);
  });

  // Рожки
  [-0.4, 0.4].forEach(hx => {
    const horn = new THREE.Mesh(
      new THREE.ConeGeometry(0.16, 0.5, 6),
      new THREE.MeshLambertMaterial({ color: 0xFFD166 })
    );
    horn.position.set(hx, 1.85, 0);
    group.add(horn);
  });

  const angle = Math.random() * Math.PI * 2;
  const dist = 18 + Math.random() * 12;
  group.position.set(player.x + Math.cos(angle) * dist, 0, player.z + Math.sin(angle) * dist);
  scene.add(group);

  const e = {
    group,
    hp: 3,
    speed: 2.2 + Math.random() * 1.3,
    lastHitTime: 0,
    phase: Math.random() * 10
  };
  group.userData.enemyRef = e;
  group.traverse(child => {
    if (child.isMesh) {
      child.userData.enemyRef = e;
      enemyHitMeshes.push(child);
    }
  });
  enemies.push(e);
}

function removeEnemy(e) {
  scene.remove(e.group);
  const idx = enemies.indexOf(e);
  if (idx >= 0) enemies.splice(idx, 1);
  for (let i = enemyHitMeshes.length - 1; i >= 0; i--) {
    if (enemyHitMeshes[i].userData.enemyRef === e) enemyHitMeshes.splice(i, 1);
  }
}

// Частицы / трассеры
const particles = [];
function spawnBurst(pos, color) {
  const geo = new THREE.BoxGeometry(0.18, 0.18, 0.18);
  for (let i = 0; i < 10; i++) {
    const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color }));
    mesh.position.copy(pos);
    scene.add(mesh);
    particles.push({
      mesh,
      vx: (Math.random() - 0.5) * 6,
      vy: Math.random() * 5 + 1,
      vz: (Math.random() - 0.5) * 6,
      life: 0.45
    });
  }
}

const tracers = [];
function spawnTracer(start, end) {
  const geo = new THREE.BufferGeometry().setFromPoints([start, end]);
  const mat = new THREE.LineBasicMaterial({ color: 0xFFE66D, transparent: true, opacity: 0.9 });
  const line = new THREE.Line(geo, mat);
  scene.add(line);
  tracers.push({ line, life: 0.07 });
}

// Управление
let moveX = 0, moveY = 0;
let firing = false;
let lastShot = 0;

// Джойстик
const joy = document.getElementById('joystick');
const stick = document.getElementById('stick');
let joyTouchId = null, joyCenterX = 0, joyCenterY = 0;

joy.addEventListener('touchstart', e => {
  e.preventDefault();
  const t = e.changedTouches[0];
  joyTouchId = t.identifier;
  const rect = joy.getBoundingClientRect();
  joyCenterX = rect.left + rect.width / 2;
  joyCenterY = rect.top + rect.height / 2;
}, { passive: false });

window.addEventListener('touchmove', e => {
  for (const t of e.changedTouches) {
    if (t.identifier === joyTouchId) {
      let dx = t.clientX - joyCenterX;
      let dy = t.clientY - joyCenterY;
      const maxR = 48;
      const dist = Math.hypot(dx, dy);
      if (dist > maxR) { dx = dx / dist * maxR; dy = dy / dist * maxR; }
      stick.style.transform = `translate(${dx}px, ${dy}px)`;
      moveX = dx / maxR;
      moveY = -dy / maxR;
    }
  }
}, { passive: false });

window.addEventListener('touchend', e => {
  for (const t of e.changedTouches) {
    if (t.identifier === joyTouchId) {
      joyTouchId = null;
      moveX = 0; moveY = 0;
      stick.style.transform = 'translate(0px, 0px)';
    }
  }
});

// Обзор свайпом (кроме зон UI)
let lookTouchId = null, lastLookX = 0, lastLookY = 0;
renderer.domElement.addEventListener('touchstart', e => {
  if (!gameActive) return;
  const t = e.changedTouches[0];
  lookTouchId = t.identifier;
  lastLookX = t.clientX;
  lastLookY = t.clientY;
}, { passive: false });

renderer.domElement.addEventListener('touchmove', e => {
  if (!gameActive) return;
  for (const t of e.changedTouches) {
    if (t.identifier === lookTouchId) {
      const dx = t.clientX - lastLookX;
      const dy = t.clientY - lastLookY;
      lastLookX = t.clientX;
      lastLookY = t.clientY;
      player.yaw -= dx * 0.005;
      player.pitch -= dy * 0.005;
      player.pitch = Math.max(-1.2, Math.min(1.2, player.pitch));
    }
  }
}, { passive: false });

renderer.domElement.addEventListener('touchend', e => {
  for (const t of e.changedTouches) {
    if (t.identifier === lookTouchId) lookTouchId = null;
  }
});

// Огонь
const fireBtn = document.getElementById('fireBtn');
fireBtn.addEventListener('touchstart', e => { e.preventDefault(); firing = true; }, { passive: false });
fireBtn.addEventListener('touchend', e => { e.preventDefault(); firing = false; }, { passive: false });
fireBtn.addEventListener('touchcancel', () => { firing = false; });
fireBtn.addEventListener('mousedown', () => { firing = true; });
window.addEventListener('mouseup', () => { firing = false; });

// Стрельба
const raycaster = new THREE.Raycaster();
function shoot() {
  const camDir = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
  raycaster.set(camera.position, camDir);
  const hits = raycaster.intersectObjects(enemyHitMeshes, false);

  const gunStart = camera.position.clone().add(
    new THREE.Vector3(0.3, -0.25, -0.6).applyQuaternion(camera.quaternion)
  );

  if (hits.length > 0 && hits[0].distance < 60) {
    const hit = hits[0];
    const enemy = hit.object.userData.enemyRef;
    spawnTracer(gunStart, hit.point);
    spawnBurst(hit.point, 0xFFE66D);
    if (enemy) {
      enemy.hp -= 1;
      if (enemy.hp <= 0) {
        spawnBurst(enemy.group.position.clone().add(new THREE.Vector3(0, 1, 0)), 0xE63946);
        removeEnemy(enemy);
        player.score += 100;
        updateHUD();
      }
    }
  } else {
    const missPoint = camera.position.clone().add(camDir.multiplyScalar(40));
    spawnTracer(gunStart, missPoint);
  }
}

function updateHUD() {
  document.getElementById('hpText').textContent = Math.max(0, Math.floor(player.hp));
  document.getElementById('scoreText').textContent = player.score;
}

// Старт / рестарт
function startGame() {
  // Очистка
  enemies.slice().forEach(removeEnemy);
  particles.slice().forEach(p => scene.remove(p.mesh));
  particles.length = 0;
  tracers.slice().forEach(t => scene.remove(t.line));
  tracers.length = 0;

  player.x = 0; player.z = 8; player.yaw = 0; player.pitch = 0;
  player.hp = 100; player.score = 0;
  firing = false; moveX = 0; moveY = 0;
  updateHUD();

  for (let i = 0; i < 6; i++) createEnemy();
  gameActive = true;
  document.getElementById('startOverlay').classList.add('hidden');
  document.getElementById('gameOverOverlay').classList.add('hidden');
}

document.getElementById('startBtn').addEventListener('click', startGame);
document.getElementById('restartBtn').addEventListener('click', startGame);

// Игровой цикл
let lastTime = performance.now();
let spawnTimer = 0;
let hurtTimer = 0;

function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;

  if (gameActive) {
    // Движение игрока
    const speed = 7.5;
    const forwardX = -Math.sin(player.yaw);
    const forwardZ = -Math.cos(player.yaw);
    const rightX = Math.cos(player.yaw);
    const rightZ = -Math.sin(player.yaw);

    player.x += (forwardX * moveY + rightX * moveX) * speed * dt;
    player.z += (forwardZ * moveY + rightZ * moveX) * speed * dt;
    player.x = Math.max(-36, Math.min(36, player.x));
    player.z = Math.max(-36, Math.min(36, player.z));

    camera.position.set(player.x, 1.75, player.z);
    camera.rotation.y = player.yaw;
    camera.rotation.x = player.pitch;

    // Спавн новых врагов
    spawnTimer += dt;
    if (spawnTimer > 1.8 && enemies.length < 11) {
      spawnTimer = 0;
      createEnemy();
    }

    // Враги
    hurtTimer -= dt;
    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];
      const dx = player.x - e.group.position.x;
      const dz = player.z - e.group.position.z;
      const dist = Math.hypot(dx, dz);
      if (dist > 0.1) {
        e.group.position.x += (dx / dist) * e.speed * dt;
        e.group.position.z += (dz / dist) * e.speed * dt;
      }
      e.group.position.y = Math.abs(Math.sin(now * 0.008 + e.phase)) * 0.25;
      e.group.lookAt(player.x, e.group.position.y + 1, player.z);

      if (dist < 1.7 && hurtTimer <= 0) {
        player.hp -= 12;
        hurtTimer = 0.7;
        updateHUD();
        if (player.hp <= 0) {
          player.hp = 0;
          gameActive = false;
          updateHUD();
          document.getElementById('finalScore').textContent = player.score;
          document.getElementById('gameOverOverlay').classList.remove('hidden');
        }
      }
    }

    // Стрельба
    if (firing && now - lastShot > 140) {
      lastShot = now;
      shoot();
    }
  }

  // Обновление частиц
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life -= dt;
    p.vy -= 12 * dt;
    p.mesh.position.x += p.vx * dt;
    p.mesh.position.y += p.vy * dt;
    p.mesh.position.z += p.vz * dt;
    if (p.life <= 0) {
      scene.remove(p.mesh);
      particles.splice(i, 1);
    }
  }

  // Обновление трассеров
  for (let i = tracers.length - 1; i >= 0; i--) {
    const tr = tracers[i];
    tr.life -= dt;
    if (tr.life <= 0) {
      scene.remove(tr.line);
      tracers.splice(i, 1);
    }
  }

  renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

requestAnimationFrame(animate);
</script>
</body>
</html>
EOF_HTML

# 6. GitHub Actions для сборки APK
cat > .github/workflows/build.yml << 'EOF_YML'
name: Build 3D Shooter APK
on:
  push:
    branches: [ main, master ]
  workflow_dispatch:

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-java@v4
        with:
          distribution: 'temurin'
          java-version: '17'
      - uses: gradle/actions/setup-gradle@v3
        with:
          gradle-version: '8.4'
      - name: Build Debug APK
        run: gradle assembleDebug
      - name: Upload APK
        uses: actions/upload-artifact@v4
        with:
          name: Shooter3D-APK
          path: app/build/outputs/apk/debug/app-debug.apk
EOF_YML

echo "✅ Проект my_3d_shooter успешно создан!"
