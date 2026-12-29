export function registerNavigation(aframe) {
  aframe.registerComponent('walk-limit', {
    schema: { type: 'number' },
    after: ['wasd-controls'],

    tick() {
      // Keep the desktop camera clear of the walls and the display panels.
      const position = this.el.object3D.position;
      const limit = this.data;
      position.x = Math.min(limit, Math.max(-limit, position.x));
      position.z = Math.min(limit, Math.max(-limit, position.z));
    },
  });
}
