import { registerNavigation } from './components/navigation.js';
import { connectExhibits } from './components/exhibit.js';
import { connectNearbyAction } from './components/nearby-action.js';
import { connectRoomTransitions } from './components/room-transitions.js';
import { connectLobbyIntro } from './components/lobby-intro.js';
import { connectTouchNavigation } from './components/touch-navigation.js';
import { legendDisplays, lobbyLayout, portalReach, rooms, trophyCases } from './config/museum-layout.js';
import { heritageDisplays } from './config/heritage-displays.js';
import { buildLobby } from './rooms/lobby.js';
import { buildTrophies, buildTrophyCases } from './rooms/trophies.js';
import { buildHeritage, buildHeritageDisplays } from './rooms/heritage.js';
import { registerJerseyGeometry } from './rooms/jersey-model.js';
import { buildLegends, buildLegendDisplays } from './rooms/legends.js';

const camera = document.querySelector('#visitor-camera');
camera.setAttribute('position', lobbyLayout.spawn);
registerNavigation(window.AFRAME, lobbyLayout, rooms, {
  trophies: trophyCases, heritage: heritageDisplays, legends: legendDisplays,
});
registerJerseyGeometry(window.AFRAME);
camera.setAttribute('museum-navigation', '');

const lobby = document.querySelector('#lobby');
const galleryContainer = document.querySelector('#galleries');
const builders = { trophies: buildTrophies, heritage: buildHeritage, legends: buildLegends };
buildLobby(lobby, lobbyLayout, rooms);
const galleries = new Map(rooms.map((room) => [room.id, builders[room.id](galleryContainer, room)]));
const trophyRoom = rooms.find(({ id }) => id === 'trophies');
const heritageRoom = rooms.find(({ id }) => id === 'heritage');
const legendsRoom = rooms.find(({ id }) => id === 'legends');
const exhibits = [
  ...buildTrophyCases(galleries.get(trophyRoom.id), trophyRoom, trophyCases, camera),
  ...buildHeritageDisplays(galleries.get(heritageRoom.id), heritageRoom, camera),
  ...buildLegendDisplays(galleries.get(legendsRoom.id), legendsRoom, legendDisplays, camera),
];

const getDoorAction = connectRoomTransitions({
  camera, lobby, galleries, rooms, reach: portalReach,
  fade: document.querySelector('#scene-fade'),
  status: document.querySelector('#space-status'),
});
const scene = document.querySelector('a-scene');
const forward = document.querySelector('#touch-forward');
const roomAction = document.querySelector('#room-action');
connectTouchNavigation(camera, scene, forward);
const getExhibitAction = connectExhibits(camera, document.querySelector('#exhibit-details'), exhibits);
connectNearbyAction(camera, roomAction, getDoorAction, getExhibitAction);
connectLobbyIntro({
  guide: document.querySelector('#navigation-guide'), camera, scene, lobby, galleries, forward, roomAction,
});
