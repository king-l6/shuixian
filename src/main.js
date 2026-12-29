import * as THREE from "three";
import { createAudio } from "./audio.js";

const canvas = document.createElement("canvas");
document.body.prepend(canvas);

const boot = document.getElementById("boot");
const hud = document.getElementById("hud");
const clockEl = document.getElementById("clock");
const tideBar = document.getElementById("tideBar");
const oxyBar = document.getElementById("oxyBar");
const oxyText = document.getElementById("oxyText");
const subs = document.getElementById("subs");
const promptEl = document.getElementById("prompt");
const goalEl = document.getElementById("goal");
const endEl = document.getElementById("end");
const endTitle = document.getElementById("endTitle");
const endText = document.getElementById("endText");
const hurt = document.getElementById("hurt");

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.28;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color("#8a4634");
scene.fog = new THREE.FogExp2("#5a3a32", 0.011);

const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.08, 320);

scene.add(new THREE.HemisphereLight("#f0d2b4", "#2a3432", 1.15));
const sun = new THREE.DirectionalLight("#ffc090", 3.4);
sun.position.set(-36, 18, 22);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.near = 1;
sun.shadow.camera.far = 120;
sun.shadow.camera.left = -50;
sun.shadow.camera.right = 50;
sun.shadow.camera.top = 50;
sun.shadow.camera.bottom = -50;
sun.shadow.bias = -0.0003;
scene.add(sun);
const fill = new THREE.DirectionalLight("#7f9aab", 0.45);
fill.position.set(18, 10, -16);
scene.add(fill);

function canvasTex(draw, w = 256, h = 256, repeat = 1) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat, repeat);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

const concreteMap = canvasTex((g, w, h) => {
  g.fillStyle = "#7a736a";
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 1400; i++) {
    const v = 90 + Math.random() * 50;
    g.fillStyle = `rgba(${v},${v - 6},${v - 12},${0.08 + Math.random() * 0.12})`;
    g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 3, 1 + Math.random() * 2);
  }
  g.strokeStyle = "rgba(40,36,32,0.25)";
  for (let y = 0; y < h; y += 64) {
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(w, y);
    g.stroke();
  }
}, 256, 256, 1);

const asphaltMap = canvasTex((g, w, h) => {
  g.fillStyle = "#2a2c2b";
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 1800; i++) {
    const v = 30 + Math.random() * 40;
    g.fillStyle = `rgba(${v},${v},${v - 2},0.35)`;
    g.fillRect(Math.random() * w, Math.random() * h, 2, 1);
  }
  g.fillStyle = "rgba(210,190,140,0.35)";
  g.fillRect(w * 0.48, 0, 6, h);
}, 256, 256, 1);

function facadeMap(base, litChance) {
  return canvasTex((g, w, h) => {
    g.fillStyle = base;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 400; i++) {
      g.fillStyle = `rgba(0,0,0,${Math.random() * 0.08})`;
      g.fillRect(Math.random() * w, Math.random() * h, 8, 3);
    }
    const cols = 4;
    const rows = 6;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = 16 + c * 60;
        const y = 14 + r * 40;
        const on = Math.random() < litChance;
        g.fillStyle = "#2a2420";
        g.fillRect(x - 3, y - 3, 36, 30);
        g.fillStyle = on ? "#e7b56a" : "#12181c";
        g.fillRect(x, y, 30, 22);
        if (on) {
          g.fillStyle = "rgba(255, 230, 180, 0.35)";
          g.fillRect(x + 2, y + 2, 10, 8);
        }
        g.fillStyle = "rgba(20,16,14,0.55)";
        g.fillRect(x + 14, y, 2, 22);
        g.fillRect(x, y + 10, 30, 2);
        g.fillStyle = "#3a332c";
        g.fillRect(x - 4, y + 22, 38, 4);
      }
    }
    // tide stain
    const stain = g.createLinearGradient(0, h * 0.42, 0, h);
    stain.addColorStop(0, "rgba(20,40,40,0)");
    stain.addColorStop(0.2, "rgba(18,36,36,0.28)");
    stain.addColorStop(1, "rgba(12,24,24,0.55)");
    g.fillStyle = stain;
    g.fillRect(0, 0, w, h);
  }, 256, 256, 1);
}

const pierMap = canvasTex((g, w, h) => {
  g.fillStyle = "#9a9084";
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) {
    const v = 120 + Math.random() * 40;
    g.fillStyle = `rgba(${v},${v - 8},${v - 16},${0.08 + Math.random() * 0.1})`;
    g.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 4, 1 + Math.random() * 2);
  }
  g.strokeStyle = "rgba(40,34,28,0.18)";
  for (let i = 0; i < 6; i++) {
    g.beginPath();
    g.moveTo(Math.random() * w, 0);
    g.lineTo(Math.random() * w, h);
    g.stroke();
  }
}, 256, 256, 1);
pierMap.repeat.set(3, 2);
const matPier = new THREE.MeshStandardMaterial({ map: pierMap, color: "#cfc6ba", roughness: 0.38, metalness: 0.1 });
const matStreet = new THREE.MeshStandardMaterial({ map: asphaltMap, color: "#6d7572", roughness: 0.18, metalness: 0.35 });
const matWall = new THREE.MeshStandardMaterial({ color: "#5c564e", roughness: 0.82, metalness: 0.04 });
const matRust = new THREE.MeshStandardMaterial({ color: "#6a4030", roughness: 0.55, metalness: 0.3 });
const matLit = new THREE.MeshStandardMaterial({ color: "#f0c27a", emissive: "#e2a15a", emissiveIntensity: 1.8, roughness: 0.4 });

function box(w, h, d, mat, x, y, z) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  scene.add(m);
  return m;
}

