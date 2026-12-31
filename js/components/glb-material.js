const legacyMaterial = 'KHR_materials_pbrSpecularGlossiness';

export async function inspectGlb(file) {
  const header = new DataView(await file.slice(0, 20).arrayBuffer());
  if (header.byteLength !== 20 || header.getUint32(0, true) !== 0x46546C67 ||
      header.getUint32(4, true) !== 2 || header.getUint32(8, true) !== file.size ||
      header.getUint32(16, true) !== 0x4E4F534A) {
    throw new Error('Cabeçalho GLB 2.0 inválido.');
  }
  const binaryOffset = 20 + header.getUint32(12, true);
  if (binaryOffset > file.size) throw new Error('Bloco JSON incompleto.');
  const document = JSON.parse(await file.slice(20, binaryOffset).text());
  const references = [...(document.buffers ?? []), ...(document.images ?? [])];
  if (references.some(({ uri }) => uri && !uri.startsWith('data:'))) {
    throw new Error('O GLB depende de ficheiros externos.');
  }

  if (!document.extensionsUsed?.includes(legacyMaterial)) return { blob: file, approximate: false };

  // Show the original diffuse maps through standard PBR in this preview.
  // The legacy specular response is approximated and the source file stays on disk.
  for (const material of document.materials ?? []) {
    const legacy = material.extensions?.[legacyMaterial];
    if (!legacy) continue;
    material.pbrMetallicRoughness = {
      baseColorFactor: legacy.diffuseFactor,
      baseColorTexture: legacy.diffuseTexture,
      metallicFactor: 0,
      roughnessFactor: 1 - (legacy.glossinessFactor ?? 1),
    };
    delete material.extensions[legacyMaterial];
  }
  document.extensionsUsed = document.extensionsUsed.filter((extension) => extension !== legacyMaterial);
  document.extensionsRequired = document.extensionsRequired?.filter((extension) => extension !== legacyMaterial);
  const bytes = new TextEncoder().encode(JSON.stringify(document));
  const padding = ' '.repeat((4 - bytes.length % 4) % 4);
  const binary = file.slice(binaryOffset);
  header.setUint32(8, 20 + bytes.length + padding.length + binary.size, true);
  header.setUint32(12, bytes.length + padding.length, true);
  return { blob: new Blob([header, bytes, padding, binary], { type: 'model/gltf-binary' }), approximate: true };
}
