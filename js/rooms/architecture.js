export const finishes = {
  stone: 'color: #393C40; roughness: 0.9',
  terrazzo: 'color: #625E56; roughness: 0.74',
  wall: 'color: #36393E; roughness: 0.82',
  slate: 'color: #24292F; roughness: 0.85',
  graphite: 'color: #161A1F; roughness: 0.8',
  doors: 'color: #30373E; roughness: 0.62',
  steel: 'color: #575E65; roughness: 0.43; metalness: 0.26',
  brass: 'color: #AC8B53; roughness: 0.39; metalness: 0.32',
  inlay: 'color: #8F8065; roughness: 0.7',
  whiteLight: 'shader: flat; color: #F7F1E5',
  warmLight: 'shader: flat; color: #DDB980',
};

export function add(parent, tag, attributes) {
  const entity = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) {
    entity.setAttribute(name, value);
  }
  parent.append(entity);
  return entity;
}

export function box(parent, position, [width, height, depth], material) {
  return add(parent, 'a-box', { position, width, height, depth, material });
}

export function label(parent, value, position, width, wrapCount, color = '#F7F1E5') {
  // Use A-Frame's bundled Exo 2 lettering from the site's own assets.
  return add(parent, 'a-text', {
    value,
    position,
    width,
    'wrap-count': wrapCount,
    font: './assets/shared/fonts/Exo2Bold.fnt',
    'font-image': './assets/shared/fonts/Exo2Bold.png',
    align: 'center',
    anchor: 'center',
    color,
  });
}
