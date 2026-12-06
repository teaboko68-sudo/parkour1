import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

const canvas = document.querySelector('#game');
const startScreen = document.querySelector('#start-screen');
const startButton = document.querySelector('#start-button');
const victoryScreen = document.querySelector('#victory-screen');
const replayButton = document.querySelector('#replay-button');
const coinCount = document.querySelector('#coin-count');
const checkpointLabel = document.querySelector('#checkpoint-label');
const progressFill = document.querySelector('#progress-fill');
const progressLabel = document.querySelector('#progress-label');
const heightLabel = document.querySelector('#height-label');
const toast = document.querySelector('#toast');
const climbHint = document.querySelector('#climb-hint');
const jumpHint = document.querySelector('#jump-hint');
const victoryBadgeLabel = document.querySelector('#victory-badge-label');
const victoryTotal = document.querySelector('#victory-total');
const skinNameLabel = document.querySelector('#skin-name');
const skinPreview = document.querySelector('#skin-preview');
const saveWarning = document.querySelector('#save-warning');

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9dc8d7);
scene.fog = new THREE.Fog(0x9dc8d7, 42, 145);

const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 220);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

scene.add(new THREE.HemisphereLight(0xdff4ff, 0x564653, 2.0));
const sun = new THREE.DirectionalLight(0xffe6bc, 3.2);
sun.position.set(-16, 29, 22);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -38;
sun.shadow.camera.right = 38;
sun.shadow.camera.top = 48;
sun.shadow.camera.bottom = -48;
sun.shadow.normalBias = 0.035;
scene.add(sun);

const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(240, 260),
  new THREE.MeshStandardMaterial({ color: 0x66777a, roughness: 1 })
);
ground.rotation.x = -Math.PI / 2;
ground.position.set(0, -0.5, -63);
ground.receiveShadow = true;
scene.add(ground);

const route = [
  { x: 0, z: 5, w: 12, d: 18, h: 3.2 },
  { x: 1.1, z: -13.1, w: 11.5, d: 12, h: 4.1 },
  { x: 2.5, z: -26.4, w: 10.5, d: 13, h: 5.5 },
  { x: 0.6, z: -40.6, w: 12, d: 13, h: 4.6 },
  { x: -1.6, z: -54.7, w: 11, d: 13, h: 6.1 },
  { x: -2.2, z: -69.2, w: 12, d: 13, h: 4.8 },
  { x: -0.5, z: -83.4, w: 10.5, d: 13, h: 5.7 },
  { x: 1.8, z: -97.6, w: 12, d: 13, h: 4.3 },
  { x: 2.6, z: -112, w: 11, d: 13, h: 6.2 },
  { x: 0.5, z: -126.4, w: 14, d: 16, h: 5.2 }
];

const buildings = [];
const routeBuildings = [];
const buildingPalette = [0x776b68, 0x82766c, 0x6a7475, 0x8c7b6f, 0x687579, 0x8b8173, 0x69716e, 0x7d6e68, 0x767b72, 0x796f63];
const roofPalette = [0x665b57, 0x6d625a, 0x5d6869, 0x75655b, 0x5a6869, 0x6b665d, 0x5d6562, 0x695b56, 0x646a60, 0x685f54];
const windowMaterials = [
  new THREE.MeshStandardMaterial({ color: 0x4d5657, roughness: 0.72 }),
  new THREE.MeshStandardMaterial({ color: 0x9ba79d, roughness: 0.6 }),
  new THREE.MeshStandardMaterial({ color: 0x56656a, roughness: 0.65 })
];

