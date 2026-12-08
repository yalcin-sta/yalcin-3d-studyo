import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

/* ============================================================
   AI 3D Sanal Stüdyo & Otomatik Arka Plan Silmeli Video Kaydedici
   ============================================================ */

const $ = (id) => document.getElementById(id);
const toast = (msg, ms = 2200) => {
  const t = $("toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toast._h);
  toast._h = setTimeout(() => t.classList.remove("show"), ms);
};

/* ---------------- Renderer / Scene / Camera ---------------- */

const canvas = $("scene-canvas");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x05060a);
scene.fog = new THREE.FogExp2(0x05060a, 0.025);

const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 100);
const basePos = new THREE.Vector3(0, 1.55, 4.4);
camera.position.copy(basePos);
camera.lookAt(0, 1.3, 0);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.minDistance = 1.8;
controls.maxDistance = 7.5;
controls.target.set(0, 1.25, 0);
controls.maxPolarAngle = Math.PI * 0.62;
controls.minPolarAngle = Math.PI * 0.15;
controls.update();

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

/* ---------------- Procedural Textures ---------------- */

function makeCanvasTexture(draw, w = 512, h = 512) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d"), w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function woodSlatTexture(baseColor = "#5a3a22", slatColor = "#2c1b10") {
  return makeCanvasTexture((ctx, w, h) => {
    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, w, h);
    const slats = 14;
    for (let i = 0; i < slats; i++) {
      const x = (i / slats) * w;
      const grad = ctx.createLinearGradient(x, 0, x + w / slats, 0);
      grad.addColorStop(0, slatColor);
      grad.addColorStop(0.15, baseColor);
      grad.addColorStop(0.85, baseColor);
      grad.addColorStop(1, slatColor);
      ctx.fillStyle = grad;
      ctx.fillRect(x, 0, w / slats, h);
    }
    // subtle grain
    for (let i = 0; i < 2000; i++) {
      ctx.fillStyle = `rgba(0,0,0,${Math.random() * 0.08})`;
      ctx.fillRect(Math.random() * w, Math.random() * h, 2, Math.random() * 40);
    }
  }, 1024, 1024);
}

function stoneArchTexture() {
  return makeCanvasTexture((ctx, w, h) => {
    ctx.fillStyle = "#8a7560";
    ctx.fillRect(0, 0, w, h);
    const rows = 14, cols = 10;
    for (let r = 0; r < rows; r++) {
      const offset = (r % 2) * (w / cols / 2);
      for (let c = 0; c < cols + 1; c++) {
        const x = c * (w / cols) + offset;
        const y = r * (h / rows);
        const shade = 150 + Math.random() * 60;
        ctx.fillStyle = `rgb(${shade * 0.9},${shade * 0.78},${shade * 0.62})`;
        ctx.fillRect(x + 2, y + 2, w / cols - 4, h / rows - 4);
      }
    }
  }, 1024, 1024);
}

function acousticFoamTexture() {
  return makeCanvasTexture((ctx, w, h) => {
    ctx.fillStyle = "#1c1410";
    ctx.fillRect(0, 0, w, h);
    const cell = 48;
    for (let y = 0; y < h; y += cell) {
      for (let x = 0; x < w; x += cell) {
        ctx.beginPath();
        ctx.moveTo(x + cell / 2, y);
        ctx.lineTo(x + cell, y + cell / 2);
        ctx.lineTo(x + cell / 2, y + cell);
        ctx.lineTo(x, y + cell / 2);
        ctx.closePath();
        const shade = 40 + Math.random() * 20;
        ctx.fillStyle = `rgb(${shade + 30},${shade + 15},${shade})`;
        ctx.fill();
      }
    }
  }, 512, 512);
}

function darkPanelTexture() {
  return makeCanvasTexture((ctx, w, h) => {
    ctx.fillStyle = "#11141c";
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 10; i++) {
      ctx.strokeStyle = "rgba(255,255,255,0.04)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, (i / 10) * h);
      ctx.lineTo(w, (i / 10) * h);
      ctx.stroke();
    }
  }, 512, 512);
}

