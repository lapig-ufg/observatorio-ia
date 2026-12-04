# Retrospectiva 2026: plano da nova versão e do vídeo para stories

Estado em 04/12/2026. A primeira versão da Retrospectiva foi publicada em 03/12/2026 (commit
`511cb9a`). Este documento registra o que o Victor decidiu depois, o que os dados permitem
afirmar e como o vídeo vai ser feito. O código atual está em `src/panoramaRetrospective.ts` e
`src/panorama/retro/`.

## 1. Decisões do Victor (04/12/2026)

- **Sai a escolha do "meu modelo do ano" e o cartão PNG.** Sem dado pessoal, a escolha não faz
  sentido. Saem a cena `CardScene` e o `cartao.ts`.
- **Entra um vídeo** da animação, vertical, para story do Instagram.
- **O foco é quanto a IA evoluiu no ano**, com informação real: com que modelo cada empresa abriu
  e com qual fecha o ano, e o que era topo em janeiro que hoje tem versão aberta e pequena. A
  contagem de linhas da planilha deixa de ser o centro.
- **Toda afirmação sobre modelos é validada com benchmark antes de entrar.** A frase "Qwen4-35B
  ≈ Opus 4.6" não se confirmou (seção 3) e não entra.
- **A régua pode mudar se não permitir achar essas histórias.** Por isso a régua foi revisada
  primeiro: critério novo, um marco por anúncio, ferramentas e harnesses na régua, status
  `restrito`. Ver `automation/radar/CRITERIO.md` e `automation/revisao/LEIA-ME.md` no repositório
  do Panorama.
- O desenho da régua fica próximo do atual; filtros podem ganhar animação funcional (entregas 2 e
  3 da régua, separadas deste trabalho).

Opiniões consultadas: análise ponto a ponto do GPT-6.2 Astra (alto) e do Gemini 4 Neon (alto),
04/12/2026. Os números que vieram deles foram conferidos de novo na fonte antes de entrar aqui.

## 2. Fontes e regras de honestidade

- **Escala de capacidade: Epoch Capabilities Index (ECI)**, `https://epoch.ai/data/eci_scores.csv`,
  baixado em 04/12/2026. É a única escala que cobre o ano inteiro com o mesmo método; o índice v5
  da Artificial Analysis quase não avaliou modelos do primeiro semestre e fabricava um salto
  artificial no gráfico da primeira versão (cena "A corrida pelo topo"). Atribuição obrigatória:
  "Dados: Epoch AI (ECI), CC BY".
- **Data de corte: 4 de dezembro de 2026**, escrita no vídeo. Antes de renderizar, baixar o CSV
  de novo e rodar a conferência (seção 6, passo 1). Se um número mudar, muda o roteiro.
- **"Na mesma faixa", não "empatou"**: dois modelos com intervalos de credibilidade de 90% sobrepostos estão
  na mesma faixa. A palavra "empate" só com os intervalos visíveis.
