# Régua do Panorama: entregas da revisão de dezembro de 2026

Estado em 04/12/2026. A régua (linha do tempo) aparece no Panorama (`Regua/panorama-llms`, site
próprio) e no Observatório (`src/panorama/Timeline.tsx`), lendo a mesma planilha.

Pedido do Victor (04/12/2026): analisar bem os dados e ajustar a régua; melhorar os filtros e as
ferramentas. O desenho da régua fica próximo do atual, só com refinamentos leves para navegar
pelos modelos. Filtros e ferramentas podem ganhar animação e refinamento, desde que funcionais.
Harnesses e agentes (OpenCode, Pi etc.) precisam estar na régua.

O trabalho foi dividido em três entregas, com revisão do GPT-6.2 Astra (alto).

## Entrega 1: política e dados (feita em 04/12/2026)

Três decisões do Victor ("sim, como recomenda"):
1. **O que conta como lançamento:** acesso público. Beta aberto e assinatura paga contam; acesso só
   para parceiros, governos ou lista de espera não conta até abrir (e então entra com a data da
   abertura). Linha com acesso restrito ganha o status `restrito`.
2. **Irmãos do mesmo anúncio:** uma linha por modelo, mas só o mais capaz é marco. Exceção para
   irmãos que contam histórias diferentes (modelo × ferramenta, aberto × fechado, texto × imagem).
3. **Ferramentas:** só as que são marco ficam na régua padrão; as secundárias vão para a ampliada.

Decisões seguintes, no mesmo dia: as 7 propostas do curador aprovadas; orquestradores (Sakana Fugu)
contam como ferramenta; GPT-5.2 Pro é marco e os GPT-5.4 Pro e 5.5 Pro são secundários; revisões em
lote entram direto na planilha, sem aprovação um a um na PWA.

Resultado: 33 mudanças e 27 lançamentos novos (entre eles OpenCode, Pi, Gemini CLI, Codex CLI,
Claude Cowork, Hermes Agent), aplicados na planilha em 04/12/2026 sem nenhuma linha pulada e
conferidos nos dois sites. Onde está cada coisa:
- critério de nível: `automation/radar/CRITERIO.md` (Panorama);
- revisões em lote e histórico: `automation/revisao/LEIA-ME.md` e `automation/revisao/2026-12-04.md`;
- arquitetura (status `restrito`, relógio aplicando revisões): `ARQUITETURA.md`, seções 3, 6 e 17;
- código da régua padrão no Observatório: `Timeline.tsx`, filtro `level === 1`.

## Camadas (04/12/2026, nos dois sites)

Pedido do Victor: a régua abre com os principais modelos e o leitor liga o resto (outras empresas,
ferramentas, imagem etc.), preservando a régua completa desde nov/2022.

- **Vista inicial:** marcos de modelos de linguagem dos 9 laboratórios de fronteira (os que chegaram
  a até 10 pontos do melhor modelo na ECI em 2025 ou 2026; `METODO.md`, seção 3, do Panorama).
  Lista em `FRONTIER_LABS` (`src/panoramaTimeline.ts`): muda só se a conta de lá mudar.
- **Fileira "Mostrar":** Quem (fronteira / todas / empresas escolhidas, que passam por cima do
  escopo), tipos como botões sempre à vista (ligado mostra quantos estão na régua; desligado, quantos
  entram, "+53"), nível de detalhe (marcos / + secundários / + catálogo AA) e "Voltar ao padrão".
  Fica na sessão, como no Panorama.
- **Na régua:** cada ecossistema termina com a fileira "+ N outras empresas · M lançamentos" (nomes
  das maiores); Outros Países aparece só com ela. Um clique liga todas as empresas. Não vai para o SVG
  exportado.
- **Busca:** continua filtrando a régua e mostra sugestões de todas as camadas, dizendo o que vai
  ligar; Enter ou clique liga só o que falta, rola até a pílula e abre o detalhe (item da entrega 2).
- O site original do Panorama (`index.html` e `en/index.html`) tem as mesmas camadas, a fileira
  e a busca (`renderCamadas`, `initBusca` e `revelar` em `assets/app.js`); lá a busca não filtra a
  régua, só leva ao modelo, e o link do guia (`#emp=…&mod=…`) também liga as camadas que faltam.
  A Meta ganhou trilha própria na régua padrão do Panorama.
- Cadastro de países: 55 empresas da planilha ganharam país em `CREATOR_COUNTRY` (`assets/data.js`
  do Panorama); antes caíam em Outros Países. Recraft e Moonvalley seguem sem país (fontes
  divergem), e a Ricursive também (sede não verificada). O Observatório lê o `data.js` publicado: muda depois do push do Panorama.