function addBuilding(data, index, details = true) {
  const wall = new THREE.MeshStandardMaterial({ color: buildingPalette[index % buildingPalette.length], roughness: 0.91 });
  const side = new THREE.MeshStandardMaterial({ color: new THREE.Color(buildingPalette[index % buildingPalette.length]).multiplyScalar(0.82), roughness: 0.94 });
  const roof = new THREE.MeshStandardMaterial({ color: roofPalette[index % roofPalette.length], roughness: 0.88 });
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(data.w, data.h, data.d),
    [side, side, roof, wall, side, wall]
  );
  mesh.position.set(data.x, data.h / 2 - 0.05, data.z);
  mesh.castShadow = details;
  mesh.receiveShadow = true;
  scene.add(mesh);

  if (details) {
    const trimMat = new THREE.MeshStandardMaterial({ color: 0xb29c7b, roughness: 0.85 });
    const parapet = 0.14;
    const parapetHeight = 0.42;
    const edges = [
      [data.w, parapetHeight, parapet, data.x, data.h + parapetHeight / 2 - 0.05, data.z - data.d / 2 + parapet / 2],
      [data.w, parapetHeight, parapet, data.x, data.h + parapetHeight / 2 - 0.05, data.z + data.d / 2 - parapet / 2],
      [parapet, parapetHeight, data.d, data.x - data.w / 2 + parapet / 2, data.h + parapetHeight / 2 - 0.05, data.z],
      [parapet, parapetHeight, data.d, data.x + data.w / 2 - parapet / 2, data.h + parapetHeight / 2 - 0.05, data.z]
    ];
    edges.forEach(([w, h, d, x, y, z]) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), trimMat);
      rail.position.set(x, y, z);
      rail.castShadow = true;
      rail.receiveShadow = true;
      scene.add(rail);
    });

    const front = new THREE.Group();
    const cols = Math.max(3, Math.floor(data.w / 1.45));
    const rows = Math.max(1, Math.floor((data.h - 1.2) / 1.65));
    for (let row = 0; row < rows; row += 1) {
      for (let col = 0; col < cols; col += 1) {
        const pane = new THREE.Mesh(
          new THREE.BoxGeometry(0.62, 0.92, 0.045),
          windowMaterials[(row * 3 + col + index) % windowMaterials.length]
        );
        pane.position.set(
          -data.w / 2 + (col + 0.5) * (data.w / cols),
          1.05 + row * 1.56,
          -data.d / 2 - 0.025
        );
        front.add(pane);
      }
    }
    front.position.set(data.x, 0, data.z);
    scene.add(front);

    const ventMat = new THREE.MeshStandardMaterial({ color: 0x485253, roughness: 0.9 });
    const vent = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.62, 0.8), ventMat);
    vent.position.set(data.x + data.w * 0.25, data.h + 0.31, data.z + data.d * 0.2);
    vent.castShadow = true;
    scene.add(vent);
  }

  const building = { ...data, top: data.h - 0.05, mesh };
  buildings.push(building);
  return building;
}

route.forEach((building, index) => routeBuildings.push(addBuilding(building, index)));

let seed = 84721;
function random() {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
}

for (let i = 0; i < 76; i += 1) {
  const z = 16 - i * 2.25;
  for (const sign of [-1, 1]) {
    const x = sign * (13 + random() * 15);
    const width = 5 + random() * 9;
    const depth = 5 + random() * 10;
    const height = 7 + random() * 19;
    addBuilding({ x, z: z - random() * 7, w: width, d: depth, h: height }, i + (sign > 0 ? 2 : 5), false);
  }
}

const player = new THREE.Group();
scene.add(player);
const jacket = new THREE.MeshStandardMaterial({ color: 0xd5f26b, roughness: 0.72 });
const darkCloth = new THREE.MeshStandardMaterial({ color: 0x243945, roughness: 0.83 });
const skin = new THREE.MeshStandardMaterial({ color: 0xd4a17c, roughness: 0.9 });
const shoeMat = new THREE.MeshStandardMaterial({ color: 0x222b31, roughness: 0.88 });
const victoryStorageKey = 'rooftop-run-victories-v1';
const skinNames = ['ცისფერი ელვა', 'ალისფერი მორბენალი', 'იისფერი აჩრდილი', 'ზურმუხტის მფრინავი', 'მზის ჩემპიონი'];

function readVictoryCount() {
  try {
    const savedCount = window.localStorage.getItem(victoryStorageKey);
    if (savedCount === null) return 0;
    const count = Number(savedCount);
    if (Number.isSafeInteger(count) && count >= 0) return count;
    console.error('Saved victory count is invalid:', savedCount);
  } catch (error) {
    console.error('Could not read saved victories:', error);
  }
  return 0;
}

function saveVictoryCount(count) {
  try {
    window.localStorage.setItem(victoryStorageKey, String(count));
    return true;
  } catch (error) {
    console.error('Could not save victories:', error);
    return false;
  }
}

