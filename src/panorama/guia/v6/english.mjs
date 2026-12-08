// O guia v6 monta o HTML em português direto no DOM. Em vez de reescrever
// 2.670 linhas, o inglês passa por aqui: um dicionário de frases inteiras e um
// punhado de padrões para as que carregam números. Só o que está no dicionário
// é trocado, então nomes de modelo, empresas e dados nunca são tocados.
//
// Ao acrescentar texto novo ao pagina.mjs, rode a página em inglês e confira se
// sobrou português: o que faltar entra neste mapa.

const MESES = {
  "jan.": "Jan", "fev.": "Feb", "mar.": "Mar", "abr.": "Apr", "mai.": "May", "jun.": "Jun",
  "jul.": "Jul", "ago.": "Aug", "set.": "Sep", "out.": "Oct", "nov.": "Nov", "dez.": "Dec",
};

function dataEmIngles(texto) {
  const m = texto.match(/^(\d{1,2}) ([a-z]{3})\.? (\d{4})$/i);
  if (!m) return null;
  const mes = MESES[m[2].toLowerCase() + "."];
  return mes ? `${mes} ${Number(m[1])}, ${m[3]}` : null;
}

export const DICIONARIO = {
  "≈ indica empate técnico. A diferença para a posição acima é menor que 1 ponto.": "≈ marks a technical tie: the gap to the position above is under 1 point.",
  "A coleta desta fonte não traz resultados para os modelos selecionados.": "This source's snapshot has no results for the selected models.",
  "A configuração usada em cada teste aparece abaixo do nome do modelo.": "The setup used in each test appears under the model name.",
  "À frente": "Ahead",
  "A Vals AI também foi consultada, mas seus números não aparecem aqui porque não há licença para republicá-los.": "Vals AI was also consulted, but its numbers are not shown here because there is no license to republish them.",
  "Abaixo da melhor nota": "Below the best score",
  "Abrir a fonte em nova aba": "Open the source in a new tab",
  "Aplicar nota mínima": "Apply minimum score",
  "Área": "Area",
  "Área do ranking": "Ranking area",
  "As respostas usam IA para explicar os dados; os números vêm das fontes indicadas.": "Answers use AI to explain the data; the numbers come from the sources listed.",
  "Atenção: os testes de direito da Artificial Analysis usam exemplos sobretudo dos EUA e da Europa; não há confirmação de que meçam o direito brasileiro.": "Note: Artificial Analysis's law tests mostly use US and European examples; there is no confirmation that they measure Brazilian law.",
  "Buscando nos dados…": "Searching the data…",
  "Buscar modelo no ranking": "Search for a model in the ranking",
  "Cada traço é um nível de esforço. Nos níveis altos, custo e tempo crescem tanto que as réguas deles são comprimidas.": "Each mark is an effort level. At high levels, cost and time grow so much that their scales are compressed.",
  "Carregando dados dos modelos…": "Loading model data…",
  "Com o campo vazio, pressione Tab ou ative Usar sugestão para preencher a pergunta.": "With the field empty, press Tab or use Use suggestion to fill in the question.",
  "Começar nova conversa": "Start a new conversation",
  "Como o modelo muda com o esforço": "How the model changes with effort",
  "Comparar com outro": "Compare with another",
  "Comparar modelos": "Compare models",
  "Consulte quem lidera na Arena ou use uma das perguntas sugeridas.": "Check who leads the Arena or use one of the suggested questions.",
  "Copiar resposta": "Copy answer",
  "curadoria LAPIG/UFG": "curated by LAPIG/UFG",
  "Custo / tarefa": "Cost / task",
  "Custo por tarefa": "Cost per task",
  "Diferença menor que 1 ponto é empate. Quando uma fonte não mediu algo, a página mostra \"sem dado\".": "A gap under 1 point is a tie. When a source did not measure something, the page shows “no data”.",
  "Direção": "Direction",
  "E se mudar o esforço?": "What if the effort changes?",
  "Empate técnico": "Technical tie",
  "Enviar pergunta": "Send question",
  "Escolha dois ou mais modelos diferentes para comparar nesta fonte.": "Choose two or more different models to compare in this source.",
  "Esforço do primeiro modelo": "Effort of the first model",
  "Esforço do segundo modelo": "Effort of the second model",
  "Esforço não informado": "Effort not reported",
  "Esta conversa chegou ao limite.": "This conversation has reached its limit.",
  "Este já é o maior nível medido": "This is already the highest level measured",
  "Este já é o menor nível medido": "This is already the lowest level measured",
  "Estou usando o": "I am using",
  "Fechar painel": "Close panel",
  "Fonte da comparação": "Comparison source",
  "Fonte: Artificial Analysis, Intelligence Index v5. O custo é a média da AA por tarefa do índice, não o custo da sua tarefa; o tempo é a média da AA até a primeira resposta.": "Source: Artificial Analysis, Intelligence Index v5. Cost is AA's average per task in the index, not the cost of your task; time is AA's average wait until the first answer token.",
  "Incluir na conta": "Include in the count",
  "Maior esforço medido pela fonte.": "Highest effort measured by the source.",
  "Mais barato": "Cheapest",
  "Mais inteligente": "Smartest",
  "Mais rápido": "Fastest",
  "Margem abaixo da melhor nota": "Margin below the best score",
  "Margem de pontos": "Point margin",
  "Menos de 1 ponto abaixo do anterior": "Less than 1 point below the previous",
  "Modelos encontrados": "Models found",
  "não medido ou não oferecido": "not measured or not offered",
  "nenhum modelo": "no model",
  "Nenhum modelo com dados para esta seleção.": "No model has data for this selection.",
  "Nível de esforço": "Effort level",
  "no nível": "at level",
  "Nota do LMArena e posição entre todos os modelos. Quando as margens de erro se cruzam, conta como empate.": "LMArena score and position among all models. When error margins overlap, it counts as a tie.",
  "Notas por área": "Scores by area",
  "Nova conversa": "New conversation",
  "o mesmo": "the same",
  "O que os dados mostram": "What the data shows",
  "Ordenação do ranking": "Ranking order",
  "Os dados desta fonte estão temporariamente indisponíveis. Recarregue a página para tentar novamente.": "Data from this source is temporarily unavailable. Reload the page to try again.",
  "Para comparar: entre os modelos, dobrar o custo costuma render 6 a 7 pontos de nota.": "For comparison: across models, doubling the cost usually buys 6 to 7 score points.",
  "Para o dia a dia": "For everyday use",
  "Para o difícil": "For hard tasks",
  "Pergunte ao Observatório": "Ask the Observatory",
  "Pergunte sobre modelos, custo, esforço, seu plano ou quem lidera na Arena.": "Ask about models, cost, effort, your plan or who leads the Arena.",
  "pontos abaixo do melhor": "points below the best",
  "Posição": "Position",
  "Primeiro modelo": "First model",
  "Quanto o modelo pensa antes de responder. Mais esforço costuma acertar mais, mas custa e demora mais.": "How much the model thinks before answering. More effort usually gets more right, but costs and takes longer.",
  "Segundo modelo": "Second model",
  "Selecione até quatro modelos e escolha a fonte.": "Select up to four models and choose the source.",
  "sem dado": "no data",
  "Sem dado": "No data",
  "Sobre os dados": "About the data",
  "Tempo até a 1ª resposta": "Time to first answer",
  "Menor tempo até a 1ª resposta entre os níveis avaliados.": "Shortest time to first answer among the evaluated levels.",
  "Menor tempo até a 1ª resposta dentro da margem de nota.": "Shortest time to first answer within the score margin.",
  "Tentar de novo": "Try again",
  "Tipo de tarefa": "Task type",
  "Top 10 de modelos": "Top 10 models",
  "Usar sugestão": "Use suggestion",
  "Ver explicação": "See explanation",
  "Ver o modelo inteiro": "See the full model",
  "Ver resposta": "See answer",
  "Voltar ao Top 10": "Back to the Top 10",
  "Maior nota de cada modelo na área selecionada.": "Best score for each model in the selected area.",
  "Inteligência geral": "General intelligence",
  "Estratégia e operações": "Strategy and operations",
  "Finanças": "Finance",
  "Direito": "Law",
  "Saúde": "Health",
  "Engenharia": "Engineering",
  "Economia": "Economics",
  "Inteligência": "Intelligence",
  "Preço": "Price",
  "Velocidade": "Speed",
  "Modelo": "Model",
  "Nota": "Score",
  "Tempo": "Time",
  "Usar": "Use",
  "único": "only",
  "Qual é o primeiro lugar em escrita criativa no LMArena?": "Who is first in creative writing on LMArena?",
  "É melhor usar o Sonnet 5.5 no alto ou o Opus 5.5 no médio?": "Is it better to use Sonnet 5.5 at high or Opus 5.5 at medium?",
  "Qual a melhor IA para questões jurídicas?": "Which AI is best for legal questions?",
  "Vale subir o Sonnet 5.5 de médio para alto?": "Is it worth raising Sonnet 5.5 from medium to high?",
  "Vale mudar o esforço de um modelo?": "Is it worth changing a model's effort?",
  "Qual é melhor entre dois modelos?": "Which of two models is better?",
  "Qual o mais barato que é bom em…?": "Which is the cheapest that is good at…?",
  "Como dividir as tarefas do meu time?": "How should my team split tasks?",
  "O que já foi destaque?": "What was featured before?",
};