## Recortes no lugar da fileira "Mostrar" (05/12/2026, publicado no Observatório)

Pedido do Victor: a ferramenta de filtro era confusa ("Secundários", "Catálogo AA"), havia texto
demais antes da régua (o parágrafo de introdução e o de "como ler") e ela precisava ajudar a contar
uma história, não só filtrar. A vista inicial só com os principais modelos funcionava e ficou.

- **Recortes** (`TIMELINE_STORIES` em `src/panoramaTimeline.ts`): A fronteira (vista inicial),
  EUA × China, Agentes e ferramentas, Imagem, vídeo e áudio, Últimos 3 meses e Tudo. Cada um é só
  uma combinação de quem, tipos, detalhe e período; `storyOf` reconhece o recorte de volta, e
  qualquer ajuste fino que não bata vira "recorte livre". A busca não tira do recorte.
- **Frase do recorte** (`storyCaption` em `Timeline.tsx`): uma frase por recorte, com os números
  contados ao vivo no que está na régua (nada escrito à mão). Substitui os dois parágrafos.
  "Tudo" avisaria que, antes de certo ano, a curadoria registrou só os grandes lançamentos: o aviso
  é calculado (primeiro ano com secundário depois do primeiro ano da régua) e some sozinho com a
  curadoria de 2022–2024, que trouxe secundários desde dez./2022. Não há gráfico de volume por mês.
- **Ajustes finos numa linha:** contagem, Empresas, Tipos, Detalhe, Região, Período, zoom à vista
  e Baixar. Detalhe sem jargão: "Só os grandes lançamentos", "Com versões menores", "Com o catálogo
  completo de APIs", cada um com a explicação no menu.