function applySkin(index) {
  if (index === 0) {
    jacket.color.setHex(0xd5f26b);
    darkCloth.color.setHex(0x243945);
    shoeMat.color.setHex(0x222b31);
    skinNameLabel.textContent = 'საწყისი სკინი';
  } else {
    const hue = (index * 0.61803398875 + 0.08) % 1;
    jacket.color.setHSL(hue, 0.76, 0.59);
    darkCloth.color.setHSL((hue + 0.46) % 1, 0.42, 0.23);
    shoeMat.color.setHSL((hue + 0.46) % 1, 0.3, 0.14);
    skinNameLabel.textContent = `${skinNames[(index - 1) % skinNames.length]} #${index}`;
  }
  skinPreview.style.background = `linear-gradient(135deg, ${jacket.color.getStyle()} 0 50%, ${darkCloth.color.getStyle()} 50%)`;
}

const initialVictoryCount = readVictoryCount();

function playerPart(geometry, material, position) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(...position);
  mesh.castShadow = true;
  player.add(mesh);
  return mesh;
}

playerPart(new THREE.CapsuleGeometry(0.29, 0.63, 5, 8), jacket, [0, 1.02, 0]);
playerPart(new THREE.SphereGeometry(0.24, 16, 12), skin, [0, 1.67, -0.01]);
playerPart(new THREE.BoxGeometry(0.42, 0.42, 0.2), darkCloth, [0, 1.07, 0.24]);
const leftArm = playerPart(new THREE.CapsuleGeometry(0.085, 0.43, 3, 6), darkCloth, [-0.38, 1.06, 0]);
const rightArm = playerPart(new THREE.CapsuleGeometry(0.085, 0.43, 3, 6), darkCloth, [0.38, 1.06, 0]);
const leftLeg = playerPart(new THREE.CapsuleGeometry(0.105, 0.41, 3, 6), darkCloth, [-0.15, 0.43, 0]);
const rightLeg = playerPart(new THREE.CapsuleGeometry(0.105, 0.41, 3, 6), darkCloth, [0.15, 0.43, 0]);
playerPart(new THREE.BoxGeometry(0.25, 0.12, 0.38), shoeMat, [-0.15, 0.12, -0.04]);
playerPart(new THREE.BoxGeometry(0.25, 0.12, 0.38), shoeMat, [0.15, 0.12, -0.04]);

const ragdollGroup = new THREE.Group();
ragdollGroup.visible = false;
scene.add(ragdollGroup);
const ragdollNodes = {};
const ragdollLinks = [];
const jointGeometry = new THREE.SphereGeometry(1, 10, 8);

function addRagdollNode(name, offset, radius, material) {
  const mesh = new THREE.Mesh(jointGeometry, material);
  mesh.scale.setScalar(radius);
  mesh.castShadow = true;
  ragdollGroup.add(mesh);
  ragdollNodes[name] = {
    name,
    offset: new THREE.Vector3(...offset),
    position: new THREE.Vector3(),
    previous: new THREE.Vector3(),
    radius,
    mesh
  };
}

function addRagdollLink(start, end, radius, material) {
  const mesh = new THREE.Mesh(new THREE.CapsuleGeometry(radius, 1, 3, 6), material);
  mesh.castShadow = true;
  ragdollGroup.add(mesh);
  ragdollLinks.push({
    start,
    end,
    radius,
    distance: ragdollNodes[start].offset.distanceTo(ragdollNodes[end].offset),
    mesh
  });
}

