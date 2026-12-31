import { add } from './architecture.js';

function buildBallGeometry({ THREE }, radius) {
  const { BufferGeometry, Color, Float32BufferAttribute, IcosahedronGeometry, Vector3 } = THREE;
  const seed = new IcosahedronGeometry(1, 0);
  const corners = [];
  const cornerIds = new Map();
  const triangles = [];
  const position = seed.getAttribute('position');

  // Truncating the corners of an icosahedron makes 12 pentagons and 20 hexagons.
  for (let i = 0; i < position.count; i += 3) {
    const triangle = [];
    for (let j = i; j < i + 3; j++) {
      const point = new Vector3().fromBufferAttribute(position, j);
      const key = point.toArray().map((n) => Math.round(n * 1e5)).join(',');
      if (!cornerIds.has(key)) {
        cornerIds.set(key, corners.length);
        corners.push({ point, neighbours: new Set() });
      }
      triangle.push(cornerIds.get(key));
    }
    const [a, b, c] = triangle;
    corners[a].neighbours.add(b).add(c);
    corners[b].neighbours.add(c).add(a);
    corners[c].neighbours.add(a).add(b);
    triangles.push(triangle);
  }
  seed.dispose();

  const cut = (a, b) => corners[a].point.clone().lerp(corners[b].point, 1 / 3);
  const vertices = [];
  const normals = [];
  const colors = [];
  const uv = [];
  const nickel = new Color('#BFC5C4');
  const champagne = new Color('#C0A989');
  const silver = ['#D8DCDA', '#E0DDD5', '#CACFD0'].map((color) => new Color(color));
  const seam = new Color('#827B6E');

  function face(polygon, color) {
    const center = polygon.reduce((sum, point) => sum.add(point), new Vector3()).divideScalar(polygon.length);
    const outward = center.clone().normalize();
    if (polygon[1].clone().sub(polygon[0]).cross(polygon[2].clone().sub(polygon[0])).dot(outward) < 0) {
      polygon.reverse();
    }

    const tangent = polygon[0].clone().projectOnPlane(outward).normalize();
    const bitangent = outward.clone().cross(tangent);
    const inset = polygon.map((point) => point.clone().lerp(center, 0.036));
    const emit = (point, scale, tint, smoothness) => {
      const normal = point.clone().normalize();
      const p = normal.clone().multiplyScalar(radius * scale);
      normal.lerp(outward, smoothness).normalize();
      vertices.push(p.x, p.y, p.z);
      normals.push(normal.x, normal.y, normal.z);
      colors.push(tint.r, tint.g, tint.b);
      uv.push(p.dot(tangent), p.dot(bitangent));
    };

    for (let i = 0; i < polygon.length; i++) {
      const next = (i + 1) % polygon.length;
      const edgeA = polygon[i], edgeB = polygon[next];
      const innerA = inset[i], innerB = inset[next];

      // Curved sections share their seam vertices. Only the shallow rebate is dark.
      const segments = 3;
      const point = (a, b) => center.clone()
        .addScaledVector(innerA.clone().sub(center), a / segments)
        .addScaledVector(innerB.clone().sub(center), b / segments);
      for (let a = 0; a < segments; a++) {
        const outerA = edgeA.clone().lerp(edgeB, a / segments);
        const outerB = edgeA.clone().lerp(edgeB, (a + 1) / segments);
        const lipA = innerA.clone().lerp(innerB, a / segments);
        const lipB = innerA.clone().lerp(innerB, (a + 1) / segments);
        emit(outerA, 0.98, seam, 0.32);
        emit(outerB, 0.98, seam, 0.32);
        emit(lipB, 1, color, 0.24);
        emit(outerA, 0.98, seam, 0.32);
        emit(lipB, 1, color, 0.24);
        emit(lipA, 1, color, 0.24);

        for (let b = 0; b < segments - a; b++) {
          const p = point(a, b), q = point(a + 1, b), r = point(a, b + 1);
          emit(p, 1, color, 0.14);
          emit(q, 1, color, 0.14);
          emit(r, 1, color, 0.14);
          if (a + b + 1 < segments) {
            emit(q, 1, color, 0.14);
            emit(point(a + 1, b + 1), 1, color, 0.14);
            emit(r, 1, color, 0.14);
          }
        }
      }
    }
  }

  for (const [i, [a, b, c]] of triangles.entries()) {
    face([cut(a, b), cut(b, a), cut(b, c), cut(c, b), cut(c, a), cut(a, c)], silver[i % silver.length]);
  }
  for (const [i, { point, neighbours }] of corners.entries()) {
    const points = [...neighbours].map((id) => cut(i, id));
    const tangent = points[0].clone().sub(point).projectOnPlane(point).normalize();
    const bitangent = point.clone().cross(tangent);
    const angle = (v) => Math.atan2(v.dot(bitangent), v.dot(tangent));
    points.sort((a, b) => angle(a) - angle(b));
    face(points, point.z > 0.27 ? champagne : nickel);
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(vertices, 3));
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
  geometry.setAttribute('normal', new Float32BufferAttribute(normals, 3));
  geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  return geometry;
}

export function buildLobbySculpture(lobby, { height, reception: { x, z } }) {
  const aframe = window.AFRAME;
  if (!aframe.geometries?.['lobby-ball']) {
    aframe.registerGeometry('lobby-ball', {
      schema: { radius: { type: 'number' } },
      init(data) { this.geometry = buildBallGeometry(aframe, data.radius); },
    });
  }

  const radius = 0.9;
  const centerY = 4.12;
  const mountY = height - 0.50;
  const rodBottom = centerY + radius * 0.976;
  const plateHeight = 0.036;
  add(lobby, 'a-entity', {
    id: 'lobby-sculpture',
    position: `${x} ${centerY} ${z}`,
    rotation: '12 19 -10',
    geometry: `primitive: lobby-ball; radius: ${radius}`,
    'interior-surface': 'sculpture',
  });
  const suspension = add(lobby, 'a-entity', {
    id: 'lobby-sculpture-suspension', position: `${x} 0 ${z}`,
  });
  add(suspension, 'a-cylinder', {
    position: `0 ${mountY - plateHeight / 2} 0`,
    radius: 0.105, height: plateHeight, 'segments-radial': 24, 'segments-height': 1, 'interior-surface': 'paintedSteel',
  });
  const rodTop = mountY - plateHeight;
  add(suspension, 'a-cylinder', {
    position: `0 ${(rodBottom + rodTop) / 2} 0`,
    radius: 0.008, height: rodTop - rodBottom, 'segments-radial': 10, 'segments-height': 1, 'interior-surface': 'aluminium',
  });
  add(suspension, 'a-cylinder', {
    position: `0 ${rodBottom + 0.013} 0`,
    radius: 0.025, height: 0.051, 'segments-radial': 12, 'segments-height': 1, 'interior-surface': 'aluminium',
  });
}