// sky
const sky = new THREE.Mesh(
  new THREE.SphereGeometry(200, 32, 20),
  new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      top: { value: new THREE.Color("#1a2433") },
      mid: { value: new THREE.Color("#b86442") },
      bot: { value: new THREE.Color("#2a221e") },
    },
    vertexShader: `varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `
      varying vec3 vP;
      uniform vec3 top; uniform vec3 mid; uniform vec3 bot;
      void main(){
        float h = normalize(vP).y;
        vec3 c = mix(bot, mid, smoothstep(-0.08, 0.16, h));
        c = mix(c, top, smoothstep(0.12, 0.62, h));
        float sun = pow(max(dot(normalize(vP), normalize(vec3(-0.4, 0.18, 0.5))), 0.0), 24.0);
        c += vec3(1.0, 0.72, 0.42) * sun * 0.65;
        gl_FragColor = vec4(c, 1.0);
      }`,
  })
);
scene.add(sky);

// ground
const street = box(34, 0.3, 78, matStreet, 0, -0.15, -10);
street.receiveShadow = true;
asphaltMap.repeat.set(6, 14);
concreteMap.repeat.set(3, 2);

// pier and sea wall
box(20, 0.45, 14, matPier, 0, 7.8, 28.5);
const wet = new THREE.Mesh(
  new THREE.PlaneGeometry(18, 12),
  new THREE.MeshStandardMaterial({ color: "#8aa0a2", roughness: 0.12, metalness: 0.45, transparent: true, opacity: 0.18 })
);
wet.rotation.x = -Math.PI / 2;
wet.position.set(0, 8.04, 28.2);
scene.add(wet);
box(20, 8.2, 0.7, matWall, 0, 4.0, 21.6);
for (let i = -4; i <= 4; i++) {
  box(0.12, 8.0, 0.08, matRust, i * 2.2, 4.0, 21.98);
}
box(20, 0.12, 0.16, matRust, 0, 7.7, 22.02);
box(0.45, 0.7, 0.45, matRust, -6.5, 8.4, 26.5);
box(0.45, 0.7, 0.45, matRust, 6.5, 8.4, 26.5);
box(1.2, 0.7, 0.8, matWall, -7.2, 8.4, 31.2);
box(0.08, 0.06, 14, matRust, -9.8, 9.15, 28.5);
box(0.08, 0.06, 14, matRust, 9.8, 9.15, 28.5);
for (let i = 0; i < 8; i++) {
  const z = 22.4 + i * 1.7;
  box(0.06, 1.05, 0.06, matRust, -9.8, 8.6, z);
  box(0.06, 1.05, 0.06, matRust, 9.8, 8.6, z);
}

const ramp = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.28, 12.5), matPier);
ramp.position.set(0, 3.85, 16.4);
ramp.rotation.x = -Math.atan2(7.6, 11.2);
ramp.receiveShadow = true;
ramp.castShadow = true;
scene.add(ramp);

const colliders = [];
function solid(minX, maxX, minZ, maxZ, height) {
  colliders.push({ minX, maxX, minZ, maxZ, height });
}

function building(x, z, w, d, h, face) {
  const map = facadeMap(face > 0 ? "#6a5e54" : "#5a534c", 0.28);
  const mats = [
    matWall, matWall, matWall, matWall,
    new THREE.MeshStandardMaterial({ map, roughness: 0.7, metalness: 0.05 }),
    new THREE.MeshStandardMaterial({ map, roughness: 0.7, metalness: 0.05 }),
  ];
  // Box faces: +x -x +y -y +z -z. Street-facing is the inner side.
  if (face > 0) mats[0] = mats[4];
  else mats[1] = mats[4];
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats);
  m.position.set(x, h / 2, z);
  m.castShadow = true;
  m.receiveShadow = true;
  scene.add(m);
  // roof lip and a few ledges so the block is not a flat sticker
  box(w + 0.35, 0.22, d + 0.35, matWall, x, h + 0.08, z);
  box(w + 0.15, 0.55, d + 0.15, matWall, x, h + 0.4, z);
  const faceX = x + face * (w / 2 + 0.04);
  for (let floor = 1; floor < Math.floor(h / 2.4); floor++) {
    const ledge = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, d * 0.86), matPier);
    ledge.position.set(faceX, floor * 2.35, z);
    ledge.castShadow = true;
    scene.add(ledge);
  }
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, h * 0.9, 6), matRust);
  pipe.position.set(x + face * (w / 2 + 0.08), h * 0.45, z + d * 0.32);
  scene.add(pipe);
  const frameMat = new THREE.MeshStandardMaterial({ color: "#2c2622", roughness: 0.7 });
  const glassOn = new THREE.MeshStandardMaterial({ color: "#f0c27a", emissive: "#c9843a", emissiveIntensity: 1.4, roughness: 0.35 });
  const glassOff = new THREE.MeshStandardMaterial({ color: "#152026", roughness: 0.2, metalness: 0.4 });
  const cols = 3;
  const rows = Math.max(3, Math.floor(h / 2.6));
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const wz = z - d * 0.32 + c * (d * 0.32);
      const wy = 1.6 + r * ((h - 2.4) / rows);
      const lit = ((r * 3 + c + Math.round(x)) % 5) !== 0;
      const frame = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.15, 0.85), frameMat);
      frame.position.set(faceX + face * 0.02, wy, wz);
      scene.add(frame);
      const glass = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.95), lit ? glassOn : glassOff);
      glass.position.set(faceX + face * 0.07, wy, wz);
      glass.rotation.y = face > 0 ? Math.PI / 2 : -Math.PI / 2;
      scene.add(glass);
      if (r > 0 && c === 1) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.04, 1.1), matRust);
        rail.position.set(faceX + face * 0.22, wy - 0.55, wz);
        scene.add(rail);
      }
    }
  }
  solid(x - w / 2, x + w / 2, z - d / 2, z + d / 2, h);
}

building(-13, 10, 8, 11, 15, 1);
building(-13.2, -5, 8.4, 12, 18, 1);
building(-13.4, -22, 9, 13, 14, 1);
building(13.2, 8, 8.2, 12, 16, -1);
building(13.6, -22, 9.2, 14, 17, -1);

// far skyline
for (let i = 0; i < 8; i++) {
  const h = 10 + (i % 4) * 4;
  const map = facadeMap(i % 2 ? "#4e463f" : "#5a5048", 0.18);
  const face = new THREE.MeshStandardMaterial({ map, roughness: 0.78, metalness: 0.04 });
  const m = new THREE.Mesh(new THREE.BoxGeometry(6, h, 6), [matWall, matWall, matWall, matWall, face, matWall]);
  m.position.set(-22 + i * 6.2, h / 2, -46);
  m.castShadow = true;
  m.receiveShadow = true;
  scene.add(m);
}

// rescue apartment, door faces the pier (+z)
const apt = { x: 8.6, z: -7.2, w: 7.6, d: 7.4, h: 11.5 };
const frontZ = apt.z + apt.d / 2;
const doorW = 1.6;
function wall(w, h, d, x, y, z) {
  box(w, h, d, matWall, x, y, z);
}
wall(apt.w, apt.h, 0.32, apt.x, apt.h / 2, apt.z - apt.d / 2);
wall(0.32, apt.h, apt.d, apt.x - apt.w / 2, apt.h / 2, apt.z);
wall(0.32, apt.h, apt.d, apt.x + apt.w / 2, apt.h / 2, apt.z);
const sideW = (apt.w - doorW) / 2;
wall(sideW, apt.h, 0.32, apt.x - apt.w / 2 + sideW / 2, apt.h / 2, frontZ);
wall(sideW, apt.h, 0.32, apt.x + apt.w / 2 - sideW / 2, apt.h / 2, frontZ);
wall(doorW, apt.h - 2.35, 0.32, apt.x, 2.35 + (apt.h - 2.35) / 2, frontZ);
box(apt.w - 0.3, 0.1, apt.d - 0.3, matPier, apt.x, 0.05, apt.z);
// facade on the street side of the apartment
const aptFace = new THREE.Mesh(
  new THREE.PlaneGeometry(apt.w - 0.2, apt.h - 0.4),
  new THREE.MeshStandardMaterial({ map: facadeMap("#6b5a4c", 0.45), roughness: 0.72 })
);
aptFace.position.set(apt.x, apt.h / 2 + 1.1, frontZ + 0.18);
aptFace.scale.y = 0.78;
scene.add(aptFace);
const doorGlow = new THREE.Mesh(new THREE.PlaneGeometry(1.35, 2.15), new THREE.MeshStandardMaterial({ color: "#1a120c", emissive: "#c9843a", emissiveIntensity: 0.55, roughness: 0.8 }));
doorGlow.position.set(apt.x, 1.15, frontZ + 0.2);
scene.add(doorGlow);

const roomLight = new THREE.PointLight("#ffc48a", 2.4, 9, 2);
roomLight.position.set(apt.x, 2.3, apt.z);
scene.add(roomLight);

solid(apt.x - apt.w / 2 - 0.05, apt.x - apt.w / 2 + 0.38, apt.z - apt.d / 2, apt.z + apt.d / 2, apt.h);
solid(apt.x + apt.w / 2 - 0.38, apt.x + apt.w / 2 + 0.05, apt.z - apt.d / 2, apt.z + apt.d / 2, apt.h);
solid(apt.x - apt.w / 2, apt.x + apt.w / 2, apt.z - apt.d / 2 - 0.05, apt.z - apt.d / 2 + 0.38, apt.h);
solid(apt.x - apt.w / 2, apt.x - doorW / 2, frontZ - 0.22, frontZ + 0.28, apt.h);
solid(apt.x + doorW / 2, apt.x + apt.w / 2, frontZ - 0.22, frontZ + 0.28, apt.h);

// bus
const bus = new THREE.Group();
const busMat = new THREE.MeshStandardMaterial({ color: "#8d3b32", roughness: 0.42, metalness: 0.22 });
const busBody = new THREE.Mesh(new THREE.BoxGeometry(2.35, 2.15, 7.1), busMat);
busBody.position.y = 1.28;
busBody.castShadow = true;
bus.add(busBody);
const busRoof = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.16, 6.9), matWall);
busRoof.position.y = 2.42;
bus.add(busRoof);
for (let i = -2; i <= 2; i++) {
  const w = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 0.62), matLit);
  w.position.set(1.19, 1.62, i * 1.22);
  w.rotation.y = Math.PI / 2;
  bus.add(w);
  const w2 = w.clone();
  w2.position.x = -1.19;
  w2.rotation.y = -Math.PI / 2;
  bus.add(w2);
}
const headL = new THREE.SpotLight("#ffe2b0", 8, 20, 0.48, 0.4, 1.1);
headL.position.set(-0.55, 0.85, 3.55);
headL.target.position.set(-0.55, 0.2, 12);
bus.add(headL, headL.target);
const headR = new THREE.SpotLight("#ffe2b0", 8, 20, 0.48, 0.4, 1.1);
headR.position.set(0.55, 0.85, 3.55);
headR.target.position.set(0.55, 0.2, 12);
bus.add(headR, headR.target);
bus.position.set(-5.8, 0, 1.2);
bus.rotation.y = 0.06;
scene.add(bus);
solid(-7.1, -4.5, -2.5, 4.9, 2.5);

function lamp(x, z) {
  box(0.1, 4.4, 0.1, matRust, x, 2.2, z);
  const l = new THREE.PointLight("#ffc48a", 0, 14, 2);
  l.position.set(x, 4.3, z);
  scene.add(l);
  const shade = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), matLit);
  shade.position.copy(l.position);
  scene.add(shade);
  return l;
}
const lamps = [lamp(-5.2, 12), lamp(5.4, 0), lamp(-5.0, -14), lamp(5.6, -28)];

// water
const waterUniforms = { uTime: { value: 0 } };
const water = new THREE.Mesh(
  new THREE.PlaneGeometry(220, 220, 90, 90),
  new THREE.ShaderMaterial({
    transparent: true,
    fog: false,
    uniforms: waterUniforms,
    vertexShader: `
      uniform float uTime;
      varying vec3 vW;
      varying float vWave;
      void main(){
        vec3 p = position;
        float w = sin(p.x * 0.055 + uTime * 0.55) * 0.55 + sin(p.y * 0.09 - uTime * 0.8) * 0.32;
        w += sin((p.x * 0.25 + p.y) * 0.05 + uTime * 0.32) * 0.22;
        w += sin(p.x * 0.3 - p.y * 0.2 + uTime * 1.1) * 0.1;
        p.z += w;
        vWave = w;
        vec4 wp = modelMatrix * vec4(p, 1.0);
        vW = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: `
      uniform float uTime;
      varying vec3 vW;
      varying float vWave;
      void main(){
        vec3 view = normalize(cameraPosition - vW);
        float dx = cos(vW.x * 0.055 + uTime * 0.55) * 0.03 + cos(vW.x * 0.18 - vW.z * 0.12 + uTime * 0.9) * 0.02;
        float dz = cos(vW.z * 0.09 - uTime * 0.8) * 0.028 + cos(vW.z * 0.22 + vW.x * 0.1 - uTime) * 0.018;
        vec3 nrm = normalize(vec3(-dx * 14.0, 1.0, -dz * 14.0));
        float fres = pow(1.0 - max(dot(view, nrm), 0.0), 3.0);
        float crest = smoothstep(-0.15, 0.45, vWave);
        vec3 deep = vec3(0.015, 0.07, 0.08);
        vec3 shallow = vec3(0.12, 0.34, 0.32);
        vec3 col = mix(deep, shallow, crest);
        float ripple = sin(vW.x * 1.6 + uTime * 1.4) * sin(vW.z * 1.3 - uTime * 1.1);
        col += vec3(0.08, 0.12, 0.11) * ripple;
        vec3 dusk = vec3(0.85, 0.42, 0.22);
        col = mix(col, dusk, fres * 0.35 + 0.08);
        vec3 lightDir = normalize(vec3(-0.35, 0.45, 0.55));
        float spec = pow(max(dot(reflect(-lightDir, nrm), view), 0.0), 28.0);
        col += vec3(1.0, 0.82, 0.55) * spec * 1.1;
        float foam = smoothstep(0.28, 0.55, vWave);
        col = mix(col, vec3(0.78, 0.82, 0.78), foam * 0.45);
        gl_FragColor = vec4(col, 0.93);
      }`,
  })
);
water.rotation.x = -Math.PI / 2;
water.position.y = 6.6;
scene.add(water);

