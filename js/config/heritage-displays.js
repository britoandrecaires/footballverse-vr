function jerseyRow(x, entries) {
  return entries.map(([id, name, fabric, trim, subtitle], index) => ({
    id, name, fabric, trim, subtitle, kind: 'jersey',
    x, z: 7.2 - index * 2.5, width: 1.25, depth: 1.75,
    yaw: x < 0 ? 90 : -90,
  }));
}

// Coordinates and footprints are local to the room and aligned with its axes.
export const heritageDisplays = [
  ...jerseyRow(-3.6, [
    ['soccer-jersey', 'Soccer Jersey', '#B63338', '#20242C'],
    ['botafogo', 'Botafogo 2007', '#D7D5CD', '#22252A'],
    ['corinthians', 'Corinthians', '#26282D', '#F3EFE5'],
    ['internacional-goalkeeper', 'Internacional Goalkeeper', '#C39841', '#423D36'],
    ['internacional', 'Internacional Colorado', '#B72E3A', '#EBDDD2'],
  ]),
  ...jerseyRow(3.6, [
    ['fc-porto', 'FC Porto', '#2D5897', '#ECECE8'],
    ['galatasaray', 'MAURO ICARDI', '#A93933', '#F6AE4D', 'GALATASARAY NO. 9'],
    ['marseille', 'Olympique de Marseille', '#E2E9EC', '#4E9DBC'],
    ['milan-home', 'AC Milan Home Concept', '#A2333F', '#26252A'],
    ['milan-third', 'AC Milan Third Concept', '#556B5B', '#CBC7A4'],
    ['spain', 'Spain', '#E1DAB5', '#A82D3D'],
  ]),
  {
    id: 'mercurial', name: 'Nike Mercurial Vapor IV\nLegend', kind: 'boot', category: 'FOOTBALL BOOTS',
    x: -3.5, z: -8, width: 1.55, depth: 1.35, yaw: 0,
  },
  {
    id: 'cafusa', name: 'Adidas Cafusa', kind: 'ball', category: 'ICONIC FOOTBALLS',
    x: 0, z: -8, width: 1.55, depth: 1.35, yaw: 0,
  },
  {
    id: 'golden-ball', name: 'Golden Ball Award', kind: 'award', category: 'INDIVIDUAL AWARDS',
    x: 3.5, z: -8, width: 1.55, depth: 1.35, yaw: 0,
  },
];
