import { loadExhibitModel } from '../components/exhibit-model.js';
import { trophyModels } from '../config/trophy-models.js';
import { trophyData } from '../data/trophies.js';
import { add, box, finishes, label } from './architecture.js';
import { buildGallery } from './gallery.js';

export function buildTrophies(parent, room) {
  const bays = 3;
  const gallery = buildGallery(parent, room, {
    wallPanel: 'color: #343029; roughness: 0.8',
    accent: 'shader: flat; color: #9F8150',
    bays,
    title: 'TROPHY ROOM',
    titleWidth: 5.85,
    ambientIntensity: 1.86,
  });
  const wallFace = -room.depth / 2 + 0.27;
  label(gallery, 'THE GREATEST TROPHIES IN FOOTBALL', `0 2.43 ${wallFace}`, 5.65, 46, '#E7CA9D');
  box(gallery, `0 2.76 ${wallFace}`, [0.7, 0.016, 0.014], finishes.inlay);
  buildWallInlays(gallery, room, bays);
  for (const x of [-1.46, 1.46]) {
    box(gallery, `${x} 0.005 -1.05`, [0.026, 0.01, 9.4], finishes.inlay);
  }
  return gallery;
}

function buildWallInlays(gallery, { width, depth }, bays) {
  const bayDepth = (depth - 2) / bays;
  const panelWidth = bayDepth - 0.76;
  const panelFinish = 'color: #403B33; roughness: 0.86';
  const trimFinish = 'color: #625744; roughness: 0.67; metalness: 0.12';
  // The added relief sits just in front of the existing wall panels.
  for (const side of [-1, 1]) {
    const panelX = side * (width / 2 - 0.217);
    const trimX = side * (width / 2 - 0.243);
    for (let bay = 0; bay < bays; bay += 1) {
      const z = -depth / 2 + 1 + bayDepth * (bay + 0.5);
      box(gallery, `${panelX} 2.1 ${z}`, [0.036, 2.33, panelWidth], panelFinish);
      for (const edge of [-1, 1]) {
        const trimZ = z + edge * (panelWidth / 2 - 0.14);
        box(gallery, `${trimX} 2.1 ${trimZ}`, [0.016, 1.99, 0.018], trimFinish);
      }
      box(gallery, `${trimX} 3.08 ${z}`, [0.016, 0.022, 0.52], finishes.inlay);
    }
  }
}

const gold = 'color: #C5A361; metalness: 0.43; roughness: 0.32';
const silver = 'color: #CDD5DB; metalness: 0.35; roughness: 0.32';
const glass = 'shader: flat; color: #A4C1CD; opacity: 0.1; transparent: true; depthWrite: false; side: double';
const modelLoadReach = 4.9;
let trophyReflection;

function createTrophyReflection() {
  const { CanvasTexture, EquirectangularReflectionMapping, SRGBColorSpace } = window.AFRAME.THREE;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const paint = canvas.getContext('2d');
  const roomLight = paint.createLinearGradient(0, 0, 0, canvas.height);
  roomLight.addColorStop(0, '#C7C4BE');
  roomLight.addColorStop(0.55, '#908E89');
  roomLight.addColorStop(1, '#393836');
  paint.fillStyle = roomLight;
  paint.fillRect(0, 0, canvas.width, canvas.height);

  // Soft studio reflections shared by the six display models.
  for (const [x, y, radius] of [[62, 42, 48], [177, 52, 33]]) {
    const panel = paint.createRadialGradient(x, y, 4, x, y, radius);
    panel.addColorStop(0, '#FFF5E3');
    panel.addColorStop(1, '#FFF5E300');
    paint.fillStyle = panel;
    paint.fillRect(0, 0, canvas.width, canvas.height);
  }

  const reflection = new CanvasTexture(canvas, EquirectangularReflectionMapping);
  reflection.colorSpace = SRGBColorSpace;
  return reflection;
}

function lightTrophyModel(model) {
  trophyReflection ??= createTrophyReflection();
  model.traverse(({ material }) => {
    for (const surface of Array.isArray(material) ? material : [material]) {
      if (!surface?.isMeshStandardMaterial || surface.envMap === trophyReflection) continue;
      surface.envMap = trophyReflection;
      surface.envMapIntensity = 0.9;
      surface.needsUpdate = true;
    }
  });
}

