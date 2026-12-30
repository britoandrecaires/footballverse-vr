import { registerNavigation } from './components/navigation.js';
import { connectExhibits } from './components/exhibit.js';
import { connectNearbyAction } from './components/nearby-action.js';
import { connectRoomTransitions } from './components/room-transitions.js';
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
  ...buildLegendDisplays(galleries.get(legendsRoom.id), legendsRoom, legendDisplays),
];

const getDoorAction = connectRoomTransitions({
  camera, lobby, galleries, rooms, reach: portalReach,
  fade: document.querySelector('#scene-fade'),
  status: document.querySelector('#space-status'),
  touchForward: document.querySelector('#touch-forward'),
});
const getExhibitAction = connectExhibits(camera, document.querySelector('#exhibit-details'), exhibits);
connectNearbyAction(camera, document.querySelector('#room-action'), getDoorAction, getExhibitAction);

const guide = document.querySelector('#navigation-guide');
guide.querySelector('button').addEventListener('click', () => {
  guide.hidden = true;
});