function floorTexture(tone = "#1a1c22") {
  return makeCanvasTexture((ctx, w, h) => {
    ctx.fillStyle = tone;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "rgba(255,255,255,0.05)";
    for (let i = 0; i < 8; i++) {
      ctx.beginPath();
      ctx.moveTo((i / 8) * w, 0);
      ctx.lineTo((i / 8) * w, h);
      ctx.stroke();
    }
  }, 512, 512);
}

/* ---------------- Theme Definitions ---------------- */

const THEMES = [
  {
    name: "Modern Tech & YouTube Stüdyosu",
    wallTex: () => darkPanelTexture(),
    floorTone: "#15171d",
    ledColor: 0x00e0c6,
    ambient: 0x1a2030,
    spotColor: 0xffd9a8,
    spotIntensity: 10,
    fogColor: 0x05060a,
    deskColor: 0x14161c,
    accentColor: 0x2b3340,
  },
  {
    name: "Lüks Podcast Odası",
    wallTex: () => acousticFoamTexture(),
    floorTone: "#2a1d14",
    ledColor: 0xff8a3d,
    ambient: 0x2a1810,
    spotColor: 0xffb677,
    spotIntensity: 12,
    fogColor: 0x0a0604,
    deskColor: 0x3b2718,
    accentColor: 0x5c3d22,
  },
  {
    name: "Kapadokya Taş Kemer & Sıcak Işıklı Stüdyo",
    wallTex: () => stoneArchTexture(),
    floorTone: "#4a3c2e",
    ledColor: 0xffa347,
    ambient: 0x3a2a18,
    spotColor: 0xff9d52,
    spotIntensity: 14,
    fogColor: 0x120c08,
    deskColor: 0x5a4330,
    accentColor: 0x6b4e30,
  },
];

let currentThemeIdx = 0;
let roomGroup = new THREE.Group();
scene.add(roomGroup);
let ledMeshes = [];
let spotLights = [];
let ambientLight, hemiLight;
let monitorMeshes = [];
let archGroup = null;

function clearRoom() {
  while (roomGroup.children.length) {
    const obj = roomGroup.children.pop();
    obj.traverse?.((o) => {
      o.geometry?.dispose?.();
      if (o.material) {
        (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m.dispose?.());
      }
    });
  }
  ledMeshes = [];
  spotLights = [];
  monitorMeshes = [];
}

