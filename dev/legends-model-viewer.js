import { models } from './legends-models.js';
import { disposeModel, inspectGlb } from './legends-glb.js';

const byId = (id) => document.getElementById(id);
const scene = document.querySelector('a-scene');
const viewport = document.querySelector('.viewport');
const mount = byId('mount');
const camera = byId('preview-camera');
const input = byId('files');
const selector = byId('models');
const status = byId('status');
const clips = byId('clips');
const filesByName = new Map();
const number = new Intl.NumberFormat('pt-PT', { maximumSignificantDigits: 4 });
const integer = new Intl.NumberFormat('pt-PT');

const { THREE } = window.AFRAME;
const origin = new THREE.Vector3();
const up = new THREE.Vector3(0, 1, 0);
const direction = new THREE.Vector3();
const right = new THREE.Vector3();
const axesUp = new THREE.Vector3();
let preview;
let mixer;
let requested;
let busy = false;
let yaw = 0;
let pitch = 0;
let zoom = 1;

window.AFRAME.registerComponent('preview-animation', {
  tick(_time, delta) {
    mixer?.update(Math.min(delta, 100) / 1000);
  },
});
mount.setAttribute('preview-animation', '');

function updateCamera() {
  if (!preview) return;
  const { center, corners } = preview.motionFrame ?? preview.frame;
  direction.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
  right.crossVectors(up, direction).normalize();
  axesUp.crossVectors(direction, right);
  const vertical = Math.tan(THREE.MathUtils.degToRad(camera.components.camera.data.fov / 2));
  const horizontal = vertical * viewport.clientWidth / Math.max(viewport.clientHeight, 1);
  const distance = Math.max(...corners.map((point) => point.dot(direction) +
    Math.max(Math.abs(point.dot(right)) / horizontal, Math.abs(point.dot(axesUp)) / vertical)));
  camera.object3D.position.copy(direction).multiplyScalar(Math.max(0.35, distance * zoom * 1.15)).add(center);
  camera.getObject3D('camera').lookAt(center);
}

function preset(angle) {
  yaw = THREE.MathUtils.degToRad(angle);
  pitch = 0;
  zoom = 1;
  updateCamera();
}

function resetMotion() {
  if (!mixer) return;
  mixer.stopAllAction();
  mixer.uncacheRoot(preview.root);
  mixer = undefined;
  preview.motionFrame = undefined;
  updateCamera();
}

function clearPreview() {
  if (preview) {
    resetMotion();
    preview.entity.remove();
    disposeModel(preview.root);
    preview = undefined;
  }
  byId('empty-view').hidden = false;
  byId('view-controls').disabled = true;
  byId('motion').disabled = true;
  clips.replaceChildren(new Option('Sem animações'));
  byId('dimensions').textContent = '—';
  byId('triangles').textContent = '—';
  delete mount.dataset.model;
}

function makeFrame(size, center = origin) {
  const half = size.clone().multiplyScalar(0.5);
  const corners = [-1, 1].flatMap((x) => [-1, 1].flatMap((y) => [-1, 1].map((z) =>
    new THREE.Vector3(x * half.x, y * half.y, z * half.z))));
  return { center, corners };
}

function measure(root) {
  root.updateWorldMatrix(true, true);
  const bounds = new THREE.Box3().setFromObject(root, true);
  const size = bounds.getSize(new THREE.Vector3());
  const largest = Math.max(size.x, size.y, size.z);
  if (!Number.isFinite(largest) || largest <= 0) throw new Error('O GLB não tem geometria visível.');
  const center = bounds.getCenter(new THREE.Vector3());
  const scale = 2 / largest;
  const frame = makeFrame(size.clone().multiplyScalar(scale));
  let triangles = 0;
  root.traverse(({ isMesh, geometry, count = 1 }) => {
    if (isMesh) triangles += (geometry.index?.count ?? geometry.attributes.position.count) / 3 * count;
  });
  return { size, center, scale, frame, triangles };
}

async function loadModel(file) {
  const { blob, approximate } = await inspectGlb(file);
  const url = URL.createObjectURL(blob);
  const entity = document.createElement('a-entity');
  entity.setAttribute('visible', false);
  let root;
  try {
    root = await new Promise((resolve, reject) => {
      entity.addEventListener('model-loaded', (event) => resolve(event.detail.model), { once: true });
      entity.addEventListener('model-error', () => reject(new Error('O A-Frame não conseguiu abrir o GLB.')), { once: true });
      entity.setAttribute('gltf-model', `url(${url})`);
      mount.append(entity);
    });
    const dimensions = measure(root);
    entity.object3D.scale.setScalar(dimensions.scale);
    entity.object3D.position.copy(dimensions.center).multiplyScalar(-dimensions.scale);
    return { entity, root, ...dimensions, clipFrames: new Map(), approximate };
  } catch (error) {
    entity.remove();
    if (root) disposeModel(root);
    throw error;
  } finally {
    URL.revokeObjectURL(url);
  }
}

