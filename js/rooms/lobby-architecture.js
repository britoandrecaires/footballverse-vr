import { add } from './architecture.js';
import { registerLobbySurfaces } from './lobby-materials.js';

export const lobbyDiffuser = 'shader: flat; color: #FFF1D8';
const inlay = 'color: #A99F88; roughness: 0.66';
const reveal = 'color: #AAA197; roughness: 0.9';

function projectSurfaceUVs(geometry, THREE) {
  const position = geometry.getAttribute('position');
  const normal = geometry.getAttribute('normal');
  const uv = [];
  for (let i = 0; i < position.count; i++) {
    const x = Math.abs(normal.getX(i));
    const y = Math.abs(normal.getY(i));
    const z = Math.abs(normal.getZ(i));
    if (y >= x && y >= z) uv.push(position.getX(i), position.getZ(i));
    else if (x >= z) uv.push(position.getZ(i), position.getY(i));
    else uv.push(position.getX(i), position.getY(i));
  }
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
}

function registerArchitectureGeometry(aframe) {
  if (aframe.geometries?.['lobby-profile']) return;

  aframe.registerGeometry('lobby-profile', {
    schema: {
      outline: { type: 'string' },
      depth: { type: 'number' },
      bevel: { type: 'number', default: 0 },
    },
    init(data) {
      const { Shape, ExtrudeGeometry } = aframe.THREE;
      const shape = new Shape();
      const points = data.outline.split(' ').map((point) => point.split(',').map(Number));
      shape.moveTo(...points[0]);
      for (const point of points.slice(1)) shape.lineTo(...point);
      shape.closePath();
      this.geometry = new ExtrudeGeometry(shape, {
        depth: data.depth, bevelEnabled: data.bevel > 0, bevelSize: data.bevel,
        bevelThickness: data.bevel, bevelSegments: 2,
      });
      projectSurfaceUVs(this.geometry, aframe.THREE);
    },
  });

  // Group architectural pieces with the same finish into a single draw.
  aframe.registerGeometry('lobby-trim', {
    schema: { pieces: { type: 'string' } },
    init(data) {
      const { BoxGeometry, BufferGeometry, Float32BufferAttribute } = aframe.THREE;
      const template = new BoxGeometry(1, 1, 1);
      const unit = template.toNonIndexed();
      template.dispose();
      const position = unit.getAttribute('position');
      const normal = unit.getAttribute('normal');
      const vertices = [];
      const normals = [];
      for (const piece of data.pieces.split(' ')) {
        const [x, y, z, width, height, depth] = piece.split(',').map(Number);
        for (let i = 0; i < position.count; i++) {
          vertices.push(x + width * position.getX(i), y + height * position.getY(i), z + depth * position.getZ(i));
          normals.push(normal.getX(i), normal.getY(i), normal.getZ(i));
        }
      }
      unit.dispose();
      this.geometry = new BufferGeometry();
      this.geometry.setAttribute('position', new Float32BufferAttribute(vertices, 3));
      this.geometry.setAttribute('normal', new Float32BufferAttribute(normals, 3));
      projectSurfaceUVs(this.geometry, aframe.THREE);
    },
  });

  aframe.registerGeometry('lobby-paving', {
    schema: { width: { type: 'number' }, depth: { type: 'number' } },
    init({ width, depth }) {
      const { BufferGeometry, Float32BufferAttribute } = aframe.THREE;
      const vertices = [];
      const normals = [];
      const colors = [];
      const uv = [];
      const across = Math.round(width / 1.5);
      const along = Math.round(depth / 1.5);
      const tileX = width / across;
      const tileZ = depth / along;
      const joint = 0.005;
      for (let row = 0; row < along; row++) {
        for (let column = 0; column < across; column++) {
          const left = column * tileX - width / 2 + joint;
          const top = row * tileZ - depth / 2 + joint;
          const right = left + tileX - joint * 2;
          const bottom = top + tileZ - joint * 2;
          const variation = (row * 17 + column * 23 + row * column * 3) % 13;
          const skylight = 1 - Math.abs((column + 0.5) * 2 / across - 1);
          const shade = 0.78 + skylight * 0.15 + variation * 0.007;
          const corners = [[left, top], [left, bottom], [right, bottom], [right, top]];
          for (const index of [0, 1, 2, 0, 2, 3]) {
            const [x, z] = corners[index];
            vertices.push(x, 0, z);
            normals.push(0, 1, 0);
            colors.push(shade, shade, shade);
            uv.push(x + variation * 0.13, z + variation * 0.23);
          }
        }
      }
      this.geometry = new BufferGeometry();
      this.geometry.setAttribute('position', new Float32BufferAttribute(vertices, 3));
      this.geometry.setAttribute('normal', new Float32BufferAttribute(normals, 3));
      this.geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
      this.geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2));
    },
  });
}

