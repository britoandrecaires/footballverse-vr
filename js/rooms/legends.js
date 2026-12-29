import { legendData } from '../data/legends.js';
import { add, box, finishes, label } from './architecture.js';
import { buildGallery } from './gallery.js';
import { buildLegendFigure } from './legend-figure.js';

const panel = 'color: #20232A; roughness: 0.64; metalness: 0.18';
const brushedMetal = 'color: #807466; roughness: 0.46; metalness: 0.32';
const pitchLines = 'color: #8A7562; roughness: 0.9';

const displayStyles = {
  pele: { color: '#A8BD76', dark: '#475536', pose: 12 },
  maradona: { color: '#8BBBD6', dark: '#3A566A', pose: -14 },
  ronaldo: { color: '#CC7E79', dark: '#6A3F42', pose: 24 },
  messi: { color: '#A7C9D7', dark: '#4C626C', pose: -24 },
};

export function buildLegends(parent, room) {
  const gallery = buildGallery(parent, room, {
    wallPanel: 'color: #342B31; roughness: 0.8',
    accent: 'shader: flat; color: #9F7882',
    bays: 2,
  });
  const wallFace = -room.depth / 2 + 0.27;
  label(gallery, 'HALL OF FAME', `0 2.45 ${wallFace}`, 3.4, 17, '#DFC2A0');
  box(gallery, '0 0.008 -4.85', [5.8, 0.012, 0.024], pitchLines);
  add(gallery, 'a-ring', {
    position: '0 0.018 -4.85',
    rotation: '-90 0 0',
    'radius-inner': 0.63,
    'radius-outer': 0.655,
    'segments-theta': 40,
    material: pitchLines,
  });
  add(gallery, 'a-entity', {
    position: '0 3.9 -1.05',
    light: 'type: point; color: #F7DBB6; intensity: 1.6; distance: 6; decay: 2',
  });
  return gallery;
}

function buildNameplate(parent, data, color) {
  // System fonts keep accented names legible without adding an external font or image.
  const canvas = document.createElement('canvas');
  canvas.id = `nameplate-${data.id}`;
  canvas.width = 512;
  canvas.height = 192;
  canvas.hidden = true;
  const ink = canvas.getContext('2d');
  ink.fillStyle = '#17191F';
  ink.fillRect(0, 0, canvas.width, canvas.height);
  ink.textAlign = 'center';
  ink.fillStyle = '#FFF4E4';
  ink.font = 'bold 43px system-ui, sans-serif';
  ink.fillText(data.name.toLocaleUpperCase('pt-PT'), 256, 72, 462);
  ink.fillStyle = color;
  ink.font = 'bold 28px system-ui, sans-serif';
  ink.fillText(`${data.nationality.toLocaleUpperCase('pt-PT')}  ·  ${data.number}`, 256, 119);
  ink.fillStyle = '#E5CBB3';
  ink.font = '27px system-ui, sans-serif';
  ink.fillText(data.title, 256, 159);
  document.body.append(canvas);

  add(parent, 'a-plane', {
    position: '0 2.57 -0.29',
    width: 1.57,
    height: 0.59,
    material: `shader: flat; src: #${canvas.id}`,
  });
}

function buildDisplay(gallery, room, { id, x, z, yaw }) {
  const data = legendData[id];
  const { color, dark, pose } = displayStyles[id];
  const accent = `shader: flat; color: ${color}`;
  const dimAccent = `shader: flat; color: ${dark}`;
  const display = add(gallery, 'a-entity', {
    id: `display-${id}`,
    position: `${x} 0 ${z}`,
    rotation: `0 ${yaw} 0`,
  });

  box(display, '0 0.14 0', [1.84, 0.28, 0.93], finishes.graphite);
  box(display, '0 0.32 0', [1.73, 0.08, 0.86], brushedMetal);
  box(display, '0 1.63 -0.37', [1.8, 2.61, 0.15], panel);
  box(display, '0 2.94 -0.35', [1.86, 0.045, 0.20], brushedMetal);
  box(display, '-0.86 1.62 -0.286', [0.036, 2.56, 0.03], brushedMetal);
  box(display, '0.86 1.62 -0.286', [0.036, 2.56, 0.03], brushedMetal);
  const indicator = box(display, '0 0.285 0.452', [1.66, 0.024, 0.024], dimAccent);
  const sideLight = box(display, '0.75 1.26 -0.278', [0.027, 1.67, 0.022], dimAccent);

  add(display, 'a-ring', {
    position: '-0.21 1.35 -0.286',
    'radius-inner': 0.49,
    'radius-outer': 0.50,
    'segments-theta': 40,
    material: dimAccent,
  });
  label(display, String(data.number).padStart(2, '0'), '0.49 1.61 -0.265', 0.64, 3.1, color);
  buildNameplate(display, data, color);
  buildLegendFigure(display, accent, pose);
  add(display, 'a-icosahedron', {
    position: '0.45 0.49 0.23',
    radius: 0.125,
    detail: 0,
    material: 'color: #CEC2AC; roughness: 0.58; flatShading: true',
  });

  return {
    data,
    spaceId: room.id,
    touchLabel: 'Explorar jogador',
    x: room.origin.x + x,
    z: room.origin.z + z,
    setHighlighted(active) {
      indicator.setAttribute('material', active ? finishes.warmLight : dimAccent);
      sideLight.setAttribute('material', active ? accent : dimAccent);
    },
  };
}

export function buildLegendDisplays(gallery, room, displays) {
  return displays.map((display) => buildDisplay(gallery, room, display));
}