addRagdollNode('head', [0, 1.67, -0.01], 0.23, skin);
addRagdollNode('neck', [0, 1.4, 0], 0.12, skin);
addRagdollNode('chest', [0, 1.17, 0], 0.22, jacket);
addRagdollNode('pelvis', [0, 0.72, 0], 0.19, darkCloth);
addRagdollNode('leftShoulder', [-0.3, 1.31, 0], 0.12, darkCloth);
addRagdollNode('leftElbow', [-0.44, 1.02, 0], 0.09, darkCloth);
addRagdollNode('leftHand', [-0.42, 0.72, 0], 0.1, skin);
addRagdollNode('rightShoulder', [0.3, 1.31, 0], 0.12, darkCloth);
addRagdollNode('rightElbow', [0.44, 1.02, 0], 0.09, darkCloth);
addRagdollNode('rightHand', [0.42, 0.72, 0], 0.1, skin);
addRagdollNode('leftHip', [-0.14, 0.68, 0], 0.12, darkCloth);
addRagdollNode('leftKnee', [-0.16, 0.35, 0], 0.1, darkCloth);
addRagdollNode('leftFoot', [-0.16, 0.1, -0.07], 0.12, shoeMat);
addRagdollNode('rightHip', [0.14, 0.68, 0], 0.12, darkCloth);
addRagdollNode('rightKnee', [0.16, 0.35, 0], 0.1, darkCloth);
addRagdollNode('rightFoot', [0.16, 0.1, -0.07], 0.12, shoeMat);
addRagdollLink('head', 'neck', 0.14, skin);
addRagdollLink('neck', 'chest', 0.2, jacket);
addRagdollLink('chest', 'pelvis', 0.24, jacket);
addRagdollLink('chest', 'leftShoulder', 0.1, darkCloth);
addRagdollLink('leftShoulder', 'leftElbow', 0.09, darkCloth);
addRagdollLink('leftElbow', 'leftHand', 0.075, darkCloth);
addRagdollLink('chest', 'rightShoulder', 0.1, darkCloth);
addRagdollLink('rightShoulder', 'rightElbow', 0.09, darkCloth);
addRagdollLink('rightElbow', 'rightHand', 0.075, darkCloth);
addRagdollLink('pelvis', 'leftHip', 0.12, darkCloth);
addRagdollLink('leftHip', 'leftKnee', 0.105, darkCloth);
addRagdollLink('leftKnee', 'leftFoot', 0.09, shoeMat);
addRagdollLink('pelvis', 'rightHip', 0.12, darkCloth);
addRagdollLink('rightHip', 'rightKnee', 0.105, darkCloth);
addRagdollLink('rightKnee', 'rightFoot', 0.09, shoeMat);

const startRoof = routeBuildings[0];
const state = {
  x: startRoof.x,
  z: startRoof.z + 3,
  y: startRoof.top,
  vx: 0,
  vz: 0,
  vy: 0,
  grounded: true,
  climbing: false,
  started: false,
  finished: false,
  coins: 0,
  checkpoint: 0,
  lastLanding: 0,
  coyoteTime: 0,
  jumpBuffer: 0,
  climbTarget: null,
  victories: initialVictoryCount,
  ragdollActive: false,
  ragdollTimer: 0
};
applySkin(state.victories);
player.position.set(state.x, state.y, state.z);
const keys = new Set();
const collectibles = [];
const coinMaterial = new THREE.MeshStandardMaterial({ color: 0xffd66e, metalness: 0.48, roughness: 0.28, emissive: 0x634100, emissiveIntensity: 0.35 });

for (let i = 1; i < route.length; i += 1) {
  const building = routeBuildings[i];
  const coin = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.095, 8, 18), coinMaterial);
  coin.position.set(building.x + (i % 2 ? 1.8 : -1.7), building.top + 1.45, building.z);
  coin.castShadow = true;
  scene.add(coin);
  collectibles.push({ mesh: coin, collected: false, phase: i * 0.83, homeY: coin.position.y });
}

const finish = new THREE.Group();
const gold = new THREE.MeshStandardMaterial({ color: 0xd4f36c, emissive: 0x637b1d, emissiveIntensity: 0.38, metalness: 0.25, roughness: 0.45 });
const finishPostGeometry = new THREE.BoxGeometry(0.22, 3.7, 0.25);
const finishLeft = new THREE.Mesh(finishPostGeometry, gold);
const finishRight = new THREE.Mesh(finishPostGeometry, gold);
const finishTop = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.22, 0.25), gold);
finishLeft.position.set(-1.5, 1.85, 0);
finishRight.position.set(1.5, 1.85, 0);
finishTop.position.set(0, 3.7, 0);
finish.add(finishLeft, finishRight, finishTop);
finish.position.set(route[route.length - 1].x, route[route.length - 1].h - 0.05, route[route.length - 1].z - 4.5);
finish.traverse((object) => { if (object.isMesh) object.castShadow = true; });
scene.add(finish);

