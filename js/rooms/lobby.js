const colors = {
  floor: '#39454B',
  wall: '#343E46',
  ceiling: '#232C33',
  frame: '#53636C',
  trim: '#26323A',
  inset: '#151F26',
  accent: '#83CEB9',
  text: '#F1F6F5',
  light: '#E1F1EF',
};

const roomZones = [
  { id: 'trophies', name: 'Trophies', x: -4.85 },
  { id: 'jerseys', name: 'Jerseys', x: 0 },
  { id: 'legends', name: 'Legends', x: 4.85 },
];

const lobbyWidth = 16;
const halfWidth = lobbyWidth / 2;
export const lobbyWalkLimit = halfWidth - 0.9;

function add(parent, tag, attributes) {
  const entity = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) {
    entity.setAttribute(name, value);
  }
  parent.append(entity);
  return entity;
}

function box(parent, position, [width, height, depth], color, flat = false) {
  const material = flat ? `shader: flat; color: ${color}` : `color: ${color}; roughness: 0.9`;
  return add(parent, 'a-box', {
    position,
    width,
    height,
    depth,
    material,
  });
}

function label(parent, value, position, width, wrapCount, rotation = '0 0 0') {
  add(parent, 'a-text', {
    value,
    position,
    rotation,
    width,
    'wrap-count': wrapCount,
    align: 'center',
    anchor: 'center',
    color: colors.text,
  });
}

function buildEnvelope(lobby) {
  // Dimensions in metres. The finished floor is at y = 0.
  box(lobby, '0 -0.1 0', [lobbyWidth, 0.2, lobbyWidth], colors.floor);
  box(lobby, '0 4.7 0', [lobbyWidth, 0.2, lobbyWidth], colors.ceiling);
  box(lobby, `0 2.3 ${-halfWidth}`, [lobbyWidth, 4.6, 0.2], colors.wall);
  box(lobby, `0 2.3 ${halfWidth}`, [lobbyWidth, 4.6, 0.2], colors.wall);

  for (const side of [-1, 1]) {
    box(lobby, `${side * halfWidth} 2.3 0`, [0.2, 4.6, lobbyWidth], colors.wall);
    box(lobby, `${side * (halfWidth - 0.15)} 0.12 0`, [0.12, 0.24, lobbyWidth], colors.trim);
    box(lobby, `${side * (halfWidth - 0.16)} 3.78 0`, [0.04, 0.055, lobbyWidth - 0.3], colors.accent, true);

    for (const z of [-5.4, 0, 5.4]) {
      box(lobby, `${side * (halfWidth - 0.27)} 2.3 ${z}`, [0.34, 4.6, 0.3], colors.frame);
    }
  }
}

function buildLighting(lobby) {
  add(lobby, 'a-entity', { light: 'type: ambient; color: #DFE8ED; intensity: 1.15' });
  add(lobby, 'a-entity', {
    light: 'type: directional; color: #F7F1E7; intensity: 1.35',
    position: '-3 5 4',
  });

  for (const z of [-4.8, 0, 4.8]) {
    box(lobby, `0 4.47 ${z}`, [10.5, 0.16, 1.05], colors.trim);
    box(lobby, `0 4.38 ${z}`, [9.6, 0.025, 0.065], colors.light, true);
  }
}

function buildEntrance(lobby) {
  const entrance = add(lobby, 'a-entity', { id: 'main-entrance', position: '0 0 7.76' });
  box(entrance, '0 1.46 0', [3.75, 2.92, 0.24], colors.frame);
  box(entrance, '0 1.23 -0.15', [3.28, 2.46, 0.08], colors.inset);
  box(entrance, '0 1.2 -0.2', [0.04, 2.4, 0.025], colors.frame);
  box(entrance, '0 2.85 -0.13', [3.65, 0.035, 0.025], colors.accent, true);
  label(entrance, 'Entrance', '0 2.63 -0.14', 2.9, 14, '0 180 0');
}

function buildRoomZone(lobby, { id, name, x }) {
  const zone = add(lobby, 'a-entity', { id: `zone-${id}`, position: `${x} 0 -7.72` });
  box(zone, '0 1.37 0', [3.7, 2.74, 0.3], colors.frame);
  box(zone, '0 1.04 0.18', [3.3, 2.08, 0.1], colors.inset);
  box(zone, '0 2.39 0.18', [3.3, 0.5, 0.1], colors.trim);
  box(zone, '0 2.69 0.16', [3.6, 0.035, 0.025], colors.accent, true);
  label(zone, name, '0 2.39 0.24', 3.05, 12);
}

export function buildLobby(lobby) {
  buildEnvelope(lobby);
  buildLighting(lobby);
  buildEntrance(lobby);

  box(lobby, '0 3.56 -7.75', [10.5, 1.0, 0.24], colors.inset);
  box(lobby, '0 3.07 -7.62', [10.5, 0.035, 0.025], colors.accent, true);
  label(lobby, 'FootballVerse VR', '0 3.57 -7.62', 8, 23);

  for (const roomZone of roomZones) {
    buildRoomZone(lobby, roomZone);
  }

  // A subtle halfway line and centre circle recall the markings of a pitch.
  box(lobby, '0 0.005 0', [14.2, 0.01, 0.025], colors.frame);
  add(lobby, 'a-ring', {
    position: '0 0.012 0',
    rotation: '-90 0 0',
    'radius-inner': 1.08,
    'radius-outer': 1.105,
    color: colors.frame,
  });
}
