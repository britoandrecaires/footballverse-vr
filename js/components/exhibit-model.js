import { add } from '../rooms/architecture.js';

export function loadExhibitModel(mount, fallback, {
  src, scale = '1 1 1', position = '0 0 0', rotation = '0 0 0', excludedNodes = [], alphaCutoff, roughness, fitHeight,
}, bounds, onLoaded, { timeoutMs, prepareBlob } = {}) {
  const { Box3, Vector3, Matrix4 } = window.AFRAME.THREE;
  const model = add(mount, 'a-entity', { scale, position, rotation, visible: false });

  return new Promise((resolve) => {
    let objectUrl;
    let timeout;

    function finish(loaded) {
      clearTimeout(timeout);
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      model.removeEventListener('model-loaded', checkModel);
      model.removeEventListener('model-error', handleError);
      resolve(loaded);
    }

    function showFallback(reason) {
      console.warn(`${reason} Keeping the provisional exhibit for ${src}`);
      fallback.setAttribute('visible', true);
      finish(false);
      model.remove();
    }

    function handleError() {
      showFallback('Unable to load the GLB model.');
    }

    function checkModel({ detail }) {
      for (const name of excludedNodes) detail.model.getObjectByName(name)?.removeFromParent();
      if (alphaCutoff || roughness !== undefined) {
        detail.model.traverse(({ material }) => {
          for (const surface of Array.isArray(material) ? material : [material]) {
            if (roughness !== undefined && surface?.isMeshStandardMaterial) surface.roughness = roughness;
            // Fabric with cutouts needs depth writes so that the back does not obscure the front.
            if (alphaCutoff && surface?.transparent) {
              surface.alphaTest = alphaCutoff;
              surface.transparent = false;
              surface.depthWrite = true;
              surface.needsUpdate = true;
            }
          }
        });
      }
      mount.object3D.updateWorldMatrix(true, true);
      // Skinned figures update their bind matrices in updateMatrixWorld, before their first render.
      if (fitHeight) model.object3D.updateMatrixWorld(true);
      const worldToMount = new Matrix4().copy(mount.object3D.matrixWorld).invert();
      const modelBounds = new Box3().setFromObject(model.object3D, true).applyMatrix4(worldToMount);
      const availableSpace = new Box3(new Vector3(...bounds.min), new Vector3(...bounds.max));
      if (fitHeight && !modelBounds.isEmpty()) {
        const height = modelBounds.max.y - modelBounds.min.y;
        if (!(height > 0) || !Number.isFinite(height)) {
          showFallback('Exhibit model has no measurable height.');
          return;
        }
        // Fit the static pose to the platform, including any geometry below the origin.
        const factor = fitHeight / height;
        const offset = modelBounds.getCenter(new Vector3()).multiplyScalar(-factor);
        offset.y = 0.003 - modelBounds.min.y * factor;
        model.setAttribute('scale', { x: factor, y: factor, z: factor });
        model.setAttribute('position', offset);
        modelBounds.min.multiplyScalar(factor).add(offset);
        modelBounds.max.multiplyScalar(factor).add(offset);
      }
      if (modelBounds.isEmpty() || !availableSpace.containsBox(modelBounds)) {
        showFallback('Exhibit model is empty or outside its display bounds.');
        return;
      }

      fallback.setAttribute('visible', false);
      model.setAttribute('visible', true);
      finish(true);
      onLoaded?.(detail.model);
    }

    model.addEventListener('model-loaded', checkModel);
    model.addEventListener('model-error', handleError);

    if (!timeoutMs) {
      model.setAttribute('gltf-model', `url(${src})`);
      return;
    }

    // Fetch self-contained GLBs with an abortable request before handing them to A-Frame.
    const controller = new AbortController();
    timeout = setTimeout(() => {
      controller.abort();
      showFallback('Timed out while loading the GLB model.');
    }, timeoutMs);
    fetch(src, { signal: controller.signal }).then((response) => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.blob();
    }).then(prepareBlob).then((blob) => {
      if (controller.signal.aborted) return;
      objectUrl = URL.createObjectURL(blob);
      model.setAttribute('gltf-model', `url(${objectUrl})`);
    }).catch((error) => {
      if (!controller.signal.aborted) showFallback(`Unable to download the GLB model (${error.message}).`);
    });
  });
}
