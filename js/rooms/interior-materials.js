// The interior surface maps are drawn locally from procedural patterns. No
// downloaded textures are involved. UV coordinates are measured in metres.
const materials = {
  plaster: { color: '#F6F1E7', roughness: 0.86, map: 'plaster', bumpScale: 0.008 },
  paintedSteel: { color: '#FCFCF7', roughness: 0.64, map: 'plaster', bumpScale: 0.005 },
  limestone: { color: '#F6EDE0', roughness: 0.79, map: 'limestone', bumpScale: 0.018 },
  ivory: { color: '#FFF5E7', roughness: 0.73, map: 'limestone', bumpScale: 0.014 },
  grout: { color: '#ADA498', roughness: 0.92 },
  floor: { color: '#F5F0E7', roughness: 0.72, map: 'floor', bumpScale: 0.012, reflect: 0.13, vertexColors: true },
  oak: { color: '#FCF1E4', roughness: 0.64, map: 'oak', bumpScale: 0.021 },
  fumedOak: { color: '#887B6B', roughness: 0.72, map: 'oak', bumpScale: 0.012 },
  displayOak: { color: '#786E63', roughness: 0.78, map: 'oak', bumpScale: 0.012 },
  heritageTextile: { color: '#66726C', roughness: 0.96, map: 'plaster', bumpScale: 0.007 },
  heritageKitBacking: { color: '#A8A69B', roughness: 0.94, map: 'plaster', bumpScale: 0.006 },
  heritageFigureBacking: { color: '#8D8375', roughness: 0.94, map: 'plaster', bumpScale: 0.006 },
  heritageBallBacking: { color: '#617176', roughness: 0.96, map: 'plaster', bumpScale: 0.006 },
  heritageAwardBacking: { color: '#746A62', roughness: 0.96, map: 'plaster', bumpScale: 0.006 },
  caseStone: { color: '#8E877D', roughness: 0.87, map: 'limestone', bumpScale: 0.011 },
  darkOak: { color: '#C8BAAA', roughness: 0.68, map: 'oak', bumpScale: 0.014 },
  aluminium: { color: '#CDC9C1', roughness: 0.43, metalness: 0.63, map: 'brushed', bumpScale: 0.005, reflect: 0.78 },
  champagne: { color: '#BBAB90', roughness: 0.42, metalness: 0.67, map: 'brushed', bumpScale: 0.005, reflect: 0.82 },
  sculpture: { color: '#FFFFFF', roughness: 0.46, metalness: 0.74, map: 'brushed', bumpScale: 0.0007, reflect: 0.94, vertexColors: true },
  glass: { color: '#C6D0CC', roughness: 0.36, metalness: 0.13, map: 'glass', reflect: 0.55 },
  sky: { map: 'sky', unlit: true },
  shadow: { map: 'shadow', unlit: true, transparent: true },
};

function noise(x, y, columns, rows, seed) {
  function sample(i, j) {
    const ix = (i % columns + columns) % columns;
    const iy = (j % rows + rows) % rows;
    const hash = Math.imul(ix + 271, 374761393) + Math.imul(iy + seed, 668265263);
    return ((Math.imul(hash ^ (hash >>> 13), 1274126177) >>> 0) % 65536) / 65535;
  }

  const u = x * columns;
  const v = y * rows;
  const i = Math.floor(u);
  const j = Math.floor(v);
  const t = u - i;
  const s = v - j;
  const blendX = t * t * (3 - 2 * t);
  const blendY = s * s * (3 - 2 * s);
  const top = sample(i, j) * (1 - blendX) + sample(i + 1, j) * blendX;
  const bottom = sample(i, j + 1) * (1 - blendX) + sample(i + 1, j + 1) * blendX;
  return top * (1 - blendY) + bottom * blendY;
}

function drawMaterial(paint, size, pattern) {
  const image = paint.createImageData(size, size);
  for (let j = 0; j < size; j++) {
    for (let i = 0; i < size; i++) {
      const [r, g, b, alpha = 255] = pattern((i + 0.5) / size, (j + 0.5) / size);
      const pixel = (j * size + i) * 4;
      image.data.set([r, g, b, alpha], pixel);
    }
  }
  paint.putImageData(image, 0, 0);
}

function stonePattern(kind, x, y) {
  const cloud = noise(x, y, 5, 6, 9);
  const grit = noise(x, y, 57, 59, 15);
  const fine = noise(x, y, 166, 157, 7);
  const twist = noise(x, y, 5, 4, 73);
  const veins = noise(x + twist * 0.16, y + twist * 0.10, 6, 13, 61);
  const grain = grit * 11 + fine * 10;
  if (kind === 'plaster') {
    const finish = 225 + cloud * 13 + grain * 0.65;
    return [finish, finish - 2, finish - 5];
  }
  if (kind === 'floor') {
    const fleck = fine > 0.72 ? 14 * (fine - 0.68) / 0.32 : 0;
    const finish = 196 + cloud * 17 + grain - fleck;
    return [finish + 7, finish + 4, finish];
  }
  const strata = Math.max(0, 1 - Math.abs(veins - 0.53) * 16);
  const pores = grit > 0.77 ? 13 : 0;
  const finish = 210 + cloud * 15 + grain - strata * 9 - pores;
  return [finish + 10, finish + 6, finish];
}

