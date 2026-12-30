const assetDirectory = './assets/heritage-originals/';
const optimizedDirectory = './assets/heritage-optimized/';

export const heritageModelLoading = { reach: 4, maxConcurrent: 2, timeoutMs: 90_000 };

// Transforms use the origin of each item's existing mount.
export const heritageModels = {
  'soccer-jersey': {
    src: `${assetDirectory}soccer_jersey.glb`,
    scale: '1.69 1.69 1.69', position: '-0.027304 -0.226396 0.068109', rotation: '0 90 0',
  },
  botafogo: {
    src: `${optimizedDirectory}botafogo_2007_-_camisa_titular_listrada-optimized.glb`,
    scale: '2.12 2.12 2.12', position: '-0.003392 -2.509076 0.1171', rotation: '0 0 0',
  },
  corinthians: {
    src: `${optimizedDirectory}jersey_nike_corinthians-optimized.glb`,
    scale: '2.32 2.32 2.32', position: '0.001447 -3.037556 0.05243', rotation: '0 0 0',
  },
  'internacional-goalkeeper': {
    src: `${optimizedDirectory}internacional_goalkeeper_jersey_free-optimized.glb`,
    scale: '0.79 0.79 0.79', position: '0 -0.04 0.153', rotation: '0 0 0',
  },
  internacional: {
    src: `${optimizedDirectory}internacional_-_colorado_de_porto_alegre-optimized.glb`,
    scale: '0.80 0.80 0.80', position: '0.000007 -0.05 0.096978', rotation: '0 0 0',
  },
  'fc-porto': {
    src: `${assetDirectory}fc_porto_shirt.glb`,
    scale: '2.42 2.42 2.42', position: '-0.704794 -0.970579 -0.415755', rotation: '0 -170 0',
    excludedNodes: ['Backdrop_V2_8', 'For_Indirect_Baking_19'],
    roughness: 0.88,
  },
  galatasaray: {
    src: `${optimizedDirectory}mauro_icardi__the_galatasaray_no._9-optimized.glb`,
    scale: '0.99 0.99 0.99', position: '0.000435 -0.526088 0.091325', rotation: '0 0 0',
  },
  marseille: {
    src: `${optimizedDirectory}maillot_olympique_de_marseille-optimized.glb`,
    scale: '0.213 0.213 0.213', position: '-0.004459 -2.679604 0.103528', rotation: '0 0 0',
    alphaCutoff: 0.5,
  },
  'milan-home': {
    src: `${assetDirectory}a.c._milan__season_20-21_home_kit_concept.glb`,
    scale: '0.0104 0.0104 0.0104', position: '0.000544 -0.931874 0.008217', rotation: '0 0 0',
    alphaCutoff: 0.25,
  },
  'milan-third': {
    src: `${assetDirectory}a.c._milan__season_20-21_3rd_kit_concept.glb`,
    scale: '0.0104 0.0104 0.0104', position: '0.000544 -0.931874 0.008217', rotation: '0 0 0',
    alphaCutoff: 0.25,
  },
  spain: {
    src: `${assetDirectory}spain_national_team_home_jersey.glb`,
    scale: '2.56 2.56 2.56', position: '-0.000015 -0.127458 0.088406', rotation: '0 0 0',
  },
  mercurial: {
    src: `${assetDirectory}2008_-_mercurial_vapor_iv_legend.glb`,
    scale: '0.0116 0.0116 0.0116', position: '-0.003159 0.001349 0.000482', rotation: '0 -20 0',
  },
  cafusa: {
    src: `${assetDirectory}cafusa_adidas_2013_confederations_cup_ball.glb`,
    scale: '0.0099 0.0099 0.0099', position: '0 0.415281 0', rotation: '0 20 0',
  },
  'golden-ball': {
    src: `${assetDirectory}golden_ball_award.glb`,
    scale: '0.0235 0.0235 0.0235', position: '-0.001955 0.432046 -0.010064', rotation: '0 0 0',
    reflective: true,
  },
};