const cameraTarget = new THREE.Vector3();
const desiredCamera = new THREE.Vector3();
const clock = new THREE.Clock();
let toastTimeout;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('is-visible');
  window.clearTimeout(toastTimeout);
  toastTimeout = window.setTimeout(() => toast.classList.remove('is-visible'), 1900);
}

function startRagdoll(dt) {
  const up = new THREE.Vector3(0, 1, 0);
  for (const node of Object.values(ragdollNodes)) {
    const offset = node.offset.clone().applyAxisAngle(up, player.rotation.y);
    node.position.set(state.x, state.y, state.z).add(offset);
    const limbImpulse = node.name === 'chest' || node.name === 'pelvis' ? 0.6 : 2.3;
    const velocity = new THREE.Vector3(
      state.vx + (Math.random() - 0.5) * limbImpulse,
      state.vy + Math.random() * limbImpulse,
      state.vz + (Math.random() - 0.5) * limbImpulse
    );
    node.previous.copy(node.position).addScaledVector(velocity, -dt);
  }
  player.visible = false;
  ragdollGroup.visible = true;
  state.ragdollActive = true;
  state.ragdollTimer = 2.2;
}

function settleRagdollNode(node) {
  const groundHeight = -0.5 + node.radius;
  if (node.position.y < groundHeight) {
    const speedX = node.position.x - node.previous.x;
    const speedZ = node.position.z - node.previous.z;
    node.position.y = groundHeight;
    node.previous.y = groundHeight;
    node.previous.x = node.position.x - speedX * 0.76;
    node.previous.z = node.position.z - speedZ * 0.76;
  }

  for (const building of routeBuildings) {
    const crossedRoof = node.previous.y >= building.top + node.radius
      && node.position.y < building.top + node.radius;
    if (crossedRoof && isInside(building, node.position.x, node.position.z)) {
      node.position.y = building.top + node.radius;
      node.previous.y = node.position.y;
    }
  }
}

function updateRagdoll(dt) {
  for (const node of Object.values(ragdollNodes)) {
    const velocity = node.position.clone().sub(node.previous).multiplyScalar(0.985);
    node.previous.copy(node.position);
    node.position.add(velocity);
    node.position.y -= 19 * dt * dt;
  }

  for (let iteration = 0; iteration < 6; iteration += 1) {
    for (const link of ragdollLinks) {
      const start = ragdollNodes[link.start];
      const end = ragdollNodes[link.end];
      const offset = end.position.clone().sub(start.position);
      const distance = offset.length();
      if (distance === 0) continue;
      const correction = offset.multiplyScalar((distance - link.distance) / distance * 0.5);
      start.position.add(correction);
      end.position.sub(correction);
    }
    for (const node of Object.values(ragdollNodes)) settleRagdollNode(node);
  }

  for (const node of Object.values(ragdollNodes)) {
    node.mesh.position.copy(node.position);
  }
  const up = new THREE.Vector3(0, 1, 0);
  for (const link of ragdollLinks) {
    const start = ragdollNodes[link.start].position;
    const end = ragdollNodes[link.end].position;
    const direction = end.clone().sub(start);
    const length = direction.length();
    link.mesh.position.copy(start).add(end).multiplyScalar(0.5);
    link.mesh.quaternion.setFromUnitVectors(up, direction.normalize());
    link.mesh.scale.y = length / (1 + 2 * link.radius);
  }

  const pelvis = ragdollNodes.pelvis.position;
  state.x = pelvis.x;
  state.y = pelvis.y - ragdollNodes.pelvis.offset.y;
  state.z = pelvis.z;
}

function completeLevel() {
  if (state.finished) return;
  state.finished = true;
  state.vx = 0;
  state.vz = 0;
  state.vy = 0;
  state.climbing = false;
  state.climbTarget = null;
  keys.clear();

  state.victories += 1;
  const saved = saveVictoryCount(state.victories);
  applySkin(state.victories);
  victoryBadgeLabel.textContent = `გამარჯვების ნიშანი #${state.victories}`;
  victoryTotal.textContent = String(state.victories);
  saveWarning.classList.toggle('is-visible', !saved);
  victoryScreen.classList.remove('is-hidden');
}