function materialAttributes(finish) {
  if (finish.includes(':')) return { material: finish };
  if (finish === 'sky' || finish === 'shadow') return { material: 'shader: flat', 'lobby-surface': finish };
  return { 'lobby-surface': finish };
}

export function lobbyTrim(parent, pieces, finish) {
  return add(parent, 'a-entity', {
    geometry: `primitive: lobby-trim; pieces: ${pieces.map((piece) => piece.join(',')).join(' ')}`,
    ...materialAttributes(finish),
  });
}

export function lobbyProfile(parent, points, z, depth, finish, bevel = 0) {
  return add(parent, 'a-entity', {
    position: `0 0 ${z}`,
    geometry: `primitive: lobby-profile; depth: ${depth}; bevel: ${bevel}; outline: ${points.map((point) => point.join(',')).join(' ')}`,
    ...materialAttributes(finish),
  });
}

export function lobbyContactShadow(parent, x, z, width, depth) {
  add(parent, 'a-plane', {
    position: `${x} 0.012 ${z}`, rotation: '-90 0 0', width, height: depth,
    ...materialAttributes('shadow'),
  });
}

function buildFloor(lobby, { width, depth, reception }) {
  add(lobby, 'a-plane', {
    position: '0 -0.003 0', rotation: '-90 0 0', width, height: depth, 'lobby-surface': 'grout',
  });
  add(lobby, 'a-entity', {
    geometry: `primitive: lobby-paving; width: ${width}; depth: ${depth}`,
    'lobby-surface': 'floor',
  });

  const walkWidth = 9.16;
  const circleRadius = 2.67;
  const lineLength = walkWidth / 2 - circleRadius;
  for (const side of [-1, 1]) {
    const marks = [-6.5, -4.7, -2.9, 3.9, 5.7, 7.5].map((z) => [side * 3.35, 0.001, z, 0.46, 0.003, 0.028]);
    marks.push([side * walkWidth / 2, 0.001, 0, 0.026, 0.003, depth]);
    marks.push([reception.x + side * (circleRadius + lineLength / 2), 0.002, reception.z, lineLength, 0.003, 0.032]);
    lobbyTrim(lobby, marks, inlay);
  }
  add(lobby, 'a-ring', {
    position: `${reception.x} 0.004 ${reception.z}`, rotation: '-90 0 0',
    'radius-inner': circleRadius - 0.03, 'radius-outer': circleRadius,
    'segments-theta': 96, material: inlay,
  });
}