function taperedPiece(parent, y, height, bottom, top, material) {
  add(parent, 'a-cone', {
    position: `0 ${y} 0`, height, 'radius-bottom': bottom, 'radius-top': top,
    'segments-radial': 24, material,
  });
}

function globe(parent, y, radius, material) {
  add(parent, 'a-sphere', {
    position: `0 ${y} 0`, radius, 'segments-height': 12, 'segments-width': 20, material,
  });
}

const sculptures = {
  'world-cup'(parent) {
    taperedPiece(parent, 0.1, 0.2, 0.24, 0.17, gold);
    taperedPiece(parent, 0.37, 0.36, 0.15, 0.14, gold);
    for (const side of [-1, 1]) {
      add(parent, 'a-cylinder', {
        position: `${side * 0.12} 0.41 0`, rotation: `0 0 ${side * -20}`,
        radius: 0.067, height: 0.45, 'segments-radial': 12, material: gold,
      });
    }
    globe(parent, 0.72, 0.23, gold);
  },
  'club-world-cup'(parent) {
    taperedPiece(parent, 0.05, 0.1, 0.22, 0.19, finishes.graphite);
    for (const side of [-1, 1]) {
      taperedPiece(add(parent, 'a-entity', {
        position: `${side * 0.08} 0 0`, rotation: `0 0 ${side * -9}`,
      }), 0.43, 0.72, 0.06, 0.035, side < 0 ? silver : gold);
    }
    globe(parent, 0.81, 0.11, gold);
  },
  libertadores(parent) {
    taperedPiece(parent, 0.18, 0.36, 0.18, 0.17, 'color: #4B3027; roughness: 0.74');
    for (const y of [0.09, 0.18, 0.27]) box(parent, `0 ${y} 0.171`, [0.17, 0.04, 0.01], gold);
    taperedPiece(parent, 0.49, 0.26, 0.10, 0.08, silver);
    globe(parent, 0.69, 0.12, silver);
    box(parent, '0 0.84 0', [0.045, 0.075, 0.03], silver);
  },
  sudamericana(parent) {
    taperedPiece(parent, 0.095, 0.19, 0.23, 0.19, finishes.graphite);
    for (const side of [-1, 1]) {
      const brace = box(parent, `${side * 0.113} 0.40 0`, [0.035, 0.43, 0.10], silver);
      brace.setAttribute('rotation', `0 0 ${side * -13}`);
    }
    globe(parent, 0.66, 0.19, silver);
    taperedPiece(parent, 0.66, 0.043, 0.192, 0.192, gold);
  },
  recopa(parent) {
    taperedPiece(parent, 0.08, 0.16, 0.21, 0.19, finishes.graphite);
    taperedPiece(parent, 0.38, 0.44, 0.10, 0.17, gold);
    globe(parent, 0.71, 0.14, gold);
  },
  brasileirao(parent) {
    taperedPiece(parent, 0.06, 0.12, 0.26, 0.23, finishes.graphite);
    taperedPiece(parent, 0.34, 0.44, 0.17, 0.09, silver);
    taperedPiece(parent, 0.59, 0.10, 0.09, 0.19, silver);
    globe(parent, 0.71, 0.14, silver);
  },
};

function buildTrophyPlaque(cabinet, { id, name }, width, frontZ) {
  const plaque = add(cabinet, 'a-entity', { position: `0 0.49 ${frontZ}` });
  box(plaque, '0 0 0', [width - 0.17, 0.42, 0.03], finishes.wall);

  // System fonts render diacritics on the placards without a font request.
  const canvas = document.createElement('canvas');
  canvas.id = `trophy-plaque-${id}`;
  canvas.width = 512;
  canvas.height = 128;
  canvas.hidden = true;
  const ink = canvas.getContext('2d');
  ink.fillStyle = '#17191D';
  ink.fillRect(0, 0, canvas.width, canvas.height);
  ink.fillStyle = '#FFF4E4';
  ink.font = 'bold 43px system-ui, sans-serif';
  ink.textAlign = 'center';
  ink.textBaseline = 'middle';
  ink.fillText(name, canvas.width / 2, canvas.height / 2, canvas.width - 44);
  document.body.append(canvas);

  add(plaque, 'a-plane', {
    position: '0 0 0.017',
    width: width - 0.21,
    height: 0.345,
    material: `shader: flat; src: #${canvas.id}`,
  });
  box(plaque, '0 -0.188 0.016', [0.28, 0.009, 0.006], finishes.inlay);
}

