function stopAtObstacle(start, destination, cross, min, max, crossMin, crossMax) {
  if (cross <= crossMin || cross >= crossMax) return destination;
  if (start <= min && destination > min) return min;
  if (start >= max && destination < max) return max;
  return destination;
}

function movementBounds({ origin, width, depth, wallClearance }, obstacles = [], visitorRadius = 0) {
  const limitX = width / 2 - wallClearance;
  const limitZ = depth / 2 - wallClearance;
  const footprints = obstacles.map(({ x, z, width, depth }) => {
    const halfWidth = width / 2 + visitorRadius;
    const halfDepth = depth / 2 + visitorRadius;
    return { minX: x - halfWidth, maxX: x + halfWidth, minZ: z - halfDepth, maxZ: z + halfDepth };
  });
  return {
    minX: origin.x - limitX, maxX: origin.x + limitX,
    minZ: origin.z - limitZ, maxZ: origin.z + limitZ,
    footprints,
  };
}

export function registerNavigation(aframe, lobby, rooms, roomObstacles) {
  const spaces = new Map(rooms.map((room) => {
    const obstacles = (roomObstacles[room.id] ?? []).map((obstacle) => ({
      ...obstacle, x: room.origin.x + obstacle.x, z: room.origin.z + obstacle.z,
    }));
    return [room.id, movementBounds(room, obstacles, lobby.visitorRadius)];
  }));
  spaces.set('lobby', movementBounds(lobby, [lobby.reception, lobby.trophyDisplay], lobby.visitorRadius));

  aframe.registerComponent('museum-navigation', {
    after: ['wasd-controls'],

    init() {
      const { x, z } = this.el.object3D.position;
      this.lastX = x;
      this.lastZ = z;
      this.bounds = spaces.get('lobby');
      this.spaceId = 'lobby';
      this.locked = false;
      this.touchWalking = false;
    },

    moveTo(spaceId, point, yaw) {
      this.spaceId = spaceId;
      this.bounds = spaces.get(spaceId);
      this.el.setAttribute('position', { x: point.x, y: point.y + lobby.spawn.y, z: point.z });
      this.lastX = point.x;
      this.lastZ = point.z;

      // Synchronise the A-Frame 1.8.0 look-controls mouse and touch pose.
      const look = this.el.components['look-controls'];
      look.yawObject.rotation.y = aframe.THREE.MathUtils.degToRad(yaw) - look.magicWindowDeltaEuler.y;
      look.pitchObject.rotation.x = -look.magicWindowDeltaEuler.x;
      this.el.setAttribute('rotation', { x: 0, y: yaw, z: 0 });
    },

    setLocked(locked) {
      this.locked = locked;
      this.touchWalking = false;
      const wasd = this.el.components['wasd-controls'];
      wasd.velocity.set(0, 0, 0);
      wasd.keys = {};
      this.el.setAttribute('wasd-controls', 'enabled', !locked);
      this.el.setAttribute('look-controls', 'enabled', !locked);
      this.el.emit('visitor-controls-changed', null, false);
    },

    tick(time, delta) {
      const position = this.el.object3D.position;
      const { minX, maxX, minZ, maxZ, footprints } = this.bounds;
      if (this.locked) {
        position.x = this.lastX;
        position.z = this.lastZ;
        return;
      }

      if (this.touchWalking) {
        const distance = 2.8 * Math.min(delta, 50) / 1000;
        const yaw = this.el.object3D.rotation.y;
        position.x -= Math.sin(yaw) * distance;
        position.z -= Math.cos(yaw) * distance;
      }

      let x = Math.min(maxX, Math.max(minX, position.x));
      let z = Math.min(maxZ, Math.max(minZ, position.z));

      // Resolve horizontal movement axis by axis so the visitor can slide past furniture.
      for (const obstacle of footprints) {
        x = stopAtObstacle(this.lastX, x, this.lastZ, obstacle.minX, obstacle.maxX, obstacle.minZ, obstacle.maxZ);
      }
      for (const obstacle of footprints) {
        z = stopAtObstacle(this.lastZ, z, x, obstacle.minZ, obstacle.maxZ, obstacle.minX, obstacle.maxX);
      }

      const moved = x !== this.lastX || z !== this.lastZ;
      position.x = this.lastX = x;
      position.z = this.lastZ = z;
      if (moved) this.el.emit('visitor-moved', position, false);
    },
  });
}
