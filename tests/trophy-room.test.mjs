import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { jerseyDisplays, legendDisplays, lobbyLayout, rooms, trophyCases } from '../js/config/museum-layout.js';
import { trophyModels } from '../js/config/trophy-models.js';
import { jerseyData } from '../js/data/jerseys.js';
import { legendData } from '../js/data/legends.js';
import { trophyData } from '../js/data/trophies.js';

const provisional = 'Representação 3D provisória.';

test('the six displays use embedded GLB 2.0 assets and carry their credits', async () => {
  const ids = ['world-cup', 'club-world-cup', 'libertadores', 'sudamericana', 'recopa', 'brasileirao'];
  assert.deepEqual(trophyCases.map(({ id }) => id), ids);
  assert.deepEqual(Object.keys(trophyModels), ids);
  assert.deepEqual(Object.keys(trophyData), ids);
  for (const id of ids) {
    const resource = trophyModels[id];
    const model = await readFile(new URL(`../${resource.src.slice(2)}`, import.meta.url));
    assert.equal(resource.state, 'ready', id);
    assert.equal(model.toString('ascii', 0, 4), 'glTF', id);
    assert.equal(model.readUInt32LE(4), 2, id);
    assert.equal(model.readUInt32LE(8), model.length, id);
    const gltf = JSON.parse(model.toString('utf8', 20, 20 + model.readUInt32LE(12)));
    assert.ok([...gltf.buffers, ...(gltf.images ?? [])].every(({ uri }) => !uri), id);
    assert.ok(trophyData[id].note.includes(gltf.asset.extras.author.split(' (')[0]), id);
    assert.ok(trophyData[id].sources.some(({ url }) => url === gltf.asset.extras.source), id);
  }
});

class Element extends EventTarget {
  children = [];
  nodes = new Map();
  attributes = {};
  object3D = { position: {}, rotation: {}, matrixWorld: {}, updateWorldMatrix() {} };
  components = {};
  dataset = {};
  hidden = true;
  open = false;

  querySelector(selector) {
    if (!this.nodes.has(selector)) {
      const child = new Element();
      child.parentElement = { hidden: true };
      if (selector === '.exhibit-details__note') child.textContent = provisional;
      this.nodes.set(selector, child);
    }
    return this.nodes.get(selector);
  }

  setAttribute(name, value, propertyValue) {
    this.attributes[name] = propertyValue ?? value;
    if (name === 'position' && typeof value === 'object') Object.assign(this.object3D.position, value);
  }

  append(element) { element.parent = this; this.children.push(element); }
  remove() { this.parent.children = this.parent.children.filter((child) => child !== this); }
  replaceChildren(...elements) { this.children = elements; }
  emit(name, detail) { this.dispatchEvent(new CustomEvent(name, { detail })); }
  animate() { return { finished: Promise.resolve(), cancel() {} }; }
  showModal() { this.open = true; }
  close() { this.open = false; this.emit('close'); }
  getContext() {
    const gradient = () => ({ addColorStop() {} });
    const fillText = (text, x, y) => (this.drawnText ??= []).push({ text, x, y });
    return { fillRect() {}, fillText, createLinearGradient: gradient, createRadialGradient: gradient };
  }
}

class Box3 {
  constructor(min, max) { Object.assign(this, { min, max }); }
  setFromObject(object) { Object.assign(this, object.bounds); return this; }
  applyMatrix4() { return this; }
  isEmpty() { return !this.min; }
  containsBox(other) {
    return this.min.every((min, index) => min <= other.min[index] && this.max[index] >= other.max[index]);
  }
}