const TERMOS = {
  "inteligência geral": "general intelligence",
  "estratégia e operações": "strategy and operations",
  "finanças": "finance",
  "direito": "law",
  "saúde": "health",
  "engenharia": "engineering",
  "economia": "economics",
};

function dataCurta(dia, mes, ano) {
  const nomes = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const m = Number(mes);
  return m >= 1 && m <= 12 ? `${nomes[m - 1]} ${Number(dia)}, ${ano}` : `${dia}/${mes}/${ano}`;
}

function traduzirAreas(texto) {
  let t = texto;
  for (const [pt, en] of Object.entries(TERMOS)) {
    t = t.replace(new RegExp(pt.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi"), en);
  }
  return t.replace(/ e /g, " and ");
}

const PADROES = [
  [/^(\d+) modelos$/, (m) => `${m[1]} models`],
  [/^(\d+) modelos? · dados da (.+?) de (.+)$/, (m) => {
    const d = dataEmIngles(m[3]);
    return d ? `${m[1]} models · ${m[2]} data, ${d}` : null;
  }],
  [/^(\d+) dos (\d+) modelos com nota nesta área$/, (m) => `${m[1]} of ${m[2]} models scored in this area`],
  [/^Ver todos os (\d+) modelos$/, (m) => `Show all ${m[1]} models`],
  [/^(\d+) de (\d+) modelos$/, (m) => `${m[1]} of ${m[2]} models`],
  [/^(\d+) pontos abaixo do melhor$/, (m) => `${m[1]} points below the best`],
  [/^(\d+) de (\d+) pontos$/, (m) => `${m[1]} of ${m[2]} points`],
  [/^Escolher modelo (\d)$/, (m) => `Choose model ${m[1]}`],
  [/^Nível de esforço do modelo (\d)$/, (m) => `Effort level for model ${m[1]}`],
  [/^Abrir (.+) em nova aba$/, (m) => `Open ${m[1]} in a new tab`],
  [/^Fonte: (.+?) · (.+?) · dados de (\d{2})\/(\d{2})\/(\d{4})$/, (m) => `Source: ${m[1]} · ${m[2]} · data from ${dataCurta(m[3], m[4], m[5])}`],
  [/^: acerto em tarefas difíceis, por índice \(0 a 100\), mais custo e tempo medidos nas mesmas tarefas \((\d{2})\/(\d{2})\/(\d{4})\)\.$/, (m) => `: performance on hard tasks, by index (0 to 100), plus cost and time measured on the same tasks (${dataCurta(m[1], m[2], m[3])}).`],
  [/^: preferência humana em conversas às cegas \(Arena Score, Bradley-Terry\) \((\d{2})\/(\d{2})\/(\d{4})\)\.$/, (m) => `: human preference in blind conversations (Arena Score, Bradley-Terry) (${dataCurta(m[1], m[2], m[3])}).`],
  [/^: benchmarks de fronteira em matemática, ciência, código, agentes e conhecimento \((\d{2})\/(\d{2})\/(\d{4})\)\.$/, (m) => `: frontier benchmarks in math, science, code, agents and knowledge (${dataCurta(m[1], m[2], m[3])}).`],
  [/^(.+) vai melhor na maioria das áreas\.$/, (m) => `${m[1]} does better in most areas.`],
  [/^Fica à frente: (.+)\. Em (\d+) áreas a diferença é menor que 1 ponto, o que conta com empate\.$/, (m) => `Ahead: ${traduzirAreas(m[1].replace(/ em /g, " in "))}. In ${m[2]} areas the gap is under 1 point, which counts as a tie.`],
  [/^Fica à frente: (.+)\. Em (\d+) áreas a diferença é menor que 1 ponto, o que conta como empate\.$/, (m) => `Ahead: ${traduzirAreas(m[1].replace(/ em /g, " in "))}. In ${m[2]} areas the gap is under 1 point, which counts as a tie.`],
  [/^(.+) é o mais barato \((.+)\); (.+) responde mais rápido \((.+)\)\.$/, (m) => `${m[1]} is the cheapest (${m[2].replace(/ por tarefa, /, " per task, ").replace(/ menos que /, " less than ")}); ${m[3]} responds faster (${m[4].replace(/, contra /, ", versus ").replace(/ do /, " for ")}).`],
];

export function traduzirFrase(texto) {
  if (!texto) return null;
  if (DICIONARIO[texto]) return DICIONARIO[texto];
  for (const [re, fn] of PADROES) {
    const m = texto.match(re);
    if (m) return fn(m);
  }
  return null;
}

const ATRIBUTOS = ["placeholder", "aria-label", "title", "alt"];
const IGNORAR = new Set(["SCRIPT", "STYLE", "CODE", "PRE"]);

function traduzirTexto(node) {
  const pai = node.parentElement && node.parentElement.tagName;
  if (pai && IGNORAR.has(pai)) return;
  const original = node.nodeValue;
  if (!original || !/[A-Za-zÀ-ÿ]/.test(original)) return;
  const chave = original.trim();
  if (chave.length < 3) return;
  const novo = traduzirFrase(chave);
  if (novo && novo !== chave) node.nodeValue = original.replace(chave, novo);
}

function traduzirAtributos(el) {
  if (!el.getAttribute) return;
  for (const nome of ATRIBUTOS) {
    const valor = el.getAttribute(nome);
    if (!valor) continue;
    const novo = traduzirFrase(valor.trim());
    if (novo && novo !== valor) el.setAttribute(nome, novo);
  }
}

function aplicar(raiz) {
  if (raiz.nodeType === 3) { traduzirTexto(raiz); return; }
  if (raiz.nodeType !== 1) return;
  traduzirAtributos(raiz);
  const walk = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT);
  let n;
  while ((n = walk.nextNode())) traduzirTexto(n);
  for (const el of raiz.querySelectorAll(ATRIBUTOS.map((a) => `[${a}]`).join(","))) traduzirAtributos(el);
}

// Traduz o que já está na tela e o que o guia desenhar depois (o ranking, a
// comparação e a conversa se remontam a cada interação).
export function traduzirAgora(raiz) {
  aplicar(raiz);
}

export function traduzirAoVivo(raiz) {
  aplicar(raiz);
  const obs = new MutationObserver((mudancas) => {
    for (const m of mudancas) {
      if (m.type === "characterData") traduzirTexto(m.target);
      else if (m.type === "attributes") traduzirAtributos(m.target);
      else for (const n of m.addedNodes) aplicar(n);
    }
  });
  obs.observe(raiz, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATRIBUTOS });
  return () => obs.disconnect();
}