function buildRoom(idx) {
  clearRoom();
  const theme = THEMES[idx];
  currentThemeIdx = idx;

  scene.fog.color.set(theme.fogColor);

  // Floor
  const floorGeo = new THREE.CircleGeometry(7, 48);
  const floorMat = new THREE.MeshStandardMaterial({ map: floorTexture(theme.floorTone), roughness: 0.65, metalness: 0.15 });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  roomGroup.add(floor);

  // Back wall
  const wallTex = theme.wallTex();
  wallTex.wrapS = wallTex.wrapT = THREE.RepeatWrapping;
  wallTex.repeat.set(2, 1);
  const wallMat = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.85, metalness: 0.05 });
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(10, 5), wallMat);
  wall.position.set(0, 2.4, -2.6);
  wall.receiveShadow = true;
  roomGroup.add(wall);

  // Side walls (subtle)
  const sideMat = new THREE.MeshStandardMaterial({ color: theme.accentColor, roughness: 0.9 });
  const wallL = new THREE.Mesh(new THREE.PlaneGeometry(6, 5), sideMat);
  wallL.position.set(-5, 2.4, 0);
  wallL.rotation.y = Math.PI / 2;
  roomGroup.add(wallL);
  const wallR = wallL.clone();
  wallR.position.set(5, 2.4, 0);
  wallR.rotation.y = -Math.PI / 2;
  roomGroup.add(wallR);

  // Kapadokya stone arch
  if (idx === 2) {
    archGroup = new THREE.Group();
    const archMat = new THREE.MeshStandardMaterial({ map: stoneArchTexture(), roughness: 0.95 });
    const pillarGeo = new THREE.CylinderGeometry(0.35, 0.4, 3.2, 12);
    const pillarL = new THREE.Mesh(pillarGeo, archMat);
    pillarL.position.set(-2.6, 1.6, -2.3);
    pillarL.castShadow = true;
    const pillarR = pillarL.clone();
    pillarR.position.x = 2.6;
    archGroup.add(pillarL, pillarR);
    const archTop = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.4, 10, 24, Math.PI), archMat);
    archTop.position.set(0, 3.2, -2.3);
    archTop.rotation.z = Math.PI;
    archGroup.add(archTop);
    roomGroup.add(archGroup);
  } else {
    archGroup = null;
  }

  // Vertical LED strips flanking the wall
  const ledGeo = new THREE.BoxGeometry(0.08, 3.6, 0.08);
  const ledPositions = [-3.6, -3.2, 3.2, 3.6];
  ledPositions.forEach((x) => {
    const mat = new THREE.MeshStandardMaterial({
      color: theme.ledColor,
      emissive: theme.ledColor,
      emissiveIntensity: 2,
      toneMapped: false,
    });
    const strip = new THREE.Mesh(ledGeo, mat);
    strip.position.set(x, 2.2, -2.3);
    roomGroup.add(strip);
    const pl = new THREE.PointLight(theme.ledColor, 1.2, 6, 2);
    pl.position.set(x, 2.2, -1.8);
    roomGroup.add(pl);
    ledMeshes.push({ mesh: strip, light: pl });
  });

  // Floating broadcaster desk
  const deskMat = new THREE.MeshStandardMaterial({ color: theme.deskColor, roughness: 0.3, metalness: 0.4 });
  const deskTop = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.08, 1.1), deskMat);
  deskTop.position.set(0, 1.05, 0.2);
  deskTop.castShadow = true;
  deskTop.receiveShadow = true;
  roomGroup.add(deskTop);

  const supportMat = new THREE.MeshStandardMaterial({ color: theme.accentColor, metalness: 0.7, roughness: 0.3 });
  const supGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.9, 8);
  [[-1.1, 0.6], [1.1, 0.6]].forEach(([x, z]) => {
    const sup = new THREE.Mesh(supGeo, supportMat);
    sup.position.set(x, 0.6, 0.2 + (Math.random() - 0.5) * 0);
    roomGroup.add(sup);
  });

  // Dual monitors
  const monFrameMat = new THREE.MeshStandardMaterial({ color: 0x0a0a0c, roughness: 0.4 });
  [-0.62, 0.62].forEach((x, i) => {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.38, 0.03), monFrameMat);
    frame.position.set(x, 1.48, -0.1);
    frame.rotation.y = i === 0 ? 0.12 : -0.12;
    roomGroup.add(frame);

    const screenCanvas = document.createElement("canvas");
    screenCanvas.width = 512; screenCanvas.height = 320;
    const sctx = screenCanvas.getContext("2d");
    sctx.fillStyle = "#070a12";
    sctx.fillRect(0, 0, 512, 320);
    sctx.fillStyle = "#00e0c6";
    sctx.font = "bold 36px sans-serif";
    sctx.textAlign = "center";
    sctx.fillText("LOGO YÜKLE", 256, 170);
    const screenTex = new THREE.CanvasTexture(screenCanvas);
    screenTex.colorSpace = THREE.SRGBColorSpace;
    const screenMat = new THREE.MeshStandardMaterial({ map: screenTex, emissive: 0xffffff, emissiveMap: screenTex, emissiveIntensity: 0.6, toneMapped: false });
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.32), screenMat);
    screen.position.set(x, 1.48, -0.083);
    screen.rotation.y = frame.rotation.y;
    roomGroup.add(screen);
    monitorMeshes.push({ canvas: screenCanvas, ctx: sctx, texture: screenTex, mesh: screen });
  });

  // Broadcaster microphone (boom arm + mic)
  const micArmMat = new THREE.MeshStandardMaterial({ color: 0x222222, metalness: 0.8, roughness: 0.3 });
  const arm1 = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.5, 8), micArmMat);
  arm1.position.set(0.85, 1.35, 0.35);
  arm1.rotation.z = Math.PI / 2.6;
  roomGroup.add(arm1);
  const arm2 = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.4, 8), micArmMat);
  arm2.position.set(0.68, 1.62, 0.2);
  arm2.rotation.z = -Math.PI / 5;
  roomGroup.add(arm2);
  const micBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.16, 4, 10), new THREE.MeshStandardMaterial({ color: 0x151515, metalness: 0.6, roughness: 0.4 }));
  micBody.position.set(0.55, 1.72, 0.05);
  micBody.rotation.z = Math.PI / 2.3;
  roomGroup.add(micBody);

  // Plants
  function makePlant(x, z) {
    const g = new THREE.Group();
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.13, 0.22, 10), new THREE.MeshStandardMaterial({ color: 0x3a2a1c, roughness: 0.8 }));
    pot.position.y = 0.11;
    g.add(pot);
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x2f7a4f, roughness: 0.6, side: THREE.DoubleSide });
    for (let i = 0; i < 7; i++) {
      const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.55, 5), leafMat);
      leaf.position.set((Math.random() - 0.5) * 0.15, 0.4 + Math.random() * 0.2, (Math.random() - 0.5) * 0.15);
      leaf.rotation.z = (Math.random() - 0.5) * 0.6;
      leaf.rotation.x = (Math.random() - 0.5) * 0.4;
      g.add(leaf);
    }
    g.position.set(x, 0, z);
    g.castShadow = true;
    return g;
  }
  roomGroup.add(makePlant(-2.3, 0.6));
  roomGroup.add(makePlant(2.4, 0.3));

  // Lighting
  if (ambientLight) scene.remove(ambientLight);
  if (hemiLight) scene.remove(hemiLight);
  ambientLight = new THREE.AmbientLight(theme.ambient, 0.5);
  hemiLight = new THREE.HemisphereLight(0x8899aa, theme.ambient, 0.4);
  scene.add(ambientLight, hemiLight);

  spotLights.forEach((s) => scene.remove(s));
  spotLights = [];
  [[-1.8, 3.2, 1.5], [1.8, 3.2, 1.5], [0, 3.4, -1]].forEach(([x, y, z]) => {
    const spot = new THREE.SpotLight(theme.spotColor, theme.spotIntensity, 10, Math.PI / 5, 0.5, 1.5);
    spot.position.set(x, y, z);
    spot.target.position.set(0, 1.2, 0.2);
    spot.castShadow = true;
    scene.add(spot, spot.target);
    spotLights.push(spot);
  });

  applyLedColor($("ledColor").value, parseFloat($("ledIntensity").value));
}