// rain streaks
const rainCount = 900;
const rainPos = new Float32Array(rainCount * 6);
for (let i = 0; i < rainCount; i++) {
  const x = (Math.random() - 0.5) * 46;
  const y = Math.random() * 22;
  const z = (Math.random() - 0.5) * 70;
  rainPos[i * 6] = x;
  rainPos[i * 6 + 1] = y;
  rainPos[i * 6 + 2] = z;
  rainPos[i * 6 + 3] = x;
  rainPos[i * 6 + 4] = y - 0.45;
  rainPos[i * 6 + 5] = z;
}
const rainGeo = new THREE.BufferGeometry();
rainGeo.setAttribute("position", new THREE.BufferAttribute(rainPos, 3));
const rain = new THREE.LineSegments(rainGeo, new THREE.LineBasicMaterial({ color: "#d5e0de", transparent: true, opacity: 0.28 }));
scene.add(rain);

function person(cloth, skin, hair = "#1a1412") {
  const g = new THREE.Group();
  const clothMat = new THREE.MeshStandardMaterial({ color: cloth, roughness: 0.42, metalness: 0.08 });
  const skinMat = new THREE.MeshStandardMaterial({ color: skin, roughness: 0.5 });
  const hairMat = new THREE.MeshStandardMaterial({ color: hair, roughness: 0.8 });
  const darkMat = new THREE.MeshStandardMaterial({ color: "#2a2826", roughness: 0.62 });
  const add = (geo, mat, x, y, z, sx = 1, sy = 1, sz = 1) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.scale.set(sx, sy, sz);
    m.castShadow = true;
    g.add(m);
    return m;
  };
  const legL = add(new THREE.CapsuleGeometry(0.065, 0.5, 4, 8), darkMat, -0.08, 0.42, 0);
  const legR = add(new THREE.CapsuleGeometry(0.065, 0.5, 4, 8), darkMat, 0.08, 0.42, 0);
  add(new THREE.BoxGeometry(0.12, 0.08, 0.28), darkMat, -0.08, 0.05, 0.06);
  add(new THREE.BoxGeometry(0.12, 0.08, 0.28), darkMat, 0.08, 0.05, 0.06);
  add(new THREE.CylinderGeometry(0.2, 0.26, 0.72, 12), clothMat, 0, 0.86, 0);
  add(new THREE.SphereGeometry(0.2, 12, 10), clothMat, 0, 1.2, 0, 1.05, 0.7, 0.78);
  add(new THREE.CylinderGeometry(0.13, 0.16, 0.16, 12), clothMat, 0, 1.34, 0);
  const armL = add(new THREE.CapsuleGeometry(0.048, 0.36, 4, 8), clothMat, -0.24, 1.02, 0.02);
  const armR = add(new THREE.CapsuleGeometry(0.048, 0.36, 4, 8), clothMat, 0.24, 1.02, 0.02);
  armL.rotation.z = 0.22;
  armR.rotation.z = -0.22;
  add(new THREE.SphereGeometry(0.04, 8, 8), skinMat, -0.28, 0.8, 0.04);
  add(new THREE.SphereGeometry(0.04, 8, 8), skinMat, 0.28, 0.8, 0.04);
  add(new THREE.CylinderGeometry(0.04, 0.045, 0.08, 8), skinMat, 0, 1.42, 0.01);
  add(new THREE.SphereGeometry(0.12, 18, 14), skinMat, 0, 1.55, 0.02, 0.88, 1.0, 0.9);
  add(new THREE.SphereGeometry(0.02, 8, 8), darkMat, -0.04, 1.56, 0.11);
  add(new THREE.SphereGeometry(0.02, 8, 8), darkMat, 0.04, 1.56, 0.11);
  add(new THREE.SphereGeometry(0.022, 8, 8), skinMat, 0, 1.52, 0.125, 0.7, 0.8, 1.1);
  add(new THREE.CylinderGeometry(0.15, 0.16, 0.08, 14), hairMat, 0, 1.66, 0);
  add(new THREE.CylinderGeometry(0.2, 0.2, 0.02, 16), hairMat, 0, 1.62, 0.02);
  add(new THREE.BoxGeometry(0.22, 0.03, 0.08), hairMat, 0, 1.62, 0.14);
  g.userData.limbs = { legL, legR, armL, armR };
  g.userData.phase = Math.random() * 6;
  return g;
}

