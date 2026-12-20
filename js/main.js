import * as THREE from 'three';
import { OrbitControls } from 'three/addons/OrbitControls.js';
import { GLTFExporter } from 'three/addons/GLTFExporter.js';
import { RoomEnvironment } from 'three/addons/RoomEnvironment.js';
import { buildFiguresGroup } from './figures.js';
import { buildPalaceRoomGroup } from './room.js';
import { buildDepthReliefGroup } from './relief.js';

const canvas = document.getElementById('viewer-canvas');
const toastEl = document.getElementById('toast');

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => toastEl.classList.remove('show'), 2600);
}

// Renderer
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

// Scene & Environment
const scene = new THREE.Scene();
scene.background = new THREE.Color('#0f0d0b');

const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.55;

// Camera
const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.05, 50);
camera.position.set(0.02, 1.18, 2.76);

// Controls
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.target.set(0.0, 1.02, 0.0);
controls.minDistance = 0.45;
controls.maxDistance = 4.5;
controls.minPolarAngle = 0.08;
controls.maxPolarAngle = Math.PI * 0.492;
controls.autoRotate = false;
controls.autoRotateSpeed = 0.65;

// Lighting
const hemiLight = new THREE.HemisphereLight('#fff3dc', '#4a3525', 0.85);
scene.add(hemiLight);

const keyLight = new THREE.DirectionalLight('#fff2db', 1.85);
keyLight.position.set(1.8, 3.6, 2.8);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
keyLight.shadow.camera.near = 0.5;
keyLight.shadow.camera.far = 12;
keyLight.shadow.camera.left = -3.5;
keyLight.shadow.camera.right = 3.5;
keyLight.shadow.camera.top = 3.5;
keyLight.shadow.camera.bottom = -1.5;
keyLight.shadow.bias = -0.0005;
scene.add(keyLight);

// Warm chandelier point light on the left
const chandelierLight = new THREE.PointLight('#ffbe66', 3.4, 9.0, 1.5);
chandelierLight.position.set(-1.65, 2.55, -2.10);
scene.add(chandelierLight);

// Gentle fill light from front-left to illuminate faces & uniform braid
const fillLight = new THREE.DirectionalLight('#e8eef8', 0.65);
fillLight.position.set(-2.2, 1.8, 2.4);
scene.add(fillLight);

// Build 3D Diorama Root
const dioramaRoot = new THREE.Group();
dioramaRoot.name = 'RoyalInvestitureDiorama';
const roomGroup = buildPalaceRoomGroup();
const figuresGroup = buildFiguresGroup();
dioramaRoot.add(roomGroup, figuresGroup);
scene.add(dioramaRoot);

// Build Depth Relief Root (lazy-initialized on load)
let reliefGroup = null;
buildDepthReliefGroup()
  .then((grp) => {
    reliefGroup = grp;
    reliefGroup.visible = false;
    scene.add(reliefGroup);
  })
  .catch((err) => console.warn('Depth relief load warning:', err));

// Camera Presets
const PRESETS = {
  photo: { pos: new THREE.Vector3(0.02, 1.18, 2.76), target: new THREE.Vector3(0.0, 1.02, 0.0) },
  threeQuarter: { pos: new THREE.Vector3(1.75, 1.42, 2.25), target: new THREE.Vector3(0.0, 0.98, 0.0) },
  side: { pos: new THREE.Vector3(2.45, 1.18, 0.08), target: new THREE.Vector3(0.0, 0.98, 0.0) },
  rear: { pos: new THREE.Vector3(-0.25, 1.38, -2.35), target: new THREE.Vector3(0.0, 1.02, 0.0) },
  closeup: { pos: new THREE.Vector3(0.02, 1.44, 1.18), target: new THREE.Vector3(0.0, 1.38, 0.02) },
  top: { pos: new THREE.Vector3(0.0, 3.65, 0.65), target: new THREE.Vector3(0.0, 0.9, -0.2) },
};

let camAnim = null;
function goToPreset(name) {
  const p = PRESETS[name];
  if (!p) return;
  camAnim = {
    startPos: camera.position.clone(),
    endPos: p.pos.clone(),
    startTarget: controls.target.clone(),
    endTarget: p.target.clone(),
    t: 0,
  };
  document.querySelectorAll('[data-preset]').forEach((b) => {
    b.classList.toggle('active', b.dataset.preset === name);
  });
}

// Shading Modes
const clayMaterial = new THREE.MeshStandardMaterial({
  color: '#ddd5c7',
  roughness: 0.78,
  metalness: 0.04,
});
const wireMaterial = new THREE.MeshBasicMaterial({
  color: '#d4af64',
  wireframe: true,
});

let currentShading = 'color';
function applyShading(mode) {
  currentShading = mode;
  [dioramaRoot, reliefGroup].filter(Boolean).forEach((root) => {
    root.traverse((obj) => {
      if (!obj.isMesh) return;
      if (!obj.userData.origMaterial) {
        obj.userData.origMaterial = obj.material;
      }
      if (mode === 'color') {
        obj.material = obj.userData.origMaterial;
      } else if (mode === 'clay') {
        obj.material = clayMaterial;
      } else if (mode === 'wireframe') {
        obj.material = wireMaterial;
      }
    });
  });

  document.querySelectorAll('[data-shading]').forEach((b) => {
    b.classList.toggle('active', b.dataset.shading === mode);
  });
}