function showPreview(model, file) {
  preview = model;
  preset(0);
  model.entity.setAttribute('visible', true);
  mount.dataset.model = file.name;
  byId('empty-view').hidden = true;
  byId('view-controls').disabled = false;
  byId('dimensions').textContent = model.size.toArray().map((value) => number.format(value)).join(' × ') + ' u.';
  byId('triangles').textContent = integer.format(model.triangles);
  const animations = model.root.animations;
  if (animations.length) {
    clips.replaceChildren(...animations.map((animation, index) =>
      new Option(`${animation.name || 'Animação ' + (index + 1)} · ${number.format(animation.duration)} s`, index)));
  }
  byId('motion').disabled = !animations.some(({ duration }) => duration > 0);
  byId('play').disabled = !(animations[0]?.duration > 0);
  status.textContent = model.approximate
    ? 'Modelo carregado. Acabamento especular aproximado nesta pré-visualização.'
    : 'Modelo carregado.';
}

async function showSelection() {
  requested = filesByName.get(selector.value);
  if (busy) return;

  busy = true;
  try {
    while (requested) {
      const file = requested;
      requested = undefined;
      clearPreview();
      byId('empty-view').textContent = 'A carregar a figura…';
      status.textContent = `A carregar ${file.name}…`;
      try {
        const model = await loadModel(file);
        if (selector.value === file.name && !requested) {
          showPreview(model, file);
        } else {
          model.entity.remove();
          disposeModel(model.root);
        }
      } catch (error) {
        if (selector.value === file.name) {
          byId('empty-view').textContent = 'Pré-visualização indisponível.';
          status.textContent = error.message;
        }
      }
    }
  } finally {
    busy = false;
  }
  if (!filesByName.has(selector.value)) {
    clearPreview();
    byId('empty-view').textContent = 'Seleciona o GLB local correspondente.';
    status.textContent = 'Ficheiro por selecionar.';
  }
}

for (const { file, label } of models) selector.add(new Option(label, file));
input.addEventListener('change', () => {
  for (const file of input.files) {
    if (models.some((entry) => entry.file === file.name)) filesByName.set(file.name, file);
  }
  if (!filesByName.has(selector.value) && filesByName.size) {
    selector.value = filesByName.keys().next().value;
  }
  showSelection();
});
selector.addEventListener('change', showSelection);
byId('view-controls').addEventListener('click', ({ target }) => {
  if (target.dataset.view) preset(Number(target.dataset.view));
  if (target.dataset.orbit) {
    yaw += THREE.MathUtils.degToRad(Number(target.dataset.orbit));
    updateCamera();
  }
  if (target.dataset.zoom) adjustZoom(Number(target.dataset.zoom));
});

function adjustZoom(factor) {
  zoom = THREE.MathUtils.clamp(zoom * factor, 0.4, 3.5);
  updateCamera();
}

function connectOrbit(canvas) {
  let drag;
  canvas.addEventListener('pointerdown', (event) => {
    if (!preview || drag || event.button !== 0) return;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY };
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', (event) => {
    if (drag?.id !== event.pointerId) return;
    yaw -= (event.clientX - drag.x) * 0.008;
    pitch = THREE.MathUtils.clamp(pitch + (event.clientY - drag.y) * 0.008, -1.35, 1.35);
    drag.x = event.clientX;
    drag.y = event.clientY;
    updateCamera();
  });
  canvas.addEventListener('lostpointercapture', () => { drag = undefined; });
  canvas.addEventListener('wheel', (event) => {
    if (!preview) return;
    event.preventDefault();
    adjustZoom(event.deltaY < 0 ? 0.89 : 1.12);
  }, { passive: false });
}

clips.addEventListener('change', () => {
  resetMotion();
  byId('play').disabled = !(preview?.root.animations[Number(clips.value)]?.duration > 0);
});
byId('play').addEventListener('click', () => {
  const clip = preview?.root.animations[Number(clips.value)];
  if (!(clip?.duration > 0)) return;
  resetMotion();
  mixer = new THREE.AnimationMixer(preview.root);
  const action = mixer.clipAction(clip).setLoop(THREE.LoopOnce, 1);
  action.clampWhenFinished = true;
  if (!preview.clipFrames.has(clip)) {
    // Sample the motion once to frame the player and any animated props.
    const bounds = new THREE.Box3();
    const sample = new THREE.Box3();
    action.play();
    for (let frame = 0; frame <= 14; frame++) {
      mixer.setTime(clip.duration * frame / 14);
      preview.root.updateWorldMatrix(true, true);
      bounds.union(sample.setFromObject(preview.root, true));
    }
    action.stop();
    bounds.expandByScalar(0.18);
    preview.clipFrames.set(clip, makeFrame(bounds.getSize(new THREE.Vector3()), bounds.getCenter(new THREE.Vector3())));
  }
  preview.motionFrame = preview.clipFrames.get(clip);
  zoom = 1;
  updateCamera();
  action.reset().play();
});
byId('stop').addEventListener('click', resetMotion);
const ready = () => {
  scene.setAttribute('xr-mode-ui', 'enabled', false);
  connectOrbit(scene.canvas);
  new ResizeObserver(updateCamera).observe(viewport);
  showSelection();
};
if (scene.renderStarted) ready();
else scene.addEventListener('renderstart', ready, { once: true });
