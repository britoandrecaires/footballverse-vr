import { registerNavigation } from './components/navigation.js';
import { buildLobby, lobbyWalkLimit } from './rooms/lobby.js';

registerNavigation(window.AFRAME);
buildLobby(document.querySelector('#lobby'));
document.querySelector('#visitor-camera').setAttribute('walk-limit', lobbyWalkLimit);