function buildCase(gallery, { id, x, z, width: worldWidth, depth: worldDepth, yaw }, room) {
  const data = trophyData[id];
  const cabinet = add(gallery, 'a-entity', {
    id: `case-${id}`, position: `${x} 0 ${z}`, rotation: `0 ${yaw} 0`,
  });
  const width = worldDepth;
  const depth = worldWidth;
  const halfWidth = width / 2;
  const halfDepth = depth / 2;
  const shelfY = 0.83;
  const shelfHeight = 0.06;
  const coverY = 2.12;
  const coverHeight = 0.085;
  const glassInset = 0.036;
  box(cabinet, '0 0.075 0', [width, 0.15, depth], finishes.steel);
  box(cabinet, '0 0.46 0', [width - 0.04, 0.67, depth - 0.04], finishes.graphite);
  const rim = box(cabinet, '0 0.79 0', [width, 0.038, depth], finishes.brass);
  box(cabinet, `0 ${shelfY} 0`, [width - 0.065, shelfHeight, depth - 0.065], finishes.slate);
  box(cabinet, `0 ${coverY} 0`, [width, coverHeight, depth], finishes.steel);
  box(cabinet, `0 2.071 ${halfDepth - 0.09}`, [width - 0.14, 0.018, 0.03], finishes.whiteLight);

  for (const side of [-1, 1]) {
    const glassX = side * (halfWidth - glassInset);
    const glassZ = side * (halfDepth - glassInset);
    add(cabinet, 'a-plane', {
      position: `0 1.46 ${glassZ}`, width: width - 0.07, height: 1.23, material: glass,
    });
    add(cabinet, 'a-plane', {
      position: `${glassX} 1.46 0`, rotation: '0 90 0', width: depth - 0.07, height: 1.23, material: glass,
    });
    for (const end of [-1, 1]) {
      box(cabinet, `${glassX} 1.46 ${end * glassZ}`, [0.07, 1.25, 0.07], finishes.steel);
    }
  }

  buildTrophyPlaque(cabinet, data, width, halfDepth - 0.006);

  const mountY = 0.89;
  const mount = add(cabinet, 'a-entity', { position: `0 ${mountY} 0` });
  const sculpture = add(mount, 'a-entity', { visible: true });
  sculptures[id](sculpture);
  add(cabinet, 'a-entity', {
    position: '-0.32 1.94 0.36', light: 'type: point; color: #FFF1D8; intensity: 0.9; distance: 1.8; decay: 2',
  });

  const resource = trophyModels[id];
  // Keep a margin from the glass, corner posts and top of the case.
  const inset = glassInset + 0.05;
  const bounds = {
    min: [-halfWidth + inset, shelfY + shelfHeight / 2 - mountY, -halfDepth + inset],
    max: [halfWidth - inset, coverY - coverHeight / 2 - mountY - 0.05, halfDepth - inset],
  };
  const loadModel = resource?.state === 'ready' && resource.src ? () => {
    loadExhibitModel(mount, sculpture, resource, bounds, lightTrophyModel);
  } : null;

  return {
    data,
    spaceId: room.id,
    touchLabel: 'Explorar troféu',
    x: room.origin.x + x,
    z: room.origin.z + z,
    loadModel,
    setHighlighted: (active) => rim.setAttribute('material', active ? finishes.warmLight : finishes.brass),
  };
}

export function buildTrophyCases(gallery, room, cases, camera) {
  const exhibits = cases.map((display) => buildCase(gallery, display, room));
  const pending = new Set(exhibits.filter(({ loadModel }) => loadModel));
  if (!pending.size) return exhibits;

  function loadNearbyModels() {
    if (camera.components['museum-navigation']?.spaceId !== room.id) return;
    const position = camera.object3D.position;
    for (const exhibit of pending) {
      if (Math.hypot(position.x - exhibit.x, position.z - exhibit.z) > modelLoadReach) continue;
      pending.delete(exhibit);
      exhibit.loadModel();
    }
    if (pending.size) return;
    camera.removeEventListener('visitor-moved', loadNearbyModels);
    gallery.removeEventListener('room-entered', loadNearbyModels);
  }

  camera.addEventListener('visitor-moved', loadNearbyModels);
  gallery.addEventListener('room-entered', loadNearbyModels);
  return exhibits;
}
