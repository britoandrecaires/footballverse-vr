import { trophyData } from '../data/trophies.js';
import { add, box, finishes, label } from './architecture.js';
import { buildGallery } from './gallery.js';

export function buildTrophies(parent, room) {
  return buildGallery(parent, room, {
    wallPanel: 'color: #343029; roughness: 0.8',
    accent: 'shader: flat; color: #9F8150',
    bays: 3,
  });
}

const gold = 'color: #C5A361; metalness: 0.43; roughness: 0.32';
const silver = 'color: #CDD5DB; metalness: 0.35; roughness: 0.32';
const glass = 'shader: flat; color: #A4C1CD; opacity: 0.1; transparent: true; depthWrite: false; side: double';

function taperedPiece(parent, y, height, bottom, top, material) {
  add(parent, 'a-cone', {
    position: `0 ${y} 0`, height, 'radius-bottom': bottom, 'radius-top': top,
    'segments-radial': 24, material,
  });
}

function handles(parent, x, y, width, height, material) {
  for (const side of [-1, 1]) {
    add(parent, 'a-torus', {
      position: `${side * x} ${y} 0`, scale: `${width} ${height} 1`, radius: 0.17,
      'radius-tubular': 0.024, 'segments-radial': 8, 'segments-tubular': 20, material,
    });
  }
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
    add(parent, 'a-sphere', {
      position: '0 0.72 0', radius: 0.23, 'segments-height': 12, 'segments-width': 20, material: gold,
    });
  },
  'champions-league'(parent) {
    taperedPiece(parent, 0.07, 0.14, 0.23, 0.18, silver);
    taperedPiece(parent, 0.22, 0.18, 0.14, 0.105, silver);
    taperedPiece(parent, 0.52, 0.43, 0.135, 0.29, silver);
    taperedPiece(parent, 0.744, 0.045, 0.305, 0.305, silver);
    handles(parent, 0.29, 0.60, 0.94, 1.24, silver);
  },
  'european-championship'(parent) {
    taperedPiece(parent, 0.065, 0.13, 0.22, 0.18, silver);
    taperedPiece(parent, 0.18, 0.12, 0.13, 0.10, silver);
    taperedPiece(parent, 0.31, 0.15, 0.1, 0.2, silver);
    taperedPiece(parent, 0.56, 0.35, 0.20, 0.15, silver);
    taperedPiece(parent, 0.77, 0.08, 0.15, 0.2, silver);
    handles(parent, 0.20, 0.57, 0.62, 0.95, silver);
  },
};

function buildCase(gallery, { id, x, z, width, depth }, room) {
  const data = trophyData[id];
  const cabinet = add(gallery, 'a-entity', { id: `case-${id}`, position: `${x} 0 ${z}` });
  const halfWidth = width / 2;
  const halfDepth = depth / 2;
  box(cabinet, '0 0.075 0', [width, 0.15, depth], finishes.steel);
  box(cabinet, '0 0.46 0', [width - 0.04, 0.67, depth - 0.04], finishes.graphite);
  const rim = box(cabinet, '0 0.79 0', [width, 0.038, depth], finishes.brass);
  box(cabinet, '0 0.83 0', [width - 0.065, 0.06, depth - 0.065], finishes.slate);
  box(cabinet, '0 2.12 0', [width, 0.085, depth], finishes.steel);
  box(cabinet, `0 2.071 ${halfDepth - 0.09}`, [width - 0.14, 0.018, 0.03], finishes.whiteLight);

  for (const side of [-1, 1]) {
    const glassX = side * (halfWidth - 0.036);
    const glassZ = side * (halfDepth - 0.036);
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

  const plaque = add(cabinet, 'a-entity', { position: `0 0.49 ${halfDepth - 0.006}` });
  box(plaque, '0 0 0', [width - 0.17, 0.44, 0.03], finishes.wall);
  label(plaque, data.name, '0 0.075 0.02', 1.38, 19);
  label(plaque, 'ESTUDO 3D', '0 -0.115 0.02', 1.14, 20, '#F2DAB0');

  const sculpture = add(cabinet, 'a-entity', { position: '0 0.89 0' });
  sculptures[id](sculpture);
  add(cabinet, 'a-entity', {
    position: '0 2.015 0.18', light: 'type: point; color: #FFF1D8; intensity: 3.2; distance: 2.3; decay: 2',
  });

  return {
    data,
    spaceId: room.id,
    touchLabel: 'Explorar troféu',
    x: room.origin.x + x,
    z: room.origin.z + z,
    setHighlighted: (active) => rim.setAttribute('material', active ? finishes.warmLight : finishes.brass),
  };
}

export function buildTrophyCases(gallery, room, cases) {
  return cases.map((display) => buildCase(gallery, display, room));
}
