import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { heritageDisplays } from '../js/config/heritage-displays.js';
import { heritageModels } from '../js/config/heritage-models.js';
import { legendDisplays, lobbyLayout, portalReach, rooms, trophyCases } from '../js/config/museum-layout.js';
import { trophyModels } from '../js/config/trophy-models.js';
import { heritageData } from '../js/data/heritage.js';
import { legendData } from '../js/data/legends.js';
import { trophyData } from '../js/data/trophies.js';
import { loadExhibitModel } from '../js/components/exhibit-model.js';

const provisional = 'Representação 3D provisória.';

test('the Heritage Room fits behind its neighbours and its exit can be reached', () => {
  const heritage = rooms.find(({ id }) => id === 'heritage');
  assert.deepEqual([heritage.width, heritage.depth, heritage.height], [14, 20, 4.6]);
  assert.deepEqual(heritage.origin, { x: 0, y: 0, z: -33.5 });
  assert.deepEqual(heritage.entrance, { x: 0, y: 0, z: -8.64 });
  const frontWall = heritage.origin.z + heritage.depth / 2;
  for (const room of rooms.filter(({ id }) => id !== 'heritage')) {
    const backWall = room.origin.z - room.depth / 2;
    assert.ok(backWall - frontWall > 0.24);
  }
  assert.ok(Math.abs(heritage.exit.z - (frontWall - heritage.wallClearance)) <= portalReach);
  assert.ok(Math.abs(heritage.exit.z - heritage.arrival.z) > portalReach);
  assert.deepEqual(heritageDisplays.filter(({ kind, x }) => kind === 'jersey' && x < 0).map(({ id }) => id),
    ['soccer-jersey', 'botafogo', 'corinthians', 'internacional-goalkeeper', 'internacional']);
  assert.deepEqual(heritageDisplays.filter(({ kind, x }) => kind === 'jersey' && x > 0).map(({ id }) => id),
    ['fc-porto', 'galatasaray', 'marseille', 'milan-home', 'milan-third', 'spain']);
  assert.deepEqual(heritageDisplays.filter(({ kind }) => kind !== 'jersey').map(({ kind }) => kind), ['boot', 'ball', 'award']);
});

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

