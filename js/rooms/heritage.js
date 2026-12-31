import { lightExhibitModel } from '../components/exhibit-lighting.js';
import { loadExhibitModel } from '../components/exhibit-model.js';
import { connectNearbyModels } from '../components/proximity-models.js';
import { heritageDisplays } from '../config/heritage-displays.js';
import { heritageModelLoading, heritageModels } from '../config/heritage-models.js';
import { heritageData } from '../data/heritage.js';
import { add, box, finishes, label } from './architecture.js';
import { trim } from './interior-architecture.js';
import { buildHeritageArchitecture } from './heritage-architecture.js';

const labelPlate = 'color: #3D4744; roughness: 0.88';
const labelInlay = 'color: #AF9C7D; roughness: 0.6; emissive: #F7C88D; emissiveIntensity: 0';
const diffuser = 'shader: flat; color: #F7F6EF';
const glass = 'shader: flat; color: #E0E6E4; opacity: 0.06; transparent: true; depthWrite: false; side: front';

export function buildHeritage(parent, room) {
  return buildHeritageArchitecture(parent, room, heritageDisplays.filter((display) => display.category));
}

export function buildHeritageDisplays(gallery, room, camera) {
  const exhibits = [];
  for (const display of heritageDisplays) {
    const stand = add(gallery, 'a-entity', {
      id: `heritage-display-${display.id}`,
      position: `${display.x} 0 ${display.z}`, rotation: `0 ${display.yaw} 0`,
    });
    const { mount, fallback, indicator, bounds } = displayBuilders[display.kind](stand, display);
    const resource = heritageModels[display.id];
    if (!resource) continue;

    exhibits.push({
      data: heritageData[display.id],
      spaceId: room.id,
      x: room.origin.x + display.x,
      z: room.origin.z + display.z,
      loadModel: () => loadExhibitModel(mount, fallback, resource, bounds,
        resource.reflective ? lightExhibitModel : undefined, heritageModelLoading),
      setHighlighted: (active) => indicator.setAttribute('material', 'emissiveIntensity', active ? 0.65 : 0),
    });
  }
  connectNearbyModels(camera, gallery, room.id, exhibits, heritageModelLoading);
  return exhibits;
}

function nameplate(stand, name, y, width, z, subtitle) {
  const height = subtitle ? 0.32 : 0.21;
  const face = z + 0.022;
  const longestLine = Math.max(...name.split('\n').map((line) => line.length));
  box(stand, `0 ${y} ${z}`, [width, height, 0.036], labelPlate);
  label(stand, name, `0 ${y + (subtitle ? 0.055 : 0)} ${face}`, width - 0.10,
    subtitle ? 16 : Math.max(17, longestLine + 3));
  if (subtitle) label(stand, subtitle, `0 ${y - 0.063} ${face}`, width - 0.24, 23, '#EADBC4');
  return box(stand, `0 ${y - height / 2 + 0.018} ${face}`, [width * 0.58, 0.012, 0.010], labelInlay);
}

