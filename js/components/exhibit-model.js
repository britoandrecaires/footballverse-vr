import { add } from '../rooms/architecture.js';

export function loadExhibitModel(mount, fallback, { src, scale, position, rotation }, bounds, onLoaded) {
  const { Box3, Vector3, Matrix4 } = window.AFRAME.THREE;
  const model = add(mount, 'a-entity', { scale, position, rotation, visible: false });

  function showFallback() {
    fallback.setAttribute('visible', true);
    model.remove();
  }

  model.addEventListener('model-loaded', ({ detail }) => {
    mount.object3D.updateWorldMatrix(true, true);
    const worldToMount = new Matrix4().copy(mount.object3D.matrixWorld).invert();
    const modelBounds = new Box3().setFromObject(model.object3D, true).applyMatrix4(worldToMount);
    const availableSpace = new Box3(new Vector3(...bounds.min), new Vector3(...bounds.max));
    if (modelBounds.isEmpty() || !availableSpace.containsBox(modelBounds)) {
      console.warn(`Exhibit model is empty or outside its display bounds: ${src}`);
      showFallback();
      return;
    }

    fallback.setAttribute('visible', false);
    model.setAttribute('visible', true);
    onLoaded?.(detail.model);
  }, { once: true });

  model.addEventListener('model-error', showFallback, { once: true });
  model.setAttribute('gltf-model', `url(${src})`);
}
