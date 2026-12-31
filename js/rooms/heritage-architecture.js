import { add, label } from './architecture.js';
import { addPaving, registerInteriorArchitecture, trim } from './interior-architecture.js';

const lettering = '#323732';
const inlay = 'color: #9E927B; roughness: 0.7';
const diffuser = 'shader: flat; color: #F7F6EF';
const collectionBackings = { boot: 'heritageTextile', ball: 'heritageBallBacking', award: 'heritageAwardBacking' };

function buildShell(gallery, room) {
  const { width, depth, height } = room;
  const halfWidth = width / 2;
  const halfDepth = depth / 2;
  const span = depth - 0.24;
  addPaving(gallery, room);
  trim(gallery, [
    [0, height / 2, -halfDepth, width, height, 0.24],
    [0, height / 2, halfDepth, width, height, 0.24],
    [-halfWidth, height / 2, 0, 0.24, height, depth],
    [halfWidth, height / 2, 0, 0.24, height, depth],
  ], 'limestone');

  const timber = [];
  const joints = [];
  const wallSlots = [];
  const stone = [];
  for (const side of [-1, 1]) {
    const wall = side * (halfWidth - 0.19);
    stone.push([wall, 0.145, 0, 0.14, 0.29, span]);
    for (const z of [-7.65, -2.55, 2.55, 7.65]) {
      timber.push([wall, 2.12, z, 0.10, 3.28, 4.52]);
      for (const seam of [-1.12, 0, 1.12]) {
        joints.push([wall - side * 0.051, 2.12, z + seam, 0.012, 3.28, 0.016]);
      }
      stone.push([wall - side * 0.044, 2.14, z - 2.46, 0.17, 3.70, 0.16]);
      wallSlots.push([wall - side * 0.058, 3.81, z, 0.032, 0.016, 4.46]);
    }
  }
  trim(gallery, timber, 'oak');
  trim(gallery, joints, 'darkOak');
  trim(gallery, stone, 'ivory');
  trim(gallery, wallSlots, diffuser);
  trim(gallery, [-1.57, 1.57].map((x) => [x, 0.003, 0.65, 0.023, 0.006, depth - 3.8]), inlay);
}

function buildCeiling(gallery, { width, depth, height }) {
  const span = depth - 0.24;
  const canopy = add(gallery, 'a-entity', { id: 'heritage-canopy' });
  trim(canopy, [[0, height - 0.045, 0, width - 0.22, 0.09, span]], 'plaster');
  trim(canopy, [[0, 4.47, 0, 3.94, 0.16, span - 0.42]], 'darkOak');

  // Longitudinal battens and parallel lighting tracks follow the two display rows.
  const battens = Array.from({ length: 15 }, (_, i) =>
    [(i - 7) * 0.26, 4.35, 0, 0.11, 0.10, span - 0.60]);
  trim(canopy, battens, 'oak');
  trim(canopy, [-1, 1].flatMap((side) => [
    [side * 2.39, 4.41, 0, 0.43, 0.10, span - 0.58],
    [side * 4.72, 4.51, 0, 3.39, 0.072, span - 0.21],
  ]), 'paintedSteel');
  trim(canopy, [-1, 1].map((side) => [side * 2.39, 4.354, 0, 0.10, 0.018, span - 0.86]), diffuser);
  trim(canopy, [-1, 1].map((side) => [side * 2.615, 4.395, 0, 0.026, 0.051, span - 0.64]), 'aluminium');
}

function buildCollections(gallery, room, objects) {
  const wall = -room.depth / 2;
  const reveals = [];
  const strips = [];
  for (const object of objects) {
    trim(gallery, [[object.x, 1.58, wall + 0.21, 2.81, 2.74, 0.091]], collectionBackings[object.kind]);
    reveals.push(
      [object.x - 1.405, 1.58, wall + 0.275, 0.048, 2.80, 0.16],
      [object.x + 1.405, 1.58, wall + 0.275, 0.048, 2.80, 0.16],
      [object.x, 2.99, wall + 0.275, 2.82, 0.075, 0.16],
    );
    strips.push([object.x, 2.942, wall + 0.337, 2.67, 0.013, 0.026]);
    label(gallery, object.category, `${object.x} 2.63 ${wall + 0.279}`, 2.44, 21, '#FCF7EE');
  }
  trim(gallery, reveals, 'aluminium');
  trim(gallery, strips, diffuser);
  trim(gallery, [[0, 3.73, wall + 0.227, 9.91, 1.16, 0.129]], 'ivory');
  trim(gallery, [[0, 3.646, wall + 0.302, 0.76, 0.014, 0.021]], 'champagne');
  label(gallery, 'FOOTBALL HERITAGE ROOM', `0 4.028 ${wall + 0.305}`, 8.82, 25, lettering);
  label(gallery, 'THE EVOLUTION OF FOOTBALL EQUIPMENT', `0 3.49 ${wall + 0.305}`, 8.03, 43, lettering);

  trim(gallery, [[0, 3.56, 3.6, 2.85, 0.34, 0.079]], 'heritageTextile');
  trim(gallery, [-1.12, 1.12].map((x) => [x, 4.016, 3.6, 0.022, 0.654, 0.023]), 'aluminium');
  label(gallery, 'FOOTBALL JERSEYS', '0 3.55 3.648', 2.38, 19, '#FCF7EE');
}

function buildExit(gallery, { id, exit, origin, depth }) {
  const doorway = add(gallery, 'a-entity', {
    id: `exit-${id}`, position: `${exit.x - origin.x} 0 ${depth / 2 - 0.18}`, rotation: '0 180 0',
  });
  trim(doorway, [
    [0, 2.97, 0, 2.94, 0.42, 0.29],
    [-1.33, 1.40, 0, 0.28, 2.8, 0.29],
    [1.33, 1.40, 0, 0.28, 2.8, 0.29],
  ], 'ivory');
  trim(doorway, [-1, 1].map((side) => [side * 0.59, 1.36, 0.039, 1.16, 2.72, 0.10]), 'fumedOak');
  trim(doorway, [-1, 1].map((side) => [side * 0.169, 1.28, 0.11, 0.038, 0.48, 0.044]), 'aluminium');
  trim(doorway, [[0, 2.75, 0.132, 2.3, 0.016, 0.035]], diffuser);
  label(doorway, 'EXIT TO LOBBY', '0 2.968 0.153', 2.44, 16, lettering);
}

function lightGallery(gallery, { height }) {
  add(gallery, 'a-entity', { light: 'type: hemisphere; color: #F5FAFF; groundColor: #D0C9BB; intensity: 1.50' });
  add(gallery, 'a-entity', {
    light: 'type: directional; color: #FDFDFA; intensity: 1.14', position: `-1 ${height} 4.8`,
  });
  // Shared neutral fills model both rows, with one light per side.
  for (const side of [-1, 1]) {
    const target = `heritage-fill-${side < 0 ? 'left' : 'right'}`;
    add(gallery, 'a-entity', { id: target, position: `${side * 3.6} 1.76 0` });
    add(gallery, 'a-entity', {
      position: `${side * 0.4} 3.9 1.8`,
      light: `type: directional; color: #F9FCFF; intensity: 0.64; target: #${target}`,
    });
  }
}

export function buildHeritageArchitecture(parent, room, objects) {
  registerInteriorArchitecture(window.AFRAME);
  const gallery = add(parent, 'a-entity', { id: `room-${room.id}`, position: room.origin, visible: false });
  buildShell(gallery, room);
  buildCeiling(gallery, room);
  buildCollections(gallery, room, objects);
  buildExit(gallery, room);
  lightGallery(gallery, room);
  return gallery;
}