test('the visitor opens each trophy separately and models load once in range', async (context) => {
  const root = new Element();
  const registered = new Map();
  globalThis.document = {
    body: new Element(),
    createElement: () => new Element(),
    querySelector: (selector) => root.querySelector(selector),
  };
  globalThis.window = Object.assign(new EventTarget(), {
    matchMedia: () => ({ matches: true }),
    AFRAME: {
      registerComponent: (name, component) => registered.set(name, component),
      registerGeometry() {},
      THREE: {
        Box3,
        Vector3: class { constructor(...coordinates) { return coordinates; } },
        Matrix4: class { copy() { return this; } invert() { return this; } },
        CanvasTexture: class {},
        MathUtils: { degToRad: (degrees) => degrees * Math.PI / 180 },
      },
    },
  });
  await import('../js/main.js');

  const camera = root.querySelector('#visitor-camera');
  const navigation = registered.get('museum-navigation');
  navigation.el = camera;
  camera.components = {
    'museum-navigation': navigation,
    'wasd-controls': { velocity: { set() {} } },
    'look-controls': { yawObject: { rotation: {} }, pitchObject: { rotation: {} }, magicWindowDeltaEuler: { x: 0, y: 0 } },
  };
  navigation.init();

  const button = root.querySelector('#room-action');
  const label = button.querySelector('.navigation-action__label');
  const touchLabel = button.querySelector('.navigation-action__touch-label');
  const dialog = root.querySelector('#exhibit-details');
  const title = dialog.querySelector('#exhibit-title');
  const note = dialog.querySelector('.exhibit-details__note');
  const gallery = root.querySelector('#galleries').children.find((node) => node.attributes.id === 'room-trophies');
  const heading = gallery.children.find((node) => node.attributes.value === 'TROPHY ROOM');
  const subheading = gallery.children.find((node) => node.attributes.value === 'THE GREATEST TROPHIES IN FOOTBALL');
  assert.ok(Number(heading.attributes.position.split(' ')[1]) > Number(subheading.attributes.position.split(' ')[1]));
  assert.ok(heading.attributes.width / heading.attributes['wrap-count'] >
    subheading.attributes.width / subheading.attributes['wrap-count']);
  const plaques = document.body.children.filter(({ id }) => id?.startsWith('trophy-plaque-'));
  assert.deepEqual(plaques.map((canvas) => canvas.drawnText), trophyCases.map(({ id }) =>
    [{ text: trophyData[id].name, x: 256, y: 64 }]));
  const mountFor = (id) => gallery.children.find((node) => node.attributes.id === `case-${id}`)
    .children.find((node) => node.attributes.position === '0 0.89 0');
  const countModels = () => trophyCases.filter(({ id }) =>
    mountFor(id).children.some((node) => node.attributes['gltf-model'])).length;
  const pressE = (repeat = false) => window.dispatchEvent(Object.assign(new Event('keydown'), { code: 'KeyE', repeat }));
  const settle = () => new Promise((resolve) => setImmediate(resolve));
  const moveTo = (space, x, z) => {
    navigation.moveTo(space, { x, y: 0, z }, 0);
    camera.emit('visitor-moved');
  };

  assert.equal(countModels(), 0);
  let cards = 0;
  for (const [index, room] of rooms.entries()) {
    moveTo('lobby', room.entrance.x, room.entrance.z);
    assert.match(label.textContent, /Entrar/);
    pressE();
    pressE(true);
    await settle();
    assert.equal(navigation.spaceId, room.id);
    if (index === 0) assert.equal(countModels(), 1);
    const [displays, catalogue] = [[trophyCases, trophyData], [jerseyDisplays, jerseyData], [legendDisplays, legendData]][index];
    for (const display of displays) {
      const x = room.origin.x + display.x;
      const z = room.origin.z + display.z;
      const side = Math.sign(display.x);
      if (index === 0) {
        moveTo(room.id, room.origin.x, z);
        camera.object3D.position.x = x;
        navigation.tick(0, 16);
        assert.ok(Math.abs(camera.object3D.position.x - (x - side * (display.width / 2 + lobbyLayout.visitorRadius))) < 1e-8);
        assert.equal(touchLabel.textContent, 'Explorar troféu');
      } else {
        moveTo(room.id, x - side * 0.9, z);
      }
      assert.equal(label.textContent, 'Press E to explore');
      if (cards++ % 2) pressE();
      else button.emit('click');
      assert.equal(navigation.locked, true);
      assert.equal(dialog.open, true);
      const details = catalogue[display.id];
      assert.equal(title.textContent, details.fullName ?? details.name);
      assert.equal(note.textContent, details.note ?? provisional);
      dialog.close();
      assert.equal(navigation.locked, false);
    }
    moveTo(room.id, room.exit.x, room.exit.z - 0.5);
    assert.equal(label.textContent, 'Voltar ao átrio');
    pressE();
    await settle();
    assert.equal(navigation.spaceId, 'lobby');
  }
  assert.equal(cards, 14);
  assert.equal(countModels(), 6);

  const trophyRoom = rooms[0];
  moveTo('lobby', trophyRoom.entrance.x, trophyRoom.entrance.z);
  pressE();
  await settle();
  assert.equal(countModels(), 6);
  assert.ok(trophyCases.every(({ id }) => mountFor(id).children.length === 2));

  const [fallback, external] = mountFor('world-cup').children;
  const material = { isMeshStandardMaterial: true };
  external.object3D.bounds = { min: [-0.21, -0.029, -0.21], max: [0.21, 0.99, 0.21] };
  external.emit('model-loaded', { model: { traverse: (visit) => visit({ material }) } });
  assert.equal(fallback.attributes.visible, false);
  assert.equal(external.attributes.visible, true);
  assert.ok(material.envMap);
  assert.equal(plaques[0].drawnText.length, 1);

  const failed = mountFor('libertadores');
  failed.children[1].emit('model-error');
  assert.equal(failed.children.length, 1);
  assert.equal(failed.children[0].attributes.visible, true);

  const oversized = mountFor('recopa');
  const warn = context.mock.method(console, 'warn', () => {});
  oversized.children[1].object3D.bounds = { min: [-2, 0, -0.2], max: [2, 3, 0.2] };
  oversized.children[1].emit('model-loaded');
  assert.equal(warn.mock.callCount(), 1);
  assert.equal(oversized.children.length, 1);
  assert.equal(oversized.children[0].attributes.visible, true);
});
