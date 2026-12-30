import { add, box, finishes, label } from './architecture.js';

function buildArchitecture(lobby, { width, depth, height, reception }) {
  const halfWidth = width / 2;
  const halfDepth = depth / 2;

  // The promenade is inset into the surrounding stone floor.
  box(lobby, '0 -0.12 0', [width, 0.2, depth], finishes.stone);
  box(lobby, '0 -0.02 0', [5.8, 0.04, depth], finishes.terrazzo);
  for (const side of [-1, 1]) {
    const floorX = side * (halfWidth + 2.9) / 2;
    box(lobby, `${floorX} -0.02 0`, [halfWidth - 2.9, 0.04, depth], finishes.stone);
    box(lobby, `${side * 2.77} 0.001 0`, [0.026, 0.004, depth], finishes.inlay);
  }
  add(lobby, 'a-ring', {
    position: `0 0.009 ${reception.z}`,
    rotation: '-90 0 0',
    'radius-inner': 2.3,
    'radius-outer': 2.34,
    'segments-theta': 48,
    material: finishes.inlay,
  });
  box(lobby, `0 0.005 ${reception.z}`, [5.52, 0.006, 0.025], finishes.inlay);

  box(lobby, `0 ${height + 0.1} 0`, [width, 0.2, depth], finishes.graphite);
  for (const side of [-1, 1]) {
    box(lobby, `0 ${height / 2} ${side * halfDepth}`, [width, height, 0.32], finishes.wall);
    box(lobby, `${side * halfWidth} ${height / 2} 0`, [0.32, height, depth], finishes.wall);
    box(lobby, `${side * (halfWidth - 0.2)} 0.21 0`, [0.12, 0.42, depth - 0.32], finishes.graphite);
    box(lobby, `${side * (halfWidth - 0.31)} ${height - 1.03} 0`, [0.3, 0.52, depth - 0.32], finishes.slate);
    box(lobby, `${side * (halfWidth - 0.47)} ${height - 1.28} 0`, [0.024, 0.038, depth - 0.4], finishes.warmLight);

    // Recessed wall panels between full-height pilasters.
    for (const z of [-6.4, -2.15, 2.15, 6.4]) {
      box(lobby, `${side * (halfWidth - 0.19)} 2.63 ${z}`, [0.14, 3.84, 3.77], finishes.slate);
    }
    for (const z of [-8.45, -4.25, 0, 4.25, 8.45]) {
      box(lobby, `${side * (halfWidth - 0.33)} ${height / 2} ${z}`, [0.62, height, 0.39], finishes.steel);
      box(lobby, `${side * (halfWidth - 0.652)} 2.9 ${z}`, [0.025, 4.38, 0.06], finishes.brass);
    }
  }

  for (const z of [-5.7, -1.9, 1.9, 5.7]) {
    box(lobby, `0 ${height - 0.29} ${z}`, [width - 0.32, 0.34, 0.48], finishes.slate);
    box(lobby, `0 ${height - 0.47} ${z}`, [8.35, 0.02, 0.035], finishes.whiteLight);
  }
}

function buildLighting(lobby, { height, depth }) {
  add(lobby, 'a-entity', { light: 'type: ambient; color: #E8EDF4; intensity: 1.55' });
  add(lobby, 'a-entity', {
    light: 'type: directional; color: #FFF4DF; intensity: 1.7',
    position: `-4 ${height} 6`,
  });
  add(lobby, 'a-entity', {
    light: 'type: point; color: #F5D6A5; intensity: 21; distance: 9; decay: 2',
    position: `0 ${height - 1} ${-depth / 2 + 2.9}`,
  });
}

function buildEntrance(lobby, { depth }) {
  const entrance = add(lobby, 'a-entity', {
    id: 'main-entrance',
    position: `0 0 ${depth / 2 - 0.38}`,
    rotation: '0 180 0',
  });

  box(entrance, '0 1.94 0', [6.8, 3.88, 0.46], finishes.slate);
  box(entrance, '0 1.53 0.245', [4.5, 3.06, 0.04], finishes.graphite);
  box(entrance, '0 3.2 0.24', [5.3, 0.05, 0.12], finishes.warmLight);
  label(entrance, 'Main Entrance', '0 3.51 0.245', 5.8, 20);

  for (const side of [-1, 1]) {
    box(entrance, `${side * 1.09} 1.46 0.29`, [2.12, 2.92, 0.05], finishes.doors);
    box(entrance, `${side * 0.18} 1.36 0.33`, [0.05, 0.53, 0.06], finishes.brass);
    box(entrance, `${side * 2.48} 1.57 0.3`, [0.15, 3.14, 0.18], finishes.brass);
  }
}