function applyLedColor(hex, intensity) {
  const color = new THREE.Color(hex);
  ledMeshes.forEach(({ mesh, light }) => {
    mesh.material.color.copy(color);
    mesh.material.emissive.copy(color);
    mesh.material.emissiveIntensity = 1.5 + intensity * 0.6;
    light.color.copy(color);
    light.intensity = 0.4 + intensity * 0.5;
  });
}

buildRoom(0);

/* ---------------- Theme UI ---------------- */

document.querySelectorAll(".theme-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".theme-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    const idx = parseInt(btn.dataset.theme, 10);
    buildRoom(idx);
    toast(`Tema: ${THEMES[idx].name}`);
  });
});

$("ledColor").addEventListener("input", (e) => applyLedColor(e.target.value, parseFloat($("ledIntensity").value)));
$("ledIntensity").addEventListener("input", (e) => applyLedColor($("ledColor").value, parseFloat(e.target.value)));

/* ---------------- Dolly / Parallax Cinematic Motion ---------------- */

let dollyEnabled = false;
$("dollyBtn").addEventListener("click", () => {
  dollyEnabled = !dollyEnabled;
  $("dollyBtn").classList.toggle("active", dollyEnabled);
  $("dollyBtn").textContent = `🎥 Nefes Alan Kamera: ${dollyEnabled ? "Açık" : "Kapalı"}`;
});

