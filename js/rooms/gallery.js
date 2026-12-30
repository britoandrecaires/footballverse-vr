import { add, box, finishes, label } from './architecture.js';

export function buildGallery(parent, room, {
  wallPanel, accent, bays, title = room.name, titleWidth = 6.7, titleWrapCount = 18, ambientIntensity = 1.7,
}) {
  const { id, origin, width, depth, height, exit } = room;
  const halfWidth = width / 2;
  const halfDepth = depth / 2;
  const gallery = add(parent, 'a-entity', { id: `room-${id}`, position: origin, visible: false });

  box(gallery, '0 -0.1 0', [width, 0.2, depth], finishes.stone);
  box(gallery, `0 ${height + 0.1} 0`, [width, 0.2, depth], finishes.graphite);
  box(gallery, `0 ${height / 2} ${-halfDepth}`, [width, height, 0.24], finishes.wall);
  box(gallery, `0 ${height / 2} ${halfDepth}`, [width, height, 0.24], finishes.wall);

  const bayDepth = (depth - 2) / bays;
  for (const side of [-1, 1]) {
    box(gallery, `${side * halfWidth} ${height / 2} 0`, [0.24, height, depth], finishes.wall);
    box(gallery, `${side * (halfWidth - 0.15)} 0.2 0`, [0.08, 0.4, depth - 0.24], finishes.graphite);
    box(gallery, `${side * (halfWidth - 0.48)} 0.004 0`, [0.022, 0.008, depth - 0.8], accent);

    for (let bay = 0; bay < bays; bay += 1) {
      const z = -halfDepth + 1 + bayDepth * (bay + 0.5);
      box(gallery, `${side * (halfWidth - 0.16)} 2.19 ${z}`, [0.08, 3.28, bayDepth - 0.25], wallPanel);
      box(gallery, `${side * (halfWidth - 0.22)} 3.75 ${z}`, [0.16, 0.06, bayDepth - 0.25], accent);
    }
  }

  const endWall = -halfDepth + 0.18;
  box(gallery, `0 2.26 ${endWall}`, [width - 1.2, 3.4, 0.14], wallPanel);
  box(gallery, `0 3.75 ${endWall + 0.082}`, [width - 1.6, 0.032, 0.02], accent);
  label(gallery, title, `0 3.14 ${endWall + 0.082}`, titleWidth, titleWrapCount);

  const doorway = add(gallery, 'a-entity', {
    id: `exit-${id}`,
    position: `${exit.x - origin.x} 0 ${halfDepth - 0.18}`,
    rotation: '0 180 0',
  });
  box(doorway, '0 1.56 0', [2.72, 3.12, 0.22], finishes.graphite);
  box(doorway, '0 1.17 0.13', [2.26, 2.34, 0.03], finishes.doors);
  box(doorway, '0 1.16 0.155', [0.035, 2.32, 0.025], finishes.steel);
  box(doorway, '0 2.04 0.18', [2.04, 0.38, 0.035], finishes.graphite);
  box(doorway, '0 3.0 0.13', [2.48, 0.035, 0.03], finishes.warmLight);
  label(doorway, 'Exit to Lobby', '0 2.04 0.207', 2.4, 17);

  for (const z of [-depth / 3, 0, depth / 3]) {
    box(gallery, `0 ${height - 0.14} ${z}`, [width - 0.3, 0.23, 0.36], finishes.slate);
    box(gallery, `0 ${height - 0.265} ${z}`, [width - 2, 0.02, 0.035], finishes.whiteLight);
  }
  add(gallery, 'a-entity', { light: `type: ambient; color: #E8EDF4; intensity: ${ambientIntensity}` });
  add(gallery, 'a-entity', {
    light: 'type: directional; color: #FFF4DF; intensity: 1.35',
    position: `-2.5 ${height} 4`,
  });

  return gallery;
}