function buildJersey(stand, { id, name, width: worldWidth, depth: worldDepth, fabric, trim: collarColor, subtitle }) {
  const width = worldDepth; // The stand faces the aisle after a quarter turn.
  const depth = worldWidth;
  const halfDepth = depth / 2;
  const isFigure = id === 'galatasaray';
  const baseHeight = isFigure ? 0.35 : 0.105;
  const mountHeight = 1.82;
  const backZ = -halfDepth + 0.105;

  const jerseyBackdrop = id === 'milan-home' || id === 'milan-third' ? 'heritageKitBacking' : 'heritageTextile';
  trim(stand, [
    [0, 0.042, -0.075, width - 0.05, 0.084, depth - 0.18],
    [0, 0.094, -0.075, width - 0.04, 0.022, depth - 0.17],
  ], 'caseStone');

  // Oak faces both the outer walkway and the aisle; the front remains open.
  trim(stand, [[0, 1.55, backZ - 0.012, width - 0.115, 2.90, 0.202]], 'oak');
  trim(stand, [[0, 1.57, backZ + 0.091, width - 0.22, 2.79, 0.014]],
    isFigure ? 'heritageFigureBacking' : jerseyBackdrop);
  trim(stand, [[0, 3.009, -0.152, width, 0.042, depth - 0.31]], 'ivory');
  trim(stand, [
    ...[-1, 1].map((side) => [side * (width / 2 - 0.071), 1.56, backZ + 0.079, 0.035, 2.87, 0.086]),
    [0, 2.99, -0.141, width - 0.08, 0.022, depth - 0.36],
  ], 'aluminium');
  trim(stand, [[0, 2.983, 0.222, width - 0.23, 0.012, 0.028]], diffuser);

  if (isFigure) {
    // Match the existing platform height and keep the figure's feet clear.
    trim(stand, [[0, 0.219, -0.023, 1.32, 0.228, 0.80]], 'ivory');
    trim(stand, [[0, 0.339, -0.023, 1.35, 0.022, 0.83]], 'caseStone');
    trim(stand, [[0, 0.310, 0.383, 1.17, 0.009, 0.010]], 'champagne');
  } else {
    box(stand, '0 2.594 -0.25', [0.025, 0.026, 0.34], finishes.steel);
  }
  const plateZ = backZ + 0.116;
  const indicator = isFigure
    ? nameplate(stand, name, 2.58, width - 0.21, plateZ, subtitle)
    : nameplate(stand, name, 0.61, width - 0.19, plateZ);

  const mount = add(stand, 'a-entity', { id: `heritage-model-${id}`, position: `0 ${mountHeight} -0.11` });
  const shirt = add(mount, 'a-entity', { scale: '1.03 1.03 1.03', visible: true });
  add(shirt, 'a-entity', { geometry: 'primitive: museum-jersey', material: `color: ${fabric}; roughness: 0.92` });
  add(shirt, 'a-entity', {
    geometry: 'primitive: museum-jersey; collar: true', position: '0 0 0.094',
    material: `color: ${collarColor}; roughness: 0.9`,
  });
  return {
    mount, fallback: shirt, indicator,
    bounds: { min: [-0.76, baseHeight - mountHeight, -0.28], max: [0.76, 1.13, 0.59] },
  };
}

function buildObjectBase(stand, { id, name }, height, width, depth, finish) {
  const topThickness = 0.052;
  const topY = height - topThickness / 2;
  const bodyBottom = 0.095;
  const bodyHeight = height - topThickness - bodyBottom;
  trim(stand, [
    [0, 0.037, 0, width + 0.11, 0.074, depth + 0.11],
    [0, topY, 0, width, topThickness, depth],
  ], 'caseStone');
  trim(stand, [[0, bodyBottom + bodyHeight / 2, 0, width - 0.085, bodyHeight, depth - 0.085]], finish);
  trim(stand, [[0, topY - 0.009, depth / 2 + 0.002, width - 0.10, 0.010, 0.006]], 'champagne');
  const indicator = nameplate(stand, name, height - 0.19, width - 0.10, depth / 2 - 0.037);
  const mount = add(stand, 'a-entity', { id: `heritage-model-${id}`, position: `0 ${height} 0` });
  return { mount, indicator };
}

function lightArtifact(stand, id, y, color, intensity) {
  const target = `heritage-spot-${id}`;
  add(stand, 'a-entity', { id: target, position: `0 ${y} 0` });
  add(stand, 'a-entity', {
    position: '-0.37 2.61 0.78',
    light: `type: spot; color: ${color}; intensity: ${intensity}; angle: 26; penumbra: 0.72; distance: 3.9; decay: 2; target: #${target}`,
  });
}

