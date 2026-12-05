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

## 4. Roteiro do vídeo (7 cenas, 58,5 s)

Uma mensagem por cena: um número grande, uma frase curta, um gráfico limpo. Tem de funcionar sem
som. O teste final: depois de ver uma vez, no mudo, no celular, a pessoa consegue dizer quais
modelos foram comparados e em quê.

Regras de texto (pedidos do Victor em 04/12/2026, depois das amostras 1 e 2):
- **O que são os números tem de estar na tela, em letra legível**, não só nas fontes. Nas cenas
  com o ECI, uma linha logo abaixo do título: "Pontos são a nota de capacidade da Epoch AI, que
  junta dezenas de testes numa escala só. Para comparar: o GPT-4, de 2023, tem 122." (GPT-4 de
  março de 2023: 121,6 no ECI.) Em teste específico, dizer o que é a porcentagem ("acertos no
  teste MMMU-Pro").
- **Não usar "topo"**: confunde. Dizer "o melhor modelo".
- Títulos em linguagem simples, que digam a conclusão; testados com leitor cego (GPT-6.2 Astra
  alto, só com os quadros) antes de entregar.
- **Hardware só com a versão certa**: os 76% do MMMU-Pro não foram medidos na versão de 4 bits
  que cabe em 24 GB, e a fonte não diz a precisão usada. O vídeo diz só "qualquer um pode baixar
  e rodar", que vale para qualquer versão.

| # | Duração | Mensagem na tela | Visual |
|---|---:|---|---|
| 1 | 4 s | **Quanto a IA avançou em 2026?** O que os dados mostram, de janeiro a 4 de dezembro. | Capa: título grande e, embaixo, a escada do melhor fechado desenhada em cinza, sem rótulos (só sugere a subida) |
| 2 | 11 s | **Os abertos subiram junto, mas seguem 12 pontos atrás.** | Escada do melhor fechado (branca, pontos na cor da empresa que bateu o recorde) e do melhor aberto (roxa), desenhadas uma de cada vez; depois um colchete em janeiro ("distância em janeiro: 11 pontos") e outro hoje ("12 de distância hoje"). Junta as antigas cenas 2 e 5, a pedido do Victor |
| 3 | 9,5 s | **Quanto subiu o melhor modelo da Anthropic, do Google e da OpenAI.** +21,2 · +18,6 · +14,1 pontos no ano | Três escadas empilhadas, com o modelo de janeiro e o de dezembro embaixo de cada uma |
| 4 | 9,5 s | **O melhor Claude do início do ano já tem um rival aberto.** Claude Opus 4.5 × Qwen4-35B | Dois cartões (empresa, data de lançamento; "fechado: só se usa pela nuvem" × "aberto: qualquer um pode baixar e rodar") e as barras de acertos no MMMU-Pro (74% × 76%), com a nota de que é o único teste já feito com os dois; a evidência indireta (antecessor na faixa do Opus 4.5 na Epoch) vai na linha de fontes |
| 5 | 8,5 s | **Numa prova de nível especialista, o Claude foi de 40% para 74% de acertos.** Linha explicativa: "Humanity's Last Exam: 2.158 perguntas de texto, de matemática, ciências e humanidades, criadas e revisadas por especialistas." | Duas colunas: Claude Opus 4.6 (fevereiro) 39,9% e Claude Fable 5.2 (novembro) 74,3%; nas fontes, uma tentativa por pergunta, versão Max dos dois, e que a prova completa tem 2.500 perguntas (as com imagem ficam de fora). Números reconferidos na Artificial Analysis em 04/12; 74,3% é a maior nota da lista |
| 6 | 9 s | **Seis grandes empresas lançaram sete agentes em 2026.** Linha explicativa: "Agentes são IAs que executam tarefas em vez de só responder: mexem em arquivos, rodam programas, usam o navegador." | Lista com o mês do primeiro acesso público: Claude Cowork (Anthropic, jan.), Codex app (OpenAI, fev.), Grok Build (xAI, mai.), Antigravity 2.0 (Google, mai.), Muse Code (Meta, ago.), DeepSeek Harness (DeepSeek, ago.), Dots (OpenAI, set.). Fonte: aba `Lancamentos` em 04/12/2026. A contagem de ferramentas não serve de manchete (18 em 2025, 17 em 2026); o que mudou foi quem lançou |
| 7 | 7 s | **2026 em três frases:** "O melhor modelo subiu de 157 para 173 pontos." "Um modelo aberto já rivaliza com o melhor Claude de janeiro." "E as grandes empresas lançaram agentes que executam tarefas." | Cada frase retoma uma cena; assinatura com a coruja, "Observatório UFG-IA" e `lapig-ufg.github.io/observatorio-ia`; linha "Dados: Epoch AI (ECI), Artificial Analysis e Panorama da IA (UFG), até 4 dez. 2026". A coruja do canto some nessa cena |

Títulos anteriores, que o Victor achou confusos: "O topo subiu 15,5 pontos", "Mas a distância
não fechou", "O topo de janeiro virou aberto e pequeno", "O nível do melhor Claude de janeiro já
roda num PC" (este também errava ao ligar a nota da versão completa à placa de 24 GB).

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

Duração estimada do vídeo inteiro (na época): 58 s.

## 7c. Amostra 3: cenas 2 (nova), 3 e 4 revistas (04/12/2026)

Retorno do Victor sobre a amostra 2: os números só faziam sentido lendo as letras miúdas; "topo" é
confuso; as frases precisavam ser mais claras; a placa de 24 GB não pode aparecer ao lado de uma
nota que não é da versão de 4 bits; e o gráfico do melhor fechado e do melhor aberto não precisa
de duas cenas. O que mudou está no roteiro (seção 4).

Teste cego do GPT-6.2 Astra (alto, conta 2 do Codex; a conta 1 estava sem créditos), só com os
quadros finais da primeira versão revista. Achados aplicados: "o melhor modelo ganhou 15,5 pontos"
parecia falar de um único modelo; 11 e 12 não eram lidos como distâncias; "cada empresa" era amplo
demais para três; faltava dizer que o "+" era o ganho no ano; o "≈" e "já alcança" sugeriam
equivalência geral com base num teste visual (trocados por "×" e "rival"); "Claude de janeiro" ao
lado de "nov. 2025" confundia (os cartões agora dizem "lançado em"). Não aplicado: tirar a
comparação com o GPT-4, porque é ela que dá ideia do tamanho de um ponto.

Arquivos em `work/retro-video/amostra-3/`: MP4 com as cenas 2, 3 e 4 (30 s), folha de contato e
quadros finais.

**Próximo passo:** com a aprovação da amostra 3, as cenas 1, 5, 6 e 7, em rodadas de no máximo
duas. A cena 6 depende da contagem na régua revisada.

## 7d. Amostra 4: capa (cena 1) e cena 5 (04/12/2026)

O Victor aprovou a amostra 3 ("ok, pode seguir"). Arquivos em `work/retro-video/amostra-4/`: MP4
com as cenas 1 e 5 (12,5 s), folha de contato e quadros finais.

Teste cego do Astra (conta 2): na cena 5, "prova de especialistas" podia ser lida como prova feita
por especialistas como candidatos, e só o rodapé dizia que entram só as perguntas de texto (título
e linha explicativa corrigidos); na capa, os pontos coloridos da escada pediam legenda (agora são
cinza, só desenho). Conferência dos quadros: o fundo das colunas da cena 5 aparecia de uma vez no
primeiro quadro; corrigido com entrada própria.

**Próximo passo:** cenas 6 (o ano dos agentes, com a contagem na régua revisada) e 7 (encerramento).

## 7e. Cenas 6 e 7 e o vídeo completo (04/12/2026)

O Victor aprovou a amostra 4. Teste cego do Astra nas cenas 6 e 7: "seis empresas" com sete linhas
confundia (título agora diz "sete agentes"); o critério das datas só aparecia no rodapé (subiu para
cima da lista); "executam tarefas sozinhas" sugeria autonomia sem supervisão; e a frase única do
encerramento ("os abertos alcançaram o melhor de janeiro") deixava o leitor sem saber quais
modelos (virou três frases curtas, cada uma ligada a uma cena). "Passaram o melhor de janeiro"
também foi evitado: o Kimi K3.1 Pro (160,9 [158,7–163,3]) e o GPT-5.2 Pro (157,3 [155,0–159,9])
têm faixas que se sobrepõem.

Vídeo completo, 7 cenas, 58,5 s: `work/retro-video/completo/retrospectiva-2026.mp4`, com a folha
de contato (um quadro por segundo).

## 8. Pendências

- Qwen4-35B-A3B: quando a Epoch publicar a nota dele, trocar a comparação indireta da cena 4 pela direta no ECI.
- Decidir se o vídeo terá trilha.
- Antes de publicar: rodar `node scripts/retro-eci.mjs` de novo (os números podem mudar) e conferir
  o vídeo na prévia do Instagram (margens).
- Site: trocar as cenas da Retrospectiva interativa pelas novas, tirar a escolha e o PNG
  (`CardScene`, `cartao.ts`) e pôr o botão "Baixar o vídeo para stories" (seção 6, passo 6).

## 9. Em andamento (04/12/2026, fim da sessão)

Pedido do Victor depois do vídeo completo: (1) cena quantitativa, com quantos lançamentos houve em
2026 e quanto a mais que em 2025; (2) frase final mais interessante, de fechamento; (3) revisão de
todos os textos pelo Gemini 4 Neon (alto), sobretudo o fechamento; (4) tudo funcionando também na
Retrospectiva do site.

- **Régua refeita para comparar os anos** (04/12/2026, noite). Curadoria simétrica de 2025 e 2026
  (rodadas direta e inversa), granularidade única e inclusão e nível de **todas** as linhas por regra
  escrita (I, F, M, L e N1 a N8, sem exceção por nome), com duas rodadas de revisão externa (GPT-6.2
  Astra e Gemini 4 Neon). Método, números e limites: `automation/revisao/METODO.md` no repositório
  da régua; critério em `automation/radar/CRITERIO.md`; decisões linha a linha nos dois TSV de
  `automation/revisao/`. A revisão `2026-12-04-regras-2` foi publicada no Apps Script às 19:27 e
  aplicada pelo relógio na noite de 04/12/2026; a planilha real repete os números do ensaio, e
  `public/data/retro-2026-lancamentos.json` foi regenerado (472 × 481).
- **O que os dados sustentam** (1º jan.–4 dez.): a régua registrou totais próximos (472 × 481, +2%;
  394 × 424 por empresa-dia, +8%), mais de um lançamento por dia nos dois anos; os 9 laboratórios
  de fronteira quase dobraram as versões novas da linha principal (24 → 46, alta em 8 dos 9) e
  bateram o próprio recorde na ECI mais vezes (25 → 41, com a mesma proporção de recordes entre os
  modelos medidos); os saltos grandes não aumentaram (mais de 5 pontos: 8 → 5; ganho mediano 3,9 →
  2,9); a fronteira continuou avançando, com estimativa central maior em 2026 (+11,8 × +15,5), mas
  a diferença fica dentro da incerteza; a distância entre fechados e abertos era maior no corte de
  2026 (6,8 → 12,0). "Reagiram uns aos outros" é inconclusivo. Não dá para dizer que 2026 teve mais
  lançamentos no total nem que a fronteira acelerou.
- **Cena da quantidade:** o título atual ("quase o mesmo número de 2025") é verdadeiro mas conta só
  metade. A nova versão depende da revisão externa do método (GPT-6.2 Astra e Gemini 4 Neon) e da
  escolha do Victor.
- **Site:** a Retrospectiva interativa já toca as cenas do vídeo (commit f5ad79d). Falta o MP4 final
  em `public/retro/retrospectiva-2026.mp4`.
