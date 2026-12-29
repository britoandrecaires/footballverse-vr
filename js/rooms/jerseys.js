import { jerseyData } from '../data/jerseys.js';
import { add, box, finishes, label } from './architecture.js';
import { buildGallery } from './gallery.js';
import { buildJerseyModel } from './jersey-model.js';

export function buildJerseys(parent, room) {
  return buildGallery(parent, room, {
    wallPanel: 'color: #263237; roughness: 0.85',
    accent: 'shader: flat; color: #788F93',
    bays: 4,
  });
}

const backPanel = 'color: #242F36; roughness: 0.86';
const mutedLight = 'shader: flat; color: #788F93';

function buildDisplay(gallery, room, { id, x, z, width, depth }) {
  const data = jerseyData[id];
  const face = width / 2;
  const display = add(gallery, 'a-entity', {
    id: `display-${id}`, position: `${x} 0 ${z}`, rotation: `0 ${x < 0 ? 90 : -90} 0`,
  });

  box(display, '0 0.18 0', [depth, 0.36, width], finishes.slate);
  box(display, `0 1.81 ${-face + 0.18}`, [depth - 0.16, 3.02, 0.26], backPanel);
  box(display, '0 3.22 0', [depth, 0.18, width], finishes.steel);
  box(display, `0 3.122 ${face - 0.15}`, [depth - 0.22, 0.018, 0.035], finishes.whiteLight);
  const indicator = box(display, `0 0.365 ${face - 0.02}`, [depth - 0.1, 0.025, 0.04], mutedLight);

  for (const side of [-1, 1]) {
    box(display, `${side * (depth / 2 - 0.065)} 1.78 0`, [0.13, 2.92, width], finishes.steel);
  }

  box(display, `0 0.74 ${face - 0.044}`, [depth - 0.23, 0.60, 0.075], finishes.graphite);
  label(display, (data.plaqueName ?? data.selection).toUpperCase(), `0 0.865 ${face}`, 1.64, 13);
  const competition = data.competition === 'Campeonato da Europa' ? 'EURO' : 'MUNDIAL';
  label(display, `${competition} ${data.year}`, `0 0.64 ${face}`, 1.68, 23, '#C3D7D7');
  label(display, 'ESTUDO 3D', `0 0.51 ${face}`, 1.04, 22, '#AABEC0');

  buildJerseyModel(display, id);
  add(display, 'a-entity', {
    position: `0 2.83 ${face - 0.08}`,
    light: 'type: point; color: #F7F1E5; intensity: 1.6; distance: 2.1; decay: 2',
  });

  return {
    data,
    spaceId: room.id,
    touchLabel: 'Explorar camisola',
    x: room.origin.x + x,
    z: room.origin.z + z,
    setHighlighted: (active) => indicator.setAttribute('material', active ? finishes.warmLight : mutedLight),
  };
}

export function buildJerseyDisplays(gallery, room, displays) {
  return displays.map((display) => buildDisplay(gallery, room, display));
}
