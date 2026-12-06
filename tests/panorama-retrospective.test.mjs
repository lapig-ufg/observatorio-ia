import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import ts from "typescript";

/* Os números da Retrospectiva são calculados dos dados vivos; aqui ficam as
   regras (qual ano, corte no mesmo dia, recorde, estreantes). */
const source = fs.readFileSync("src/panoramaRetrospective.ts", "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const retro = await import(`data:text/javascript;base64,${Buffer.from(compiled).toString("base64")}`);

test("os três arquivos dos gráficos são carregados na raiz do site nos dois idiomas", async (context) => {
  const moduleUrl = (path, rewrite = (code) => code) => {
    const code = ts.transpileModule(fs.readFileSync(path, "utf8"), {
      compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
    }).outputText.replaceAll("import.meta.env", '({ DEV: false, BASE_URL: "./" })');
    return `data:text/javascript;base64,${Buffer.from(rewrite(code)).toString("base64")}`;
  };
  const catalog = moduleUrl("src/catalog.ts");
  const { carregarRetro } = await import(moduleUrl("src/panorama/retro/dados.ts", (code) =>
    code.replace('"../../catalog"', JSON.stringify(catalog))));
  const base = "https://lapig-ufg.github.io/observatorio-ia/";
  const names = ["retro-2026-eci.json", "retro-2026-lancamentos.json", "retro-2026-testes.json"];
  const requested = context.mock.method(globalThis, "fetch", async (url) => {
    const name = names.find((candidate) => url === `${base}data/${candidate}`);
    assert.ok(name, `Arquivo de dados fora da raiz do site: ${url}`);
    return new Response(fs.readFileSync(`public/data/${name}`));
  });
  try {
    for (const locale of ["", "en/"]) {
      globalThis.window = { location: new URL(`${base}${locale}#panorama?retrospectiva`) };
      const data = await carregarRetro();
      assert.ok(data.regua2026.length > 0);
      assert.ok(data.testes.length > 0);
    }
    assert.equal(requested.mock.callCount(), 6);
  } finally {
    delete globalThis.window;
  }
});

const US = "ECOSSISTEMA NORTE-AMERICANO";
const CN = "ECOSSISTEMA CHINÊS";

function launch(date, company, model, overrides = {}) {
  return {
    id: `${date}|${company}|${model}`, date, company, model, impact: "", level: 1, kind: "linguagem",
    ecosystem: US, country: "Estados Unidos", color: "#000", logoPath: "", ...overrides,
  };
}
function model(date, company, name, score = null, ecosystem = US) {
  return { date, company, model: name, score, ecosystem, color: "#000", logoPath: "" };
}

test("o ano da retrospectiva: dezembro mostra o ano corrente; antes disso, o anterior inteiro", () => {
  assert.deepEqual(retro.retrospectiveYear("2026-12-03"), { year: 2026, cutoff: "2026-12-03", closed: false });
  assert.deepEqual(retro.retrospectiveYear("2027-03-10"), { year: 2026, cutoff: "2026-12-31", closed: true });
});

test("dia da semana em UTC, sem depender do fuso", () => {
  assert.equal(retro.isoWeekday("2026-11-17"), 2, "terça");
  assert.equal(retro.isoWeekday("2026-01-01"), 4, "quinta");
});

test("contagens do ano, empresas, estreantes, dia mais cheio e comparação no mesmo dia do ano", () => {
  const launches = [
    launch("2025-03-01", "OpenAI", "A"),
    launch("2025-12-20", "OpenAI", "B"),
    launch("2026-02-10", "OpenAI", "C"),
    launch("2026-11-17", "OpenAI", "D"),
    launch("2026-11-17", "Microsoft", "E", { level: 2 }),
    launch("2026-07-15", "Thinking Machines", "Inkling"),
    launch("2026-04-02", "Alibaba", "Q", { ecosystem: CN, country: "China", kind: "imagem" }),
    launch("2026-12-20", "Google", "futuro"),
  ];
  const catalog = [
    model("2025-05-01", "OpenAI", "x"),
    model("2025-12-25", "OpenAI", "y"),
    model("2026-06-01", "MiniMax", "M3", 19, CN),
    model("2026-07-24", "Anthropic", "Opus 5", 44),
    model("2026-08-01", "Alibaba", "fraco", 30, CN),
    model("2026-11-09", "Anthropic", "Fable 5.2", 65),
  ];
  const result = retro.buildRetrospective(launches, catalog, "2026-12-03");
  assert.equal(result.year, 2026);
  assert.equal(result.total, 5, "lançamento depois de hoje fica de fora");
  assert.equal(result.milestoneCount, 4);
  assert.equal(result.secondaryCount, 1);
  assert.equal(result.companies[0].company, "OpenAI");
  assert.equal(result.companies[0].previous, 2);
  assert.deepEqual(result.newcomers.map((entry) => entry.company), ["Alibaba", "Thinking Machines", "Microsoft"]);
  assert.equal(result.busiestDay.date, "2026-11-17");
  assert.equal(result.busiestDay.count, 2);
  assert.equal(result.weekdays[2], 3, "10/02 e 17/11 (duas vezes) são terças");
  assert.equal(result.months[10], 2);
  assert.equal(result.busiestMonth, 10);
  assert.equal(result.ecosystems[CN], 1);
  const y2025 = result.years.find((entry) => entry.year === 2025);
  assert.equal(y2025.milestones, 2);
  assert.equal(y2025.milestonesToDate, 1, "até 03/12/2025");
  assert.equal(y2025.catalog, 2);
  assert.equal(y2025.catalogToDate, 1);
  assert.equal(result.catalogPreviousToDate, 1);
  assert.deepEqual(result.records.map((entry) => entry.score), [19, 44, 65], "só quem passou o recorde do ano");
});

test("família lançada no mesmo dia conta um recorde só, o de maior nota", () => {
  const catalog = [
    model("2026-07-09", "OpenAI", "GPT-5.6 Luna", 24),
    model("2026-07-09", "OpenAI", "GPT-5.6 Terra", 32),
    model("2026-07-24", "Anthropic", "Claude Opus 5", 44),
  ];
  const result = retro.buildRetrospective([launch("2026-07-09", "OpenAI", "x")], catalog, "2026-12-03");
  assert.deepEqual(result.records.map((entry) => entry.model), ["GPT-5.6 Terra", "Claude Opus 5"]);
  assert.equal(result.recordCompanies, 2);
});

test("pontos altos: a frase só aparece se o lançamento ainda estiver na planilha; ano sem lista usa um marco por trimestre", () => {
  const launches = [
    launch("2026-07-15", "Thinking Machines", "Inkling"),
    launch("2026-09-03", "OpenAI", "GPT-6 Astra"),
  ];
  const result = retro.buildRetrospective(launches, [], "2026-12-03");
  assert.deepEqual(result.highlights.map((entry) => entry.launch.model), ["Inkling", "GPT-6 Astra"]);
  assert.ok(result.highlights.every((entry) => entry.pt && entry.en));
  const other = retro.yearHighlights(2031, [launch("2031-02-01", "A", "a1"), launch("2031-02-09", "B", "b1"), launch("2031-02-10", "B", "b2"), launch("2031-08-01", "C", "c1")]);
  assert.deepEqual(other.map((entry) => entry.launch.model), ["b1", "c1"]);
});

test("comparação entre anos só com marcos; régua ampliada; ecossistemas no mesmo corte; agentes; constância", () => {
  const launches = [
    launch("2025-03-04", "OpenAI", "a", { impact: "modelo de chat" }),
    launch("2025-03-11", "OpenAI", "b", { impact: "agentes de código" }),
    launch("2026-03-03", "OpenAI", "c", { impact: "fluxos agênticos" }),
    launch("2026-03-10", "Microsoft", "d", { level: 2 }),
    launch("2026-03-17", "Microsoft", "e", { level: 2 }),
    launch("2026-03-24", "Microsoft", "f", { level: 2 }),
    launch("2026-05-05", "OpenAI", "g", { impact: "raciocínio" }),
    launch("2026-05-12", "OpenAI", "g2", { impact: "imagem" }),
    launch("2026-05-06", "OpenAI", "h", { kind: "ferramenta", level: 2 }),
  ];
  const catalog = [
    model("2025-11-01", "OpenAI", "x"),
    model("2025-12-20", "Alibaba", "y", null, CN),
    model("2026-04-01", "Alibaba", "z", null, CN),
  ];
  const extras = [model("2026-04-01", "Alibaba", "z", null, CN), model("2026-06-01", "Sarvam", "s", null, "OUTROS PAÍSES")];
  const result = retro.buildRetrospective(launches, catalog, "2026-12-03", { ampliadaExtras: extras });
  assert.equal(result.busiestMonth, 2, "março tem mais lançamentos no total");
  assert.equal(result.milestoneMonths[2], 1, "mas só um marco");
  assert.equal(result.busiestMilestoneMonth, 4, "maio tem mais marcos");
  assert.equal(Math.max(...result.previousMilestoneMonths), 2);
  assert.deepEqual(result.ampliada && [result.ampliada.standard, result.ampliada.curated, result.ampliada.total, result.ampliada.companies], [3, 7, 9, 4]);
  assert.deepEqual(result.ampliada.onlyAmpliada.map((entry) => entry.company), ["Alibaba", "Sarvam"]);
  const eco2025 = result.catalogEcosystemsByYear.find((entry) => entry.year === 2025).counts;
  assert.equal(eco2025[CN], 0, "20/12/2025 fica fora do corte de 03/12");
  assert.equal(eco2025[US], 1);
  assert.deepEqual(result.agentShare.map((entry) => [entry.year, entry.count, entry.total]), [[2025, 1, 2], [2026, 1, 3]]);
  assert.equal(result.steadiest.company, "OpenAI");
  assert.equal(result.steadiest.months, 2);
  assert.equal(result.nonLanguageCount, 1);
  assert.equal(result.nonLanguageSecondary, 1);
});