function walkFigure(fig, moving, dt) {
  const limbs = fig.userData.limbs;
  if (!limbs) return;
  fig.userData.phase += dt * (moving ? 9 : 2);
  const s = Math.sin(fig.userData.phase) * (moving ? 0.55 : 0.04);
  limbs.legL.rotation.x = s;
  limbs.legR.rotation.x = -s;
  limbs.armL.rotation.x = -s * 0.7;
  limbs.armR.rotation.x = s * 0.7;
}

const survivor = person("#8d7a62", "#d7bba6", "#2a211c");
survivor.position.set(apt.x, 0.1, apt.z);
scene.add(survivor);
const survLight = new THREE.PointLight("#ffd7a0", 1.4, 5, 2);
survivor.add(survLight);
survLight.position.set(0, 1.5, 0);

const creature = new THREE.Group();
const cBody = new THREE.Mesh(
  new THREE.CapsuleGeometry(0.42, 1.8, 4, 8),
  new THREE.MeshStandardMaterial({ color: "#071012", roughness: 0.28, metalness: 0.25 })
);
cBody.rotation.z = Math.PI / 2;
creature.add(cBody);
const eye = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), new THREE.MeshStandardMaterial({ color: "#d8efe8", emissive: "#9fd4c8", emissiveIntensity: 2 }));
eye.position.set(0.7, 0.12, 0.16);
creature.add(eye);
creature.position.set(0, 2.2, -34);
creature.visible = false;
scene.add(creature);