/* ---------------- Monitor Logo Upload ---------------- */

let activeMonitorTarget = null;
$("monoLogo1Btn").addEventListener("click", () => { activeMonitorTarget = 0; $("logoInput").click(); });
$("monoLogo2Btn").addEventListener("click", () => { activeMonitorTarget = 1; $("logoInput").click(); });
$("logoInput").addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file || activeMonitorTarget === null) return;
  const img = new Image();
  img.onload = () => {
    const mon = monitorMeshes[activeMonitorTarget];
    if (!mon) return;
    const { ctx, canvas: c } = mon;
    ctx.fillStyle = "#070a12";
    ctx.fillRect(0, 0, c.width, c.height);
    const scale = Math.min(c.width / img.width, c.height / img.height);
    const w = img.width * scale, h = img.height * scale;
    ctx.drawImage(img, (c.width - w) / 2, (c.height - h) / 2, w, h);
    mon.texture.needsUpdate = true;
    toast(`Monitör ${activeMonitorTarget + 1} güncellendi`);
  };
  img.src = URL.createObjectURL(file);
});

/* ============================================================
   Selfie Segmentation (MediaPipe) -> Person Plane in 3D Studio
   ============================================================ */

const camVideo = $("camVideo");
const fileVideo = $("fileVideo");
const segCanvas = $("segCanvas");
const segCtx = segCanvas.getContext("2d", { willReadFrequently: true });

let selfieSegmentation = null;
let activeSourceVideo = null; // the <video> element currently feeding segmentation
let segRunning = false;
let personPlane = null;
let personTexture = null;
let personPlacement = "front"; // front | back

