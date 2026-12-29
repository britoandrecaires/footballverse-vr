import { add, box } from './architecture.js';

const kits = {
  'brazil-1970': { fabric: '#E8B92E', trim: '#236649', bands: [[0, -0.5, 0.79, 0.032, '#D6A918']] },
  'argentina-1986': {
    fabric: '#F3EFE6', trim: '#487BA0',
    bands: [-0.28, 0, 0.28].map((x) => [x, -0.06, 0.14, 0.96, '#76B6DD']),
  },
  'portugal-2016': {
    fabric: '#BE3546', trim: '#276C56',
    bands: [[-0.385, -0.08, 0.042, 0.83, '#9E263B'], [0.385, -0.08, 0.042, 0.83, '#9E263B']],
  },
  'france-1998': {
    fabric: '#2755A0', trim: '#EEEFEF',
    bands: [[0, 0.12, 0.85, 0.105, '#C84254'], [0, 0.21, 0.87, 0.027, '#F1EEE4']],
  },
};

function traceNeck(shape) {
  shape.bezierCurveTo(-0.174, 0.54, -0.083, 0.485, 0, 0.485);
  shape.bezierCurveTo(0.083, 0.485, 0.174, 0.54, 0.19, 0.71);
}

export function registerJerseyGeometry(aframe) {
  const { Shape, ExtrudeGeometry } = aframe.THREE;
  aframe.registerGeometry('museum-jersey', {
    schema: { collar: { type: 'boolean', default: false } },

    init({ collar }) {
      const shape = new Shape();
      shape.moveTo(-0.19, 0.71);
      traceNeck(shape);
      if (collar) {
        shape.lineTo(0.247, 0.707);
        shape.bezierCurveTo(0.233, 0.508, 0.12, 0.432, 0, 0.432);
        shape.bezierCurveTo(-0.12, 0.432, -0.233, 0.508, -0.247, 0.707);
      } else {
        for (const [x, y] of [
          [0.247, 0.707], [0.60, 0.62], [0.88, 0.433], [0.688, 0.174], [0.46, 0.29],
          [0.43, -0.57], [-0.43, -0.57], [-0.46, 0.29], [-0.688, 0.174],
          [-0.88, 0.433], [-0.60, 0.62], [-0.247, 0.707],
        ]) shape.lineTo(x, y);
      }
      shape.closePath();

      this.geometry = new ExtrudeGeometry(shape, {
        depth: collar ? 0.012 : 0.08,
        bevelEnabled: !collar,
        bevelThickness: 0.013,
        bevelSize: 0.013,
        bevelSegments: 1,
        curveSegments: 8,
      });
    },
  });
}

export function buildJerseyModel(parent, id) {
  const { fabric, trim, bands } = kits[id];
  const textile = (color) => `color: ${color}; roughness: 0.92`;
  const model = add(parent, 'a-entity', { id: `jersey-model-${id}`, position: '0 1.94 0.235' });

  add(model, 'a-entity', { geometry: 'primitive: museum-jersey', material: textile(fabric) });
  // The extruded fabric face ends at z = 0.093 including the bevel.
  add(model, 'a-entity', {
    geometry: 'primitive: museum-jersey; collar: true', position: '0 0 0.094', material: textile(trim),
  });
  for (const side of [-1, 1]) {
    add(model, 'a-box', {
      position: `${side * 0.776} 0.312 0.104`, rotation: `0 0 ${side * 53}`,
      width: 0.308, height: 0.057, depth: 0.021, material: textile(trim),
    });
  }
  for (const [x, y, width, height, color] of bands) {
    box(model, `${x} ${y} 0.099`, [width, height, 0.01], textile(color));
  }
}
