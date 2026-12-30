let exhibitReflection;

function createExhibitReflection() {
  const { CanvasTexture, EquirectangularReflectionMapping, SRGBColorSpace } = window.AFRAME.THREE;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const paint = canvas.getContext('2d');
  const roomLight = paint.createLinearGradient(0, 0, 0, canvas.height);
  roomLight.addColorStop(0, '#C7C4BE');
  roomLight.addColorStop(0.55, '#908E89');
  roomLight.addColorStop(1, '#393836');
  paint.fillStyle = roomLight;
  paint.fillRect(0, 0, canvas.width, canvas.height);

  // Soft studio reflections shared by reflective exhibits.
  for (const [x, y, radius] of [[62, 42, 48], [177, 52, 33]]) {
    const panel = paint.createRadialGradient(x, y, 4, x, y, radius);
    panel.addColorStop(0, '#FFF5E3');
    panel.addColorStop(1, '#FFF5E300');
    paint.fillStyle = panel;
    paint.fillRect(0, 0, canvas.width, canvas.height);
  }

  const reflection = new CanvasTexture(canvas, EquirectangularReflectionMapping);
  reflection.colorSpace = SRGBColorSpace;
  return reflection;
}

export function lightExhibitModel(model) {
  exhibitReflection ??= createExhibitReflection();
  model.traverse(({ material }) => {
    for (const surface of Array.isArray(material) ? material : [material]) {
      if (!surface?.isMeshStandardMaterial || surface.envMap === exhibitReflection) continue;
      surface.envMap = exhibitReflection;
      surface.envMapIntensity = 0.9;
      surface.needsUpdate = true;
    }
  });
}