function initSegmentation() {
  // eslint-disable-next-line no-undef
  selfieSegmentation = new SelfieSegmentation({
    locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/selfie_segmentation/${file}`,
  });
  selfieSegmentation.setOptions({ modelSelection: 1 });
  selfieSegmentation.onResults(onSegmentationResults);
}

function onSegmentationResults(results) {
  const video = activeSourceVideo;
  if (!video) return;
  const w = segCanvas.width, h = segCanvas.height;

  segCtx.save();
  segCtx.clearRect(0, 0, w, h);

  // Draw mask (smoothed) then clip the video into it
  segCtx.filter = "blur(3px)";
  segCtx.drawImage(results.segmentationMask, 0, 0, w, h);
  segCtx.filter = "none";
  segCtx.globalCompositeOperation = "source-in";
  segCtx.drawImage(results.image, 0, 0, w, h);
  segCtx.globalCompositeOperation = "source-over";

  // Rim light along silhouette edge, tinted with current LED color
  segCtx.save();
  segCtx.globalCompositeOperation = "source-atop";
  segCtx.strokeStyle = $("ledColor").value;
  segCtx.lineWidth = 10;
  segCtx.globalAlpha = 0.35;
  segCtx.filter = "blur(4px)";
  segCtx.drawImage(results.segmentationMask, 0, 0, w, h);
  segCtx.restore();
  segCtx.restore();

  if (personTexture) personTexture.needsUpdate = true;
}

function ensurePersonPlane() {
  if (personPlane) return personPlane;
  personTexture = new THREE.CanvasTexture(segCanvas);
  personTexture.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshBasicMaterial({ map: personTexture, transparent: true, side: THREE.DoubleSide });
  const geo = new THREE.PlaneGeometry(1.6, 1.6);
  personPlane = new THREE.Mesh(geo, mat);
  updatePersonPlacement();
  scene.add(personPlane);
  return personPlane;
}

function updatePersonPlacement() {
  if (!personPlane) return;
  if (personPlacement === "front") {
    personPlane.position.set(0, 1.35, 1.6);
    personPlane.rotation.y = 0;
  } else {
    personPlane.position.set(0, 1.35, -0.6);
    personPlane.rotation.y = 0;
  }
}

$("posFrontBtn").addEventListener("click", () => {
  personPlacement = "front";
  updatePersonPlacement();
  $("posFrontBtn").classList.add("active");
  $("posBackBtn").classList.remove("active");
});
$("posBackBtn").addEventListener("click", () => {
  personPlacement = "back";
  updatePersonPlacement();
  $("posBackBtn").classList.add("active");
  $("posFrontBtn").classList.remove("active");
});

let segLoopHandle = null;
async function segLoop() {
  if (!segRunning || !activeSourceVideo || activeSourceVideo.readyState < 2) {
    segLoopHandle = requestAnimationFrame(segLoop);
    return;
  }
  const v = activeSourceVideo;
  const aspect = v.videoWidth / v.videoHeight || 1;
  if (segCanvas.width !== 512 || segCanvas.height !== Math.round(512 / aspect)) {
    segCanvas.height = Math.round(512 / aspect);
  }
  try {
    await selfieSegmentation.send({ image: v });
  } catch (e) { /* model warming up */ }
  if (personPlane) {
    personPlane.scale.set(1, 1 / aspect, 1);
  }
  segLoopHandle = requestAnimationFrame(segLoop);
}

function startSegmentationLoop() {
  if (!selfieSegmentation) initSegmentation();
  ensurePersonPlane();
  if (!segRunning) {
    segRunning = true;
    segLoop();
  }
}

function stopSegmentationLoop() {
  segRunning = false;
  if (segLoopHandle) cancelAnimationFrame(segLoopHandle);
  if (personPlane) {
    scene.remove(personPlane);
    personPlane.geometry.dispose();
    personPlane.material.dispose();
    personPlane = null;
  }
}

/* ---- Source: front camera ---- */

let camStream = null;
$("camBtn").addEventListener("click", async () => {
  try {
    if (camStream) {
      camStream.getTracks().forEach((t) => t.stop());
      camStream = null;
      $("camBtn").classList.remove("active");
      $("camBtn").textContent = "🤳 Ön Kamerayı Aç";
      if (activeSourceVideo === camVideo) { stopSegmentationLoop(); activeSourceVideo = null; }
      return;
    }
    camStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "user", width: { ideal: 720 }, height: { ideal: 1280 } },
      audio: true,
    });
    camVideo.srcObject = camStream;
    await camVideo.play();
    activeSourceVideo = camVideo;
    startSegmentationLoop();
    $("camBtn").classList.add("active");
    $("camBtn").textContent = "🤳 Kamerayı Kapat";
    toast("Ön kamera açıldı — stüdyoya yerleştiriliyor");
  } catch (err) {
    toast("Kamera izni alınamadı: " + err.message, 3500);
  }
});

/* ---- Source: uploaded gallery video ---- */

$("fileBtn").addEventListener("click", () => $("fileInput").click());
$("fileInput").addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  fileVideo.src = URL.createObjectURL(file);
  fileVideo.loop = true;
  fileVideo.muted = false;
  fileVideo.play();
  activeSourceVideo = fileVideo;
  startSegmentationLoop();
  toast("Video yüklendi — stüdyoya yerleştiriliyor");
});

$("stopPersonBtn").addEventListener("click", () => {
  stopSegmentationLoop();
  activeSourceVideo = null;
  if (camStream) { camStream.getTracks().forEach((t) => t.stop()); camStream = null; }
  $("camBtn").classList.remove("active");
  $("camBtn").textContent = "🤳 Ön Kamerayı Aç";
  toast("Görüntü kapatıldı");
});

/* ============================================================
   Recording (MediaRecorder: canvas video + mic/video audio)
   ============================================================ */

let mediaRecorder = null;
let recordedChunks = [];
let recStartTime = 0;
let recTimerInterval = null;

function pickMimeType() {
  const candidates = [
    "video/webm;codecs=vp9,opus",
    "video/webm;codecs=vp8,opus",
    "video/webm",
    "video/mp4",
  ];
  for (const c of candidates) {
    if (window.MediaRecorder && MediaRecorder.isTypeSupported(c)) return c;
  }
  return "";
}

async function buildAudioStream() {
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  const dest = ctx.createMediaStreamDestination();
  let hasSource = false;

  if (camStream && camStream.getAudioTracks().length) {
    const src = ctx.createMediaStreamSource(new MediaStream(camStream.getAudioTracks()));
    src.connect(dest);
    hasSource = true;
  } else if (activeSourceVideo === fileVideo) {
    try {
      const src = ctx.createMediaElementSource(fileVideo);
      src.connect(dest);
      src.connect(ctx.destination === null ? dest : ctx.destination); // keep hearing it locally too (best-effort)
      hasSource = true;
    } catch (e) { /* already connected or cross-origin */ }
  }

  if (!hasSource) {
    // Fallback: separate mic request so recording still has audio
    try {
      const micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const src = ctx.createMediaStreamSource(micStream);
      src.connect(dest);
    } catch (e) { /* no mic available */ }
  }
  return dest.stream;
}

$("recordBtn").addEventListener("click", async () => {
  if (mediaRecorder && mediaRecorder.state === "recording") {
    mediaRecorder.stop();
    return;
  }
  try {
    const videoStream = canvas.captureStream(30);
    const audioStream = await buildAudioStream();
    const combined = new MediaStream([
      ...videoStream.getVideoTracks(),
      ...audioStream.getAudioTracks(),
    ]);

    const mimeType = pickMimeType();
    mediaRecorder = new MediaRecorder(combined, mimeType ? { mimeType, videoBitsPerSecond: 6_000_000 } : {});
    recordedChunks = [];

    mediaRecorder.ondataavailable = (e) => { if (e.data.size > 0) recordedChunks.push(e.data); };
    mediaRecorder.onstop = () => {
      const blob = new Blob(recordedChunks, { type: mimeType || "video/webm" });
      const url = URL.createObjectURL(blob);
      const link = $("downloadLink");
      link.href = url;
      link.style.display = "flex";
      link.download = `sanal-studyo-${Date.now()}.${mimeType.includes("mp4") ? "mp4" : "webm"}`;
      toast("Kayıt tamamlandı — indirebilirsiniz");
      $("recordBtn").classList.remove("active");
      $("recordBtn").textContent = "⏺️ Kaydı Başlat";
      $("recDot").classList.remove("on");
      clearInterval(recTimerInterval);
      $("recTimer").textContent = "Hazır";
    };

    mediaRecorder.start();
    recStartTime = Date.now();
    $("recDot").classList.add("on");
    recTimerInterval = setInterval(() => {
      const s = Math.floor((Date.now() - recStartTime) / 1000);
      $("recTimer").textContent = `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
    }, 500);

    $("recordBtn").classList.add("active");
    $("recordBtn").textContent = "⏹️ Kaydı Durdur";
    toast("Kayıt başladı");
  } catch (err) {
    toast("Kayıt başlatılamadı: " + err.message, 3500);
  }
});

/* ============================================================
   Render Loop + Cinematic Dolly/Parallax
   ============================================================ */

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const t = clock.getElapsedTime();

  if (dollyEnabled) {
    const sway = Math.sin(t * 0.35) * 0.35;
    const bob = Math.sin(t * 0.5) * 0.06;
    camera.position.x = basePos.x + sway;
    camera.position.y = basePos.y + bob;
  }

  controls.update();
  renderer.render(scene, camera);
}

/* ---------------- Boot ---------------- */

window.addEventListener("load", () => {
  setTimeout(() => {
    const overlay = $("loadingOverlay");
    overlay.style.opacity = "0";
    setTimeout(() => overlay.remove(), 450);
  }, 700);
});

animate();
