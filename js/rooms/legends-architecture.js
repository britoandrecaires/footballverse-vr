import { add, label } from './architecture.js';
import { legendZones } from '../config/legends-displays.js';
import { registerInteriorArchitecture, trim } from './interior-architecture.js';

const graphite = 'color: #242529; roughness: 0.88';
const bronze = 'color: #81705B; roughness: 0.55; metalness: 0.24';
const ceilingLight = 'shader: flat; color: #E1C5A2';

function registerLegendsFinishes(aframe) {
  registerInteriorArchitecture(aframe);
  if (aframe.components?.['legends-tint']) return;
  // Share the existing procedural textures and keep the colour palette local to this gallery.
  aframe.registerComponent('legends-tint', {
    schema: { type: 'color' },
    dependencies: ['interior-surface'],
    init() {
      this.el.components.material.material.color.set(this.data);
    },
  });
}

function buildFloor(gallery, width, depth) {
  add(gallery, 'a-plane', {
    position: '0 -0.003 0', rotation: '-90 0 0', width, height: depth,
    material: 'color: #363432; roughness: 0.94',
  });
  add(gallery, 'a-entity', {
    geometry: `primitive: interior-paving; width: ${width}; depth: ${depth}`,
    'interior-surface': 'floor', 'legends-tint': '#525257',
  });
  trim(gallery, [-1.23, 1.23].map((x) => [x, 0.002, 0, 0.012, 0.004, depth - 0.7]), bronze);
}

function buildWalls(gallery, width, depth, height) {
  const horizontal = width / 2;
  const vertical = depth / 2;
  trim(gallery, [
    [0, height / 2, -vertical, width, height, 0.24],
    [0, height / 2, vertical, width, height, 0.24],
    ...[-horizontal, horizontal].map((x) => [x, height / 2, 0, 0.24, height, depth]),
  ], 'plaster').setAttribute('legends-tint', '#464649');

  const reveals = [];
  const pilasters = [];
  for (const side of [-1, 1]) {
    const x = side * (horizontal - 0.16);
    reveals.push([x, 0.12, 0, 0.10, 0.24, depth - 0.26]);
    for (const z of [-4.34, -2.13, 3.78, 4.91]) {
      pilasters.push([x, 2.26, z, 0.12, 4.04, 0.08]);
    }
  }
  trim(gallery, reveals, graphite);
  trim(gallery, pilasters, 'displayOak');

  const end = -vertical + 0.20;
  trim(gallery, [
    [0, 2.26, end, 6.24, 3.78, 0.16],
    ...[-3.23, 3.23].map((x) => [x, 2.26, end + 0.015, 0.11, 3.78, 0.23]),
  ], 'caseStone').setAttribute('legends-tint', '#303138');
}

function buildEntryIdentity(gallery, depth) {
  const identity = add(gallery, 'a-entity', {
    id: 'legends-entry-identity', position: `0.93 2.67 ${depth / 2 - 0.17}`, rotation: '0 180 0',
  });
  trim(identity, [[0, 0, 0, 3.14, 0.84, 0.15]], 'caseStone').setAttribute('legends-tint', '#303138');
  trim(identity, [
    [0, 0.36, 0.080, 0.60, 0.013, 0.012],
    [0, -0.29, 0.080, 1.96, 0.010, 0.012],
  ], bronze);
  label(identity, 'LEGENDS ROOM', '0 0.14 0.096', 2.62, 17, '#F5EEE4');
  label(identity, 'THE PLAYERS WHO DEFINED FOOTBALL', '0 -0.15 0.096', 2.38, 38, '#DFCCB3');
}

function buildZoneSign(gallery, { title, subtitle, x, z, yaw, width }) {
  const sign = add(gallery, 'a-entity', {
    class: 'legend-zone', position: `${x} 0 ${z}`, rotation: `0 ${yaw} 0`,
    'aria-label': `${title.replaceAll('\n', ' ')} · ${subtitle.replaceAll('\n', ' ')}`,
  });
  if (yaw) {
    trim(sign, [[0, 1.72, -0.02, width, 3.40, 0.065]], 'caseStone').setAttribute('legends-tint', '#34343A');
    trim(sign, [[0, 3.36, 0.032, width - 0.14, 0.018, 0.019]], bronze);
  } else {
    trim(sign, [
      [0, 3.85, 0.026, 0.68, 0.018, 0.012],
      [0, 2.76, 0.026, 1.27, 0.012, 0.010],
    ], bronze);
  }
  const titleY = yaw ? 3.09 : 3.39;
  const accented = title === 'PELÉ';
  const titleWidth = yaw ? 1.52 : 2.40;
  const wrapCount = title === 'LIONEL MESSI' ? 18 : 15;
  label(sign, accented ? 'PELE' : title, `0 ${titleY} 0.032`, titleWidth, accented ? 9 : yaw ? wrapCount : 19);
  if (accented) {
    add(sign, 'a-plane', {
      position: `0.224 ${titleY + 0.085} 0.034`, rotation: '0 0 42', width: 0.040, height: 0.012,
      material: 'shader: flat; color: #F5EEE4',
    });
  }
  label(sign, subtitle, `0 ${yaw ? 2.755 : 2.99} 0.032`, yaw ? 1.40 : 1.78, yaw ? 23 : 21, '#DFCCB3');
}

