export function connectRoomTransitions({ camera, lobby, galleries, rooms, reach, fade, status, touchForward }) {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let activeRoom = null;

  function isNear(position, point) {
    return Math.hypot(position.x - point.x, position.z - point.z) <= reach;
  }

  function animateFade(from, to, duration) {
    return fade.animate({ opacity: [from, to] }, { duration: reducedMotion.matches ? 0 : duration, fill: 'forwards' });
  }

  async function activateDoor(destination) {
    const returnPoint = activeRoom?.lobbyReturn;
    const navigation = camera.components['museum-navigation'];
    navigation.setLocked(true);

    let fadeOut;
    let fadeIn;
    try {
      fadeOut = animateFade(0, 1, 120);
      await fadeOut.finished;
      if (destination) {
        navigation.moveTo(destination.id, destination.arrival, destination.entryYaw);
        lobby.setAttribute('visible', false);
        const gallery = galleries.get(destination.id);
        gallery.setAttribute('visible', true);
        gallery.emit('room-entered', null, false);
      } else {
        navigation.moveTo('lobby', returnPoint, returnPoint.yaw);
        galleries.get(activeRoom.id).setAttribute('visible', false);
        lobby.setAttribute('visible', true);
      }
      activeRoom = destination;
      status.textContent = activeRoom?.name ?? 'Átrio';

      fadeIn = animateFade(1, 0, 180);
      fadeOut.cancel();
      await fadeIn.finished;
    } finally {
      fadeOut?.cancel();
      fadeIn?.cancel();
      navigation.setLocked(false);
    }
  }

  touchForward.addEventListener('pointerdown', (event) => {
    const navigation = camera.components['museum-navigation'];
    if (!navigation || navigation.locked) return;
    event.preventDefault();
    touchForward.setPointerCapture(event.pointerId);
    navigation.touchWalking = true;
  });
  function stopTouchWalking() {
    const navigation = camera.components['museum-navigation'];
    if (navigation) navigation.touchWalking = false;
  }
  touchForward.addEventListener('contextmenu', (event) => event.preventDefault());
  touchForward.addEventListener('pointerup', stopTouchWalking);
  touchForward.addEventListener('pointercancel', stopTouchWalking);
  touchForward.addEventListener('lostpointercapture', stopTouchWalking);
  window.addEventListener('blur', stopTouchWalking);

  return function getDoorAction(position) {
    if (activeRoom) {
      if (!isNear(position, activeRoom.exit)) return null;
      return { id: 'exit', kind: 'door', label: 'Voltar ao átrio', activate: () => activateDoor(null) };
    }

    const room = rooms.find(({ entrance }) => isNear(position, entrance));
    if (!room) return null;
    return { id: `door-${room.id}`, kind: 'door', label: `Entrar na ${room.name}`, activate: () => activateDoor(room) };
  };
}