function buildGalleryFront(lobby, { width, depth }, rooms) {
  const wallZ = -depth / 2 + 0.18;
  box(lobby, `0 4.32 ${wallZ}`, [width - 0.32, 1.37, 0.23], finishes.graphite);
  box(lobby, `0 3.68 ${wallZ + 0.125}`, [width - 1.05, 0.032, 0.024], finishes.warmLight);
  label(lobby, 'FootballVerse VR', `0 4.37 ${wallZ + 0.13}`, 10.1, 19);

  for (const room of rooms) {
    const zone = add(lobby, 'a-entity', {
      id: `zone-${room.id}`,
      position: room.entrance,
      rotation: `0 ${room.entryYaw} 0`,
    });

    box(zone, '0 1.75 0', [4.48, 3.5, 0.28], finishes.slate);
    box(zone, '0 1.28 0.15', [3.83, 2.56, 0.045], finishes.graphite);
    box(zone, '0 2.94 0.16', [3.84, 0.58, 0.07], finishes.graphite);
    box(zone, '0 3.33 0.17', [4.23, 0.035, 0.025], finishes.warmLight);
    label(zone, room.doorSign ?? room.name, '0 2.94 0.205', 3.64, room.doorSign ? 22 : 15);

    for (const side of [-1, 1]) {
      box(zone, `${side * 0.91} 1.22 0.19`, [1.77, 2.44, 0.045], finishes.doors);
      box(zone, `${side * 0.13} 1.15 0.23`, [0.041, 0.4, 0.05], finishes.brass);
      box(zone, `${side * 2.05} 1.47 0.19`, [0.12, 2.69, 0.11], finishes.steel);
    }
  }
}

function buildReception(lobby, { x, z, width, depth }) {
  const desk = add(lobby, 'a-entity', { id: 'reception', position: `${x} 0 ${z}` });

  box(desk, '0 0.08 0', [width - 0.23, 0.16, depth - 0.16], finishes.graphite);
  box(desk, '0 0.55 0', [width - 0.11, 0.83, depth - 0.08], finishes.slate);
  box(desk, '0 1.01 0', [width, 0.11, depth], finishes.steel);
  box(desk, `0 0.53 ${depth / 2 - 0.016}`, [width - 0.44, 0.55, 0.06], finishes.graphite);
  box(desk, `0 0.28 ${depth / 2 + 0.017}`, [width - 0.44, 0.024, 0.018], finishes.brass);
  label(desk, 'RECEPTION', `0 0.55 ${depth / 2 + 0.018}`, 2.72, 17, '#F2DAB0');
}

function buildTrophyDisplay(lobby, { x, z, width, depth }) {
  const display = add(lobby, 'a-entity', { id: 'trophy-display', position: `${x} 0 ${z}` });

  box(display, '0 0.06 0', [width, 0.12, depth], finishes.brass);
  box(display, '0 0.44 0', [width - 0.1, 0.76, depth - 0.1], finishes.graphite);
  box(display, '0 0.84 0', [width, 0.07, depth], finishes.steel);
  box(display, '0 0.94 0', [0.52, 0.13, 0.52], finishes.slate);

  add(display, 'a-cylinder', {
    position: '0 1.1 0', radius: 0.16, height: 0.19, 'segments-radial': 16, material: finishes.brass,
  });
  add(display, 'a-cone', {
    position: '0 1.42 0', 'radius-bottom': 0.12, 'radius-top': 0.36, height: 0.47,
    'segments-radial': 24, 'open-ended': true, material: `${finishes.brass}; side: double`,
  });
  add(display, 'a-torus', {
    position: '0 1.65 0', rotation: '90 0 0', radius: 0.36,
    'radius-tubular': 0.026, 'segments-radial': 8, 'segments-tubular': 24, material: finishes.brass,
  });
  for (const side of [-1, 1]) {
    add(display, 'a-torus', {
      position: `${side * 0.35} 1.47 0`, scale: '0.8 1.15 1', radius: 0.13,
      'radius-tubular': 0.024, 'segments-radial': 8, 'segments-tubular': 16, material: finishes.brass,
    });
  }
}

export function buildLobby(lobby, layout, rooms) {
  buildArchitecture(lobby, layout);
  buildLighting(lobby, layout);
  buildEntrance(lobby, layout);
  buildGalleryFront(lobby, layout, rooms);
  buildReception(lobby, layout.reception);
  buildTrophyDisplay(lobby, layout.trophyDisplay);
}
