export function connectNearbyModels(camera, gallery, spaceId, exhibits, { reach, maxConcurrent }) {
  const pending = new Set(exhibits);
  for (const exhibit of pending) exhibit.modelPending = true;
  let loading = 0;

  function loadNearbyModels() {
    if (loading >= maxConcurrent || camera.components['museum-navigation']?.spaceId !== spaceId) return;

    const position = camera.object3D.position;
    const nearby = [...pending].map((exhibit) => ({
      exhibit, distance: Math.hypot(position.x - exhibit.x, position.z - exhibit.z),
    })).filter(({ distance }) => distance <= reach).sort((a, b) => a.distance - b.distance);

    for (const { exhibit } of nearby.slice(0, maxConcurrent - loading)) {
      pending.delete(exhibit);
      loading += 1;
      exhibit.loadModel().finally(() => {
        loading -= 1;
        exhibit.modelPending = false;
        camera.emit('exhibit-model-settled', null, false);
        loadNearbyModels();
      });
    }

    if (pending.size === 0) {
      camera.removeEventListener('visitor-moved', loadNearbyModels);
      gallery.removeEventListener('room-entered', loadNearbyModels);
    }
  }

  camera.addEventListener('visitor-moved', loadNearbyModels);
  gallery.addEventListener('room-entered', loadNearbyModels);
}