function replayLevel() {
  state.x = startRoof.x;
  state.z = startRoof.z + 3;
  state.y = startRoof.top;
  state.vx = 0;
  state.vz = 0;
  state.vy = 0;
  state.grounded = true;
  state.climbing = false;
  state.finished = false;
  state.started = true;
  state.coins = 0;
  state.checkpoint = 0;
  state.lastLanding = 0;
  state.coyoteTime = 0;
  state.jumpBuffer = 0;
  state.climbTarget = null;
  keys.clear();

  for (const collectible of collectibles) {
    collectible.collected = false;
    collectible.mesh.visible = true;
    collectible.mesh.position.y = collectible.homeY;
  }
  coinCount.textContent = '00';
  checkpointLabel.textContent = 'სახურავი 01';
  progressFill.style.width = '8%';
  progressLabel.textContent = `01 / ${route.length}`;
  heightLabel.textContent = `${Math.max(0, Math.round(state.y))} მ`;
  player.position.set(state.x, state.y, state.z);
  victoryScreen.classList.add('is-hidden');
  showToast('ახალი სკინი აღჭურვილია!');
}

function resize() {
  const width = window.innerWidth;
  const height = window.innerHeight;
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height, false);
}
window.addEventListener('resize', resize);
resize();

function isInside(building, x, z, margin = 0) {
  return x >= building.x - building.w / 2 - margin
    && x <= building.x + building.w / 2 + margin
    && z >= building.z - building.d / 2 - margin
    && z <= building.z + building.d / 2 + margin;
}

function canOccupy(x, z, feetY) {
  const radius = 0.36;
  const playerTop = feetY + 1.9;
  return !routeBuildings.some((building) => {
    const overlapsWallHeight = feetY < building.top - 0.04 && playerTop > 0;
    const overlapsWallFootprint = x + radius > building.x - building.w / 2
      && x - radius < building.x + building.w / 2
      && z + radius > building.z - building.d / 2
      && z - radius < building.z + building.d / 2;
    return overlapsWallHeight && overlapsWallFootprint;
  });
}

function findClimbTarget() {
  let candidate = null;
  let candidateDistance = Infinity;
  for (const building of routeBuildings) {
    const buildingIndex = routeBuildings.indexOf(building);
    if (buildingIndex < state.lastLanding || (buildingIndex === state.lastLanding && !isInside(building, state.x, state.z))) continue;
    if (building.top <= state.y + 0.38 || building.top - state.y > 8) continue;
    if (!isInside(building, state.x, state.z, 8)) continue;
    const nearestX = THREE.MathUtils.clamp(state.x, building.x - building.w / 2 + 0.5, building.x + building.w / 2 - 0.5);
    const nearestZ = THREE.MathUtils.clamp(state.z, building.z - building.d / 2 + 0.5, building.z + building.d / 2 - 0.5);
    const distance = Math.hypot(nearestX - state.x, nearestZ - state.z);
    if (distance < candidateDistance) {
      candidate = { building, x: nearestX, z: nearestZ };
      candidateDistance = distance;
    }
  }
  return candidate;
}

function respawn() {
  const checkpoint = routeBuildings[state.checkpoint];
  state.x = checkpoint.x;
  state.z = checkpoint.z + checkpoint.d * 0.27;
  state.y = checkpoint.top;
  state.vx = 0;
  state.vz = 0;
  state.vy = 0;
  state.grounded = true;
  state.climbing = false;
  state.climbTarget = null;
  state.coyoteTime = 0;
  state.jumpBuffer = 0;
  state.ragdollActive = false;
  state.ragdollTimer = 0;
  ragdollGroup.visible = false;
  player.visible = true;
  keys.clear();
  player.position.set(state.x, state.y, state.z);
  showToast('სახურავზე დაბრუნდი — სცადე კიდევ!');
}