// Scene Mode (3D Diorama vs Depth Relief)
let activeMode = 'diorama';
function setSceneMode(mode) {
  activeMode = mode;
  dioramaRoot.visible = mode === 'diorama';
  if (reliefGroup) {
    reliefGroup.visible = mode === 'relief';
  }
  document.querySelectorAll('[data-mode]').forEach((b) => {
    b.classList.toggle('active', b.dataset.mode === mode);
  });
  if (mode === 'relief') {
    camAnim = {
      startPos: camera.position.clone(),
      endPos: new THREE.Vector3(0.0, 1.30, 2.95),
      startTarget: controls.target.clone(),
      endTarget: new THREE.Vector3(0.0, 1.28, 0.0),
      t: 0,
    };
    showToast('Depth Relief Mesh (estimate-depth + clamped skirt)');
  } else {
    goToPreset('photo');
    showToast('3D Palace Diorama');
  }
}

// GLB Export
const downloadBtn = document.getElementById('btn-download');
downloadBtn.addEventListener('click', () => {
  const prevShading = currentShading;
  if (prevShading !== 'color') applyShading('color');

  downloadBtn.disabled = true;
  downloadBtn.textContent = 'Exporting .GLB…';

  const exportTarget = activeMode === 'relief' && reliefGroup ? reliefGroup : dioramaRoot;
  const exporter = new GLTFExporter();
  exporter.parse(
    exportTarget,
    (result) => {
      const blob = new Blob([result], { type: 'model/gltf-binary' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = activeMode === 'relief' ? 'royal-investiture-relief.glb' : 'royal-investiture-scene.glb';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);

      if (prevShading !== 'color') applyShading(prevShading);
      downloadBtn.disabled = false;
      downloadBtn.textContent = 'Download .GLB';
      showToast(`Exported ${a.download} (${(blob.size / 1024).toFixed(0)} KB)`);
    },
    (err) => {
      console.error('GLB export error:', err);
      if (prevShading !== 'color') applyShading(prevShading);
      downloadBtn.disabled = false;
      downloadBtn.textContent = 'Download .GLB';
      showToast('Export failed — see console');
    },
    { binary: true }
  );
});

// UI Wiring
document.querySelectorAll('[data-preset]').forEach((btn) => {
  btn.addEventListener('click', () => goToPreset(btn.dataset.preset));
});
document.querySelectorAll('[data-shading]').forEach((btn) => {
  btn.addEventListener('click', () => applyShading(btn.dataset.shading));
});
document.querySelectorAll('[data-mode]').forEach((btn) => {
  btn.addEventListener('click', () => setSceneMode(btn.dataset.mode));
});

const autoBtn = document.getElementById('btn-autorotate');
function toggleAutoRotate() {
  controls.autoRotate = !controls.autoRotate;
  autoBtn.classList.toggle('active', controls.autoRotate);
  autoBtn.setAttribute('aria-pressed', String(controls.autoRotate));
}
autoBtn.addEventListener('click', toggleAutoRotate);

// Reference Photo Modal
const refModal = document.getElementById('ref-modal');
const refOpen = document.getElementById('ref-open-btn');
const refClose = document.getElementById('ref-close-btn');
const openModal = () => {
  refModal.classList.add('open');
  refModal.setAttribute('aria-hidden', 'false');
};
const closeModal = () => {
  refModal.classList.remove('open');
  refModal.setAttribute('aria-hidden', 'true');
};
refOpen.addEventListener('click', openModal);
refOpen.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') openModal(); });
refClose.addEventListener('click', closeModal);
refModal.addEventListener('click', (e) => { if (e.target === refModal) closeModal(); });

// Keyboard Shortcuts
const presetOrder = ['photo', 'threeQuarter', 'side', 'rear', 'closeup', 'top'];
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && refModal.classList.contains('open')) {
    closeModal();
    return;
  }
  if (e.key >= '1' && e.key <= '6') {
    goToPreset(presetOrder[Number(e.key) - 1]);
  } else if (e.key === 'r' || e.key === 'R') {
    goToPreset('photo');
  } else if (e.key === ' ') {
    e.preventDefault();
    toggleAutoRotate();
  } else if (e.key === 'c' || e.key === 'C') {
    applyShading('color');
  } else if (e.key === 'v' || e.key === 'V') {
    applyShading('clay');
  } else if (e.key === 'w' || e.key === 'W') {
    applyShading('wireframe');
  }
});

// Resize
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// Expose debug hook for automated verification
window.__ROYAL_SCENE__ = {
  goToPreset,
  applyShading,
  setSceneMode,
  getSceneStats: () => {
    let meshes = 0;
    dioramaRoot.traverse((o) => { if (o.isMesh) meshes++; });
    return { meshes, activeMode, currentShading };
  },
};

// Render loop
const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);

  if (camAnim) {
    camAnim.t = Math.min(1, camAnim.t + dt * 2.4);
    const ease = 1 - Math.pow(1 - camAnim.t, 3);
    camera.position.lerpVectors(camAnim.startPos, camAnim.endPos, ease);
    controls.target.lerpVectors(camAnim.startTarget, camAnim.endTarget, ease);
    if (camAnim.t >= 1) camAnim = null;
  }

  controls.update();
  renderer.render(scene, camera);
}
animate();
