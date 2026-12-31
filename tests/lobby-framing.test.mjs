import assert from 'node:assert/strict';
import { test } from 'node:test';
import { connectLobbyIntro } from '../js/components/lobby-intro.js';

test('mobile lobby framing is restored on return and follows the current orientation', (context) => {
  const browser = Object.assign(new EventTarget(), {
    matchMedia: () => ({ matches: true }),
    sessionStorage: { getItem: () => 'true' },
  });
  const previousWindow = globalThis.window;
  globalThis.window = browser;
  context.after(() => { globalThis.window = previousWindow; });

  const scene = Object.assign(new EventTarget(), {
    canvas: { clientWidth: 390, clientHeight: 844 },
    renderStarted: true,
    is: () => false,
  });
  const lobby = new EventTarget();
  const gallery = new EventTarget();
  const view = { fov: 65 };
  const camera = {
    components: { camera: { data: view } },
    setAttribute(_component, property, value) { view[property] = value; },
  };
  connectLobbyIntro({ camera, scene, lobby, galleries: new Map([['gallery', gallery]]) });

  const portraitFov = view.fov;
  assert.ok(portraitFov > 100 && portraitFov <= 110);
  gallery.dispatchEvent(new Event('room-entered'));
  assert.equal(view.fov, 65);
  lobby.dispatchEvent(new Event('room-entered'));
  assert.equal(view.fov, portraitFov);

  scene.canvas = { clientWidth: 844, clientHeight: 390 };
  browser.dispatchEvent(new Event('resize'));
  assert.equal(view.fov, 65);
  scene.canvas = { clientWidth: 390, clientHeight: 844 };
  browser.dispatchEvent(new Event('resize'));
  assert.equal(view.fov, portraitFov);
});