function oakPattern(x, y) {
  const flow = noise(x, y, 9, 3, 59) * 0.031;
  const grain = noise(x + flow, y, 58, 8, 24);
  const ray = noise(x + flow, y, 117, 18, 8);
  const figure = Math.sin((x + flow + noise(x, y, 4, 3, 42) * 0.038) * 54 * Math.PI);
  const board = noise(x, y, 9, 3, 49);
  const pore = ray > 0.67 ? (ray - 0.67) * 51 : 0;
  const finish = 154 + 24 * board + grain * 22 + figure * 5 - pore;
  return [finish + 34, finish + 5, finish - 26];
}

function drawDaylight(paint, width, height, environment = false) {
  const sky = paint.createLinearGradient(0, 0, 0, height);
  if (environment) {
    sky.addColorStop(0, '#EAF2F3');
    sky.addColorStop(0.35, '#AEB6B6');
    sky.addColorStop(0.58, '#77756F');
    sky.addColorStop(1, '#625747');
  } else {
    sky.addColorStop(0, '#DCE8EB');
    sky.addColorStop(0.48, '#F7F9F4');
    sky.addColorStop(1, '#DFE9E8');
  }
  paint.fillStyle = sky;
  paint.fillRect(0, 0, width, height);
  if (environment) {
    // Broad skylight reflections and a band of glazing, rather than a live probe.
    paint.fillStyle = '#FFFDF6';
    paint.fillRect(width * 0.12, height * 0.11, width * 0.39, height * 0.23);
    paint.fillStyle = '#E4ECEC';
    paint.fillRect(width * 0.66, height * 0.18, width * 0.26, height * 0.16);
  }
  const glow = paint.createRadialGradient(width * 0.37, height * 0.41, 5, width * 0.37, height * 0.41, width * 0.39);
  glow.addColorStop(0, '#FFFDF3E6');
  glow.addColorStop(1, '#FFFAE500');
  paint.fillStyle = glow;
  paint.fillRect(0, 0, width, height);
}

export function registerInteriorSurfaces(aframe) {
  if (aframe.components?.['interior-surface']) return;
  const maps = new Map();
  let reflection;

  function texture(name, renderer) {
    if (maps.has(name)) return maps.get(name);
    const { CanvasTexture, RepeatWrapping, SRGBColorSpace } = aframe.THREE;
    const size = name === 'oak' ? 512 : name === 'shadow' || name === 'brushed' ? 128 : 256;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const paint = canvas.getContext('2d');
    if (name === 'sky') {
      drawDaylight(paint, size, size);
    } else {
      drawMaterial(paint, size, (x, y) => {
        if (name === 'oak') return oakPattern(x, y);
        if (name === 'shadow') {
          const falloff = Math.max(0, 1 - Math.hypot((x - 0.5) * 2, (y - 0.5) * 2));
          return [61, 48, 36, 190 * falloff ** 1.24];
        }
        if (name === 'brushed') {
          const luminance = 220 + 24 * noise(x, y, 7, 86, 5) + 10 * noise(x, y, 22, 107, 18);
          return [luminance, luminance, luminance];
        }
        if (name === 'glass') {
          const daylight = Math.max(0, 1 - Math.abs(y - 0.42) * 1.5);
          const pane = Math.max(0, 1 - Math.abs(y + x * 0.26 - 0.40) * 7);
          const edge = Math.min(1, Math.min(x, 1 - x) * 17);
          const glow = 157 + 23 * daylight + 18 * pane + 13 * edge + 4 * noise(x, y, 5, 4, 42);
          return [glow, glow + 9, glow + 12];
        }
        return stonePattern(name, x, y);
      });
    }

    const map = new CanvasTexture(canvas);
    map.name = `Museum ${name}`;
    map.colorSpace = SRGBColorSpace;
    if (!['sky', 'shadow', 'glass'].includes(name)) {
      map.wrapS = map.wrapT = RepeatWrapping;
      const scales = { oak: [1.12, 0.39], floor: [0.83, 0.83], brushed: [1.6, 1.6] };
      map.repeat.set(...(scales[name] ?? [0.87, 0.87]));
      map.anisotropy = Math.min(4, renderer?.capabilities.getMaxAnisotropy() ?? 1);
    }
    maps.set(name, map);
    return map;
  }

  aframe.registerComponent('interior-surface', {
    schema: { type: 'string' },
    dependencies: ['geometry', 'material'],
    init() {
      const finish = materials[this.data];
      const renderer = this.el.sceneEl.renderer;
      const { material } = this.el.components.material;
      if (finish.color) material.color.set(finish.color);
      if (finish.map) {
        const map = texture(finish.map, renderer);
        material.map = map;
        if (finish.bumpScale) {
          material.bumpMap = map;
          material.bumpScale = finish.bumpScale;
        }
      }
      if (finish.unlit) {
        material.toneMapped = false;
      } else {
        material.roughness = finish.roughness ?? 1;
        material.metalness = finish.metalness ?? 0;
        material.vertexColors = finish.vertexColors ?? false;
      }
      if (finish.transparent) {
        material.transparent = true;
        material.depthWrite = false;
      }
      if (finish.reflect) {
        if (!reflection) {
          const { CanvasTexture, EquirectangularReflectionMapping, SRGBColorSpace } = aframe.THREE;
          const canvas = document.createElement('canvas');
          canvas.width = 256;
          canvas.height = 128;
          drawDaylight(canvas.getContext('2d'), canvas.width, canvas.height, true);
          reflection = new CanvasTexture(canvas, EquirectangularReflectionMapping);
          reflection.colorSpace = SRGBColorSpace;
        }
        material.envMap = reflection;
        material.envMapIntensity = finish.reflect;
      }
      material.needsUpdate = true;
    },
  });
}