const playerMesh = person("#c4a15a", "#e0c4ae", "#241c16");
const lampHand = new THREE.SpotLight("#e7f2ff", 0, 24, 0.4, 0.32, 1.05);
lampHand.position.set(0.18, 1.28, 0.15);
playerMesh.add(lampHand);
const lampTarget = new THREE.Object3D();
lampTarget.position.set(0, 1.05, 5);
playerMesh.add(lampTarget);
lampHand.target = lampTarget;
scene.add(playerMesh);

// ---------- game ----------
const keys = new Set();
const touchMove = { x: 0, y: 0 };
const touchHeld = { jump: false, dive: false, use: false };
const coarse = matchMedia("(pointer: coarse)").matches || "ontouchstart" in window;
const player = { x: 0, y: 8.05, z: 29.2, vx: 0, vy: 0, vz: 0, yaw: 0, pitch: -0.06, onGround: true };
let started = false;
let ended = false;
let waterY = 6.6;
let tidePhase = "ebb";
let market = 40 * 60;
let oxygen = 1;
let rescued = false;
let following = false;
let flash = false;
let battery = 1;
let stepT = 0;
let subQueue = [];
let subT = 0;
let audio = null;
let hurtT = 0;
let creatureAngry = 0;
let runT = 0;
let warnedRise = false;
let warnedLow = false;
let wasUnder = false;
let cineDone = false;

const LOW = -0.12;
const HIGH = 6.6;
const PIER_Y = 8.05;
const RUN = 240;

function groundHeight(x, z) {
  if (Math.abs(x) < 2.7 && z > 10.4 && z < 22.2) {
    const t = (z - 10.4) / (22.2 - 10.4);
    return 0.08 + t * (PIER_Y - 0.08);
  }
  if (z >= 22.0 && z < 35.2 && Math.abs(x) < 9.6) return PIER_Y;
  if (
    x > apt.x - apt.w / 2 + 0.28 &&
    x < apt.x + apt.w / 2 - 0.28 &&
    z > apt.z - apt.d / 2 + 0.28 &&
    z < frontZ - 0.05
  ) return 0.12;
  if (z < 22.2 && z > -42 && Math.abs(x) < 16.5) return 0.02;
  return -1.5;
}

function blocked(x, z, y, r = 0.32) {
  for (const c of colliders) {
    if (y > c.height - 0.15) continue;
    if (x + r > c.minX && x - r < c.maxX && z + r > c.minZ && z - r < c.maxZ) return true;
  }
  return false;
}

function say(text, hold = 3.3) {
  subQueue.push({ text, hold });
}

function showSub(dt) {
  if (subT > 0) {
    subT -= dt;
    if (subT <= 0) subs.textContent = "";
    return;
  }
  if (subQueue.length) {
    const s = subQueue.shift();
    subs.textContent = s.text;
    subT = s.hold;
  }
}