test('all fourteen Heritage displays use distinct embedded GLBs with matching credits', async () => {
  const ids = heritageDisplays.map(({ id }) => id);
  assert.deepEqual(Object.keys(heritageModels), ids);
  assert.deepEqual(Object.keys(heritageData), ids);
  assert.equal(new Set(Object.values(heritageModels).map(({ src }) => src)).size, 14);
  for (const id of ids) {
    const model = await readFile(new URL(`../${heritageModels[id].src.slice(2)}`, import.meta.url));
    assert.equal(model.toString('ascii', 0, 4), 'glTF', id);
    assert.equal(model.readUInt32LE(4), 2, id);
    assert.equal(model.readUInt32LE(8), model.length, id);
    const gltf = JSON.parse(model.toString('utf8', 20, 20 + model.readUInt32LE(12)));
    const { author, license, source } = gltf.asset.extras;
    assert.ok([...gltf.buffers, ...(gltf.images ?? [])].every(({ uri }) => !uri), id);
    assert.ok(heritageData[id].note.includes(author.split(' (')[0]), id);
    assert.ok(heritageData[id].note.includes(license.split(' (')[0].replace(/^CC-/, 'CC ').replace(/-4\.0$/, ' 4.0')), id);
    assert.ok(heritageData[id].sources.some(({ url }) => url === source), id);
    for (const name of heritageModels[id].excludedNodes ?? []) {
      assert.ok(gltf.nodes.some((node) => node.name === name), `${id}: ${name}`);
    }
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

test('a stalled GLB transfer is aborted and leaves the provisional exhibit in place', async (context) => {
  globalThis.document = { createElement: () => new Element() };
  globalThis.window = { AFRAME: { THREE: {} } };
  const mount = new Element();
  const fallback = new Element();
  mount.append(fallback);
  let aborted = false;
  context.mock.method(globalThis, 'fetch', (src, { signal }) => new Promise((resolve, reject) => {
    signal.addEventListener('abort', () => {
      aborted = true;
      reject(signal.reason);
    }, { once: true });
  }));
  const warn = context.mock.method(console, 'warn', () => {});

  const loaded = await loadExhibitModel(mount, fallback, heritageModels.marseille, null, null, { timeoutMs: 5 });
  assert.equal(loaded, false);
  assert.equal(aborted, true);
  assert.deepEqual(mount.children, [fallback]);
  assert.equal(fallback.attributes.visible, true);
  assert.match(warn.mock.calls[0].arguments[0], /Timed out.*maillot_olympique_de_marseille/);
});

test('the visitor explores the three galleries, with bounded loading and fallback in Heritage', async (context) => {
  const root = new Element();
  const registered = new Map();
  globalThis.document = Object.assign(new EventTarget(), {
    body: new Element(),
    createElement: () => new Element(),
    querySelector: (selector) => root.querySelector(selector),
  });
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
  const loading = button.querySelector('.navigation-action__loading');
  const dialog = root.querySelector('#exhibit-details');
  const title = dialog.querySelector('#exhibit-title');
  const note = dialog.querySelector('.exhibit-details__note');
  const credits = dialog.querySelector('.exhibit-details__credits');
  const cardBody = dialog.querySelector('.exhibit-details__body');
  const galleries = root.querySelector('#galleries').children;
  const gallery = galleries.find((node) => node.attributes.id === 'room-trophies');
  const heritageGallery = galleries.find((node) => node.attributes.id === 'room-heritage');
  const heading = gallery.children.find((node) => node.attributes.value === 'TROPHY ROOM');
  const subheading = gallery.children.find((node) => node.attributes.value === 'THE GREATEST TROPHIES IN FOOTBALL');
  assert.ok(Number(heading.attributes.position.split(' ')[1]) > Number(subheading.attributes.position.split(' ')[1]));
  assert.ok(heading.attributes.width / heading.attributes['wrap-count'] >
    subheading.attributes.width / subheading.attributes['wrap-count']);
  const plaques = trophyCases.map(({ id }) =>
    gallery.children.find((node) => node.attributes.id === `case-${id}`)
      .children.find((node) => node.attributes.id === `trophy-plaque-${id}`));
  assert.deepEqual(plaques.map((node) => node.attributes['aria-label']), trophyCases.map(({ id }) => trophyData[id].name));
  const plaqueTitles = plaques.map((node) => node.children.find((child) => child.attributes.value));
  assert.ok(plaqueTitles.every((node) => node.attributes.font.endsWith('/Exo2Bold.fnt')));
  assert.ok(plaques.at(-1).children.some((node) => node.attributes.value === '~'));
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
  const warn = context.mock.method(console, 'warn', () => {});
  const requests = [];
  context.mock.method(globalThis, 'fetch', async (src) => {
    requests.push(src);
    if (src.includes('/legends-originals/')) return new Response('', { status: 404 });
    return new Response('mock GLB');
  });

  const selector = root.querySelector('#lobby').children.find((node) => node.attributes.id === 'zone-heritage');
  assert.ok(selector.children.some(({ attributes }) => attributes.value === 'FOOTBALL HERITAGE'));
  assert.ok(heritageGallery.children.some(({ attributes }) => attributes.value === 'FOOTBALL HERITAGE ROOM'));
  assert.ok(heritageGallery.children.some(({ attributes }) => attributes.value === 'THE EVOLUTION OF FOOTBALL EQUIPMENT'));
  const stands = heritageGallery.children.filter(({ attributes }) => attributes.id?.startsWith('heritage-display-'));
  assert.equal(stands.length, 14);
  for (const [index, display] of heritageDisplays.entries()) {
    const stand = stands[index];
    assert.equal(stand.attributes.id, `heritage-display-${display.id}`);
    assert.equal(stand.attributes.position, `${display.x} 0 ${display.z}`);
    assert.ok(stand.children.some(({ attributes, children }) =>
      attributes.id === `heritage-model-${display.id}` && children.length > 0));
    assert.ok(stand.children.some(({ attributes }) => attributes.value === display.name));
  }
  const icardi = stands.find(({ attributes }) => attributes.id === 'heritage-display-galatasaray');
  const icardiTitles = icardi.children.filter(({ attributes }) => attributes.value).map(({ attributes }) => attributes.value);
  assert.deepEqual(icardiTitles, ['MAURO ICARDI', 'GALATASARAY NO. 9']);
  function heritageMount(id) {
    return stands.find(({ attributes }) => attributes.id === `heritage-display-${id}`)
      .children.find(({ attributes }) => attributes.id === `heritage-model-${id}`);
  }
  const heritageExternal = (id) => heritageMount(id).children.find(({ attributes }) => attributes['gltf-model']);
  const heritageLoadedIds = () => heritageDisplays.map(({ id }) => id).filter(heritageExternal);
  const fixtureBounds = {
    jersey: { min: [-0.4, -0.55, -0.13], max: [0.4, 0.61, 0.2] },
    boot: { min: [-0.15, 0.002, -0.1], max: [0.15, 0.12, 0.1] },
    ball: { min: [-0.11, 0.305, -0.11], max: [0.11, 0.526, 0.11] },
    award: { min: [-0.25, 0.002, -0.25], max: [0.25, 0.67, 0.25] },
  };
  const omittedNodes = [];
  const acceptHeritageModel = (id) => {
    const model = heritageExternal(id);
    model.object3D.bounds = fixtureBounds[heritageDisplays.find((display) => display.id === id).kind];
    const material = { isMeshStandardMaterial: true, transparent: true };
    model.emit('model-loaded', { model: {
      traverse: (visit) => visit({ material }),
      getObjectByName: (name) => ({ removeFromParent: () => omittedNodes.push(name) }),
    } });
    const { roughness, alphaCutoff } = heritageModels[id];
    assert.equal(material.roughness, roughness);
    assert.equal(material.alphaTest, alphaCutoff);
    assert.equal(material.transparent, !alphaCutoff);
    assert.equal(model.attributes.visible, true);
  };
  const settleHeritageModels = async () => {
    await settle();
    let active = heritageLoadedIds().filter((id) => !heritageExternal(id).attributes.visible);
    while (active.length) {
      assert.ok(active.length <= 2);
      active.forEach(acceptHeritageModel);
      await settle();
      active = heritageLoadedIds().filter((id) => !heritageExternal(id).attributes.visible);
    }
  };
  assert.deepEqual(heritageLoadedIds(), []);

  assert.equal(countModels(), 0);
  let cards = 0;
  for (const room of rooms) {
    moveTo('lobby', room.entrance.x, room.entrance.z);
    assert.match(label.textContent, /Entrar/);
    pressE();
    pressE(true);
    await settle();
    assert.equal(navigation.spaceId, room.id);
    if (room.id === 'heritage') {
      assert.equal(heritageGallery.attributes.visible, true);
      assert.deepEqual(camera.object3D.position, { x: 0, y: 1.65, z: -25.5 });
      assert.deepEqual(camera.attributes.rotation, { x: 0, y: 0, z: 0 });
      assert.equal(button.hidden, true);
      assert.deepEqual(heritageLoadedIds(), ['soccer-jersey', 'fc-porto']);
      assert.equal(requests.length, 2);
      camera.object3D.position.z = room.origin.z - 7;
      navigation.tick(0, 16);
      assert.equal(camera.object3D.position.z, room.origin.z - 7);
      assert.equal(requests.length, 2);
      assert.equal(loading.hidden, false);
      button.emit('click');
      assert.equal(title.textContent, heritageData.cafusa.name);
      assert.equal(dialog.open, true);
      assert.equal(loading.hidden, true);
      dialog.close();
      assert.equal(loading.hidden, false);
      acceptHeritageModel('soccer-jersey');
      acceptHeritageModel('fc-porto');
      await settle();
      assert.deepEqual(omittedNodes, heritageModels['fc-porto'].excludedNodes);
      assert.deepEqual(requests.slice(2), [heritageModels.cafusa.src, heritageModels.mercurial.src]);
      assert.equal(heritageExternal('cafusa').attributes.visible, false);
      const ballFallback = heritageMount('cafusa').children.find(({ attributes }) => attributes.visible === true);
      assert.ok(ballFallback);
      moveTo(room.id, 2.6, room.origin.z - 0.3);
      assert.equal(heritageExternal('milan-home'), undefined);
      heritageExternal('mercurial').emit('model-error');
      await settle();
      assert.ok(warn.mock.calls[0].arguments[0].includes(heritageModels.mercurial.src));
      assert.equal(heritageMount('mercurial').children[0].attributes.visible, true);
      assert.equal(requests.at(-1), heritageModels['milan-home'].src);
      acceptHeritageModel('cafusa');
      assert.equal(ballFallback.attributes.visible, false);
      await settleHeritageModels();

      for (const display of heritageDisplays) {
        const x = room.origin.x + display.x;
        const z = room.origin.z + display.z;
        if (display.kind === 'jersey') {
          moveTo(room.id, room.origin.x, z);
          camera.object3D.position.x = x;
          navigation.tick(0, 16);
          assert.ok(Math.abs(camera.object3D.position.x -
            (x - Math.sign(display.x) * (display.width / 2 + lobbyLayout.visitorRadius))) < 1e-8);
        } else {
          moveTo(room.id, x, z + 1.6);
          camera.object3D.position.z = z;
          navigation.tick(0, 16);
          assert.ok(Math.abs(camera.object3D.position.z -
            (z + display.depth / 2 + lobbyLayout.visitorRadius)) < 1e-8);
        }
        await settleHeritageModels();
        const details = heritageData[display.id];
        assert.equal(label.textContent, 'Press E to explore');
        if (display.kind === 'jersey' || display.kind === 'ball') pressE();
        else button.emit('click');
        assert.equal(dialog.open, true);
        assert.equal(navigation.locked, true);
        assert.equal(title.textContent, details.name);
        assert.equal(dialog.querySelector('#exhibit-organization').textContent, details.category);
        assert.equal(note.textContent, details.note);
        assert.ok(dialog.querySelector('#exhibit-sources').children.some((link) => /Sketchfab/.test(link.textContent)));
        dialog.close();
        assert.equal(navigation.locked, false);
        assert.equal(loading.hidden, true);
      }

      moveTo(room.id, 0, -24.5);
      camera.object3D.position.x = 20;
      navigation.tick(0, 16);
      assert.equal(camera.object3D.position.x, 6.28);
      moveTo(room.id, 0, -26);
      camera.object3D.position.z = 0;
      navigation.tick(0, 16);
      assert.equal(camera.object3D.position.z, -24.22);
      assert.equal(label.textContent, 'Voltar ao átrio');
      pressE();
      await settle();
      assert.equal(navigation.spaceId, 'lobby');
      assert.equal(heritageGallery.attributes.visible, false);
      const retainedBall = heritageExternal('cafusa');
      moveTo('lobby', room.entrance.x, room.entrance.z);
      pressE();
      await settle();
      assert.equal(navigation.spaceId, room.id);
      moveTo(room.id, -3.5, room.origin.z - 6.5);
      assert.equal(heritageExternal('cafusa'), retainedBall);
      assert.deepEqual(heritageLoadedIds(), heritageDisplays.map(({ id }) => id).filter((id) => id !== 'mercurial'));
      assert.equal(requests.length, 14);
      assert.equal(new Set(requests).size, 14);
      moveTo(room.id, room.exit.x, room.exit.z - 0.5);
      pressE();
      await settle();
      assert.equal(navigation.spaceId, 'lobby');
      continue;
    }

    const isTrophyRoom = room.id === 'trophies';
    if (isTrophyRoom) assert.equal(countModels(), 1);
    const [displays, catalogue] = isTrophyRoom ? [trophyCases, trophyData] : [legendDisplays, legendData];
    for (const display of displays) {
      const x = room.origin.x + display.x;
      const z = room.origin.z + display.z;
      const side = Math.sign(display.x);
      let rim;
      if (isTrophyRoom) {
        moveTo(room.id, room.origin.x, z);
        camera.object3D.position.x = x;
        navigation.tick(0, 16);
        assert.ok(Math.abs(camera.object3D.position.x - (x - side * (display.width / 2 + lobbyLayout.visitorRadius))) < 1e-8);
        assert.equal(touchLabel.textContent, 'Explorar troféu');
        rim = gallery.children.find((node) => node.attributes.id === `case-${display.id}`)
          .children.find((node) => node.attributes.position === '0 0.79 0');
        assert.ok(rim.attributes.material > 0);
      } else {
        moveTo(room.id, room.origin.x + display.interactionX, room.origin.z + display.interactionZ);
        assert.equal(touchLabel.textContent, 'Explorar jogador');
      }
      assert.equal(label.textContent, 'Press E to explore');
      credits.open = true;
      cardBody.scrollTop = 320;
      if (cards++ % 2) pressE();
      else button.emit('click');
      assert.equal(navigation.locked, true);
      assert.equal(dialog.open, true);
      assert.equal(credits.open, false);
      assert.equal(cardBody.scrollTop, 0);
      if (rim) assert.equal(rim.attributes.material, 0);
      const details = catalogue[display.player ?? display.id];
      assert.equal(title.textContent, details.fullName ?? details.name);
      assert.equal(note.textContent, isTrophyRoom ? details.note ?? provisional :
        `${display.note} Modelo de ${display.author} (CC BY 4.0).`);
      dialog.close();
      assert.equal(navigation.locked, false);
      if (rim) assert.ok(rim.attributes.material > 0);
      if (!isTrophyRoom) await settle();
    }
    moveTo(room.id, room.exit.x, room.exit.z - 0.5);
    assert.equal(label.textContent, 'Voltar ao átrio');
    pressE();
    await settle();
    assert.equal(navigation.spaceId, 'lobby');
  }
  assert.equal(cards, 16);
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
  assert.equal(plaqueTitles[0].attributes.value, 'FIFA WORLD CUP');

  const failed = mountFor('libertadores');
  failed.children[1].emit('model-error');
  assert.equal(failed.children.length, 1);
  assert.equal(failed.children[0].attributes.visible, true);

  const oversized = mountFor('recopa');
  oversized.children[1].object3D.bounds = { min: [-2, 0, -0.2], max: [2, 3, 0.2] };
  oversized.children[1].emit('model-loaded');
  const legendRequests = requests.filter((src) => src.includes('/legends-originals/'));
  assert.equal(legendRequests.length, 10);
  assert.equal(new Set(legendRequests).size, 10);
  const warnings = warn.mock.calls.map(({ arguments: [message] }) => message);
  assert.equal(warnings.filter((message) => message.includes('/legends-originals/')).length, 10);
  assert.equal(warnings.filter((message) => !message.includes('/legends-originals/')).length, 3);
  assert.equal(oversized.children.length, 1);
  assert.equal(oversized.children[0].attributes.visible, true);
});
