import { add } from './architecture.js';
import { registerInteriorSurfaces } from './interior-materials.js';

export const warmDiffuser = 'shader: flat; color: #FFF1D8';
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

export function registerInteriorArchitecture(aframe) {
  registerInteriorSurfaces(aframe);
  if (aframe.geometries?.['interior-profile']) return;

  aframe.registerGeometry('interior-profile', {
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
  aframe.registerGeometry('interior-trim', {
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

  aframe.registerGeometry('interior-paving', {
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

export function materialAttributes(finish) {
  if (finish.includes(':')) return { material: finish };
  if (finish === 'sky' || finish === 'shadow') return { material: 'shader: flat', 'interior-surface': finish };
  return { 'interior-surface': finish };
}

export function trim(parent, pieces, finish) {
  return add(parent, 'a-entity', {
    geometry: `primitive: interior-trim; pieces: ${pieces.map((piece) => piece.join(',')).join(' ')}`,
    ...materialAttributes(finish),
  });
}

export function profile(parent, points, z, depth, finish, bevel = 0) {
  return add(parent, 'a-entity', {
    position: `0 0 ${z}`,
    geometry: `primitive: interior-profile; depth: ${depth}; bevel: ${bevel}; outline: ${points.map((point) => point.join(',')).join(' ')}`,
    ...materialAttributes(finish),
  });
}

export function addContactShadow(parent, x, z, width, depth) {
  add(parent, 'a-plane', {
    position: `${x} 0.012 ${z}`, rotation: '-90 0 0', width, height: depth,
    ...materialAttributes('shadow'),
  });
}

export function addPaving(parent, { width, depth }) {
  add(parent, 'a-plane', {
    position: '0 -0.003 0', rotation: '-90 0 0', width, height: depth, 'interior-surface': 'grout',
  });
  add(parent, 'a-entity', {
    geometry: `primitive: interior-paving; width: ${width}; depth: ${depth}`,
    'interior-surface': 'floor',
  });
}
