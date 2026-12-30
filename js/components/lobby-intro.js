const guideKey = 'footballverse-navigation-guide-dismissed';
const navigationKeys = new Set([
  'KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight', 'KeyE',
]);

function connectGuide(guide, scene, forward, roomAction) {
  try {
    if (window.sessionStorage?.getItem(guideKey)) return;
  } catch {
    // The guide can still be dismissed when browser storage is unavailable.
  }
  guide.hidden = false;
  const listeners = new AbortController();
  const options = { signal: listeners.signal };

  function dismiss() {
    guide.hidden = true;
    listeners.abort();
    try {
      window.sessionStorage?.setItem(guideKey, 'true');
    } catch {
      // The guide stays hidden for the current page.
    }
  }

  guide.querySelector('button').addEventListener('click', dismiss, options);
  scene.addEventListener('pointerdown', (event) => {
    if (event.target === scene.canvas) dismiss();
  }, options);
  scene.addEventListener('enter-vr', dismiss, options);
  forward.addEventListener('pointerdown', dismiss, options);
  roomAction.addEventListener('click', dismiss, options);
  window.addEventListener('keydown', (event) => {
    if (navigationKeys.has(event.code) && !event.altKey && !event.ctrlKey && !event.metaKey) dismiss();
  }, options);
}

function connectPortraitFraming(camera, scene, galleries) {
  const pointer = window.matchMedia('(pointer: coarse)');
  if (!pointer.matches) return;
  const listeners = new AbortController();
  const options = { signal: listeners.signal };
  let normalFov;

  function updateFraming() {
    const { clientWidth: width, clientHeight: height } = scene.canvas;
    const immersive = scene.is('vr-mode') || scene.is('ar-mode');
    let fov = normalFov;
    if (!immersive && height > width && width > 0) {
      // Keep about 62° horizontally in portrait, with a cap for tall screens.
      const halfHorizontal = 31 * Math.PI / 180;
      const vertical = 2 * Math.atan(Math.tan(halfHorizontal) * height / width) * 180 / Math.PI;
      fov = Math.max(normalFov, Math.min(110, vertical));
    }
    camera.setAttribute('camera', 'fov', fov);
  }

  function start() {
    normalFov = camera.components.camera.data.fov;
    updateFraming();
    window.addEventListener('resize', updateFraming, options);
    scene.addEventListener('enter-vr', updateFraming, options);
    scene.addEventListener('exit-vr', updateFraming, options);
  }

  for (const gallery of galleries.values()) {
    gallery.addEventListener('room-entered', () => {
      // Reset while the transition still covers the screen.
      listeners.abort();
      if (normalFov !== undefined) camera.setAttribute('camera', 'fov', normalFov);
    }, options);
  }
  if (scene.renderStarted) start();
  else scene.addEventListener('renderstart', start, { ...options, once: true });
}

export function connectLobbyIntro({ guide, camera, scene, galleries, forward, roomAction }) {
  connectGuide(guide, scene, forward, roomAction);
  connectPortraitFraming(camera, scene, galleries);
}
