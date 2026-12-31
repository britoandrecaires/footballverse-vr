export { inspectGlb } from '../js/components/glb-material.js';

export function disposeModel(model) {
  const geometries = new Set();
  const materials = new Set();
  const textures = new Set();
  const skeletons = new Set();
  model.traverse(({ geometry, material, skeleton }) => {
    if (geometry) geometries.add(geometry);
    if (skeleton) skeletons.add(skeleton);
    if (material) {
      for (const surface of Array.isArray(material) ? material : [material]) materials.add(surface);
    }
  });
  for (const material of materials) {
    for (const value of Object.values(material)) {
      if (value?.isTexture) textures.add(value);
    }
    material.dispose();
  }
  const images = new Set();
  for (const texture of textures) {
    images.add(texture.image);
    texture.dispose();
  }
  for (const image of images) image?.close?.();
  for (const geometry of geometries) geometry.dispose();
  for (const skeleton of skeletons) skeleton.dispose();
}
