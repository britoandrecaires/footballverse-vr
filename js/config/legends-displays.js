export const legendsModelLoading = { reach: 4, maxConcurrent: 2, timeoutMs: 90_000 };
export const legendsLicense = 'https://creativecommons.org/licenses/by/4.0/';

export const legendZones = [
  { title: 'CRISTIANO\nRONALDO', subtitle: 'THE JOURNEY OF\nA LEGEND', x: -3.76, z: 0.76, yaw: 90, width: 5.55 },
  { title: 'LIONEL MESSI', subtitle: 'A LEGACY OF\nGREATNESS', x: 3.76, z: 1.715, yaw: -90, width: 3.68 },
  { title: 'PELÉ', subtitle: 'THE KING OF\nFOOTBALL', x: -3.76, z: -3.06, yaw: 90, width: 1.78 },
  { title: 'DIEGO\nMARADONA', subtitle: 'A FOOTBALL ICON', x: 3.76, z: -3.06, yaw: -90, width: 1.78 },
  { title: 'MODERN FOOTBALL\nICONS', subtitle: 'THE NEXT CHAPTER', x: 0, z: -6.19, yaw: 0, width: 6.05 },
];

// Local position in metres. The platform footprint is aligned with the room axes.
export const legendDisplays = [
  {
    id: 'ronaldo-portugal', player: 'ronaldo', label: 'PORTUGAL', x: -3.07, z: 0.75, yaw: 90, fitHeight: 1.76,
    file: 'cristiano_ronaldo_3d_model.glb',
    author: 'Peter Charles',
    source: 'https://sketchfab.com/3d-models/cristiano-ronaldo-3d-model-94b54aedd12b4cfb90cd972277997025',
    note: 'Traje inspirado na camisola de Portugal de 2022.',
  },
  {
    id: 'ronaldo-madrid', player: 'ronaldo', label: 'MADRID', x: -3.07, z: 2.68, yaw: 90, fitHeight: 1.82,
    file: 'cristiano_ronaldo_rigged.glb',
    author: 'lolohno75',
    source: 'https://sketchfab.com/3d-models/cristiano-ronaldo-rigged-66bb90f3f8d043eab3ab1e05ada4caba',
    note: 'Equipamento branco com remates dourados e bwin.',
  },
  {
    id: 'ronaldo-al-nassr', player: 'ronaldo', label: 'AL NASSR', x: -3.07, z: -1.15, yaw: 90, fitHeight: 1.82,
    file: '3d_rigged_cristiano_ronaldo_al_nassr.glb',
    author: 'Lean_Lo1786',
    source: 'https://sketchfab.com/3d-models/3d-rigged-cristiano-ronaldo-al-nassr-1424fba6eedb4d54a2621284f149a96c',
    note: 'Equipamento do Al Nassr de época não confirmada. Material especular aproximado.',
  },
  {
    id: 'messi-barcelona', player: 'messi', label: 'BARCELONA CONCEPT', x: 3.07, z: 2.68, yaw: -90, fitHeight: 1.72,
    file: 'messi_concept.glb',
    author: 'Garjill',
    source: 'https://sketchfab.com/3d-models/messi-concept-b09fb6b767d24572908a3534f029b62d',
    note: 'Conceito do equipamento do Barcelona com referências de épocas diferentes.',
  },
  {
    id: 'messi-argentina', player: 'messi', label: 'ARGENTINA', x: 3.07, z: 0.75, yaw: -90, fitHeight: 1.72,
    file: 'lionel_messi_of_the_argentina.glb',
    author: '3dUVpro',
    source: 'https://sketchfab.com/3d-models/lionel-messi-of-the-argentina-57d7efd6442d430584cfd47c05c40206',
    note: 'Modelo com 10 na frente e 11 nas costas. Material especular aproximado.',
  },
  {
    id: 'maradona', player: 'maradona', label: 'ARGENTINA', x: 3.07, z: -3.06, yaw: -90, fitHeight: 1.70,
    file: 'maradona_3d_model.glb',
    author: 'Peter Charles',
    source: 'https://sketchfab.com/3d-models/maradona-3d-model-01c316b1b6024f7a8bc87bebc539d2db',
    note: 'Equipamento da Argentina de época não confirmada.',
  },
  {
    id: 'pele', player: 'pele', label: 'ARTISTIC INTERPRETATION', x: -3.07, z: -3.06, yaw: 90, fitHeight: 1.72,
    file: 'football_pele_cartoon.glb',
    author: 'moliraza',
    source: 'https://sketchfab.com/3d-models/football-pele-cartoon-2c8d2bd432d945fb909b82d58332aa93',
    note: 'Interpretação artística.',
  },
  {
    id: 'neymar', player: 'neymar', label: 'NEYMAR', x: -2.45, z: -5.27, yaw: 0, fitHeight: 1.77,
    file: 'neymar_3d_free_football_model_free__animation.glb',
    author: 'Ltti....................Ttg',
    source: 'https://sketchfab.com/3d-models/neymar-3d-free-football-model-free-animation-abe6e9655ca24423ad3d34a7c773a765',
    note: 'Equipamento inspirado no PSG de 2019/20.',
  },
  {
    id: 'haaland', player: 'haaland', label: 'ERLING HAALAND', x: 0, z: -5.27, yaw: 0, fitHeight: 1.93,
    file: 'erling_haaland.glb',
    author: 'Sethian.Lord.Balcifer',
    source: 'https://sketchfab.com/3d-models/erling-haaland-62ee0167edac45b8b409e381bffca973',
    note: 'O dorsal 10 faz parte do modelo. O jogador usou o 9 no Manchester City em 2022/23.',
  },
  {
    id: 'neuer', player: 'neuer', label: 'MANUEL NEUER', x: 2.45, z: -5.27, yaw: 0, fitHeight: 1.91,
    file: 'manuel_neuer.glb',
    author: 'yongtun',
    source: 'https://sketchfab.com/3d-models/manuel-neuer-a3a1b3b8c4484df096dbcf68784d7a22',
    note: 'Equipamento de guarda-redes do Bayern. Inscrições estilizadas, de época não confirmada.',
  },
].map((display) => {
  const side = Math.abs(display.yaw) === 90;
  return {
    ...display,
    src: `./assets/legends-originals/${display.file}`,
    width: side ? 0.86 : 1.88,
    depth: side ? 1.86 : 1.32,
    interactionX: display.x + (side ? Math.sign(display.yaw) * 0.90 : 0),
    interactionZ: display.z + (side ? 0 : 0.93),
    interactionReach: side ? 0.70 : 0.58,
  };
});
