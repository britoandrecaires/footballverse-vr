import { add, label } from './architecture.js';
import { addPaving, profile, registerInteriorArchitecture, trim, warmDiffuser } from './interior-architecture.js';

const lettering = '#352F2A';
const inlay = 'color: #A49983; roughness: 0.66';
const reveal = 'color: #80776A; roughness: 0.86';
const diffuser = 'shader: flat; color: #FFF4DC';

function buildShell(gallery, room, bays) {
  const { width, depth, height } = room;
  const halfWidth = width / 2;
  const halfDepth = depth / 2;

  addPaving(gallery, room);
  trim(gallery, [
    [0, height / 2, -halfDepth, width, height, 0.24],
    [0, height / 2, halfDepth, width, height, 0.24],
    [-halfWidth, height / 2, 0, 0.24, height, depth],
    [halfWidth, height / 2, 0, 0.24, height, depth],
  ], 'limestone');

  for (const side of [-1, 1]) {
    const wallX = side * (halfWidth - 0.12);
    const reveals = [];
    const timber = [];
    const slats = [];
    const surrounds = [];
    const slots = [];
    for (const z of bays) {
      // The recess behind each display stays beyond the visitor's wall clearance.
      reveals.push([wallX - side * 0.022, 1.95, z, 0.12, 3.28, 2.92]);
      timber.push([wallX - side * 0.088, 1.92, z, 0.033, 2.93, 2.55]);
      surrounds.push(
        [wallX - side * 0.10, 1.98, z - 1.52, 0.26, 3.76, 0.18],
        [wallX - side * 0.10, 1.98, z + 1.52, 0.26, 3.76, 0.18],
        [wallX - side * 0.104, 3.53, z, 0.24, 0.306, 2.88],
      );
      for (const edge of [-1, 1]) {
        for (const offset of [1.01, 1.105, 1.2]) {
          slats.push([wallX - side * 0.124, 1.92, z + edge * offset, 0.055, 2.91, 0.034]);
        }
      }
      slots.push([wallX - side * 0.168, 3.33, z, 0.063, 0.021, 2.64]);
    }
    trim(gallery, reveals, reveal);
    trim(gallery, timber, 'displayOak');
    trim(gallery, slats, 'darkOak');
    trim(gallery, surrounds, 'ivory');
    trim(gallery, slots, warmDiffuser);
    trim(gallery, [
      [wallX - side * 0.08, 0.185, 0, 0.16, 0.37, depth - 0.24],
      [wallX - side * 0.096, 3.765, 0, 0.18, 0.056, depth - 0.24],
    ], 'ivory');
  }

  trim(gallery, [-1.46, 1.46].map((x) => [x, 0.0025, -0.62, 0.023, 0.005, depth - 2.38]), inlay);
}

function buildCeiling(gallery, { width, depth, height }, bays) {
  const edge = width / 2 - 0.115;
  const upper = height - 0.045;
  const lower = 3.86;
  const opening = 1.97;
  const span = depth - 0.24;
  const ceiling = add(gallery, 'a-entity', { id: 'trophy-ceiling' });
  trim(ceiling, [[0, upper + 0.025, 0, width - 0.2, 0.05, span]], 'plaster');

  for (const side of [-1, 1]) {
    const soffit = [
      [opening, upper], [2.28, lower + 0.14], [edge, lower + 0.14],
      [edge, lower + 0.32], [2.41, lower + 0.32], [opening + 0.15, upper + 0.025],
    ];
    profile(ceiling, soffit.map(([x, y]) => [x * side, y]), -span / 2, span, 'paintedSteel');
    const wingX = side * (2.31 + edge) / 2;
    trim(ceiling, bays.map((z) => [wingX, lower + 0.07, z, edge - 2.31, 0.125, 3.17]), 'plaster');
    trim(ceiling, bays.map((z) => [side * 2.52, lower, z, 0.065, 0.018, 2.75]), diffuser);
    trim(ceiling, [[side * (opening - 0.047), upper - 0.038, 0, 0.059, 0.067, span]], 'champagne');
  }

  for (const z of bays) {
    trim(ceiling, [[0, upper - 0.08, z, opening * 2 - 0.19, 0.095, 3.15]], 'ivory');
  }
  trim(ceiling, bays.map((z) => [0, upper - 0.136, z, opening * 2 - 0.33, 0.024, 0.037]), diffuser);
}

function buildTitleWall(gallery, { depth }) {
  const z = -depth / 2;
  trim(gallery, [[0, 2.61, z + 0.17, 6.43, 2.6, 0.17]], 'ivory');
  trim(gallery, [
    [0, 3.87, z + 0.27, 6.03, 0.028, 0.054],
    [-3.02, 2.67, z + 0.261, 0.033, 2.43, 0.034],
    [3.02, 2.67, z + 0.261, 0.033, 2.43, 0.034],
    [0, 2.91, z + 0.263, 0.61, 0.017, 0.02],
  ], 'champagne');
  label(gallery, 'TROPHY ROOM', `0 3.32 ${z + 0.263}`, 5.1, 14, lettering);
  label(gallery, 'THE GREATEST TROPHIES IN FOOTBALL', `0 2.66 ${z + 0.264}`, 5.45, 37, '#29241F');
}

function buildExit(gallery, { id, exit, origin, depth }) {
  const doorway = add(gallery, 'a-entity', {
    id: `exit-${id}`, position: `${exit.x - origin.x} 0 ${depth / 2 - 0.18}`, rotation: '0 180 0',
  });
  trim(doorway, [
    [0, 3.03, 0.002, 2.72, 0.44, 0.36],
    [-1.21, 1.43, 0.002, 0.25, 2.86, 0.36],
    [1.21, 1.43, 0.002, 0.25, 2.86, 0.36],
  ], 'ivory');
  trim(doorway, [
    [-0.533, 1.399, 0.023, 1.047, 2.76, 0.121],
    [0.533, 1.399, 0.023, 1.047, 2.76, 0.121],
  ], 'fumedOak');
  trim(doorway, [
    [-0.16, 1.23, 0.105, 0.041, 0.58, 0.048],
    [0.16, 1.23, 0.105, 0.041, 0.58, 0.048],
    [0, 2.79, 0.114, 2.19, 0.034, 0.06],
  ], 'champagne');
  trim(doorway, [[0, 2.766, 0.125, 2.1, 0.015, 0.032]], diffuser);
  label(doorway, 'EXIT TO LOBBY', '0 3.025 0.189', 2.28, 16, lettering);
}

export function buildTrophyArchitecture(parent, room, bays) {
  registerInteriorArchitecture(window.AFRAME);
  const gallery = add(parent, 'a-entity', { id: `room-${room.id}`, position: room.origin, visible: false });
  buildShell(gallery, room, bays);
  buildCeiling(gallery, room, bays);
  buildTitleWall(gallery, room);
  buildExit(gallery, room);
  add(gallery, 'a-entity', { light: 'type: hemisphere; color: #F7F1E6; groundColor: #B0A498; intensity: 1.44' });
  add(gallery, 'a-entity', {
    light: 'type: directional; color: #FFF6E7; intensity: 1.36', position: `-1.6 ${room.height + 2.5} 3.6`,
  });
  return gallery;
}
