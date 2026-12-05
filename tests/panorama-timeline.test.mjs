import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import ts from "typescript";

/* A lógica da régua (empilhamento, trilhas, filtros, meses, CSV) é pura e
   vive em panoramaTimeline.ts sem importar nada — este arquivo é transpilado
   sozinho, como tests/panorama-data.test.mjs faz com panoramaData.ts. A
   tradução de rótulos chega por parâmetro, porque é apresentação, não regra. */
const source = fs.readFileSync("src/panoramaTimeline.ts", "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const timeline = await import(`data:text/javascript;base64,${Buffer.from(compiled).toString("base64")}`);

test("detalhe fica no viewport mesmo quando o catálogo tardio desloca a âncora", () => {
  const anchor = { left: 500, top: 300, bottom: 330, width: 100 };
  assert.equal(timeline.popoverPlacement(anchor, 1280, 900, 80).top, 340, "abaixo quando cabe");
  assert.equal(timeline.popoverPlacement({ ...anchor, top: 700, bottom: 730 }, 1280, 900, 80).top, 330, "acima perto do rodapé");
  for (const moved of [{ ...anchor, top: -800, bottom: -770, left: -200 }, { ...anchor, top: 1600, bottom: 1630, left: 1400 }]) {
    const box = timeline.popoverPlacement(moved, 1280, 900, 80);
    assert.ok(box.top >= 90 && box.top + box.maxHeight <= 890);
    assert.ok(box.left >= 10 && box.left + box.width <= 1270);
  }
});

/* Fabrica um item já enriquecido — o componente faz isso com as regras de
   panoramaData.ts, que têm testes próprios. Aqui interessa o desenho. */
function item(overrides = {}) {
  return {
    id: "x",
    date: "2024-05-15",
    days: 532,
    company: "OpenAI",
    model: "GPT-4o",
    impact: "",
    reference: "https://example.com",
    level: 1,
    ecosystem: "ECOSSISTEMA NORTE-AMERICANO",
    country: "Estados Unidos",
    color: "#10a37f",
    logoPath: "",
    known: true,
    ...overrides,
  };
}

test("pílulas na mesma trilha não se sobrepõem: cada lane guarda onde terminou", () => {
  const sameDay = [
    item({ id: "a", model: "Alpha", days: 100 }),
    item({ id: "b", model: "Beta", days: 100 }),
    item({ id: "c", model: "Gamma", days: 100 }),
  ];
  const placed = timeline.stackPills(sameDay, 1.5, 170, 24);
  assert.equal(placed.length, 3);
  // Mesma data: uma pílula por lane, contornando o eixo.
  assert.deepEqual(placed.map((pill) => pill.lane), [0, 1, 2]);
  assert.deepEqual(placed.map((pill) => pill.laneOffset), [0, -40, 40]);

  // Em uma lane, cada pílula começa depois da anterior + folga (120px entre
  // datas a 1,5px/dia dá folga para pílulas de ~92px).
  const spread = [0, 120, 240, 360].map((days, index) => item({ id: `s${index}`, days, model: "Modelo" }));
  const lane0 = timeline.stackPills(spread, 1.5, 170, 24).filter((pill) => pill.lane === 0);
  assert.equal(lane0.length, 4);
  for (let index = 1; index < lane0.length; index += 1) {
    assert.ok(lane0[index].x >= lane0[index - 1].x + lane0[index - 1].width + 10,
      "pílula da mesma lane encostou na anterior");
  }

  // O antigo teto é apenas compatibilidade de chamada: dados densos abrem
  // novas faixas em vez de esconder rótulos por sobreposição.
  const dense = Array.from({ length: 40 }, (_, index) => item({ id: `d${index}`, days: index, model: `M${index}` }));
  const crammed = timeline.stackPills(dense, 0.2, 170, 4);
  assert.equal(crammed.length, 40);
  assert.ok(Math.max(...crammed.map(pill => pill.lane)) >= 4);
  for (let i = 0; i < crammed.length; i++) for (let j = i + 1; j < crammed.length; j++) {
    const a = crammed[i], b = crammed[j];
    assert.ok(a.lane !== b.lane || a.x + a.width + 10 <= b.x || b.x + b.width + 10 <= a.x);
  }
});

test("a altura da trilha cresce com a lane mais alta usada", () => {
  assert.equal(timeline.trackHeight([], 72), 72);
  const one = timeline.stackPills([item({ days: 0 }), item({ days: 0 })], 1.5, 170, 24);
  const three = timeline.stackPills([item({ days: 0 }), item({ days: 0 }), item({ days: 0 })], 1.5, 170, 24);
  // O eixo é central: reserva simétrica mesmo com apenas uma faixa acima.
  assert.equal(timeline.trackHeight(one, 72), 136);
  assert.equal(timeline.trackHeight(three, 72), 136);
});

test("trilhas por ecossistema: empresa nos EUA/China, país em Outros, cauda no Outros", () => {
  const items = [
    item({ id: "1", company: "OpenAI", known: true, ecosystem: "ECOSSISTEMA NORTE-AMERICANO", country: "Estados Unidos", days: 10 }),
    item({ id: "1b", company: "OpenAI", known: true, ecosystem: "ECOSSISTEMA NORTE-AMERICANO", country: "Estados Unidos", days: 12 }),
    item({ id: "2", company: "Anthropic", known: true, ecosystem: "ECOSSISTEMA NORTE-AMERICANO", country: "Estados Unidos", days: 20 }),
    item({ id: "3", company: "Laboratório Novo", known: false, ecosystem: "ECOSSISTEMA NORTE-AMERICANO", days: 30 }),
    item({ id: "4", company: "DeepSeek", known: true, ecosystem: "ECOSSISTEMA CHINÊS", country: "China", days: 15 }),
    item({ id: "5", company: "Sakana AI", known: true, ecosystem: "OUTROS PAÍSES", country: "Japão", days: 25 }),
    item({ id: "5b", company: "Sakana AI", known: true, ecosystem: "OUTROS PAÍSES", country: "Japão", days: 27 }),
    item({ id: "6", company: "LG AI Research", known: true, ecosystem: "OUTROS PAÍSES", country: "Coreia do Sul", days: 35 }),
    item({ id: "7", company: "Desconhecida Ltda", known: false, ecosystem: "OUTROS PAÍSES", country: "", days: 40 }),
  ];
  const groups = timeline.buildTimelineGroups(items, { other: "Outros" });
  assert.deepEqual(groups.map((group) => group.ecosystem), [
    "ECOSSISTEMA NORTE-AMERICANO",
    "ECOSSISTEMA CHINÊS",
    "OUTROS PAÍSES",
  ]);

  const [na, china, outros] = groups;
  // Empresas com identidade têm trilha própria (por contagem, depois nome);
  // desconhecida cai no "Outros".
  assert.deepEqual(na.tracks.map((track) => track.label), ["OpenAI", "Anthropic", "Outros"]);
  assert.equal(na.tracks.at(-1).kind, "other");
  assert.deepEqual(na.tracks.at(-1).items.map((entry) => entry.company), ["Laboratório Novo"]);
  assert.deepEqual(na.tracks[0].items.map((entry) => entry.days), [10, 12]);

  // Em Outros Países a trilha é por país, não por empresa, e sem país cai no
  // "Outros" — país não é chutado. Duas empresas do mesmo país dividem a faixa.
  assert.deepEqual(outros.tracks.map((track) => track.label), ["Japão", "Coreia do Sul", "Outros"]);
  assert.equal(outros.tracks[0].kind, "country");
  assert.equal(outros.tracks[0].items.length, 2, "dois lançamentos da Sakana na mesma faixa Japão");
  assert.deepEqual(outros.tracks[0].items.map((entry) => entry.days), [25, 27], "cronológico dentro da faixa");
  assert.deepEqual(outros.tracks.at(-1).items.map((entry) => entry.company), ["Desconhecida Ltda"]);

  // Itens da trilha em ordem cronológica.
  assert.deepEqual(na.tracks[0].items.map((entry) => entry.days), [10, 12]);
  assert.deepEqual(china.tracks.map((track) => track.label), ["DeepSeek"]);

  // Grupos vazios não são desenhados.
  const onlyChina = timeline.buildTimelineGroups(items.filter((entry) => entry.ecosystem === "ECOSSISTEMA CHINÊS"), { other: "Outros" });
  assert.deepEqual(onlyChina.map((group) => group.ecosystem), ["ECOSSISTEMA CHINÊS"]);
});

test("a ampliada promove empresas com >= 3 modelos mesmo sem identidade visual", () => {
  const items = [
    item({ id: "1", company: "OpenAI", known: true, ecosystem: "ECOSSISTEMA NORTE-AMERICANO", days: 10 }),
    item({ id: "2", company: "OpenAI", known: true, ecosystem: "ECOSSISTEMA NORTE-AMERICANO", days: 11 }),
    item({ id: "3", company: "OpenAI", known: true, ecosystem: "ECOSSISTEMA NORTE-AMERICANO", days: 12 }),
    item({ id: "4", company: "Liquid AI", known: false, ecosystem: "ECOSSISTEMA NORTE-AMERICANO", days: 20 }),
    item({ id: "5", company: "Liquid AI", known: false, ecosystem: "ECOSSISTEMA NORTE-AMERICANO", days: 21 }),
    item({ id: "6", company: "Liquid AI", known: false, ecosystem: "ECOSSISTEMA NORTE-AMERICANO", days: 30 }),
    item({ id: "7", company: "Desconhecida", known: false, ecosystem: "ECOSSISTEMA NORTE-AMERICANO", days: 40 }),
    item({ id: "8", company: "Meta", known: true, ecosystem: "ECOSSISTEMA NORTE-AMERICANO", days: 50 }),
    item({ id: "9", company: "Nous Research", known: false, ecosystem: "ECOSSISTEMA NORTE-AMERICANO", days: 60 }),
    item({ id: "10", company: "Nous Research", known: false, ecosystem: "ECOSSISTEMA NORTE-AMERICANO", days: 61 }),
  ];
  const labels = { other: "Outros" };

  // Padrão: toda empresa com identidade tem faixa própria (comportamento da fase 1).
  const standard = timeline.buildTimelineGroups(items, labels);
  assert.deepEqual(standard[0].tracks.map((track) => track.label), ["OpenAI", "Meta", "Outros"]);

  // A trilha existente da Meta permanece com um único modelo. Liquid ganha
  // trilha sem exigir cor/logo; a cauda com 1–2 modelos continua no Outros.
  const options = { minCompanyTrack: timeline.MIN_COMPANY_TRACK, population: items };
  const expanded = timeline.buildTimelineGroups(items, labels, options);
  assert.deepEqual(expanded[0].tracks.map((track) => track.label), ["OpenAI", "Meta", "Liquid AI", "Outros"]);
  assert.deepEqual(expanded[0].tracks[3].items.map((entry) => entry.company), ["Desconhecida", "Nous Research", "Nous Research"]);
  assert.equal(expanded[0].tracks[3].kind, "other");
  assert.deepEqual(expanded[0].tracks[2].items.map((entry) => entry.id), ["4", "5", "6"]);
  const filtered = timeline.buildTimelineGroups(items.filter(item => item.id === "4"), labels, options);
  assert.equal(filtered[0].tracks[0].label, "Liquid AI", "busca não desfaz a promoção");
  const chinese = items.map(item => ({ ...item, ecosystem: "ECOSSISTEMA CHINÊS" }));
  assert.ok(timeline.buildTimelineGroups(chinese, labels, { minCompanyTrack: 3 })[0].tracks.some(track => track.label === "Liquid AI"));

  // Em Outros Países o agrupamento continua por país, mesmo no modo ampliado.
  const abroad = timeline.buildTimelineGroups([
    item({ id: "a", company: "Sakana AI", known: true, ecosystem: "OUTROS PAÍSES", country: "Japão", days: 1 }),
    item({ id: "b", company: "AI21 Labs", known: true, ecosystem: "OUTROS PAÍSES", country: "Israel", days: 2 }),
  ], labels, { minCompanyTrack: timeline.MIN_COMPANY_TRACK });
  assert.deepEqual(abroad[0].tracks.map((track) => track.label), ["Israel", "Japão"]);
});

test("trilhas por país são traduzidas pelos rótulos", () => {
  const items = [item({ company: "Sakana AI", ecosystem: "OUTROS PAÍSES", country: "Japão" })];
  const groups = timeline.buildTimelineGroups(items, { other: "Other", countries: { "Japão": "Japan" } });
  assert.equal(groups[0].tracks[0].label, "Japan");
});

test("filtros combinam ecossistema, conjunto de empresas e busca sem acento", () => {
  const items = [
    item({ id: "1", model: "GPT-4o", company: "OpenAI", ecosystem: "ECOSSISTEMA NORTE-AMERICANO" }),
    item({ id: "2", model: "DeepSeek-V3", company: "DeepSeek", ecosystem: "ECOSSISTEMA CHINÊS" }),
    item({ id: "3", model: "MiniMax-Text-01", company: "MiniMax", ecosystem: "ECOSSISTEMA CHINÊS" }),
  ];
  assert.equal(timeline.filterTimelineItems(items, { ecosystem: "", companies: [], query: "" }).length, 3);
  assert.deepEqual(timeline.filterTimelineItems(items, { ecosystem: "ECOSSISTEMA CHINÊS", companies: [], query: "" }).map((entry) => entry.id), ["2", "3"]);
  // Várias empresas selecionadas ao mesmo tempo: o seletor tem caixas de seleção.
  assert.deepEqual(timeline.filterTimelineItems(items, { ecosystem: "", companies: ["DeepSeek", "MiniMax"], query: "" }).map((entry) => entry.id), ["2", "3"]);
  assert.deepEqual(timeline.filterTimelineItems(items, { ecosystem: "", companies: ["OpenAI"], query: "" }).map((entry) => entry.id), ["1"]);
  // "minimax" acha "MiniMax-Text-01"; "deepseek" acha "DeepSeek-V3".
  assert.deepEqual(timeline.filterTimelineItems(items, { ecosystem: "", companies: [], query: "minimax" }).map((entry) => entry.id), ["3"]);
  assert.deepEqual(timeline.filterTimelineItems(items, { ecosystem: "", companies: [], query: "DEEPSEEK" }).map((entry) => entry.id), ["2"]);
  assert.equal(timeline.filterTimelineItems(items, { ecosystem: "ECOSSISTEMA NORTE-AMERICANO", companies: [], query: "deep" }).length, 0);
});

test("filtro de tipos: vazio mostra tudo, item sem tipo conta como linguagem", () => {
  const items = [
    item({ id: "1", kind: "linguagem" }),
    item({ id: "2", kind: "ferramenta" }),
    item({ id: "3", kind: "video" }),
    item({ id: "4" }),
  ];
  const base = { ecosystem: "", companies: [], query: "" };
  assert.equal(timeline.filterTimelineItems(items, { ...base, kinds: [] }).length, 4);
  assert.deepEqual(timeline.filterTimelineItems(items, { ...base, kinds: ["ferramenta", "video"] }).map((entry) => entry.id), ["2", "3"]);
  assert.deepEqual(timeline.filterTimelineItems(items, { ...base, kinds: ["linguagem"] }).map((entry) => entry.id), ["1", "4"]);
  const kinds = timeline.filterOptions(items).kinds;
  assert.equal(kinds.length, 6);
  assert.equal(kinds.find((entry) => entry.name === "linguagem").count, 2);
  assert.equal(timeline.kindLabel("video", true), "Video");
});

test("período, busca por empresa/impacto e contagens cruzadas", () => {
  const items = [
    item({ id: "a", date: "2025-03-01", company: "OpenAI", model: "o3", impact: "Raciocínio forte", ecosystem: "ECOSSISTEMA NORTE-AMERICANO" }),
    item({ id: "b", date: "2025-08-01", company: "DeepSeek", model: "V3.1", impact: "", ecosystem: "ECOSSISTEMA CHINÊS" }),
    item({ id: "c", date: "2026-02-01", company: "DeepSeek", model: "V4", impact: "", ecosystem: "ECOSSISTEMA CHINÊS" }),
    item({ id: "d", date: "2026-05-01", company: "OpenAI", model: "GPT-6", impact: "", ecosystem: "ECOSSISTEMA NORTE-AMERICANO" }),
  ];
  const base = { ecosystem: "", companies: [], query: "", kinds: [], period: "" };
  const today = "2026-06-01";
  assert.deepEqual(timeline.filterTimelineItems(items, { ...base, period: "2025" }, today).map((e) => e.id), ["a", "b"]);
  assert.deepEqual(timeline.filterTimelineItems(items, { ...base, period: "12m" }, today).map((e) => e.id), ["b", "c", "d"]);
  assert.deepEqual(timeline.filterTimelineItems(items, { ...base, query: "deepseek" }, today).map((e) => e.id), ["b", "c"], "busca pela empresa");
  assert.deepEqual(timeline.filterTimelineItems(items, { ...base, query: "raciocinio" }, today).map((e) => e.id), ["a"], "busca no impacto, sem acento");
  const facets = timeline.facetOptions(items, { ...base, ecosystem: "ECOSSISTEMA CHINÊS" }, today);
  assert.deepEqual(facets.companies.map((c) => `${c.name}:${c.count}`), ["DeepSeek:2"], "empresas contam dentro do ecossistema escolhido");
  assert.equal(facets.ecosystems.find((e) => e.name === "ECOSSISTEMA NORTE-AMERICANO").count, 2, "o próprio menu ignora o próprio filtro");
  assert.deepEqual(facets.periods.map((p) => p.id), ["", "3m", "12m", "2026", "2025"], "todo ano com lançamento vira opção, do mais recente ao mais antigo");
  assert.ok(timeline.estimatePillWidth(item({ kind: "imagem", model: "Um modelo de imagem com nome longo" })) > timeline.estimatePillWidth(item({ kind: "linguagem", model: "Um modelo de imagem com nome longo" })), "ícone de tipo ganha espaço");
});

test("fronteiras do período, da busca no impacto e das facetas", () => {
  const base = { ecosystem: "", companies: [], query: "", kinds: [], period: "" };
  /* Convenção: "12m" volta ao mesmo dia do ano anterior; sem esse dia (29/02),
     vale o último dia do mês (28/02), para nenhum dia ficar de fora. Pontas inclusivas. */
  assert.deepEqual(timeline.periodRange("12m", "2024-02-29"), { start: "2023-02-28", end: "2024-02-29" });
  assert.deepEqual(timeline.periodRange("12m", "2026-06-01"), { start: "2025-06-01", end: "2026-06-01" });
  assert.deepEqual(timeline.periodRange("2025", "2026-06-01"), { start: "2025-01-01", end: "2025-12-31" });
  assert.equal(timeline.periodRange("", "2026-06-01"), null);
  const edges = [
    item({ id: "inicio", date: "2025-06-01" }),
    item({ id: "fora", date: "2025-05-31" }),
    item({ id: "hoje", date: "2026-06-01" }),
    item({ id: "amanha", date: "2026-06-02" }),
  ];
  assert.deepEqual(timeline.filterTimelineItems(edges, { ...base, period: "12m" }, "2026-06-01").map((e) => e.id), ["inicio", "hoje"]);

  const impact = [item({ id: "r", model: "M1", company: "Lab", impact: "Raciocínio aberto" })];
  assert.equal(timeline.filterTimelineItems(impact, { ...base, query: "ra" }).length, 0, "com 2 letras o impacto não entra");
  assert.equal(timeline.filterTimelineItems(impact, { ...base, query: "rac" }).length, 1, "com 3 letras entra");

  const years = [
    item({ id: "1", date: "2024-01-10", company: "A" }),
    item({ id: "2", date: "2024-03-10", company: "A" }),
    item({ id: "3", date: "2025-01-10", company: "B" }),
    item({ id: "4", date: "2025-02-10", company: "B" }),
    item({ id: "5", date: "2025-03-10", company: "B" }),
  ];
  const facets = timeline.facetOptions(years, { ...base, companies: ["Sumida"] }, "2025-06-01");
  assert.ok(facets.periods.some((p) => p.id === "2025") && facets.periods.some((p) => p.id === "2024"), "todo ano com lançamento vira opção (a régua começa em 2022)");
  const escolhido = timeline.facetOptions(years, { ...base, period: "2022" }, "2025-06-01");
  assert.deepEqual(escolhido.periods.find((p) => p.id === "2022"), { id: "2022", count: 0 }, "o ano escolhido fica no menu mesmo sem nada na camada");
  assert.deepEqual(facets.companies.find((c) => c.name === "Sumida"), { name: "Sumida", count: 0 }, "empresa marcada fica no menu mesmo com zero");
});

test("chips de filtro trazem contagens por ecossistema e empresa", () => {
  const options = timeline.filterOptions([
    item({ company: "OpenAI", ecosystem: "ECOSSISTEMA NORTE-AMERICANO" }),
    item({ company: "OpenAI", ecosystem: "ECOSSISTEMA NORTE-AMERICANO" }),
    item({ company: "DeepSeek", ecosystem: "ECOSSISTEMA CHINÊS" }),
  ]);
  assert.deepEqual(options.ecosystems, [
    { name: "ECOSSISTEMA NORTE-AMERICANO", count: 2 },
    { name: "ECOSSISTEMA CHINÊS", count: 1 },
    { name: "OUTROS PAÍSES", count: 0 },
  ]);
  assert.deepEqual(options.companies, [
    { name: "OpenAI", count: 2 },
    { name: "DeepSeek", count: 1 },
  ]);
});

test("agrupamento por mês: mais recente primeiro, lançamentos do mês também", () => {
  const label = (year, month) => `${year}-${month}`;
  const items = [
    item({ id: "a", date: "2026-09-02", days: 1372 }),
    item({ id: "b", date: "2026-10-15", days: 1415 }),
    item({ id: "c", date: "2026-10-01", days: 1401 }),
  ];
  const months = timeline.groupedByMonth(items, label);
  assert.deepEqual(months.map((month) => month.key), ["2026-10", "2026-09"]);
  assert.deepEqual(months[0].label, "2026-9");
  assert.deepEqual(months[0].items.map((entry) => entry.id), ["b", "c"]);
  assert.deepEqual(timeline.groupedByMonth([], label), []);
});

test("últimas adições preservam seleção por updatedAt e exibem por lançamento decrescente", () => {
  const day = 86_400_000;
  const now = Date.parse("2026-10-15T00:00:00Z");
  const items = [
    item({ id: "recente", date: "2026-10-14", updatedAt: now - 2 * day }),
    item({ id: "antigo-curadoria", date: "2024-03-10", updatedAt: now - day }),
    item({ id: "velho", date: "2026-09-01", updatedAt: now - 90 * day }),
    item({ id: "sem-updated", date: "2026-10-13", updatedAt: 0 }),
    item({ id: "catalogo", date: "2026-07-01" }),
  ];
  // Primeiro escolhe as adições recentes; só então ordena por lançamento.
  const additions = timeline.latestAdditions(items, 5, now);
  assert.deepEqual(additions.map((addition) => addition.item.id), ["recente", "sem-updated", "velho", "catalogo", "antigo-curadoria"]);
  assert.deepEqual(additions.map((addition) => addition.isNew), [true, true, false, false, false]);
  // Contagem e empate por id (mesmo updatedAt não muda a ordem visível).
  assert.deepEqual(timeline.latestAdditions(items, 2, now).map((addition) => addition.item.id), ["recente", "antigo-curadoria"]);
  const tied = [
    item({ id: "b", updatedAt: now - day }),
    item({ id: "a", updatedAt: now - day }),
  ];
  assert.deepEqual(timeline.latestAdditions(tied, 2, now).map((addition) => addition.item.id), ["a", "b"]);
  // O ponto âmbar vale só para adições com menos de 14 dias...
  assert.equal(timeline.NOVIDADES_DOT_DAYS, 14);
  const edge = timeline.latestAdditions([item({ id: "exato", date: "2026-10-10", updatedAt: now - 14 * day })], 1, now);
  assert.equal(edge[0].isNew, true, "14 dias contam como novo (corte inclusivo do Panorama)");
  const beyond = timeline.latestAdditions([item({ id: "fora", date: "2026-10-10", updatedAt: now - 15 * day })], 1, now);
  assert.equal(beyond[0].isNew, false);
  // ...e só quando o lançamento em si também é recente.
  const oldCurated = timeline.latestAdditions([item({ id: "curadoria", date: "2024-03-10", updatedAt: now - day })], 1, now);
  assert.equal(oldCurated[0].isNew, false, "modelo antigo da curadoria não ganha a bolinha");
  const future = timeline.latestAdditions([item({ id: "futuro", date: "2026-10-20", updatedAt: now - day })], 1, now);
  assert.equal(future[0].isNew, false, "lançamento futuro não é novidade");
});

test("iniciais da empresa sem logo: DS, OC e primeira letra", () => {
  assert.equal(timeline.companyInitials("DeepSeek"), "DS");
  assert.equal(timeline.companyInitials("OpenClaw"), "OC");
  assert.equal(timeline.companyInitials("Motif Technologies"), "M");
  assert.equal(timeline.companyInitials(""), "");
  // Duas letras usam fonte menor dentro do círculo (regra do render.js).
  assert.equal(timeline.initialsFontSize("DS"), 9);
  assert.equal(timeline.initialsFontSize("M"), 13);
});

test("zoom fica entre os limites e o encaixe usa a largura útil", () => {
  assert.equal(timeline.clampPxPerDay(0.1), 0.4);
  assert.equal(timeline.clampPxPerDay(9), 4);
  assert.equal(timeline.clampPxPerDay(1.23456), 1.23);
  assert.equal(timeline.fitPxPerDay(1200, 170, 200, 830), 1);
  assert.equal(timeline.fitPxPerDay(300, 170, 200, 830), 0.4, "contêiner estreito não desce abaixo do piso");
  assert.equal(timeline.fitPxPerDay(1200, 170, 200, 0), 0.4, "sem dias, fica no piso");
});

test("CSV sai ordenado, com acento escapado e o nível de curadoria", () => {
  const labels = {
    headers: ["Data", "Empresa", "Modelo", "Impacto", "Referência", "Nível"],
    levels: { 1: "marco", 2: "secundário", 3: "catálogo" },
  };
  const items = [
    item({ id: "1", date: "2026-02-01", model: "Beta", impact: 'Com "vírgula", acento e\nquebra', level: 2, days: 1 }),
    item({ id: "2", date: "2025-12-31", model: "Alfa", level: 3, days: 0, reference: "" }),
  ];
  const csv = timeline.timelineCsv(items, labels);
  const lines = csv.split("\r\n");
  assert.equal(lines[0], "Data,Empresa,Modelo,Impacto,Referência,Nível");
  assert.equal(lines[1], "2025-12-31,OpenAI,Alfa,,,catálogo", "ordenado por data, vazio sem aspas");
  assert.equal(lines[2], '2026-02-01,OpenAI,Beta,"Com ""vírgula"", acento e\nquebra",https://example.com,secundário');
});

test("últimos lançamentos seguem a data de lançamento; a bolinha marca lançamento recente, não linha nova", () => {
  const day = 86_400_000;
  const now = Date.parse("2026-10-19T12:00:00Z");
  const items = [
    item({ id: "antigo-cadastrado-hoje", date: "2024-01-10", updatedAt: now - day }),
    item({ id: "recente", date: "2026-10-17", updatedAt: now - 40 * day }),
    item({ id: "mais-recente", date: "2026-10-18", updatedAt: now - 2 * day }),
    item({ id: "futuro", date: "2026-12-01", updatedAt: now }),
  ];
  const latest = timeline.latestReleases(items, 3, now);
  assert.deepEqual(latest.map((entry) => entry.item.id), ["mais-recente", "recente", "antigo-cadastrado-hoje"], "data futura e cadastro tardio não entram");
  assert.deepEqual(latest.map((entry) => entry.isNew), [true, false, false], "a curadoria antiga não ganha a bolinha");
});

/* Camadas (dez/2026): a régua abre com os marcos de linguagem dos 9
   laboratórios de fronteira, e o leitor liga o resto. */
test("camada padrão: marcos de linguagem dos laboratórios de fronteira", () => {
  const items = [
    item({ id: "a", company: "OpenAI" }),
    item({ id: "b", date: "2025-05-15", company: "Mistral", ecosystem: "OUTROS PAÍSES", country: "França" }),
    item({ id: "c", company: "OpenAI", kind: "ferramenta" }),
    item({ id: "d", company: "ByteDance", ecosystem: "ECOSSISTEMA CHINÊS", country: "China" }),
  ];
  const filters = timeline.defaultFilters();
  assert.deepEqual(timeline.filterTimelineItems(items, filters).map((entry) => entry.id), ["a"]);
  assert.equal(timeline.FRONTIER_LABS.length, 9);
  assert.ok(timeline.isDefaultView(filters, 1));
  assert.ok(!timeline.isDefaultView({ ...filters, scope: "todas" }, 1));
  assert.ok(!timeline.isDefaultView(filters, 2));
  // Empresa escolhida no menu passa por cima do escopo.
  assert.deepEqual(timeline.filterTimelineItems(items, { ...filters, companies: ["Mistral"] }).map((entry) => entry.id), ["b"]);
  // Todas as empresas.
  assert.deepEqual(timeline.filterTimelineItems(items, { ...filters, scope: "todas" }).map((entry) => entry.id), ["a", "b", "d"]);
  // Filtros montados à mão, sem escopo, continuam mostrando todas.
  assert.equal(timeline.filterTimelineItems(items, { ecosystem: "", companies: [], query: "" }).length, 4);
});

test("facetas: o menu de empresas lista todas e o escopo conta os dois lados", () => {
  const items = [
    item({ id: "a", company: "OpenAI" }),
    item({ id: "b", date: "2025-05-15", company: "Mistral", ecosystem: "OUTROS PAÍSES", country: "França" }),
    item({ id: "c", date: "2025-05-15", company: "Mistral", ecosystem: "OUTROS PAÍSES", country: "França" }),
  ];
  const options = timeline.facetOptions(items, timeline.defaultFilters());
  assert.deepEqual(options.companies.map((option) => option.name), ["Mistral", "OpenAI"]);
  assert.deepEqual(options.scopes, { fronteira: 1, todas: 3 });
});

test("fileira de empresas escondidas: por ecossistema, só com a camada de fronteira", () => {
  const items = [
    item({ id: "a", company: "OpenAI" }),
    item({ id: "b", date: "2025-05-15", company: "Mistral", ecosystem: "OUTROS PAÍSES", country: "França" }),
    item({ id: "c", company: "Microsoft" }),
    item({ id: "d", company: "Microsoft", kind: "imagem" }),
  ];
  const hidden = timeline.hiddenByScope(items, timeline.defaultFilters());
  assert.deepEqual(hidden["ECOSSISTEMA NORTE-AMERICANO"], { count: 1, companies: [{ name: "Microsoft", count: 1 }] });
  assert.equal(hidden["OUTROS PAÍSES"].count, 1);
  assert.equal(hidden["ECOSSISTEMA CHINÊS"], undefined);
  assert.deepEqual(timeline.hiddenByScope(items, { ...timeline.defaultFilters(), scope: "todas" }), {});
});

test("localizar um lançamento liga só as camadas que faltam e limpa os recortes", () => {
  const filters = { ...timeline.defaultFilters(), query: "cur", period: "2025" };
  const tool = item({ id: "t", company: "Cursor", kind: "ferramenta", level: 2 });
  const next = timeline.revealFilters(tool, filters, 1);
  assert.deepEqual(next.filters.kinds, ["linguagem", "ferramenta"]);
  assert.equal(next.filters.scope, "todas");
  assert.equal(next.filters.query, "");
  assert.equal(next.filters.period, "");
  assert.equal(next.detail, 2);
  const frontier = timeline.revealFilters(item({ id: "o", company: "OpenAI" }), filters, 3);
  assert.equal(frontier.filters.scope, "fronteira");
  assert.deepEqual(frontier.filters.kinds, ["linguagem"]);
  assert.equal(frontier.detail, 3);
  // Todos os tipos ligados (lista vazia) não ganham lista explícita.
  assert.deepEqual(timeline.revealFilters(tool, { ...filters, kinds: [] }, 1).filters.kinds, []);
});

test("recortes: cada um é uma combinação das camadas e é reconhecido de volta", () => {
  for (const story of timeline.TIMELINE_STORIES) {
    const view = timeline.storyView(story.id);
    assert.equal(timeline.storyOf(view.filters, view.detail), story.id, story.id);
  }
  const start = timeline.storyView("fronteira");
  assert.deepEqual(start.filters, timeline.defaultFilters(), "a fronteira é a vista inicial");
  assert.equal(start.detail, timeline.DEFAULT_DETAIL);
  assert.equal(timeline.storyOf({ ...start.filters, query: "gpt" }, 1), "fronteira", "a busca não tira do recorte");
  assert.equal(timeline.storyOf({ ...start.filters, companies: ["OpenAI"] }, 1), "", "escolher empresa vira recorte livre");
  assert.equal(timeline.storyOf({ ...start.filters, ecosystem: "ECOSSISTEMA CHINÊS" }, 1), "");
  assert.equal(timeline.storyOf({ ...start.filters, scope: "todas" }, 1), "rivais", "ligar as outras empresas leva ao recorte EUA × China");
  const all = timeline.TIMELINE_KINDS.map((kind) => kind.id);
  assert.equal(timeline.storyOf({ ...start.filters, scope: "todas", kinds: all }, 2), "tudo", "todos os tipos marcados um a um = todos");
});

test("período de 3 meses volta ao mesmo dia, três meses antes", () => {
  assert.deepEqual(timeline.periodRange("3m", "2026-12-05"), { start: "2026-09-05", end: "2026-12-05" });
  assert.deepEqual(timeline.periodRange("3m", "2026-02-15"), { start: "2025-11-15", end: "2026-02-15" });
});

test("revisão do Astra: fim de mês, contagem dos atalhos e o sexto tipo", () => {
  assert.deepEqual(timeline.periodRange("3m", "2026-05-31"), { start: "2026-02-28", end: "2026-05-31" }, "31/05 não perde o fim de fevereiro");
  assert.deepEqual(timeline.periodRange("3m", "2024-05-31"), { start: "2024-02-29", end: "2024-05-31" }, "ano bissexto");
  const items = [item({ id: "a", company: "OpenAI" }), item({ id: "b", date: "2025-05-15", company: "Mistral", ecosystem: "OUTROS PAÍSES", country: "França" })];
  const options = timeline.facetOptions(items, { ...timeline.defaultFilters(), companies: ["Mistral"] });
  assert.deepEqual(options.scopes, { fronteira: 1, todas: 2 }, "os atalhos limpam a escolha: contam sem ela");
  const five = timeline.TIMELINE_KINDS.map((kind) => kind.id).filter((kind) => kind !== "outros");
  const next = timeline.revealFilters(item({ kind: "outros" }), { ...timeline.defaultFilters(), kinds: five }, 1);
  assert.deepEqual(next.filters.kinds, [], "ligar o sexto tipo vira 'todos'");
});

test("camada de fronteira por ano: a Mistral entra só em 2023 e 2024", () => {
  const mistral = (id, date) => item({ id, date, company: "Mistral", ecosystem: "OUTROS PAÍSES", country: "França" });
  const items = [
    mistral("m23", "2023-12-08"),
    mistral("m24", "2024-07-24"),
    mistral("m25", "2025-12-02"),
    item({ id: "u", date: "2025-05-02", company: "Upstage", ecosystem: "OUTROS PAÍSES", country: "Coreia do Sul" }),
    item({ id: "z", date: "2025-07-28", company: "Zhipu AI", ecosystem: "ECOSSISTEMA CHINÊS", country: "China" }),
  ];
  const filters = timeline.defaultFilters();
  assert.deepEqual(timeline.filterTimelineItems(items, filters).map((entry) => entry.id), ["m23", "m24", "z"], "grupo recente com toda a história; Mistral só nos anos em que chegou perto");
  assert.ok(timeline.isFrontierItem({ company: "Mistral", date: "2024-02-26" }));
  assert.ok(!timeline.isFrontierItem({ company: "Mistral", date: "2026-10-06" }));
  assert.ok(!timeline.isFrontierItem({ company: "Microsoft", date: "2024-12-12" }), "Phi-4 fica a 11,9 com o o1 aberto em 05/12/2024");
  assert.equal(timeline.facetOptions(items, filters).scopes.fronteira, 3);
  const hidden = timeline.hiddenByScope(items, filters);
  assert.deepEqual(hidden["OUTROS PAÍSES"], { count: 1, companies: [{ name: "Upstage", count: 1 }] }, "a fileira de ocultos só lista quem não está na régua");
  assert.ok(!hidden["OUTROS PAÍSES"].companies.some((company) => company.name === "Mistral"), "a Mistral de 2025 não volta para 'outras empresas'");
  assert.equal(timeline.revealFilters(items[2], filters, 1).filters.scope, "todas", "localizar a Mistral de 2025 abre todas as empresas");
  assert.equal(timeline.revealFilters(items[1], filters, 1).filters.scope, "fronteira", "a de 2024 já está na camada");
  assert.deepEqual(timeline.frontierByYearCompanies(), [{ company: "Mistral", years: ["2023", "2024"] }]);
});
