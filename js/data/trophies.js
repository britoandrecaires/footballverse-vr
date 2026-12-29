function withModelCredit(data, { title, author, url, shareAlike = false }) {
  const license = shareAlike ? 'CC BY-SA 4.0' : 'CC BY 4.0';
  return {
    ...data,
    note: `Modelo «${title}», de ${author}. Licença ${license} declarada no GLB, por confirmar na origem. Ajustes de apresentação em cena.`,
    sources: [
      ...data.sources,
      { label: 'Modelo no Sketchfab', url },
      { label: license, url: `https://creativecommons.org/licenses/${shareAlike ? 'by-sa' : 'by'}/4.0/` },
    ],
  };
}

export const trophyData = {
  'world-cup': withModelCredit({
    id: 'world-cup',
    name: 'FIFA World Cup',
    organization: 'FIFA',
    description: 'O Campeonato do Mundo masculino de seleções estreou-se em 1930, no Uruguai. A seleção anfitriã venceu essa primeira edição.',
    fact: 'A Alemanha Ocidental foi a primeira a erguer a taça do desenho aqui representado, em 1974. O troféu anterior chamava-se Jules Rimet.',
    sources: [
      { label: 'FIFA · História do troféu', url: 'https://www.fifa.com/en/tournaments/mens/worldcup/canadamexicousa2026/articles/trophy-design-history-jules-rimet' },
    ],
  }, {
    title: 'World Cup Trophy',
    author: 'waimus',
    url: 'https://sketchfab.com/3d-models/world-cup-trophy-c4ae2dd470194a81b856ad84620d8beb',
    shareAlike: true,
  }),
  'club-world-cup': withModelCredit({
    id: 'club-world-cup',
    name: 'FIFA Club World Cup',
    organization: 'FIFA',
    description: 'O Mundial de Clubes da FIFA estreou-se no Brasil em 2000. O Corinthians venceu a primeira edição.',
    fact: 'A FIFA apresentou uma nova taça para a edição de 2025. A edição exata representada neste modelo está por confirmar.',
    sources: [
      { label: 'FIFA · Primeira edição', url: 'https://inside.fifa.com/tournaments/mens/clubworldcup/qatar2020/news/a-world-first-for-the-new-millennium' },
      { label: 'FIFA · Troféu de 2025', url: 'https://inside.fifa.com/organisation/media-releases/innovative-fifa-club-world-cup-trophy-unveiled-ahead-of-new-tournament-in-2025' },
    ],
  }, {
    title: 'FIFA Club World Cup',
    author: 'anDDDres',
    url: 'https://sketchfab.com/3d-models/fifa-club-world-cup-e9c627f9d5b14f3a8e53569b266cffc2',
  }),
  libertadores: withModelCredit({
    id: 'libertadores',
    name: 'Copa Libertadores',
    organization: 'CONMEBOL',
    description: 'A principal competição sul-americana de clubes começou em 1960, com o nome Copa dos Campeões da América. O Peñarol venceu a primeira edição.',
    fact: 'Na base da taça, as placas gravadas identificam clubes vencedores e as respetivas edições.',
    sources: [
      { label: 'CONMEBOL · História', url: 'https://cdn.conmebol.com/wp-content/uploads/documents/LIBERTADORES-2020-port.pdf#page=20' },
      { label: 'CONMEBOL · Fotografia do troféu', url: 'https://cdn.conmebol.com/wp-content/uploads/2026/04/ORG_CONMEBOL_INFORME_DE_FINANZAS-ESP-FLIPBOOK.pdf#page=5' },
    ],
  }, {
    title: 'Copa Libertadores',
    author: 'anDDDres',
    url: 'https://sketchfab.com/3d-models/copa-libertadores-c16ee94f64f94df497ddb073b8c1bafa',
  }),
  sudamericana: withModelCredit({
    id: 'sudamericana',
    name: 'Copa Sudamericana',
    organization: 'CONMEBOL',
    description: 'A Copa Sudamericana começou em 2002. O San Lorenzo, da Argentina, foi o primeiro clube a vencer a competição.',
    fact: 'A taça apresenta uma esfera no topo, uma faixa com o nome da competição e placas na base.',
    sources: [
      { label: 'CONMEBOL · Primeira edição', url: 'https://gol.conmebol.com/sudamericana/es/news/gallego-de-america-el-pionero-ruben-dario-insua-vuelve-a-la-conmebol-sudamericana' },
      { label: 'CONMEBOL · Fotografia do troféu', url: 'https://cdn.conmebol.com/wp-content/uploads/2024/11/CONMEBOL-Sudamericana-Guia-de-medios-PORT-V2.pdf#page=1' },
    ],
  }, {
    title: 'Copa Sudamericana',
    author: 'anDDDres',
    url: 'https://sketchfab.com/3d-models/copa-sudamericana-dae9530e8f234cf4a2cb34087847e898',
  }),
  recopa: withModelCredit({
    id: 'recopa',
    name: 'Recopa Sudamericana',
    organization: 'CONMEBOL',
    description: 'Disputada pela primeira vez em 1989, a Recopa reúne hoje os vencedores da Copa Libertadores e da Copa Sudamericana.',
    fact: 'A taça distingue-se pela bola dourada no topo e é entregue ao vencedor na cerimónia que encerra a disputa.',
    sources: [
      { label: 'CONMEBOL · História e formato', url: 'https://cdn.conmebol.com/wp-content/uploads/2019/01/manual-broadcasting-2019-por.pdf#page=19' },
      { label: 'CONMEBOL · Fotografia da taça', url: 'https://cdn.conmebol.com/wp-content/uploads/2020/04/72Congreso-Memoria-2019.pdf#page=22' },
    ],
  }, {
    title: 'Recopa Sudamericana',
    author: 'anDDDres',
    url: 'https://sketchfab.com/3d-models/recopa-sudamericana-5daec94c2bb140afb64c179090f9a6be',
  }),
  brasileirao: withModelCredit({
    id: 'brasileirao',
    name: 'Brasileirão',
    plaqueName: 'BRASILEIRAO',
    organization: 'CBF',
    description: 'O Brasileirão Série A é o principal campeonato nacional de clubes do Brasil. É disputado em sistema de pontos corridos desde 2003.',
    fact: 'A taça é entregue ao campeão da Série A. A CBF reúne registos dos capitães que a ergueram na era dos pontos corridos. A edição exata representada no modelo está por confirmar.',
    sources: [
      { label: 'CBF · A taça do Brasileirão', url: 'https://www.cbf.com.br/futebol-brasileiro/noticias/campeonato-brasileiro/campeonato-brasileiro-serie-a/os-capitaes-que-ja-levantaram-a-taca-do-brasileirao-nos-pontos-corridos' },
    ],
  }, {
    title: 'Troféu Brasileirão',
    author: 'Gavinho.yuri',
    url: 'https://sketchfab.com/3d-models/trofeu-brasileirao-5a2955df0be44360ae93c4c015f3b4f5',
  }),
};
