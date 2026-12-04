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
- **Cena 4 com o Qwen4-35B-A3B** (lançado em 04/12/2026), no lugar do Qwen 3.8 27B, como o modelo
  aberto e pequeno parelho com o Claude Opus 4.5. O resto do roteiro fica como está. A comparação
  completa, com fontes e o que não se sustenta, está em
  `Documentos/Antigravity/Comparacao Qwen4 x Opus 4.5/README.md`.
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
- **"Na mesma faixa", não "empatou"**: dois modelos com intervalos de confiança sobrepostos estão
  na mesma faixa. A palavra "empate" só com os intervalos visíveis.
- **Um número de teste específico leva o nome do teste na tela** (ex.: "Humanity's Last Exam,
  questões de texto"). O vídeo circula sem o site; a ressalva tem de ir junto.
- **Só modelos com acesso público** entram nas comparações (o Claude Mythos 5.2, restrito, fica fora).

## 3. Dados conferidos (ECI, 04/12/2026)

| Afirmação | Números | Situação |
|---|---|---|
| A fronteira subiu no ano | topo em 1º/jan: GPT-5.2 Pro, 157,3 → hoje: Claude Fable 5.2, 172,9 (+15,5; 172,87 − 157,33) | confirmado |
| Anthropic abriu e fecha o ano | Claude Opus 4.5, 151,7 → Claude Fable 5.2, 172,9 (+21,2) | confirmado |
| Google abriu e fecha o ano | Gemini 3 Pro, 153,0 → Gemini 4 Neon, 171,6 (+18,6) | confirmado |
| OpenAI abriu e fecha o ano | GPT-5.2 Pro, 157,3 → GPT-6.2 Astra, 171,4 (+14,1) | confirmado |
| Três empresas no topo, na mesma faixa | Fable 5.2 172,9 [169,5–176,5]; Neon 171,6 [168,3–175,3]; Astra 171,4 [168,1–174,9] | confirmado |
| O topo de janeiro da Anthropic já tem rival aberto e pequeno: **Qwen4-35B-A3B** (lançado em 04/12; pesos abertos, Apache 2.0; 35B no total, 3B ativos por token) | Comparação direta, mesmo avaliador: MMMU-Pro (Artificial Analysis) 76% × 74% do Opus 4.5. Comparação geral: no índice v5.0.2 da AA, o Qwen4 faz 25, acima do Qwen 3.8 27B e do Inkling 2 Mini (20 cada), que no ECI já estavam na faixa do Opus 4.5 (152,6 e 151,7 × 151,7) | confirmado. O Qwen4 ainda não tem nota no ECI; quando tiver, trocar a comparação indireta pela direta |
| Um modelo pequeno e barato passou o topo de janeiro | Claude Haiku 5.5 (07/10), 160,1 > GPT-5.2 Pro, 157,3 | confirmado |
| Quanto tempo um aberto leva para alcançar o fechado | primeiro aberto acima do Opus 4.5: Kimi K2.6 (20/04), mas por 0,02 ponto, dentro da faixa de incerteza; acima do GPT-5.2 Pro: Kimi K3 (16/07) | fraco para manchete; não usar "cinco meses" |
| Os abertos não fecharam a distância | melhor aberto 146,2 (DeepSeek-V3.2) → 160,9 (Kimi K3.1 Pro); distância para o melhor fechado: 11,1 → 12,0 pontos | confirmado |
| Abertos acima do Opus 4.6 (primeiro lançamento da Anthropic no ano, 156,2) | 5 modelos, todos chineses: Kimi K3, GLM-5.3, DeepSeek V4.1 Flash, DeepSeek V4.1 Flash 1017, Kimi K3.1 Pro | confirmado |
| Caso concreto em um teste | Humanity's Last Exam, questões de texto (AA): Opus 4.6 39,9% (fev.) → Fable 5.2 74,3% (nov.), Opus 4.6 Max e Fable 5.2 Max, Default Fallback, pass@1 | confirmado pelo Astra; a AA não informa a data de cada rodada |
| Qwen4-35B-A3B comparável ao Opus 4.6 | o Opus 4.6 não tem nota no índice v5 da AA; só o MMMU-Pro fica próximo (76% × 75%) | não entra; a comparação do vídeo é com o Opus 4.5 |
| IA resolvendo matemática em aberto | GPT-5.2 Pro e o problema de Erdős #728 (jan., com o Aristotle); o #281 já tinha solução publicada | só o #728, com ressalva; alternativa para a cena 6 |

A frase que o Victor queria ("o modelo fechado que abriu o ano já tem versão aberta e pequena que
se compara a ele") é verdadeira com o **Opus 4.5** (o melhor da Anthropic em 1º de janeiro) e com o
**Qwen4-35B-A3B**, pelas duas evidências da tabela. Inkling 2 Mini: 26,4B no total, Apache 2.0.

Números que dependem da régua (marcos do ano, ferramentas, menções a agentes) só são contados
depois que a revisão de 04/12/2026 estiver aplicada na planilha.

## 4. Roteiro do vídeo (8 cenas, cerca de 58 s)

Uma mensagem por cena: um número grande, uma frase curta, um gráfico limpo. Tem de funcionar sem
som. O teste final: depois de ver uma vez, no mudo, no celular, a pessoa consegue dizer quais
modelos foram comparados e em quê.

| # | Duração | Mensagem na tela | Visual |
|---|---:|---|---|
| 1 | 4 s | **Quanto a IA avançou em 2026?** Dados até 4 de dezembro. | Capa com a identidade da Retrospectiva |
| 2 | 8 s | **O topo subiu 15,5 pontos.** De GPT-5.2 Pro (157,3) a Claude Fable 5.2 (172,9). | Curva do melhor fechado e do melhor aberto, mês a mês, desenhada da esquerda para a direita |
| 3 | 9 s | **Com que modelo cada uma abriu e fecha o ano.** Anthropic +21,2 · Google +18,6 · OpenAI +14,1 | Três escadas lado a lado (jan → dez), com os nomes junto aos degraus |
| 4 | 9,5 s | **O nível do melhor Claude de janeiro já roda num PC.** Claude Opus 4.5 ≈ Qwen4-35B (lançado em 4 de dezembro, aberto). Título trocado em 04/12: o anterior, "O topo de janeiro virou aberto e pequeno", ficou confuso para o Victor. | Os dois modelos frente a frente (empresa e data), duas linhas (fechado × aberto; só na nuvem da Anthropic × roda num PC com placa de vídeo de 24 GB) e as barras do MMMU-Pro; a ressalva do índice v5.0.2 da AA e da Epoch vai na linha de fontes |
| 5 | 8 s | **Mas a distância não fechou.** Entre o melhor fechado e o melhor aberto: 11 pontos em janeiro, 12 agora. | As duas curvas da cena 2, com a distância marcada nas duas pontas |
| 6 | 8 s | **Na prática:** 40% → 74% das questões de texto do Humanity's Last Exam (Opus 4.6 em fevereiro × Fable 5.2 em novembro). | Duas barras, com o nome do teste visível (alternativa: GPT-5.2 Pro e os problemas de Erdős) |
| 7 | 6 s | **O ano dos agentes**: um número da régua revisada (ex.: ferramentas-marco como OpenCode, Pi, Cowork) | Pílulas da régua entrando; número contado depois da revisão aplicada |
| 8 | 5 s | **2026 em uma frase** + endereço do Observatório | Assinatura fixa, com "Dados: Epoch AI (ECI) e Panorama da IA/UFG" |

As cenas atuais que saem do vídeo: volume por ano, dia da semana, ranking de empresas por
quantidade, régua ampliada, mosaico de modalidades, recorde da AA v5, escolha do modelo e créditos.
No site, a decisão sobre quais delas ficam na versão interativa vem junto com as cenas novas.

## 5. Formato técnico

- MP4 1080×1920, 30 fps (cerca de 1.710 quadros), H.264 `yuv420p`, `-crf 18`, perfil high,
  `-movflags +faststart`, faixa de áudio AAC 48 kHz (silêncio, ou trilha curta e sem letra se o
  Victor quiser). Duração abaixo de 60 s, o limite de um story.
- **Margens de segurança**: 260 px em cima (avatar e nome do perfil), 360 px embaixo (caixa de
  resposta), 72 px nas laterais. Conferir na prévia do aplicativo antes de publicar.
- Texto: títulos de 56 a 64 px, rótulos de 32 a 36 px. Nada de rolagem; nada de botão do site.
- **Marca:** só a coruja do Observatório no canto de cima, à direita, logo abaixo da faixa que o
  Instagram cobre. Sem a linha "Retrospectiva 2026 · Panorama da IA · Observatório UFG" (o Victor
  pediu para tirar em 04/12). Menos texto por cena: a ressalva longa vai para a linha de fontes.
- Fundos escuros com gradiente sofrem com a recompressão do Instagram: grão muito leve (1 a 2%) e
  contraste alto nas linhas finas.
- Animação com respiro (regras do Victor para vídeo): nada surge ou some de corte, um evento por
  vez, tempo de leitura depois que o gráfico para, opacidade com curva própria.

## 6. Como produzir

1. **Dados congelados** (feito): um script (`scripts/retro-eci.mjs`) baixa o CSV do ECI, recalcula a
   tabela da seção 3 e grava `public/data/retro-2026-eci.json` com a data de corte. Se algum
   número do roteiro mudar, o script avisa.
2. **Composição própria para o vídeo** (feita para as cenas 3 e 4): uma página do Vite só para o vídeo (`retro-video.html`),
   com as oito cenas em 1080×1920, reaproveitando a paleta, a tipografia e os componentes de
   gráfico da Retrospectiva. Toda animação depende de um único relógio, `window.__setTime(ms)`.
   Animação CSS, `transition` e SMIL não obedecem ao relógio virtual do Playwright, então não
   podem ser usados aqui.
3. **Gravação quadro a quadro** com Playwright (receita "Vídeo curto" de
   `Projeto Regente/receitas/arte-e-video.md`): esperar `document.fonts.ready` e as imagens,
   avançar o relógio 33,3 ms por quadro e salvar o PNG. Depois, ffmpeg monta o MP4.
4. **Conferência medindo**, não de olho: folha de contato por cena e diferença entre quadros
   vizinhos, para achar piscadas e saltos.
5. **Rodada de amostra primeiro**: duas cenas prontas (sugestão: 3 e 4, que carregam a mensagem
   principal) para o Victor aprovar formato e ritmo antes de gravar o resto.
6. **No site**: a Retrospectiva interativa troca as cenas pelas novas, perde a escolha e o PNG e
   ganha o botão "Baixar o vídeo para stories" (MP4 em `public/`) e "Ver os modelos na linha do
   tempo".

## 7. Amostra 1: cenas 3 e 4 (04/12/2026)

Feita para o Victor aprovar formato e ritmo antes das outras seis cenas. Arquivos (fora do git):
`work/retro-video/amostra-1/` com o MP4 (19,5 s), a folha de contato (um quadro a cada 0,5 s) e o
quadro final de cada cena.

Como ficou:
- **Cena 3 (9,5 s):** três painéis empilhados (Anthropic, Google, OpenAI, em ordem de ganho), na
  mesma escala do ECI (150 a 174) e no mesmo eixo de tempo (1º jan. a 4 dez.). Cada escada é
  desenhada da esquerda para a direita, uma empresa por vez; cada degrau é um recorde da empresa no
  ano (Anthropic: 8 recordes; Google: 6; OpenAI: 6). Embaixo, o modelo com que abriu e o modelo com
  que fecha, com a nota; o ganho aparece quando a escada termina. Leitura de cerca de 1,5 s depois
  da última escada.
- **Cena 4 (10 s):** Claude Opus 4.5 e Qwen4-35B-A3B frente a frente, com "≈" entre os dois; três
  linhas de comparação (fechado × pesos abertos; só nos servidores da Anthropic × roda num PC com
  placa de vídeo de 24 GB; tamanho não divulgado × 35 bilhões de parâmetros, 3 bilhões ativos a cada
  palavra); depois as barras do MMMU-Pro (74% × 76%) e a nota sobre o índice v5.0.2 da AA (25 × 20)
  e o antecessor na faixa do Opus 4.5 na Epoch.
- Fundo no tom "ink" da Retrospectiva, grão fixo de 6% em sobreposição, números em fonte sem serifa
  (os algarismos do Georgia sobem e descem). A linha "Retrospectiva 2026 · Panorama da IA ·
  Observatório UFG" fica parada entre as cenas; o conteúdo de uma cena some sobre o fundo antes de a
  seguinte entrar.
- As duas cenas passaram 1 s cada do previsto (9 → 9,5 e 9 → 10). O total estimado sobe para cerca
  de 58,5 s, ainda abaixo de 60. Se as outras cenas também crescerem, cortar na capa ou no
  encerramento.
- Conferência: 585 quadros, nenhuma piscada (quadro diferente dos dois vizinhos) nem inversão de
  brilho; a maior diferença entre quadros vizinhos (1,7 em 255) fica na saída das cenas, que é
  gradual.

Como gravar de novo:
```
node scripts/retro-eci.mjs                      # baixa o ECI, grava public/data/retro-2026-eci.json e confere o roteiro
pnpm dev                                        # em outro terminal
node scripts/retro-video-gravar.mjs --cenas 3,4 --saida work/retro-video/amostra-1
```
O gravador usa `playwright-core` (variável `PLAYWRIGHT_CORE`, se não estiver instalado no projeto)
e um Chromium do Playwright (`CHROMIUM`). Com `--quadros 2000,9000` ele só tira PNGs desses
instantes. Para ver tocando: `http://localhost:5173/retro-video.html?cenas=3,4`; `&t=5000` congela
num instante.

Código: `retro-video.html` (só no desenvolvimento; o build não o inclui), `src/retroVideo/` (cenas,
curvas e estilo) e os dois scripts.

Retorno do Victor (04/12/2026): "ficou muito bom, pode seguir", com três pedidos, aplicados na
amostra 2: menos texto na cena 4, um título mais claro para ela e só a coruja no canto em vez da
linha com o nome da Retrospectiva.

## 7b. Amostra 2: cenas 2 e 5, e a cena 4 revista (04/12/2026)

Arquivos em `work/retro-video/amostra-2/`: o MP4 com as cenas 2, 3, 4 e 5 em sequência (35 s),
para ver o ritmo de uma cena para outra, a folha de contato e o quadro final de cada cena.

- **Cena 2 (8 s), "O topo subiu 15,5 pontos":** duas escadas de recordes no mesmo gráfico, a do
  melhor fechado (branca) e a do melhor aberto (roxa, a mesma cor de "aberto" da cena 4). Os
  pontos da escada fechada têm a cor da empresa que bateu o recorde: a liderança passa da OpenAI
  para a Anthropic, volta para a OpenAI (GPT-6 Astra, setembro) e fecha com a Anthropic. Rótulos
  só nas pontas: GPT-5.2 Pro 157,3 → Claude Fable 5.2 172,9; DeepSeek-V3.2 146,2 → Kimi K3.1 Pro
  160,9. A fechada é desenhada primeiro, depois a aberta.
- **Cena 5 (8 s), "Mas a distância não fechou":** o mesmo gráfico já pronto, com um colchete em
  janeiro ("11 pontos") e outro agora ("12 pontos agora"). Os números exatos (11,1 e 12,0) e os
  nomes dos abertos ficam na linha de fontes.
- **Cena 4 (9,5 s):** título novo, cartões só com empresa, data e nome, duas linhas de comparação
  e as barras do MMMU-Pro, sem a nota embaixo das barras.
- Os dados das cenas 2 e 5 vêm de `curvas` em `public/data/retro-2026-eci.json` (recordes do
  melhor fechado e do melhor aberto, calculados por `scripts/retro-eci.mjs`).

Duração estimada do vídeo inteiro: 4 + 8 + 9,5 + 9,5 + 8 + 8 + 6 + 5 = 58 s.

**Próximo passo:** com a aprovação da amostra 2, as cenas 1, 6, 7 e 8 (capa, Humanity's Last Exam,
o ano dos agentes e encerramento), em rodadas de no máximo duas. A cena 7 depende da contagem na
régua revisada.

## 8. Pendências

- Contar os números da cena 7 na régua revisada (a revisão foi aplicada na planilha em 04/12/2026).
- Qwen4-35B-A3B: quando a Epoch publicar a nota dele, trocar a comparação indireta da cena 4 pela direta no ECI.
- Decidir se o vídeo terá trilha.
