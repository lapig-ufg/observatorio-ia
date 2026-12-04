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
