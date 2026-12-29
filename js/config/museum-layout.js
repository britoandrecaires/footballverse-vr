export const lobbyLayout = {
  width: 21,
  depth: 18,
  height: 6,
  origin: { x: 0, y: 0, z: 0 },
  spawn: { x: 0, y: 1.65, z: 7 },
  wallClearance: 0.9,
  visitorRadius: 0.25,
  reception: { x: 0, z: 0.65, width: 3.8, depth: 1.12 },
  trophyDisplay: { x: -7.65, z: -0.75, width: 1.36, depth: 1.36 },
};

const galleryWall = -lobbyLayout.depth / 2;

// Positions are in world metres. Marker heights are measured at floor level.
export const rooms = [
  { id: 'trophies', name: 'Trophy Room', doorX: -6.25, centerX: -8.6 },
  { id: 'jerseys', name: 'Jersey Room', doorX: 0, centerX: 0 },
  { id: 'legends', name: 'Legends Room', doorX: 6.25, centerX: 8.6 },
].map(({ id, name, doorX, centerX }) => ({
  id,
  name,
  width: 8,
  depth: 13,
  height: 4.6,
  wallClearance: 0.72,
  origin: { x: centerX, y: 0, z: galleryWall - 7 },
  entrance: { x: doorX, y: 0, z: galleryWall + 0.36 },
  entryYaw: 0, // A camera with zero yaw faces -Z, towards the galleries.
  arrival: { x: doorX, y: 0, z: galleryWall - 2.5 },
  exit: { x: doorX, y: 0, z: galleryWall - 0.9 },
  lobbyReturn: { x: doorX, y: 0, z: galleryWall + 2.2, yaw: 180 },
}));

export const portalReach = 1.45;

export const trophyCases = [
  { id: 'world-cup', x: -2.32, z: 2 },
  { id: 'club-world-cup', x: 2.32, z: 2 },
  { id: 'libertadores', x: -2.32, z: -1.4 },
  { id: 'sudamericana', x: 2.32, z: -1.4 },
  { id: 'recopa', x: -2.32, z: -4.8 },
  { id: 'brasileirao', x: 2.32, z: -4.8 },
].map((display) => ({
  ...display,
  // World-aligned footprint after turning the display to face the aisle.
  width: 1.4,
  depth: 1.58,
  yaw: display.x < 0 ? 90 : -90,
}));

export const jerseyDisplays = [
  { id: 'brazil-1970', x: -3.48, z: 0.75, width: 1.04, depth: 2.34 },
  { id: 'argentina-1986', x: 3.48, z: 0.75, width: 1.04, depth: 2.34 },
  { id: 'portugal-2016', x: -3.48, z: -2.65, width: 1.04, depth: 2.34 },
  { id: 'france-1998', x: 3.48, z: -2.65, width: 1.04, depth: 2.34 },
];

// Local positions and axis-aligned footprints enclosing the angled plinths.
export const legendDisplays = [
  { id: 'pele', x: -2.6, z: 0.6, width: 2.12, depth: 1.82, yaw: 32 },
  { id: 'maradona', x: 2.6, z: 0.6, width: 2.12, depth: 1.82, yaw: -32 },
  { id: 'ronaldo', x: -2.6, z: -2.95, width: 2.12, depth: 1.82, yaw: 32 },
  { id: 'messi', x: 2.6, z: -2.95, width: 2.12, depth: 1.82, yaw: -32 },
];