function formatClock(sec) {
  const s = Math.max(0, Math.ceil(sec));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

function finish(title, text, ok) {
  if (ended) return;
  ended = true;
  document.exitPointerLock?.();
  endTitle.textContent = title;
  endText.textContent = text;
  endEl.classList.add("show");
  if (ok) audio?.success();
  else audio?.sting();
}

async function begin() {
  if (started) return;
  boot.style.display = "none";
  hud.classList.add("on");
  if (coarse) document.getElementById("touch").classList.add("on");
  started = true;
  if (!coarse) {
    try { canvas.requestPointerLock?.(); } catch { /* preview may refuse pointer lock */ }
  }
  try {
    audio = createAudio();
    const resume = audio.start();
    await Promise.race([resume, new Promise((r) => setTimeout(r, 400))]);
  } catch {
    audio = null;
  }
  say("潮在退。", 2.3);
  setTimeout(() => say("四十分钟。水线到三楼。", 3.1), 2400);
  setTimeout(() => {
    audio?.radio();
    say("向导，右边公寓里还有人。灯还亮着。", 3.5);
  }, 5600);
  setTimeout(() => say("下去。赶在水回来之前，把人带上来。", 3.3), 9400);
}

boot.addEventListener("click", begin);
document.getElementById("again").addEventListener("click", () => location.reload());

addEventListener("keydown", (e) => {
  keys.add(e.code);
  if (e.code === "KeyF" && started && !ended) flash = !flash;
  if (["Space", "ArrowUp", "ArrowDown", "KeyE"].includes(e.code)) e.preventDefault();
});
addEventListener("keyup", (e) => keys.delete(e.code));
addEventListener("mousemove", (e) => {
  if (!started || ended) return;
  if (document.pointerLockElement !== canvas && e.buttons !== 1) return;
  player.yaw -= e.movementX * 0.0022;
  player.pitch -= e.movementY * 0.002;
  player.pitch = Math.max(-1.15, Math.min(1.05, player.pitch));
});
function bindTouch() {
  const stick = document.getElementById("stick");
  const knob = document.getElementById("knob");
  let stickId = null;
  let lookId = null;
  let lookX = 0;
  let lookY = 0;
  const setKnob = (dx, dy) => {
    knob.style.transform = `translate(${dx}px, ${dy}px)`;
  };
  stick.addEventListener("pointerdown", (e) => {
    stickId = e.pointerId;
    stick.setPointerCapture(e.pointerId);
    e.preventDefault();
  });
  stick.addEventListener("pointermove", (e) => {
    if (e.pointerId !== stickId) return;
    const r = stick.getBoundingClientRect();
    let dx = e.clientX - (r.left + r.width / 2);
    let dy = e.clientY - (r.top + r.height / 2);
    const max = 42;
    const len = Math.hypot(dx, dy) || 1;
    if (len > max) { dx = dx / len * max; dy = dy / len * max; }
    setKnob(dx, dy);
    touchMove.x = dx / max;
    touchMove.y = -dy / max;
  });
  const endStick = (e) => {
    if (e.pointerId !== stickId) return;
    stickId = null;
    touchMove.x = 0;
    touchMove.y = 0;
    setKnob(0, 0);
  };
  stick.addEventListener("pointerup", endStick);
  stick.addEventListener("pointercancel", endStick);

  canvas.addEventListener("pointerdown", (e) => {
    if (!started || ended || e.pointerType === "mouse") return;
    if (e.clientX < innerWidth * 0.42) return;
    lookId = e.pointerId;
    lookX = e.clientX;
    lookY = e.clientY;
  });
  canvas.addEventListener("pointermove", (e) => {
    if (e.pointerId !== lookId) return;
    player.yaw -= (e.clientX - lookX) * 0.006;
    player.pitch -= (e.clientY - lookY) * 0.005;
    player.pitch = Math.max(-1.15, Math.min(1.05, player.pitch));
    lookX = e.clientX;
    lookY = e.clientY;
  });
  const endLook = (e) => { if (e.pointerId === lookId) lookId = null; };
  canvas.addEventListener("pointerup", endLook);
  canvas.addEventListener("pointercancel", endLook);

  document.querySelectorAll("#acts button").forEach((btn) => {
    const act = btn.dataset.act;
    btn.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      if (act === "flash") flash = !flash;
      if (act === "jump") touchHeld.jump = true;
      if (act === "dive") touchHeld.dive = true;
      if (act === "use") touchHeld.use = true;
    });
    const up = () => {
      if (act === "jump") touchHeld.jump = false;
      if (act === "dive") touchHeld.dive = false;
      if (act === "use") touchHeld.use = false;
    };
    btn.addEventListener("pointerup", up);
    btn.addEventListener("pointercancel", up);
    btn.addEventListener("pointerleave", up);
  });
}
bindTouch();