- Busca sem resultado no recorte oferece "Procurar em tudo". Período ganhou "Últimos 3 meses" (`3m`).
- Segunda rodada (05/12/2026): o Victor aprovou a direção e pediu que os recortes parecessem opções
  e que a busca tivesse lugar mais harmônico. Os recortes viraram um seletor rotulado ("Escolha um
  recorte"); a busca abre a linha de ajustes; zoom, legenda e Baixar foram para junto da régua.
  Revisões: Gemini 4 Neon (médio, visual) e GPT-6.2 Astra (alto, funcionamento). Corrigido do Astra:
  período guardado na sessão e reaplicado quando a régua remonta; "Procurar em tudo" mantém o
  catálogo; link de empresa devolve o encaixe; "3m"/"12m" no fim do mês usam o último dia válido;
  contagem dos atalhos de empresas sem a escolha; seis tipos viram "todos"; setas no seletor de
  recortes; menu fecha quando o foco sai. Ficou como está: o nome "EUA × China" (a frase diz
  "norte-americanos", que inclui o Canadá).
- O site original do Panorama ainda tem a fileira antiga: levar para lá depois do aval do Victor.
- **Curadoria de 2022–2024 (05/12/2026)** e o efeito nos recortes: a régua do site lê a planilha ao
  vivo, então as ~570 linhas novas entram sozinhas, e as frases contam o que estiver lá. O ano 2022
  passa a ser opção de período (12 linhas públicas, antes só o ChatGPT). A frase da fronteira dizia
  "laboratórios que já chegaram perto do melhor modelo do mundo"; pela mesma regra da ECI aplicada a
  2023–2024, a Mistral (Mistral Large 2, a 3,5 pontos; Mistral Large, a 4,8) e a Microsoft (Phi-4, a
  6,0) também chegaram, então a frase passou a dizer "em 2025 ou 2026", como a legenda da camada. A
  lista dos 9 não mudou: mudá-la exige refazer a conta no `METODO.md` da régua (decisão do Victor).
  **Atualizado no mesmo dia:** o Victor pediu a decisão pelo critério, discutida com o GPT-6.2 Astra
  high. A camada virou "laboratórios de fronteira e sua história" (seção 3b do `METODO.md` da régua):
  os 9 que chegaram a até 10 pontos do líder nos últimos 24 meses, com toda a história, mais quem
  chegou tão perto em cada ano (a Mistral em 2023 e 2024). Data de abertura ao público e restritos
  fora (a Microsoft fica a 11,9). Código: `FRONTIER_BY_YEAR` e `isFrontierItem` em
  `src/panoramaTimeline.ts`, usados no filtro, nas contagens, na fileira de ocultos e no "localizar".
  A Retrospectiva tem a lista fixa dos 9 em `scripts/retro-lancamentos.mjs`. Vista inicial: 138.
  A fileira "+ outras empresas" ficou só com quem não está na régua: a Mistral de 2025–2026 não
  aparece mais ali, porque a empresa já tem trilha em 2023–2024 (corrigido em 05/12/2026).
  A bolinha de novidade passou a exigir duas coisas: linha recente na planilha **e** lançamento
  recente. A curadoria de 2022–2024 pode ter entrado ontem, mas não marca modelos antigos como
  novos; a janela continua sendo de 14 dias.
- **Revisão do GPT-6.2 Astra high depois da publicação** (05/12/2026, resposta em
  `C:\Users\amara\pesquisas-2026-12-05\revisao-publicacao\REVISAO.md`). Corrigido: todo ano com
  lançamento vira opção de período (2022 sumia por ter menos de 3 marcos) e o ano escolhido fica no
  menu mesmo quando a camada não tem nada nele; "Procurar em tudo" não aparece mais quando o
  catálogo de APIs já mostra tudo (ficava num ciclo sem efeito); a grade trimestral cai em abril,
  julho e outubro (caía em maio, agosto e novembro); a frase de "Imagem, vídeo e áudio" diz "para
  criar e para transcrever" (o Whisper é marco). Fica para depois: no celular, "Tudo" monta ~1.600
  cartões mesmo nos anos recolhidos, e no computador a régua chega a ~30 mil px de altura (montar
  por ano sob demanda); links antigos com a data corrigida pela curadoria (ex.: DeepSeek-V2) caem
  no aviso de "não encontrado".

## Entrega 2: compartilhar e navegar (próxima)

Itens combinados, por retorno sobre esforço (ordem do Astra):
- **Filtros no endereço:** o recorte inteiro vai para a URL
  (ex.: `#panorama?empresa=openai,google&periodo=2026&ampliada=1`), sem quebrar os links atuais de
  modelo, empresa e retrospectiva. A URL vale mais que a preferência guardada da ampliada. Digitar
  na busca não cria uma entrada no histórico por tecla.
- **Celular:** ecossistema em grade 2×2 (hoje "Outros" fica cortado) e botão fixo
  "Ver N lançamentos" que fecha a folha de filtros.
- **Zoom visível** (– / + / ajustar) junto da régua, em vez de escondido em "Mais opções".
- **Período por mês:** mês inicial e final (inclusive 2022), com os anos como atalhos. O período já
  é escolha única (`menuitemradio`); falta corrigir a aparência de caixa de marcar.
- **"Só esta empresa"** no menu de empresas.
- **Enter na busca leva ao modelo:** rola até a pílula, destaca e abre o detalhe (reaproveitar o
  que já existe para links de modelo).
- **Anterior/próximo no detalhe**, dentro do recorte atual.
- **Teclado:** hoje cada pílula é uma parada de Tab. Passar a um ponto de entrada por trilha, setas
  em ordem cronológica e foco devolvido ao fechar o detalhe.

Animação: o Victor quer animação funcional. O Astra recomenda manter só o que orienta (realce breve
do destino, transição da folha) e cortar contador animado, cascata e reorganização animada de todas
as pílulas. Decidir com o Victor ao implementar, sempre respeitando "movimento reduzido".

## Entrega 3: facetas e densidade da ampliada

- **Faceta de pesos** (abertos × fechados) e **faceta de nível** (marco, secundário, catálogo), esta só
  com a ampliada ligada.
- **Ampliada menos densa:** a ampliada tem cerca de 633 itens; a trilha da OpenAI, 58 (30 marcos,
  4 secundários, 24 do catálogo da AA). Primeiro o filtro de nível; se ainda estiver densa, agrupar só
  os itens de catálogo por empresa e mês, com "+N" que expande (também pelo teclado).
- **Desempenho:** medir filtro e zoom com os 633 itens antes de pensar em virtualizar. O SVG exportado
  é cópia do desenhado; virtualizar pode cortá-lo.
- Adiados: minimapa, minibarras por empresa, histograma de período com arraste, visão "Só fronteira"
  (depende de recordes datados).

## Colunas novas na planilha (depois das entregas)

Essenciais, segundo o Astra: identificador estável; modalidade separada de `categoria` (hoje mistura
"modelo", "linguagem" e "open-weight"); `anuncio_id` (irmãos do mesmo anúncio) separado de `familia`
(gerações); motivo do nível; fonte do acesso; vínculos com ECI e AA por id. `pesos` só quando a
correspondência for inequívoca, distinguindo restrito, desconhecido e não se aplica. Parâmetros
totais e ativos podem esperar.

## Ordem

O plano era régua primeiro (entregas 1 a 3) e depois a Retrospectiva. Em 04/12/2026, com a entrega 1
feita, o Victor decidiu seguir para o vídeo da Retrospectiva (`docs/retrospectiva-2026.md`); as
entregas 2 e 3 ficam para depois.
