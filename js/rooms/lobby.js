import { add, label } from './architecture.js';
import { buildLobbyArchitecture, lobbyContactShadow, lobbyDiffuser, lobbyProfile, lobbyTrim } from './lobby-architecture.js';
import { buildLobbySculpture } from './lobby-sculpture.js';

const lettering = '#39433F';
const doorRecess = 'color: #868680; roughness: 0.79';
const joints = 'color: #ABA295; roughness: 0.88';
const galleryAccents = { trophies: 'champagne', heritage: 'darkOak', legends: 'aluminium' };

function buildLighting(lobby, { height }) {
  add(lobby, 'a-entity', { light: 'type: ambient; color: #FFF7EA; intensity: 0.59' });
  add(lobby, 'a-entity', {
    light: 'type: hemisphere; color: #F7FDFF; groundColor: #D8C5A8; intensity: 1.04',
  });
  add(lobby, 'a-entity', {
    light: 'type: directional; color: #F7F9FF; intensity: 1.72',
    position: `-6 ${height + 3} 4`,
  });
}

function buildPortal(portal, title, width, { entrance = false, accent } = {}) {
  const opening = width - 0.84;
  const jambX = width / 2 - 0.237;
  const leafHalf = opening / 4;

  // Returns and a folded metal lining give each doorway a recessed threshold.
  lobbyTrim(portal, [[0, 1.7, -0.084, width - 0.18, 3.4, 0.19]], doorRecess);
  lobbyTrim(portal, [
    [0, 3.775, 0.07, width, 0.63, 0.83],
    [-jambX, 1.75, 0.07, 0.474, 3.5, 0.83],
    [jambX, 1.75, 0.07, 0.474, 3.5, 0.83],
  ], 'limestone');

  const lining = [[0, 3.392, 0.19, opening + 0.08, 0.047, 0.5]];
  const frames = [];
  const infill = [];
  const handles = [];
  for (const side of [-1, 1]) {
    const x = side * leafHalf;
    lining.push([side * (opening / 2 - 0.045), 1.69, 0.193, 0.045, 3.38, 0.505]);
    frames.push(
      [x - leafHalf + 0.086, 1.64, 0.112, 0.112, 3.2, 0.077],
      [x + leafHalf - 0.086, 1.64, 0.112, 0.112, 3.2, 0.077],
      [x, 3.18, 0.112, leafHalf * 2 - 0.047, 0.115, 0.077],
      [x, 0.863, 0.112, leafHalf * 2 - 0.047, 0.05, 0.077],
    );
    infill.push([x, 0.442, 0.117, leafHalf * 2 - 0.102, 0.80, 0.056]);
    handles.push([side * 0.198, 1.282, 0.185, 0.035, 0.59, 0.045]);
    add(portal, 'a-plane', {
      position: `${x} 1.99 0.117`,
      width: leafHalf * 2 - 0.20, height: 2.26,
      'lobby-surface': 'glass',
    });
  }
  lobbyTrim(portal, lining, 'aluminium');
  lobbyTrim(portal, frames, 'champagne');
  lobbyTrim(portal, infill, entrance ? 'darkOak' : 'oak');
  lobbyTrim(portal, handles, 'champagne');
  lobbyTrim(portal, [[0, 3.367, 0.33, opening - 0.09, 0.022, 0.081]], lobbyDiffuser);
  lobbyTrim(portal, [[0, 3.775, 0.489, width - 0.66, 0.401, 0.046]], 'ivory');
  label(portal, title, '0 3.77 0.517', Math.min(3.88, width - 0.93), title.length + 2, lettering);
  if (accent) {
    lobbyTrim(portal, [
      [-1.89, 3.775, 0.515, 0.082, 0.21, 0.011],
      [1.89, 3.775, 0.515, 0.082, 0.21, 0.011],
    ], accent);
  }
}

function buildEntrance(lobby, { depth }) {
  const entrance = add(lobby, 'a-entity', {
    id: 'main-entrance',
    position: `0 0 ${depth / 2 - 0.36}`,
    rotation: '0 180 0',
  });
  buildPortal(entrance, 'MAIN ENTRANCE', 5.57, { entrance: true });
}

