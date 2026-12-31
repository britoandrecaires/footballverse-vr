import { lightExhibitModel } from '../components/exhibit-lighting.js';
import { loadExhibitModel } from '../components/exhibit-model.js';
import { trophyCases } from '../config/museum-layout.js';
import { trophyModels } from '../config/trophy-models.js';
import { trophyData } from '../data/trophies.js';
import { add, box, finishes, label } from './architecture.js';
import { trim } from './interior-architecture.js';
import { buildTrophyArchitecture } from './trophy-architecture.js';

export function buildTrophies(parent, room) {
  const bays = trophyCases.filter(({ x }) => x > 0).map(({ z }) => z);
  return buildTrophyArchitecture(parent, room, bays);
}

const gold = 'color: #C5A361; metalness: 0.43; roughness: 0.32';
const silver = 'color: #CDD5DB; metalness: 0.35; roughness: 0.32';
const glass = 'shader: flat; color: #E0E6E4; opacity: 0.055; transparent: true; depthWrite: false; side: front';
const cabinetRim = 'color: #A69678; roughness: 0.53; metalness: 0.31; emissive: #E1B777; emissiveIntensity: 0';
const plaqueInk = '#F9F1DF';
const plaqueLines = {
  'club-world-cup': 'FIFA CLUB\nWORLD CUP',
  libertadores: 'COPA\nLIBERTADORES',
  sudamericana: 'COPA\nSUDAMERICANA',
  recopa: 'RECOPA\nSUDAMERICANA',
};

const modelLoadReach = 4.9;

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
  const plaque = add(cabinet, 'a-entity', {
    id: `trophy-plaque-${id}`, position: `0 0.51 ${frontZ}`, 'aria-label': name,
  });
  trim(plaque, [[0, 0, 0, width - 0.18, 0.37, 0.036]], 'caseStone');

  const textWidth = width - 0.28;
  const title = plaqueLines[id] ?? name.toUpperCase();
  const lines = title.split('\n');
  if (lines.length === 1) trim(plaque, [[0, -0.157, 0.017, 0.33, 0.014, 0.016]], 'champagne');
  const longest = Math.max(...lines.map((line) => line.length));
  const letterCount = lines.length > 1 ? longest + 4 : Math.max(12, longest);
  const atlasTitle = title.replace('Ã', 'A');
  const titleY = lines.length > 1 ? 0.042 : 0.015;
  label(plaque, atlasTitle, `0 ${titleY} 0.024`, textWidth, letterCount, plaqueInk);
  if (atlasTitle !== title) {
    // The local Exo 2 atlas is ASCII. Use its own tilde above the A in BRASILEIRÃO.
    label(plaque, '~', '0.394 0.113 0.026', 0.095, 1, plaqueInk);
  }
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
  const coverUnderside = coverY - coverHeight / 2;
  const glassInset = 0.036;
  trim(cabinet, [
    [0, 0.074, 0, width - 0.165, 0.148, depth - 0.165],
    [0, shelfY, 0, width - 0.065, shelfHeight, depth - 0.065],
  ], 'caseStone');
  trim(cabinet, [[0, 0.457, 0, width - 0.035, 0.65, depth - 0.035]], 'ivory');
  const rim = box(cabinet, '0 0.79 0', [width, 0.032, depth], cabinetRim);
  // Keep the original internal ceiling. The equipment housing is set back
  // from the slender fascia so it is less prominent from the visitor's aisle.
  const fasciaHeight = 0.024;
  const housingHeight = coverHeight - fasciaHeight;
  trim(cabinet, [
    [0, coverUnderside + fasciaHeight / 2, 0, width, fasciaHeight, depth],
    [0, coverUnderside + fasciaHeight + housingHeight / 2, 0, width - 0.24, housingHeight, depth - 0.24],
  ], 'champagne');
  trim(cabinet, [-1, 1].map((side) =>
    [0, coverUnderside - 0.003, side * (halfDepth - 0.11), width - 0.20, 0.009, 0.024]),
  'shader: flat; color: #F7E5CB');

  const profiles = [];
  for (const side of [-1, 1]) {
    const glassX = side * (halfWidth - glassInset);
    const glassZ = side * (halfDepth - glassInset);
    add(cabinet, 'a-plane', {
      position: `0 1.46 ${glassZ}`, rotation: `0 ${side < 0 ? 180 : 0} 0`,
      width: width - 0.07, height: 1.23, material: glass,
    });
    add(cabinet, 'a-plane', {
      position: `${glassX} 1.46 0`, rotation: `0 ${side * 90} 0`,
      width: depth - 0.07, height: 1.23, material: glass,
    });
    for (const end of [-1, 1]) {
      profiles.push([glassX, 1.46, end * glassZ, 0.025, 1.25, 0.025]);
    }
  }
  trim(cabinet, profiles, 'champagne');

  buildTrophyPlaque(cabinet, data, width, halfDepth - 0.024);

  const mountY = 0.89;
  const mount = add(cabinet, 'a-entity', { position: `0 ${mountY} 0` });
  const sculpture = add(mount, 'a-entity', { visible: true });
  sculptures[id](sculpture);
  add(cabinet, 'a-entity', {
    position: '0 2.034 0.335',
    rotation: '-63 0 0',
    light: 'type: spot; color: #FFF4E6; intensity: 2.15; angle: 31; penumbra: 0.78; distance: 1.85; decay: 2',
  });

  const resource = trophyModels[id];
  // Keep a margin from the glass, corner posts and top of the case.
  const inset = glassInset + 0.05;
  const bounds = {
    min: [-halfWidth + inset, shelfY + shelfHeight / 2 - mountY, -halfDepth + inset],
    max: [halfWidth - inset, coverUnderside - mountY - 0.05, halfDepth - inset],
  };
  const loadModel = resource?.state === 'ready' && resource.src ? () => {
    loadExhibitModel(mount, sculpture, resource, bounds, lightExhibitModel);
  } : null;

  return {
    data,
    spaceId: room.id,
    touchLabel: 'Explorar troféu',
    x: room.origin.x + x,
    z: room.origin.z + z,
    loadModel,
    setHighlighted: (active) => rim.setAttribute('material', 'emissiveIntensity', active ? 0.65 : 0),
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