canvas.addEventListener("click", () => {
  if (started && !ended) {
    try { canvas.requestPointerLock?.(); } catch { /* ignore */ }
  }
});
addEventListener("resize", () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

const camPos = new THREE.Vector3(0, 11.5, 36);
const camLook = new THREE.Vector3(0, 4.5, -2);

function updateTide(t) {
  if (t < 18) {
    const k = t / 18;
    const e = k * k * (3 - 2 * k);
    waterY = HIGH + (LOW - HIGH) * e;
    tidePhase = "ebb";
  } else if (t < 155) {
    waterY = LOW + Math.sin(t * 0.35) * 0.03;
    tidePhase = "low";
  } else {
    const k = Math.min(1, (t - 155) / 85);
    waterY = LOW + (HIGH + 0.5 - LOW) * (k * k);
    tidePhase = "rise";
  }
  water.position.y = waterY;
  market = Math.max(0, 40 * 60 * (1 - t / RUN));
}

function updatePlayer(dt) {
  const forward = new THREE.Vector3(-Math.sin(player.yaw), 0, -Math.cos(player.yaw));
  const right = new THREE.Vector3(Math.cos(player.yaw), 0, -Math.sin(player.yaw));
  let ix = 0;
  let iz = 0;
  if (keys.has("KeyW")) { ix += forward.x; iz += forward.z; }
  if (keys.has("KeyS")) { ix -= forward.x; iz -= forward.z; }
  if (keys.has("KeyD")) { ix += right.x; iz += right.z; }
  if (keys.has("KeyA")) { ix -= right.x; iz -= right.z; }
  ix += forward.x * touchMove.y + right.x * touchMove.x;
  iz += forward.z * touchMove.y + right.z * touchMove.x;
  const len = Math.hypot(ix, iz);
  if (len > 0) { ix /= len; iz /= len; }

  const submerged = player.y + 1.45 < waterY - 0.02;
  const inWater = player.y + 0.35 < waterY;
  const sprint = keys.has("ShiftLeft") || keys.has("ShiftRight");

  if (inWater && (submerged || !player.onGround)) {
    const speed = sprint ? 4.0 : 2.7;
    player.vx = ix * speed;
    player.vz = iz * speed;
    if (keys.has("KeyW")) player.vy += Math.sin(player.pitch) * 5.5 * dt;
    if (keys.has("Space") || touchHeld.jump) player.vy += 7.5 * dt;
    if (keys.has("ControlLeft") || keys.has("KeyC") || touchHeld.dive) player.vy -= 7.5 * dt;
    player.vy -= 0.8 * dt;
    player.vy *= 0.9;
    player.onGround = false;
  } else {
    const speed = sprint ? 6.2 : 3.7;
    player.vx = ix * speed;
    player.vz = iz * speed;
    player.vy -= 24 * dt;
    if ((keys.has("Space") || touchHeld.jump) && player.onGround) {
      player.vy = 6.0;
      player.onGround = false;
    }
  }

  const nx = player.x + player.vx * dt;
  const nz = player.z + player.vz * dt;
  if (!blocked(nx, player.z, player.y)) player.x = nx;
  if (!blocked(player.x, nz, player.y)) player.z = nz;
  player.y += player.vy * dt;

  const g = groundHeight(player.x, player.z);
  if (player.y <= g) {
    player.y = g;
    player.vy = 0;
    player.onGround = true;
  }
  player.x = Math.max(-15.5, Math.min(15.5, player.x));
  player.z = Math.max(-40, Math.min(34.2, player.z));

  if (submerged) {
    oxygen -= dt / 32;
    audio?.heartbeat(dt, 1 - oxygen);
  } else {
    oxygen = Math.min(1, oxygen + dt / 5);
  }
  if (oxygen <= 0) finish("气用完了", "水线还在。你没能回到能呼吸的地方。", false);

  if (player.onGround && len > 0) {
    stepT -= dt;
    if (stepT <= 0) {
      stepT = sprint ? 0.3 : 0.44;
      audio?.foot(player.y < waterY + 0.2);
    }
  }

  playerMesh.position.set(player.x, player.y, player.z);
  playerMesh.rotation.y = player.yaw;
  walkFigure(playerMesh, len > 0.05, dt);
  lampHand.intensity = flash && battery > 0 ? 10 : 0;
  if (flash && battery > 0) battery -= dt / 100;
  if (battery <= 0) flash = false;

  const distS = Math.hypot(player.x - survivor.position.x, player.z - survivor.position.z);
  const doorOpen = waterY < 1.2;
  promptEl.textContent = "";
  if (!rescued && distS < 2.4 && player.y < 2.2) {
    promptEl.textContent = doorOpen ? (coarse ? "点带人" : "按 E，带上他") : "水还没退过门";
    if (doorOpen && (keys.has("KeyE") || touchHeld.use)) {
      rescued = true;
      following = true;
      goalEl.textContent = "带他回到防波堤";
      say("他抓住你的袖子。别松手。", 3);
      audio?.radio();
    }
  } else if (!rescued && Math.hypot(player.x - apt.x, player.z - frontZ) < 3.2 && !doorOpen) {
    promptEl.textContent = "水还没退过门";
  }

  const underwaterAmt = THREE.MathUtils.clamp((waterY - (player.y + 1.35)) / 0.55, 0, 1);
  audio?.setUnderwater(underwaterAmt);
  scene.fog.density = 0.008 + underwaterAmt * 0.038;
  scene.fog.color.set(underwaterAmt > 0.35 ? "#0b2428" : "#6a4638");
  renderer.toneMappingExposure = 1.12 - underwaterAmt * 0.28;
}

function updateSurvivor(dt) {
  if (!following) {
    survivor.position.y = 0.1;
    survivor.rotation.y = Math.PI;
    return;
  }
  const dx = player.x - survivor.position.x;
  const dz = player.z - survivor.position.z;
  const d = Math.hypot(dx, dz);
  if (d > 1.7) {
    const sp = 3.4;
    const nx = survivor.position.x + (dx / d) * sp * dt;
    const nz = survivor.position.z + (dz / d) * sp * dt;
    if (!blocked(nx, survivor.position.z, survivor.position.y, 0.28)) survivor.position.x = nx;
    if (!blocked(survivor.position.x, nz, survivor.position.y, 0.28)) survivor.position.z = nz;
  }
  const g = groundHeight(survivor.position.x, survivor.position.z);
  survivor.position.y += (g - survivor.position.y) * Math.min(1, dt * 8);
  if (d > 0.01) survivor.rotation.y = Math.atan2(dx, dz);
  walkFigure(survivor, following && d > 1.7, dt);
}

function updateCreature(dt, t) {
  if (t < 48 && !rescued) {
    creature.visible = false;
    return;
  }
  creature.visible = tidePhase !== "ebb";
  const dx = player.x - creature.position.x;
  const dz = player.z - creature.position.z;
  const d = Math.hypot(dx, dz) || 1;
  const playerUnder = player.y + 1.15 < waterY;
  if (!playerUnder || waterY < 1.4) {
    creature.position.x += (0 - creature.position.x) * dt * 0.35;
    creature.position.z += (-36 - creature.position.z) * dt * 0.35;
    creature.position.y = Math.max(0.5, waterY - 1.1);
  } else {
    let speed = 2.3;
    if (flash) speed *= 0.22;
    creature.position.x += (dx / d) * speed * dt;
    creature.position.z += (dz / d) * speed * dt;
    creature.position.y = Math.min(waterY - 0.7, Math.max(0.5, player.y + 0.3));
  }
  creature.lookAt(player.x, creature.position.y, player.z);
  if (playerUnder && d < 1.6 && !flash) {
    creatureAngry += dt;
    hurtT = 0.2;
    oxygen -= dt * 0.07;
    if (creatureAngry > 1.8) finish("水下的东西", "灯灭着的时候，它靠得太近了。", false);
  } else {
    creatureAngry = Math.max(0, creatureAngry - dt);
  }
}

function updateCamera(dt, t) {
  if (!cineDone && t < 11) {
    camPos.set(1.6, 11.2, 36.5);
    camLook.set(0, 4.2, -6);
  } else {
    cineDone = true;
    const dist = 4.6;
    const cx = player.x + Math.sin(player.yaw) * dist;
    const cz = player.z + Math.cos(player.yaw) * dist;
    const cy = player.y + 1.85 - Math.sin(player.pitch) * 1.2;
    camPos.lerp(new THREE.Vector3(cx, cy, cz), 1 - Math.pow(0.0008, dt));
    const lx = player.x - Math.sin(player.yaw) * 3.2;
    const ly = player.y + 1.4 + Math.sin(player.pitch) * 2.6;
    const lz = player.z - Math.cos(player.yaw) * 3.2;
    camLook.lerp(new THREE.Vector3(lx, ly, lz), 1 - Math.pow(0.0004, dt));
  }
  camera.position.copy(camPos);
  camera.lookAt(camLook);
}

function updateHud() {
  clockEl.textContent = formatClock(market);
  tideBar.style.width = `${(market / (40 * 60)) * 100}%`;
  oxyBar.style.width = `${Math.max(0, oxygen) * 100}%`;
  oxyText.textContent = oxygen > 0.66 ? "满" : oxygen > 0.33 ? "紧" : "不够";
  oxyBar.style.background = oxygen < 0.33 ? "#d4654a" : "#8fd0c8";
  hurt.style.boxShadow = hurtT > 0 ? "inset 0 0 140px rgba(90,10,8,0.55)" : "inset 0 0 120px rgba(90,10,8,0)";
}

let last = performance.now();

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  waterUniforms.uTime.value = now * 0.001;

  const arr = rain.geometry.attributes.position.array;
  const raining = !(started && player.y + 1.2 < waterY);
  rain.material.opacity = raining ? 0.26 : 0.04;
  for (let i = 0; i < rainCount; i++) {
    arr[i * 6 + 1] -= dt * 16;
    arr[i * 6 + 4] -= dt * 16;
    if (arr[i * 6 + 1] < waterY) {
      const y = waterY + 14 + Math.random() * 8;
      arr[i * 6 + 1] = y;
      arr[i * 6 + 4] = y - 0.45;
    }
  }
  rain.geometry.attributes.position.needsUpdate = true;

  const lampsOn = waterY < 3.4 ? 1.6 : 0.2;
  for (const l of lamps) l.intensity = lampsOn;
  headL.intensity = waterY < 4.2 ? 7 : 2;
  headR.intensity = headL.intensity;

  if (started && !ended) {
    runT += dt;
    updateTide(runT);
    if (runT > 10.5) updatePlayer(dt);
    else {
      playerMesh.position.set(player.x, player.y, player.z);
      playerMesh.rotation.y = player.yaw;
    }
    updateSurvivor(dt);
    updateCreature(dt, runT);
    showSub(dt);
    hurtT = Math.max(0, hurtT - dt);

    const under = player.y + 1.4 < waterY;
    if (under && !wasUnder) audio?.splash();
    wasUnder = under;

    if (tidePhase === "rise" && !warnedRise) {
      warnedRise = true;
      audio?.radio();
      say("水回来了。上来。", 3);
    }
    if (tidePhase === "rise" && !warnedLow && market < 10 * 60) {
      warnedLow = true;
      say("水线在涨。街要没了。", 3);
    }

    const onPier = player.z > 23.2 && player.y > 7.3;
    const survPier = survivor.position.z > 23.2 && survivor.position.y > 7.1;
    if (rescued && onPier && survPier) {
      finish("人带上来了", "潮水重新盖住街道。灯一盏盏灭进水里。你还站在防波堤上。下一次退潮，还会有人雇你。", true);
    }
    if (market <= 0) finish("开市结束", "水回到三楼。这一次，你没能在它回来之前上岸。", false);
  } else if (!started) {
    water.position.y = 6.6 + Math.sin(now * 0.00035) * 0.06;
    camPos.set(1.2 + Math.sin(now * 0.00008) * 0.3, 10.6, 36.2);
    camLook.set(0, 4.8, -8);
    camera.position.copy(camPos);
    camera.lookAt(camLook);
    playerMesh.position.set(0, PIER_Y, 29.2);
    playerMesh.rotation.y = 2.5;
  }

  if (started) updateCamera(dt, runT);
  updateHud();
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);