function buildBoot(stand, display) {
  const height = 1.18;
  const riser = 0.058;
  const { mount, indicator } = buildObjectBase(stand, display, height - riser, 0.88, 0.74, 'oak');
  // The shoe rests on a small angled inset above the recessed body.
  const cap = box(stand, `0 ${height - riser / 2} 0`, [0.47, riser, 0.29], finishes.slate);
  cap.setAttribute('rotation', '0 -20 0');
  mount.setAttribute('position', `0 ${height} 0`);
  lightArtifact(stand, display.id, height + 0.07, '#FFF9F2', 3.25);
  const boot = add(mount, 'a-entity', { rotation: '0 -24 0', scale: '0.43 0.43 0.43', visible: true });
  const leather = 'color: #713A31; roughness: 0.62';
  box(boot, '0 0.035 0', [0.84, 0.07, 0.34], finishes.steel);
  add(boot, 'a-sphere', { position: '0.08 0.143 0', scale: '1.46 0.35 0.55', radius: 0.27, material: leather });
  add(boot, 'a-sphere', { position: '-0.23 0.192 0', scale: '0.61 0.63 0.56', radius: 0.26, material: leather });
  box(boot, '-0.143 0.27 0', [0.17, 0.04, 0.2], finishes.graphite);
  for (const x of [-0.015, 0.06, 0.135]) {
    box(boot, `${x} 0.239 0.003`, [0.019, 0.012, 0.147], finishes.inlay);
  }
  return {
    mount, fallback: boot, indicator,
    bounds: { min: [-0.25, 0, -0.20], max: [0.25, 0.28, 0.20] },
  };
}

function buildBall(stand, display) {
  const height = 1.02;
  const width = 0.82;
  const depth = 0.72;
  const caseHeight = 0.70;
  const caseCenter = height + caseHeight / 2;
  const { mount, indicator } = buildObjectBase(stand, display, height, width, depth, 'ivory');
  lightArtifact(stand, display.id, height + 0.41, '#FCFAF5', 2.38);
  const profiles = [[0, height + caseHeight + 0.012, 0, width, 0.024, depth]];
  for (const side of [-1, 1]) {
    const x = side * (width / 2 - 0.015);
    const z = side * (depth / 2 - 0.015);
    add(stand, 'a-plane', {
      position: `0 ${caseCenter} ${z}`, rotation: `0 ${side < 0 ? 180 : 0} 0`,
      width: width - 0.03, height: caseHeight, material: glass,
    });
    add(stand, 'a-plane', {
      position: `${x} ${caseCenter} 0`, rotation: `0 ${side * 90} 0`,
      width: depth - 0.03, height: caseHeight, material: glass,
    });
    for (const edge of [-1, 1]) profiles.push([x, caseCenter, edge * z, 0.022, caseHeight, 0.022]);
  }
  trim(stand, profiles, 'aluminium');
  add(mount, 'a-cylinder', {
    position: '0 0.146 0', radius: 0.059, height: 0.292, 'segments-height': 1, 'interior-surface': 'aluminium',
  });
  add(mount, 'a-cylinder', {
    position: '0 0.298 0', radius: 0.087, height: 0.012, 'segments-height': 1, 'interior-surface': 'caseStone',
  });
  const fallback = add(mount, 'a-entity', { visible: true });
  add(fallback, 'a-icosahedron', {
    position: '0 0.415 0', radius: 0.111, detail: 1, material: 'color: #EFEBDC; roughness: 0.63; flatShading: true',
  });
  const band = 'color: #718877; roughness: 0.76';
  add(fallback, 'a-torus', {
    position: '0 0.415 0', rotation: '90 24 0', radius: 0.108, 'radius-tubular': 0.004, material: band,
  });
  return {
    mount, fallback, indicator,
    bounds: { min: [-0.36, 0.304, -0.31], max: [0.36, 0.67, 0.31] },
  };
}

function buildAward(stand, display) {
  const height = 1.02;
  const { mount, indicator } = buildObjectBase(stand, display, height, 0.94, 0.82, 'limestone');
  lightArtifact(stand, display.id, height + 0.37, '#FFF2DF', 2.6);
  const fallback = add(mount, 'a-entity', { visible: true });
  box(fallback, '0 0.067 0', [0.55, 0.134, 0.46], finishes.slate);
  add(fallback, 'a-cone', {
    position: '0 0.19 0', 'radius-bottom': 0.19, 'radius-top': 0.15, height: 0.12, material: finishes.brass,
  });
  add(fallback, 'a-icosahedron', {
    position: '0 0.49 0', radius: 0.25, detail: 1, material: 'color: #CBB071; roughness: 0.35; metalness: 0.28; flatShading: true',
  });
  return {
    mount, fallback, indicator,
    bounds: { min: [-0.43, 0, -0.38], max: [0.43, 0.91, 0.38] },
  };
}

const displayBuilders = { jersey: buildJersey, boot: buildBoot, ball: buildBall, award: buildAward };