function update(dt, time) {
  for (const coin of collectibles) {
    if (!coin.collected) {
      coin.mesh.rotation.y += dt * 1.7;
      coin.mesh.position.y += Math.sin(time * 2.2 + coin.phase) * 0.0025;
      if (state.started && !state.finished && Math.hypot(state.x - coin.mesh.position.x, state.z - coin.mesh.position.z) < 1.05
          && Math.abs(state.y + 1.1 - coin.mesh.position.y) < 2) {
        coin.collected = true;
        coin.mesh.visible = false;
        state.coins += 1;
        coinCount.textContent = String(state.coins).padStart(2, '0');
        showToast('ნიშანი შეგროვებულია!  +1');
      }
    }
  }

  if (state.started && !state.finished && !state.ragdollActive && !state.grounded && state.y < 0.65) {
    startRagdoll(dt);
  }

  if (state.ragdollActive) {
    updateRagdoll(dt);
    state.ragdollTimer -= dt;
    if (state.ragdollTimer <= 0) respawn();
  } else if (state.started && !state.finished) {
    state.jumpBuffer = Math.max(0, state.jumpBuffer - dt);
    state.coyoteTime = state.grounded ? 0.14 : Math.max(0, state.coyoteTime - dt);
    const forward = Number(keys.has('w') || keys.has('arrowup')) - Number(keys.has('s') || keys.has('arrowdown'));
    const sideways = Number(keys.has('d') || keys.has('arrowright')) - Number(keys.has('a') || keys.has('arrowleft'));
    const speed = forward < 0 ? 4.4 : 9.2;
    const targetVx = sideways * 6.2;
    const targetVz = -forward * speed;
    const accel = state.grounded ? 30 : 14;
    state.vx = THREE.MathUtils.damp(state.vx, targetVx, accel, dt);
    state.vz = THREE.MathUtils.damp(state.vz, targetVz, accel, dt);
    const hasInput = Math.abs(forward) + Math.abs(sideways) > 0.05;

    const climbTarget = findClimbTarget();
    if (!state.climbing && keys.has('c') && climbTarget) {
      state.climbing = true;
      state.climbTarget = climbTarget;
    }
    climbHint.classList.toggle('is-visible', Boolean(climbTarget));
    jumpHint.classList.toggle('is-visible', state.grounded && hasInput);

    if (state.climbing && state.climbTarget) {
      const activeClimbTarget = state.climbTarget;
      state.grounded = false;
      state.vy = 0;
      state.vx = 0;
      state.vz = 0;
      const offsetX = activeClimbTarget.x - state.x;
      const offsetZ = activeClimbTarget.z - state.z;
      const climbDistance = Math.hypot(offsetX, offsetZ);
      const approachDistance = Math.min(climbDistance, 6.5 * dt);
      if (climbDistance > 0) {
        state.x += offsetX / climbDistance * approachDistance;
        state.z += offsetZ / climbDistance * approachDistance;
      }
      if (climbDistance < 0.24) {
        state.y = Math.min(activeClimbTarget.building.top, state.y + 4.3 * dt);
      }
      if (state.y >= activeClimbTarget.building.top - 0.01) {
        state.y = activeClimbTarget.building.top;
        state.grounded = true;
        state.climbing = false;
        state.climbTarget = null;
        const climbedIndex = routeBuildings.indexOf(activeClimbTarget.building);
        state.lastLanding = climbedIndex;
        if (climbedIndex > state.checkpoint && climbedIndex % 3 === 0) {
          state.checkpoint = climbedIndex;
          checkpointLabel.textContent = `სახურავი ${String(climbedIndex + 1).padStart(2, '0')}`;
          showToast('საკონტროლო წერტილი განახლდა');
        } else {
          showToast('აცოცდი სახურავზე!');
        }
      }
    } else {
      if (state.jumpBuffer > 0 && (state.grounded || state.coyoteTime > 0)) {
        state.vy = 9.8;
        state.grounded = false;
        state.coyoteTime = 0;
        state.jumpBuffer = 0;
      }
      const oldY = state.y;
      if (!state.grounded) {
        state.vy -= 23 * dt;
        state.y += state.vy * dt;
      }
      const nextX = state.x + state.vx * dt;
      if (canOccupy(nextX, state.z, state.y)) {
        state.x = nextX;
      } else {
        state.vx = 0;
      }
      const nextZ = state.z + state.vz * dt;
      if (canOccupy(state.x, nextZ, state.y)) {
        state.z = nextZ;
      } else {
        state.vz = 0;
      }

      if (state.grounded && !routeBuildings.some((building) => Math.abs(building.top - state.y) < 0.15 && isInside(building, state.x, state.z, -0.28))) {
        state.grounded = false;
        state.vy = 0;
      }

      if (!state.grounded && state.vy <= 0) {
        let landedOn = null;
        for (const building of routeBuildings) {
          if (oldY >= building.top - 0.08 && state.y <= building.top && isInside(building, state.x, state.z, -0.28)) {
            if (!landedOn || building.top > landedOn.top) landedOn = building;
          }
        }
        if (landedOn) {
          state.y = landedOn.top;
          state.vy = 0;
          state.grounded = true;
          const landedIndex = routeBuildings.indexOf(landedOn);
          if (landedIndex > state.checkpoint && landedIndex % 3 === 0) {
            state.checkpoint = landedIndex;
            checkpointLabel.textContent = `სახურავი ${String(landedIndex + 1).padStart(2, '0')}`;
            showToast('საკონტროლო წერტილი განახლდა');
          }
          if (landedIndex >= 0) state.lastLanding = landedIndex;
        }
      }
    }

    if (state.y < -8) respawn();
    const finalRoof = routeBuildings[routeBuildings.length - 1];
    if (state.z < finish.position.z && Math.abs(state.x - finish.position.x) < 2
        && state.y >= finalRoof.top - 0.2 && state.y <= finalRoof.top + 4.2) {
      completeLevel();
    }
  } else {
    climbHint.classList.remove('is-visible');
    jumpHint.classList.remove('is-visible');
  }

  player.position.set(state.x, state.y, state.z);
  const moving = Math.hypot(state.vx, state.vz) > 0.8;
  player.rotation.y = THREE.MathUtils.damp(player.rotation.y, Math.atan2(-state.vx, -state.vz || 0.001), 10, dt);
  const stride = moving && state.grounded ? Math.sin(time * 13) * 0.52 : 0;
  leftLeg.rotation.x = stride;
  rightLeg.rotation.x = -stride;
  leftArm.rotation.x = -stride * 0.8;
  rightArm.rotation.x = stride * 0.8;
  player.position.y += moving && state.grounded ? Math.abs(Math.sin(time * 13)) * 0.035 : 0;

  cameraTarget.set(state.x, state.y + 1.15, state.z - 1.8);
  desiredCamera.set(state.x + 0.5, state.y + 5.4, state.z + 10.5);
  camera.position.lerp(desiredCamera, 1 - Math.exp(-3.2 * dt));
  camera.lookAt(cameraTarget);

  const reached = Math.max(0, Math.min(route.length, state.lastLanding + 1));
  progressFill.style.width = `${Math.max(8, reached / route.length * 100)}%`;
  progressLabel.textContent = `${String(Math.min(route.length, reached)).padStart(2, '0')} / ${route.length}`;
  heightLabel.textContent = `${Math.max(0, Math.round(state.y))} მ`;
}

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.04);
  update(dt, clock.elapsedTime);
  renderer.render(scene, camera);
}
animate();

function normalizeKey(key) {
  return key.toLowerCase();
}

window.addEventListener('keydown', (event) => {
  const key = normalizeKey(event.key);
  if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) event.preventDefault();
  if (key === ' ' && !keys.has(' ')) state.jumpBuffer = 0.14;
  keys.add(key);
});
window.addEventListener('keyup', (event) => {
  keys.delete(normalizeKey(event.key));
});
window.addEventListener('blur', () => keys.clear());

document.querySelectorAll('.touch-controls button').forEach((button) => {
  const key = button.dataset.key;
  const release = (event) => {
    event.preventDefault();
    keys.delete(key);
  };
  button.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    if (key === ' ') state.jumpBuffer = 0.14;
    keys.add(key);
    button.setPointerCapture(event.pointerId);
  });
  button.addEventListener('pointerup', release);
  button.addEventListener('pointercancel', release);
  button.addEventListener('lostpointercapture', release);
});

startButton.addEventListener('click', () => {
  state.started = true;
  startScreen.classList.add('is-hidden');
  showToast('W-ით დაიწყე სირბილი');
});

replayButton.addEventListener('click', replayLevel);
