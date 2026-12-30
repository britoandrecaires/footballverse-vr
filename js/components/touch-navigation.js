export function connectTouchNavigation(camera, scene, forward) {
  let forwardId = null;
  let lookTouch = null;

  const getNavigation = () => camera.components['museum-navigation'];

  function canStart(event) {
    const navigation = getNavigation();
    return event.pointerType === 'touch' && navigation && !navigation.locked &&
      !scene.is('vr-mode') && !scene.is('ar-mode');
  }

  forward.addEventListener('pointerdown', (event) => {
    if (forwardId !== null || !canStart(event)) return;
    event.preventDefault();
    forward.setPointerCapture(event.pointerId);
    forwardId = event.pointerId;
    getNavigation().setTouchWalking(true);
  });
  forward.addEventListener('contextmenu', (event) => event.preventDefault());

  scene.addEventListener('pointerdown', (event) => {
    if (event.target !== scene.canvas || lookTouch || !canStart(event)) return;
    event.preventDefault();
    scene.canvas.setPointerCapture(event.pointerId);
    lookTouch = { id: event.pointerId, x: event.clientX, y: event.clientY };
  });

  scene.addEventListener('pointermove', (event) => {
    const navigation = getNavigation();
    if (event.pointerId !== lookTouch?.id || !navigation || navigation.locked) return;
    const { clientX, clientY } = event;
    const sensitivity = Math.PI / Math.max(360, scene.canvas.clientWidth);
    navigation.rotateByTouch((clientX - lookTouch.x) * sensitivity, (clientY - lookTouch.y) * sensitivity);
    lookTouch.x = clientX;
    lookTouch.y = clientY;
  });

  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    forward.addEventListener(type, (event) => {
      if (event.pointerId !== forwardId) return;
      forwardId = null;
      getNavigation()?.setTouchWalking(false);
    });
    scene.addEventListener(type, (event) => {
      if (event.pointerId === lookTouch?.id) lookTouch = null;
    });
  }

  function resetTouches() {
    const walkPointer = forwardId;
    const lookPointer = lookTouch?.id;
    forwardId = null;
    lookTouch = null;
    getNavigation()?.setTouchWalking(false);
    if (walkPointer !== null && forward.hasPointerCapture(walkPointer)) forward.releasePointerCapture(walkPointer);
    if (lookPointer !== undefined && scene.canvas?.hasPointerCapture(lookPointer)) {
      scene.canvas.releasePointerCapture(lookPointer);
    }
  }

  camera.addEventListener('visitor-controls-changed', () => {
    if (getNavigation()?.locked) resetTouches();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) resetTouches();
  });
  window.addEventListener('blur', resetTouches);
  window.addEventListener('pagehide', resetTouches);
  scene.addEventListener('enter-vr', resetTouches);

  const maxTouchPixelRatio = 2.25;
  if (window.matchMedia('(pointer: coarse)').matches && window.devicePixelRatio > maxTouchPixelRatio) {
    const limitResolution = () => {
      scene.renderer.setPixelRatio(maxTouchPixelRatio);
      scene.resize();
    };
    if (scene.renderStarted) limitResolution();
    else scene.addEventListener('renderstart', limitResolution, { once: true });
  }
}
