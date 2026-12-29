import { add, box } from './architecture.js';

const bronze = 'color: #B39A72; roughness: 0.52; metalness: 0.25; flatShading: true';
const darkBronze = 'color: #6C6156; roughness: 0.62; metalness: 0.2; flatShading: true';

export function buildLegendFigure(parent, accent, yaw) {
  // This group can be replaced by a model without changing the display or its collision bounds.
  const figure = add(parent, 'a-entity', { position: '-0.25 0.36 0.07', rotation: `0 ${yaw} 0` });
  add(figure, 'a-cone', {
    position: '0 1.18 0',
    'radius-top': 0.28,
    'radius-bottom': 0.17,
    height: 0.51,
    'segments-radial': 6,
    scale: '1 1 0.63',
    material: bronze,
  });
  add(figure, 'a-icosahedron', {
    position: '0 1.63 0',
    radius: 0.14,
    detail: 1,
    scale: '0.86 1.12 0.84',
    material: bronze,
  });
  box(figure, '0 1.46 0', [0.12, 0.13, 0.11], bronze);
  box(figure, '0 0.87 0', [0.34, 0.18, 0.22], darkBronze);

  for (const side of [-1, 1]) {
    const arm = box(figure, `${side * 0.255} 1.12 0.025`, [0.105, 0.46, 0.12], bronze);
    arm.setAttribute('rotation', `0 0 ${side * 13}`);
    const legZ = side * 0.09;
    box(figure, `${side * 0.115} 0.63 ${legZ}`, [0.15, 0.36, 0.16], darkBronze);
    const sock = box(figure, `${side * 0.13} 0.275 ${legZ}`, [0.105, 0.4, 0.12], accent);
    sock.setAttribute('rotation', `0 0 ${side * 5}`);
    box(figure, `${side * 0.13} 0.06 ${legZ + 0.07}`, [0.13, 0.12, 0.26], darkBronze);
  }
}