window.__SHUIXIAN__ = {
  get started() { return started; },
  get waterY() { return waterY; },
  get rescued() { return rescued; },
  get ended() { return ended; },
  get runT() { return runT; },
  get player() { return { x: player.x, y: player.y, z: player.z }; },
  begin,
  face(yaw) { player.yaw = yaw; },
  debug() {
    const programs = renderer.info.programs || [];
    return {
      waterVisible: water.visible,
      waterY: water.position.y,
      waterRot: water.rotation.x,
      programs: programs.length,
      calls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
    };
  },
  hits() {
    const ray = new THREE.Raycaster();
    const pts = [];
    for (const [nx, ny] of [[0, 0], [0, -0.2], [0, -0.45], [-0.7, -0.1], [0.7, -0.1]]) {
      ray.setFromCamera(new THREE.Vector2(nx, ny), camera);
      const hit = ray.intersectObjects(scene.children, true)[0];
      pts.push({
        nx, ny,
        name: hit ? hit.object.type : null,
        y: hit ? +hit.point.y.toFixed(2) : null,
        z: hit ? +hit.point.z.toFixed(2) : null,
        water: hit ? hit.object === water : false,
      });
    }
    return { cam: camera.position.toArray().map((n) => +n.toFixed(2)), waterY: water.position.y, pts };
  },
};