function buildGalleryFront(lobby, { width, depth }, rooms) {
  const wallZ = -depth / 2;
  const elevation = add(lobby, 'a-entity', { id: 'lobby-gallery-front', position: `0 0 ${wallZ}` });
  lobbyTrim(elevation, [
    [0, 2.76, 0.183, width - 0.32, 5.52, 0.055],
    [0, 4.65, 0.263, width - 0.32, 1.07, 0.121],
  ], 'ivory');

  const wallPanels = [];
  const grooves = [];
  for (const x of [-9.55, -3.13, 3.13, 9.55]) {
    wallPanels.push([x, 2.18, 0.239, 1.21, 3.88, 0.103]);
    for (let i = -4; i <= 4; i++) grooves.push([x + i * 0.126, 2.18, 0.301, 0.031, 3.88, 0.029]);
  }
  lobbyTrim(elevation, wallPanels, 'oak');
  lobbyTrim(elevation, grooves, 'darkOak');

  lobbyTrim(elevation, [[0, 5.19, 0.35, width - 0.55, 0.055, 0.125]], 'aluminium');
  lobbyTrim(elevation, [[0, 5.158, 0.39, width - 1.0, 0.016, 0.043]], lobbyDiffuser);

  const identity = add(elevation, 'a-entity', { id: 'lobby-identity', position: '0 4.64 0.344' });
  lobbyTrim(identity, [[0, 0, 0, 8.44, 0.87, 0.075]], 'limestone');
  lobbyTrim(identity, [
    [0, -0.334, 0.047, 1.84, 0.022, 0.024],
    [-4.24, 0, 0.034, 0.026, 0.82, 0.031],
    [4.24, 0, 0.034, 0.026, 0.82, 0.031],
  ], 'champagne');
  label(identity, 'FOOTBALLVERSE VR', '0 0.058 0.041', 6.62, 18, lettering);

  for (const room of rooms) {
    const zone = add(lobby, 'a-entity', {
      id: `zone-${room.id}`, position: room.entrance, rotation: `0 ${room.entryYaw} 0`,
    });
    buildPortal(zone, (room.doorSign ?? room.name).toUpperCase(), 4.8, {
      accent: galleryAccents[room.id],
    });
  }
}

function buildReception(lobby, { x, z, width, depth }) {
  const desk = add(lobby, 'a-entity', { id: 'reception', position: `${x} 0 ${z}` });
  const stoneHalf = width / 2 - 0.052;
  lobbyContactShadow(desk, 0, 0.051, width + 1.05, depth + 0.91);
  lobbyTrim(desk, [[0, 0.092, 0.012, width - 0.49, 0.18, depth - 0.39]], joints);
  lobbyTrim(desk, [[0, 0.56, -0.138, width - 0.16, 0.78, depth - 0.33]], 'oak');

  // A honed slab forms the public face and turns the corners of the bench.
  lobbyProfile(desk,
    [[-stoneHalf + 0.11, 0.192], [stoneHalf - 0.11, 0.192], [stoneHalf, 0.30],
      [stoneHalf, 0.988], [-stoneHalf, 0.988], [-stoneHalf, 0.30]],
    0.282, depth / 2 - 0.329, 'ivory', 0.018);
  lobbyTrim(desk, [
    [-stoneHalf + 0.106, 0.565, -0.038, 0.188, 0.776, depth - 0.18],
    [stoneHalf - 0.106, 0.565, -0.038, 0.188, 0.776, depth - 0.18],
  ], 'limestone');

  const capHalf = width / 2 - 0.025;
  lobbyProfile(desk, [[-capHalf, 1.004], [capHalf, 1.004], [capHalf, 1.048], [-capHalf, 1.048]],
    -depth / 2 + 0.025, depth - 0.05, 'darkOak', 0.012);
  lobbyTrim(desk, [[0, 0.157, 0.451, width - 0.61, 0.018, 0.109]], lobbyDiffuser);
  lobbyTrim(desk, [[0, 0.45, depth / 2 - 0.025, 0.63, 0.019, 0.022]], 'champagne');
  label(desk, 'FOOTBALLVERSE VR', `0 0.61 ${depth / 2 - 0.021}`, 2.63, 18, lettering);
}

function buildTrophyDisplay(lobby, { x, z, width, depth }) {
  const display = add(lobby, 'a-entity', { id: 'trophy-display', position: `${x} 0 ${z}` });
  lobbyContactShadow(display, 0, 0, width + 0.42, depth + 0.42);
  lobbyTrim(display, [[0, 0.07, 0, width - 0.18, 0.14, depth - 0.18]], 'darkOak');
  lobbyTrim(display, [[0, 0.49, 0, width, 0.73, depth]], 'ivory');
  lobbyTrim(display, [[0, 0.87, 0, width, 0.05, depth]], 'limestone');

  add(display, 'a-cylinder', {
    position: '0 1.02 0', radius: 0.175, height: 0.27, 'segments-radial': 24, 'lobby-surface': 'champagne',
  });
  add(display, 'a-cone', {
    position: '0 1.37 0', 'radius-bottom': 0.125, 'radius-top': 0.34, height: 0.48,
    'segments-radial': 32, 'open-ended': true, material: 'side: double', 'lobby-surface': 'champagne',
  });
  add(display, 'a-torus', {
    position: '0 1.61 0', rotation: '90 0 0', radius: 0.34,
    'radius-tubular': 0.024, 'segments-radial': 8, 'segments-tubular': 32, 'lobby-surface': 'champagne',
  });
  for (const side of [-1, 1]) {
    add(display, 'a-torus', {
      position: `${side * 0.34} 1.40 0`, scale: '0.8 1.15 1', radius: 0.134,
      'radius-tubular': 0.022, 'segments-radial': 8, 'segments-tubular': 18, 'lobby-surface': 'champagne',
    });
  }
}

export function buildLobby(lobby, layout, rooms) {
  buildLobbyArchitecture(lobby, layout);
  buildLighting(lobby, layout);
  buildEntrance(lobby, layout);
  buildGalleryFront(lobby, layout, rooms);
  buildReception(lobby, layout.reception);
  buildLobbySculpture(lobby, layout);
  buildTrophyDisplay(lobby, layout.trophyDisplay);
}