- **Um número de teste específico leva o nome do teste na tela** (ex.: "Humanity's Last Exam,
  questões de texto"). O vídeo circula sem o site; a ressalva tem de ir junto.
- **Só modelos com acesso público** entram nas comparações (o Claude Mythos 5.2, restrito, fica fora).

## 3. Dados conferidos (corte de 04/12/2026)

Cada número abaixo foi conferido por mim e, de forma independente, pelo GPT-6.2 Astra (alto),
em três rodadas com busca nas fontes primárias (a terceira, leitura final do roteiro: "sem objeções à sequência") (relatórios no scratchpad da sessão de 04/12).
"ECI" é a escala da Epoch AI; os colchetes são intervalos de credibilidade de 90%. "AA" é a
Artificial Analysis; a data é a da consulta às páginas, porque as fichas consultadas não informam a data
dessas rodadas.

### Escala do ano (ECI)

| Afirmação | Números | Situação |
|---|---|---|
| O topo subiu no ano | GPT-5.2 Pro 157,33 (topo em 1º/jan) → Claude Fable 5.2 172,87: **+15,5** | confirmado |
| Anthropic abriu e fecha o ano | Claude Opus 4.5 151,7 → Claude Fable 5.2 172,9: **+21,2** | confirmado |
| Google abriu e fecha o ano | Gemini 3 Pro 153,0 → Gemini 4 Neon 171,6: **+18,6** | confirmado |
| OpenAI abriu e fecha o ano | GPT-5.2 Pro 157,3 → GPT-6.2 Astra 171,4: **+14,1** | confirmado |
| Três empresas no topo, na mesma faixa | Fable 5.2 [169,5–176,5]; Neon [168,3–175,3]; Astra [168,1–174,9] | confirmado |
| Abertos na faixa do topo de janeiro da Anthropic | Qwen 3.8 27B (14/08) 152,6 [150,6–154,7] e Inkling 2 Mini (20/11) 151,7 [149,8–153,6] × Opus 4.5 151,7 [150,2–153,4] | confirmado. Inkling 2 Mini: 26,4B no total, 5,4B ativos contando as três passagens das camadas repetidas (3,4B numa passagem), Apache 2.0 |
| A distância entre os melhores não fechou | fechado − aberto: 157,33 − 146,21 (DeepSeek-V3.2) = **11,1** em janeiro; 172,87 − 160,92 (Kimi K3.1 Pro) = **12,0** no corte | confirmado |
| Um pequeno passou o topo de janeiro | Claude Haiku 5.5 (07/10) 160,1 > GPT-5.2 Pro 157,3, com faixas sobrepostas | confirmado; reserva |

### Qwen4-35B-A3B (lançado em 04/12/2026)

Pesos abertos, Apache 2.0. A ficha discrimina 35B no modelo principal e **3B ativos por token**,
mais 20B de embeddings n-gram e 2B de MTP; a AA contabiliza 57B. Na tela: "Qwen4, de pesos
abertos", nunca "modelo de 3B". Ainda não tem nota no ECI.

| Afirmação | Números (mesmo avaliador, mesma versão) | Situação |
|---|---|---|
| No teste visual, fica perto do topo de janeiro da Anthropic | MMMU-Pro, AA: Qwen4 (xhigh) **76%** × Claude Opus 4.5 (reasoning) **74%**; × Opus 4.6 (max) 75% | confirmado; é a **única** comparação direta que confirmamos com os Opus 4.5 e 4.6 |
| Passa um fechado da OpenAI lançado em julho | Intelligence Index **v5.0.2**, AA: Qwen4 (xhigh) **25** × GPT-5.6 Luna (max, 09/07) **24** | confirmado; diferença de 1 ponto; não encontramos margem publicada para essa diferença no v5.0.2 |
| Salto sobre o Qwen 3.8 27B | AA, ambos xhigh: Terminal-Bench 4.1 5,6% → 21,2%; AutomationBench-AA 48,2% → 57,9%; AA-Briefcase v1.1 1.391 → 1.486 Elo; FrontierCode-AA 2.0 14,9% → 16,1%; índice v5.0.2 20 → 25 | confirmado. O salto é em agentes e terminal; no GPQA da Alibaba cai (89,2 → 86,9) |
| Ligação indireta com o Opus 4.5 | no índice da AA, o Qwen4 (25) fica acima do Qwen 3.8 27B e do Inkling 2 Mini (20), que na Epoch estão na faixa do Opus 4.5 | defensável **só no site**, explicada: escalas diferentes, índice da AA pesado em agentes (45% em quatro testes de agente e programação), Opus 4.5 sem nota no v5.0.2 |

### O que **não** entra

- **"Qwen4-35B ≈ Opus 4.6" em geral**: não há medida geral comum. O Claude Opus 4.5 e o Opus 4.6 não têm nota no índice
  v5.0.2 nem nas versões novas dos testes de agente (Terminal-Bench 4.1, FrontierCode-AA 2.0,
  AA-Briefcase v1.1); só têm Terminal-Bench Hard e outras versões antigas.
- **APEX-Agents (Mercor)**: a Mercor publica Opus 4.5 High 27,8%, Opus 4.6 Max 46,3% e Opus 5 Max
  65,8% em Pass@1 (v1.1, anúncio de 08/09). A arte da Alibaba traz 59,0 para o Qwen4 sem dizer a
  métrica (Pass@1 ou nota média, que dá crédito parcial) nem o esforço. Sem isso, "Qwen4 passou o
  Opus 4.6 em agentes" não se sustenta.
- **Cruzar nomes parecidos**: GPQA (Alibaba) × GPQA Diamond (AA); HLE-Diamond × HLE; Terminal-Bench
  2.0, Hard e 4.1; Intelligence Index v4 × v5.
- **"Cinco meses para um aberto alcançar"**: o Kimi K2.6 passou o Opus 4.5 por 0,02 ponto, dentro
  da faixa de incerteza. Não serve de manchete.
- **"GPT-5.2 Pro resolveu dois problemas de Erdős em aberto"**: o #281 já tinha solução publicada;
  o #728 foi resolvido com GPT-5.2 Pro e o Aristotle. Se entrar, só no site e com essa ressalva.

### Reserva (fora do vídeo por tempo)

- Humanity's Last Exam, questões de texto (AA, pass@1, revisão de maio/2025): Opus 4.6 max 39,9% →
  Fable 5.2 Max, Default Fallback 74,3%. Confirmado; falta a data de cada rodada.

A frase do Victor ("o fechado que abriu o ano tem hoje uma versão aberta e pequena que se compara
a ele") se sustenta assim: **com o Opus 4.5**, na Epoch, pelo Qwen 3.8 27B e pelo Inkling 2 Mini; e,
com o Qwen4, **no raciocínio visual** (MMMU-Pro). A versão geral com o Qwen4 espera a Epoch medi-lo.

## 4. Roteiro do vídeo (8 cenas, cerca de 56 s)

Uma mensagem por cena: um número grande, uma frase curta, um gráfico limpo. Tem de funcionar sem
som. Cada comparação leva na tela o nome do teste, quem mediu e "consulta 04/12/2026". O teste
final: depois de ver uma vez, no mudo, no celular, a pessoa consegue dizer quais modelos foram
comparados e em quê.

| # | Duração | Texto na tela | Legenda de fonte | Visual |
|---|---:|---|---|---|
| 1 | 4 s | **Quanto a IA avançou em 2026?** Dados até 4 de dezembro. | — | Capa com a identidade da Retrospectiva |
| 2 | 8 s | **O topo subiu 15,5 pontos no ECI.** GPT-5.2 Pro → Claude Fable 5.2, nomes junto à curva | ECI · Epoch AI · 04/12/2026 | Curva do melhor fechado e do melhor aberto, desenhada da esquerda para a direita |
| 3 | 9 s | **O melhor de cada empresa no ECI.** Anthropic +21,2 · Google +18,6 · OpenAI +14,1, pontas marcadas "1º jan" e "4 dez" | ECI · Epoch AI · 04/12/2026 | Três escadas lado a lado, nomes junto aos degraus; no fim, as três faixas se sobrepondo no topo |
| 4 | 8 s | **Dois abertos na faixa do Opus 4.5.** Junto ao Claude: "Líder da Anthropic em janeiro". Qwen 3.8 27B e Inkling 2 Mini | ECI · Epoch AI · 04/12/2026 | Três pontos com as faixas de incerteza se sobrepondo; as faixas saem antes de entrar a cena 5, para marcar que a pergunta mudou |
| 5 | 8 s | **No teste visual, Qwen4 fica perto do Opus 4.5.** Rótulo fixo: "Qwen4-35B-A3B · pesos abertos · 4 dez" | Teste visual · MMMU-Pro · Artificial Analysis · Qwen4 xhigh / Opus 4.5 reasoning · consulta 04/12/2026 | Duas barras (ver decisão pendente sobre mostrar os valores) |
| 6 | 7 s | **No índice da AA, Qwen4 fica logo acima do GPT-5.6 Luna.** Junto ao Luna: "Modelo econômico da OpenAI · julho" | Intelligence Index v5.0.2 · Artificial Analysis · Qwen4 xhigh / GPT-5.6 Luna max · consulta 04/12/2026 | Duas barras, com as datas de lançamento |
| 7 | 7 s | **Os fechados mantiveram a dianteira no ECI.** Marcas "11 pontos em janeiro" e "12 em dezembro" | ECI · Epoch AI · 04/12/2026 | Volta às duas curvas da cena 2, com a distância marcada nas duas pontas |
| 8 | 5 s | **No ECI, abertos e fechados avançaram.** + endereço do Observatório | Dados: Epoch AI (ECI, CC BY), Artificial Analysis, Panorama da IA/UFG | Assinatura fixa |

**Decisão pendente (Victor):** a AA não informa a data de cada rodada, só a da consulta. Opção A
(recomendada pelo Astra): no vídeo, as cenas 5 e 6 ficam só com as frases e as barras sem valores;
76% × 74% e 25 × 24 vão para o site. Opção B: mostrar os valores na tela com "consulta 04/12/2026".

As cenas atuais que saem do vídeo: volume por ano, dia da semana, ranking de empresas por
quantidade, régua ampliada, mosaico de modalidades, recorde da AA v5, escolha do modelo e créditos.
No site, a decisão sobre quais delas ficam na versão interativa vem junto com as cenas novas; a
versão escrita do site traz os placares exatos, a ligação indireta pela Epoch e o que não entrou.

## 5. Formato técnico

- MP4 1080×1920, 30 fps (cerca de 1.680 quadros), H.264 `yuv420p`, `-crf 18`, perfil high,
  `-movflags +faststart`, faixa de áudio AAC 48 kHz (silêncio, ou trilha curta e sem letra se o
  Victor quiser). Duração abaixo de 60 s, o limite de um story.
- **Margens de segurança**: 260 px em cima (avatar e nome do perfil), 360 px embaixo (caixa de
  resposta), 72 px nas laterais. Conferir na prévia do aplicativo antes de publicar.
- Texto: títulos de 56 a 64 px, rótulos de 32 a 36 px. Nada de rolagem; nada de botão do site.
- Fundos escuros com gradiente sofrem com a recompressão do Instagram: grão muito leve (1 a 2%) e
  contraste alto nas linhas finas.
- Animação com respiro (regras do Victor para vídeo): nada surge ou some de corte, um evento por
  vez, tempo de leitura depois que o gráfico para, opacidade com curva própria.

## 6. Como produzir

1. **Dados congelados**: um script (`scripts/retro-eci.mjs`) baixa o CSV do ECI, recalcula a
   tabela da seção 3 e grava `public/data/retro-2026-eci.json` com a data de corte. Se algum
   número do roteiro mudar, o script avisa.
2. **Composição própria para o vídeo**: uma página do Vite só para o vídeo (`retro-video.html`),
   com as oito cenas em 1080×1920, reaproveitando a paleta, a tipografia e os componentes de
   gráfico da Retrospectiva. Toda animação depende de um único relógio, `window.__setTime(ms)`.
   Animação CSS, `transition` e SMIL não obedecem ao relógio virtual do Playwright, então não
   podem ser usados aqui.
3. **Gravação quadro a quadro** com Playwright (receita "Vídeo curto" de
   `Projeto Regente/receitas/arte-e-video.md`): esperar `document.fonts.ready` e as imagens,
   avançar o relógio 33,3 ms por quadro e salvar o PNG. Depois, ffmpeg monta o MP4.
4. **Conferência medindo**, não de olho: folha de contato por cena e diferença entre quadros
   vizinhos, para achar piscadas e saltos.
5. **Rodada de amostra primeiro**: duas cenas prontas (sugestão: 4 e 5, que carregam a mensagem
   principal) para o Victor aprovar formato e ritmo antes de gravar o resto.
6. **No site**: a Retrospectiva interativa troca as cenas pelas novas, perde a escolha e o PNG e
   ganha o botão "Baixar o vídeo para stories" (MP4 em `public/`) e "Ver os modelos na linha do
   tempo".

## 7. Pendências

- Contar, com a régua já revisada (aplicada em 04/12/2026), os números que o site usar.
- Qwen4-35B-A3B: quando a Epoch publicar a nota dele, refazer a cena 5 (talvez a comparação geral
  com o Opus 4.5 passe a valer). Quando a Mercor publicar a linha dele com métrica, rever agentes.
- Antes de renderizar: baixar o CSV do ECI e reler as páginas da AA; se algo mudou, o script de
  dados avisa e o roteiro muda.
- Decidir se o vídeo terá trilha.
