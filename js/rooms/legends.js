import { legendPortraits } from '../config/legend-portraits.js';
import { legendsLicense, legendsModelLoading } from '../config/legends-displays.js';
import { legendData } from '../data/legends.js';
import { loadExhibitModel } from '../components/exhibit-model.js';
import { inspectGlb } from '../components/glb-material.js';
import { connectNearbyModels } from '../components/proximity-models.js';
import { add, label } from './architecture.js';
import { trim } from './interior-architecture.js';

export { buildLegends } from './legends-architecture.js';

const deckHeight = 0.14;
const graphite = 'color: #24252A; roughness: 0.87';
const bronze = 'color: #87765D; roughness: 0.53; metalness: 0.32';
const diffusedLight = 'shader: flat; color: #E7CCA5';
const dimMarker = 'shader: flat; color: #827460';
const armPoses = {
  'ronaldo-portugal': ['LeftArm_013', 'RightArm_039', 43],
  'ronaldo-madrid': ['mixamorigLeftArm_09', 'mixamorigRightArm_033', 15],
  'ronaldo-al-nassr': ['ValveBiped_Bip01_L_UpperArm_025', 'ValveBiped_Bip01_R_UpperArm_06', 15],
  maradona: ['LeftArm_013', 'RightArm_039', 34],
};

function relaxArms(model, [left, right, angle]) {
  const { Quaternion, Vector3, MathUtils } = window.AFRAME.THREE;
  const leftArm = model.getObjectByName(left);
  const rightArm = model.getObjectByName(right);
  if (!leftArm?.isBone || !rightArm?.isBone) return false;

  const forward = new Vector3(0, 0, 1).applyQuaternion(model.getWorldQuaternion(new Quaternion()));
  for (const [arm, degrees] of [[leftArm, -angle], [rightArm, angle]]) {
    // Rotate about the exhibit's front axis, expressed in the bone parent's frame.
    const axis = forward.clone().applyQuaternion(arm.parent.getWorldQuaternion(new Quaternion()).invert());
    arm.quaternion.premultiply(new Quaternion().setFromAxisAngle(axis, MathUtils.degToRad(degrees)));
  }
  model.updateMatrixWorld(true);
  return true;
}

function buildPlaque(parent, text, span, front) {
  const plaque = add(parent, 'a-entity', { position: `0 0.195 ${front}`, rotation: '-19 0 0' });
  trim(plaque, [[0, 0, 0, span - 0.12, 0.153, 0.05]], graphite);
  label(plaque, text, '0 0.023 0.033', span - 0.13, Math.max(20, text.length + 6), '#F5EEE4');
  return add(plaque, 'a-box', {
    class: 'legend-indicator', position: '0 -0.064 0.030',
    width: span - 0.28, height: 0.012, depth: 0.012, material: dimMarker,
  });
}

function buildFallback(mount, { player }) {
  const monogram = legendPortraits[player]?.monogram ?? { neymar: 'N', haaland: 'EH', neuer: 'MN' }[player];
  const fallback = add(mount, 'a-entity', { class: 'legend-fallback' });
  trim(fallback, [[0, 0.84, 0, 0.79, 1.68, 0.085]], graphite);
  trim(fallback, [
    [-0.37, 0.84, 0.051, 0.012, 1.55, 0.014],
    [0.37, 0.84, 0.051, 0.012, 1.55, 0.014],
    [0, 1.52, 0.053, 0.60, 0.013, 0.014],
  ], bronze);
  label(fallback, monogram, '0 0.89 0.068', 0.57, 3.4, legendPortraits[player]?.accent ?? '#DDC5A3');
  return fallback;
}

function buildDisplay(gallery, room, display) {
  const { id, player, x, z, width, depth, yaw, interactionX, interactionZ, interactionReach } = display;
  const side = yaw !== 0;
  const span = side ? depth : width;
  const platformDepth = side ? width : depth;
  const halfDepth = platformDepth / 2;
  const exhibit = add(gallery, 'a-entity', {
    id: `display-${id}`, position: `${x} 0 ${z}`, rotation: `0 ${yaw} 0`,
    'aria-label': `${legendData[player].name} · ${display.label}`,
  });
  const stone = trim(exhibit, [[0, 0.048, 0, span, 0.096, platformDepth]], 'caseStone');
  stone.setAttribute('legends-tint', '#464344');
  const bronzeDetails = [[0, 0.098, 0, span - 0.027, 0.018, platformDepth - 0.027]];
  if (player === 'pele') {
    for (const edge of [-1, 1]) {
      bronzeDetails.push([edge * 0.67, deckHeight, -0.03, 0.13, 0.006, 0.013]);
    }
  }
  trim(exhibit, bronzeDetails, bronze);
  trim(exhibit, [[0, 0.122, 0, span - 0.052, 0.036, platformDepth - 0.052]], 'displayOak');
  const indicator = buildPlaque(exhibit, display.label, span, halfDepth - 0.03);

  // The trim and luminaires repeat at each figure. The gallery shares the real lights.
  const fixtureHeight = side ? 2.26 : 2.43;
  trim(exhibit, [
    [0, fixtureHeight, -halfDepth + 0.05, span - 0.12, 0.055, 0.24],
    ...[-1, 1].map((edge) => [edge * (span / 2 - 0.24), fixtureHeight, -halfDepth - 0.14, 0.055, 0.045, 0.42]),
  ], 'displayOak').setAttribute('class', 'legend-luminaire');
  trim(exhibit, [[0, fixtureHeight - 0.032, -halfDepth + 0.13, span - 0.29, 0.01, 0.036]], diffusedLight);
  const mount = add(exhibit, 'a-entity', { id: `legend-model-${id}`, position: `0 ${deckHeight} 0` });
  const fallback = buildFallback(mount, display);
  const bounds = {
    min: [-span / 2 + 0.03, 0, -halfDepth + 0.025],
    max: [span / 2 - 0.03, 2.28, halfDepth - 0.025],
  };
  const history = legendData[player];
  const armPose = armPoses[id];
  const data = {
    ...history,
    note: `${display.note} Modelo de ${display.author} (CC BY 4.0).`,
    sources: [...history.sources, { label: 'Sketchfab · Modelo', url: display.source },
      { label: 'Licença · CC BY 4.0', url: legendsLicense }],
  };
  const finishPose = (model) => {
    if (relaxArms(model, armPose)) data.note += ' Pose ajustada para a exposição.';
  };

  return {
    id,
    data,
    spaceId: room.id,
    touchLabel: 'Explorar jogador',
    x: room.origin.x + interactionX,
    z: room.origin.z + interactionZ,
    reach: interactionReach,
    loadModel: () => loadExhibitModel(mount, fallback, display, bounds, armPose ? finishPose : undefined, {
      timeoutMs: legendsModelLoading.timeoutMs,
      prepareBlob: async (blob) => (await inspectGlb(blob)).blob,
    }),
    setHighlighted(active) {
      indicator.setAttribute('material', active ? diffusedLight : dimMarker);
    },
  };
}

export function buildLegendDisplays(gallery, room, displays, camera) {
  const exhibits = displays.map((display) => buildDisplay(gallery, room, display));
  connectNearbyModels(camera, gallery, room.id, exhibits, legendsModelLoading);
  return exhibits;
}