function buildCeiling(gallery, width, depth, height) {
  trim(gallery, [
    [0, height + 0.1, 0, width, 0.20, depth],
    ...[-1, 1].map((side) => [side * (width / 2 - 0.67), height - 0.13, 0, 1.34, 0.26, depth]),
    ...[-1, 1].map((side) => [0, height - 0.22, side * (depth / 2 - 0.28), width - 0.26, 0.44, 0.56]),
  ], 'paintedSteel').setAttribute('legends-tint', '#393A3D');
  const sectionDepth = (depth - 1.20) / 5;
  const ceilingPanels = [-2, -1, 0, 1, 2].map((section) =>
    [0, height - 0.041, section * sectionDepth, 4.27, 0.10, sectionDepth - 0.027]);
  trim(gallery, ceilingPanels, 'paintedSteel').setAttribute('legends-tint', '#48474A');
  trim(gallery, [-2.64, -2.43, -2.22, 2.22, 2.43, 2.64].map((x) =>
    [x, height - 0.21, 0, 0.075, 0.32, depth - 0.95]), 'fumedOak');
  trim(gallery, [-2.55, 2.55].map((x) => [x, height - 0.372, 0, 0.028, 0.012, depth - 1.45]), ceilingLight);
}

function buildExit(gallery, { id, origin, depth, exit }) {
  const portal = add(gallery, 'a-entity', {
    id: `exit-${id}`, position: `${exit.x - origin.x} 0 ${depth / 2 - 0.18}`, rotation: '0 180 0',
  });
  trim(portal, [
    [0, 1.52, 0, 2.74, 3.04, 0.22],
    [0, 2.55, 0.16, 2.30, 0.34, 0.06],
  ], graphite);
  trim(portal, [
    [-0.521, 1.13, 0.138, 1.03, 2.26, 0.035],
    [0.521, 1.13, 0.138, 1.03, 2.26, 0.035],
  ], 'displayOak');
  trim(portal, [
    ...[-1.11, 1.11].map((x) => [x, 1.17, 0.164, 0.03, 2.34, 0.032]),
    [0, 2.34, 0.164, 2.25, 0.03, 0.035],
  ], bronze);
  trim(portal, [[0, 2.78, 0.166, 2.30, 0.025, 0.018]], ceilingLight);
  label(portal, 'EXIT TO LOBBY', '0 2.55 0.195', 2.31, 16, '#F5EEE4');
}

export function buildLegends(parent, room) {
  registerLegendsFinishes(window.AFRAME);
  const { id, origin, width, depth, height } = room;
  const gallery = add(parent, 'a-entity', { id: `room-${id}`, position: origin, visible: false });
  buildFloor(gallery, width, depth);
  buildWalls(gallery, width, depth, height);
  buildCeiling(gallery, width, depth, height);
  buildExit(gallery, room);
  buildEntryIdentity(gallery, depth);
  for (const zone of legendZones) buildZoneSign(gallery, zone);

  add(gallery, 'a-entity', { light: 'type: ambient; color: #F2ECE7; intensity: 1.41' });
  for (const side of [-1, 1]) {
    add(gallery, 'a-entity', {
      position: `${side * 3.4} 3.7 4`,
      light: 'type: directional; color: #F8EFDF; intensity: 0.92',
    });
  }
  // Aim the same three spotlights at face height, with a shallower angle from the aisle.
  for (const { id, position, target, intensity, angle } of [
    { id: 'west', position: '-0.25 3.27 -0.55', target: '-3.05 1.63 -0.55', intensity: 10.2, angle: 58 },
    { id: 'east', position: '0.25 3.27 0.16', target: '3.05 1.63 0.16', intensity: 6.1, angle: 58 },
    { id: 'rear', position: '0 2.66 -2.55', target: '0 1.91 -5.27', intensity: 13.2, angle: 56 },
  ]) {
    const targetId = `legends-light-target-${id}`;
    add(gallery, 'a-entity', { id: targetId, position: target });
    add(gallery, 'a-entity', {
      position,
      light: `type: spot; color: #FFF0E0; intensity: ${intensity}; angle: ${angle}; penumbra: 0.65; distance: 6.4; decay: 2; target: #${targetId}`,
    });
  }
  return gallery;
}