function buildRoof(lobby, { width, depth, height, reception }) {
  const edge = width / 2 - 0.15;
  const span = depth - 0.32;
  const start = -span / 2;
  const shoulder = 5.38;
  const opening = 3.78;
  const low = 4.34;
  const high = height - 0.11;
  const ceiling = add(lobby, 'a-entity', { id: 'lobby-roof' });
  const skylightSpan = 14.7;
  const ribs = [-7.35, -4.7, -2.03, reception.z, 3.3, 5.97, 7.35];

  add(ceiling, 'a-plane', {
    position: `0 ${high} 0`, rotation: '90 0 0',
    width: opening * 2, height: skylightSpan, ...materialAttributes('sky'),
  });
  lobbyTrim(ceiling, [
    [0, high, -8.13, opening * 2, 0.05, 1.56],
    [0, high, 8.13, opening * 2, 0.05, 1.56],
  ], 'plaster');

  for (const side of [-1, 1]) {
    // The soffit slopes into the clerestory and lands above the wall panelling.
    const slope = [
      [opening, high - 0.15], [4.08, high - 0.24], [5.06, low + 0.53],
      [shoulder, low + 0.4], [edge, low + 0.4], [edge, low + 0.64],
      [shoulder, low + 0.64], [opening + 0.17, high + 0.03], [opening, high + 0.03],
    ];
    lobbyProfile(ceiling, slope.map(([x, y]) => [x * side, y]), start, span, 'plaster');

    const ledX = shoulder - 0.13;
    lobbyTrim(ceiling, [
      [side * (opening - 0.035), high - 0.114, 0, 0.14, 0.09, span],
      [side * ledX, low + 0.375, 0, 0.17, 0.045, span],
    ], 'aluminium');
    lobbyTrim(ceiling, [
      [side * ledX, low + 0.35, 0, 0.053, 0.015, span - 0.05],
    ], lobbyDiffuser);

    // Perforated-looking timber soffits are expressed with shallow ribs.
    const wing = (shoulder + edge) / 2;
    lobbyTrim(ceiling, [[side * wing, low + 0.29, 0, edge - shoulder - 0.22, 0.23, span]], 'oak');
    const slats = Array.from({ length: 10 }, (_, i) =>
      [side * (shoulder + 0.41 + i * 0.45), low + 0.16, 0, 0.09, 0.077, span]);
    lobbyTrim(ceiling, slats, 'darkOak');
  }

  const beam = [
    [-edge, low + 0.12], [-shoulder, low + 0.12], [-opening, high - 0.4],
    [opening, high - 0.4], [shoulder, low + 0.12], [edge, low + 0.12],
    [edge, low + 0.43], [shoulder, low + 0.43], [opening, high - 0.08],
    [-opening, high - 0.08], [-shoulder, low + 0.43], [-edge, low + 0.43],
  ];
  for (const z of ribs) lobbyProfile(ceiling, beam, z - 0.115, 0.23, 'paintedSteel');
  const glazingBars = [-2.5, 0, 2.5].map((x) => [x, high - 0.058, 0, 0.066, 0.092, skylightSpan]);
  glazingBars.push(...ribs.map((z) => [0, high - 0.064, z, opening * 2, 0.105, 0.105]));
  lobbyTrim(ceiling, glazingBars, 'aluminium');

  const stripY = high - 0.412;
  const stripWidth = opening * 2 - 1.08;
  const strips = ribs.slice(1, -1).filter((z) => z !== reception.z)
    .map((z) => [0, stripY, z, stripWidth, 0.013, 0.047]);
  // Leave a break in the central diffuser for the suspension plate.
  const plateGap = 0.32;
  const halfStrip = (stripWidth - plateGap) / 2;
  for (const side of [-1, 1]) {
    strips.push([side * (halfStrip + plateGap) / 2, stripY, reception.z, halfStrip, 0.013, 0.047]);
  }
  lobbyTrim(ceiling, strips, lobbyDiffuser);
}

function buildWalls(lobby, { width, depth, height }) {
  const halfWidth = width / 2;
  const halfDepth = depth / 2;
  const bayCenters = [-6.6, -2.2, 2.2, 6.6];

  for (const side of [-1, 1]) {
    lobbyTrim(lobby, [
      [0, height / 2, side * halfDepth, width, height, 0.32],
      [side * halfWidth, height / 2, 0, 0.32, height, depth],
    ], 'plaster');

    const wallX = side * (halfWidth - 0.19);
    const pilasterX = side * (halfWidth - 0.36);
    const stone = [[wallX, 0.16, 0, 0.17, 0.31, depth - 0.32]];
    const piers = [-8.67, -4.4, 0, 4.4, 8.67].map((z) => [pilasterX, 2.22, z, 0.38, 4.44, 0.37]);
    lobbyTrim(lobby, piers, 'ivory');

    const wood = [];
    const grainRibs = [];
    for (const [i, z] of bayCenters.entries()) {
      if ((i + (side > 0 ? 1 : 0)) % 2 === 0) {
        wood.push([wallX, 2.2, z, 0.16, 3.55, 4.01]);
        for (let j = -11; j <= 11; j++) {
          grainRibs.push([side * (halfWidth - 0.286), 2.2, z + j * 0.169, 0.036, 3.55, 0.032]);
        }
      } else {
        for (const y of [0.96, 2.14, 3.32]) {
          stone.push([wallX, y, z, 0.16, 1.162, 4.01]);
        }
      }
    }
    lobbyTrim(lobby, stone, 'limestone');
    lobbyTrim(lobby, wood, 'oak');
    lobbyTrim(lobby, grainRibs, 'darkOak');
    lobbyTrim(lobby, [[wallX, 4.04, 0, 0.21, 0.103, depth - 0.34]], reveal);
    lobbyTrim(lobby, [[side * (halfWidth - 0.301), 4.066, 0, 0.028, 0.025, depth - 0.41]], lobbyDiffuser);
  }
}

export function buildLobbyArchitecture(lobby, layout) {
  registerLobbySurfaces(window.AFRAME);
  registerArchitectureGeometry(window.AFRAME);
  buildFloor(lobby, layout);
  buildWalls(lobby, layout);
  buildRoof(lobby, layout);
}
