import assert from 'node:assert/strict';
import { test } from 'node:test';
import { connectTouchNavigation } from '../js/components/touch-navigation.js';

class Surface extends EventTarget {
  captured = new Set();
  clientWidth = 390;

  setPointerCapture(id) { this.captured.add(id); }
  hasPointerCapture(id) { return this.captured.has(id); }
  releasePointerCapture(id) { this.captured.delete(id); }
  is() { return false; }
}

function sendPointer(receiver, type, pointerId, { target = receiver, x = 0, y = 0, pointerType = 'touch' } = {}) {
  const event = Object.assign(new Event(type, { cancelable: true }), { pointerType, pointerId, clientX: x, clientY: y });
  Object.defineProperty(event, 'target', { value: target });
  receiver.dispatchEvent(event);
  return event;
}

test('touch movement and camera keep their own contacts and clear on cancellation or lock', () => {
  globalThis.window = Object.assign(new EventTarget(), { matchMedia: () => ({ matches: false }) });
  globalThis.document = new EventTarget();
  const camera = new EventTarget();
  const scene = new Surface();
  scene.canvas = new Surface();
  const forward = new Surface();
  const rotations = [];
  const navigation = {
    locked: false,
    walking: false,
    setTouchWalking(active) { this.walking = active; },
    rotateByTouch(yaw, pitch) { rotations.push([yaw, pitch]); },
  };
  camera.components = { 'museum-navigation': navigation };
  connectTouchNavigation(camera, scene, forward);

  assert.equal(sendPointer(scene, 'pointerdown', 5, { target: scene.canvas, pointerType: 'mouse' }).defaultPrevented, false);
  assert.equal(sendPointer(forward, 'pointerdown', 7).defaultPrevented, true);
  assert.equal(sendPointer(scene, 'pointerdown', 8, { target: scene.canvas, x: 25, y: 30 }).defaultPrevented, true);
  assert.equal(navigation.walking, true);
  assert.ok(forward.hasPointerCapture(7));
  assert.ok(scene.canvas.hasPointerCapture(8));
  sendPointer(scene, 'pointermove', 7, { x: 100, y: 100 });
  sendPointer(scene, 'pointermove', 8, { x: 35, y: 50 });
  const sensitivity = Math.PI / scene.canvas.clientWidth;
  assert.deepEqual(rotations, [[10 * sensitivity, 20 * sensitivity]]);

  sendPointer(scene, 'pointerup', 8);
  sendPointer(scene, 'pointermove', 8, { x: 60, y: 80 });
  assert.equal(navigation.walking, true);
  assert.equal(rotations.length, 1);
  sendPointer(scene, 'pointerdown', 9, { target: scene.canvas, x: 5, y: 12 });
  sendPointer(forward, 'pointercancel', 7);
  sendPointer(scene, 'pointermove', 9, { x: 15, y: 12 });
  assert.equal(navigation.walking, false);
  assert.deepEqual(rotations.at(-1), [10 * sensitivity, 0]);

  sendPointer(forward, 'pointerdown', 10);
  navigation.locked = true;
  camera.dispatchEvent(new Event('visitor-controls-changed'));
  assert.equal(navigation.walking, false);
  assert.equal(forward.hasPointerCapture(10), false);
  assert.equal(scene.canvas.hasPointerCapture(9), false);
  navigation.locked = false;
  sendPointer(scene, 'pointermove', 9, { x: 100, y: 100 });
  assert.equal(rotations.length, 2);
  sendPointer(forward, 'pointerdown', 11);
  document.hidden = true;
  document.dispatchEvent(new Event('visibilitychange'));
  assert.equal(navigation.walking, false);
  assert.equal(forward.hasPointerCapture(11), false);
});
