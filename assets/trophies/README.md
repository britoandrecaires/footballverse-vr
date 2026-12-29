# Modelos da Trophy Room

| Exposição | Ficheiro | Autor declarado | Licença declarada no GLB | Origem |
| --- | --- | --- | --- | --- |
| FIFA World Cup | `world-cup/world_cup_trophy.glb` | [waimus](https://sketchfab.com/waimus) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | [World Cup Trophy](https://sketchfab.com/3d-models/world-cup-trophy-c4ae2dd470194a81b856ad84620d8beb) |
| FIFA Club World Cup | `club-world-cup/fifa_club_world_cup.glb` | [anDDDres](https://sketchfab.com/anDDDres) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | [FIFA Club World Cup](https://sketchfab.com/3d-models/fifa-club-world-cup-e9c627f9d5b14f3a8e53569b266cffc2) |
| Copa Libertadores | `libertadores/copa_libertadores.glb` | [anDDDres](https://sketchfab.com/anDDDres) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | [Copa Libertadores](https://sketchfab.com/3d-models/copa-libertadores-c16ee94f64f94df497ddb073b8c1bafa) |
| Copa Sudamericana | `sudamericana/copa_sudamericana.glb` | [anDDDres](https://sketchfab.com/anDDDres) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | [Copa Sudamericana](https://sketchfab.com/3d-models/copa-sudamericana-dae9530e8f234cf4a2cb34087847e898) |
| Recopa Sudamericana | `recopa/recopa_sudamericana.glb` | [anDDDres](https://sketchfab.com/anDDDres) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | [Recopa Sudamericana](https://sketchfab.com/3d-models/recopa-sudamericana-5daec94c2bb140afb64c179090f9a6be) |
| Brasileirão | `brasileirao/trofeu_brasileirao.glb` | [Gavinho.yuri](https://sketchfab.com/Gavinho.yuri) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | [Troféu Brasileirão](https://sketchfab.com/3d-models/trofeu-brasileirao-5a2955df0be44360ae93c4c015f3b4f5) |

As seis licenças foram lidas nos metadados. A confirmação nas páginas originais do Sketchfab está pendente. Em cena, aplicam-se apenas ajustes de escala, posição, orientação e iluminação. Os ficheiros GLB são os originais.

## Carregamento e validação

Cada modelo é pedido uma vez por visita à aplicação, quando o visitante entra na Trophy Room e se aproxima da respetiva vitrina. Até estar carregado e caber na vitrina, vê-se a representação provisória. Os seis ficheiros somam cerca de 20,5 MB. A Libertadores é a peça de maior complexidade, com 152 596 triângulos e 775 primitivas.

Executa `node --test tests/trophy-room.test.mjs` para verificar os recursos, o carregamento por proximidade, as colisões e as fichas com DOM simulado.

## Adicionar ou rever um modelo

1. Coloca o ficheiro GLB ou glTF no diretório da exposição. Regista junto do recurso a origem, o autor, a licença e a atribuição exigida. Se o glTF utilizar ficheiros `.bin` ou texturas externas, preserva a estrutura de caminhos relativos do modelo.
2. Em [`js/config/trophy-models.js`](../../js/config/trophy-models.js), atualiza `src` para o caminho real e muda `state` de `pending` para `ready`.
3. Ajusta `scale`, `position` e `rotation` em X Y Z. A escala é um multiplicador, a posição é em metros a partir do suporte da vitrina e a rotação é em graus. Coloca a origem do modelo junto da sua base.
4. Serve o projeto por HTTP, entra na Trophy Room e confirma o enquadramento. Caso o ficheiro falhe ou o modelo fique fora dos limites da vitrina, a peça provisória mantém-se visível. Para afinar a escala, começa por fazer o modelo caber em cerca de 1,4 m de largura, 1,1 m de altura e 1,2 m de profundidade.

Para novos recursos, privilegia um GLB autocontido com geometria e texturas adequadas a dispositivos móveis. Confirma a disponibilidade dos descodificadores antes de escolher um formato de compressão.
