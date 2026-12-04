import assert from "node:assert/strict";
import fs from "node:fs";
import { createHash } from "node:crypto";
import test from "node:test";
import ts from "typescript";

function parseCsv(input) {
  const rows = [];
  let row = [], field = "", quoted = false;
  for (let index = 0; index < input.length; index += 1) {
    const character = input[index], next = input[index + 1];
    if (quoted) {
      if (character === '"' && next === '"') { field += '"'; index += 1; }
      else if (character === '"') quoted = false;
      else field += character;
    } else if (character === '"') quoted = true;
    else if (character === ",") { row.push(field); field = ""; }
    else if (character === "\n") { row.push(field.replace(/\r$/, "")); if (row.some(Boolean)) rows.push(row); row = []; field = ""; }
    else field += character;
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  const headers = rows[0];
  return rows.slice(1).map((values) => Object.fromEntries(headers.map((header, index) => [header, values[index] || ""]))).filter((record) => record.id);
}

test("only the language segment of a source URL may change between catalogs", () => {
  const withoutLanguage = (url) => url.replace(/\/(?:pt-br|pt|en-us|en)(?=\/)/i, "");
  assert.equal(withoutLanguage("https://openai.com/pt-BR/index/an-alien-mind/"), withoutLanguage("https://openai.com/index/an-alien-mind/"));
  assert.equal(withoutLanguage("https://www.vatican.va/content/leo-xiv/pt/encyclicals/x.html"), withoutLanguage("https://www.vatican.va/content/leo-xiv/en/encyclicals/x.html"));
  assert.notEqual(withoutLanguage("https://example.org/pt/a.html"), withoutLanguage("https://example.org/en/b.html"));
  assert.notEqual(withoutLanguage("https://example.org/report.pdf"), withoutLanguage("https://other.org/report.pdf"));
});

test("English catalog preserves source identity and access fields", () => {
  const pt = parseCsv(fs.readFileSync("public/catalogo.csv", "utf8"));
  const en = parseCsv(fs.readFileSync("public/catalogo-en.csv", "utf8"));
  assert.equal(en.length, pt.length);
  const enById = new Map(en.map((record) => [record.id, record]));
  /* A versão inglesa pode apontar para a mesma página oficial no idioma do
     leitor (openai.com/pt-BR/… → openai.com/…, vatican.va/…/pt/… → …/en/…).
     Só o segmento de idioma pode mudar; qualquer outra diferença é erro. */
  const withoutLanguage = (url) => url.replace(/\/(?:pt-br|pt|en-us|en)(?=\/)/i, "");
  for (const record of pt) {
    const translated = enById.get(record.id);
    assert.ok(translated, `missing English record ${record.id}`);
    for (const field of ["ativo", "tipo", "capa", "idioma", "data_inclusao"]) {
      assert.equal(translated[field], record[field], `${record.id}: ${field} changed`);
    }
    if (record.id === "documento-cne-cp-parecer-15-2026") {
      const drivePdf = /^https:\/\/drive\.google\.com\/file\/d\/[\w-]+\/view$/;
      assert.match(record.url_pdf_institucional, drivePdf);
      assert.match(translated.url_pdf_institucional, drivePdf);
      assert.notEqual(translated.url_pdf_institucional, record.url_pdf_institucional, `${record.id}: expected a PDF for each language`);
    } else {
      assert.equal(translated.url_pdf_institucional, record.url_pdf_institucional, `${record.id}: url_pdf_institucional changed`);
    }
    assert.equal(withoutLanguage(translated.url_original), withoutLanguage(record.url_original), `${record.id}: url_original changed`);
  }
  const active = en.filter((record) => record.ativo === "TRUE");
  assert.ok(active.every((record) => record.tema && record.subtema && record.titulo && record.resumo && record.palavras_chave));
  assert.ok(active.every((record) => !/carregando|loading data|#(?:error|value|n\/a|ref)/i.test([record.tema, record.subtema, record.titulo, record.resumo, record.palavras_chave].join(" "))));
});

test("English route selects the translated catalog and provides a language switch", () => {
  const main = fs.readFileSync("src/main.tsx", "utf8");
  const catalog = fs.readFileSync("src/catalog.ts", "utf8");
  const english = fs.readFileSync("src/AppEnglish.tsx", "utf8") + fs.readFileSync("src/EcosystemPage.tsx", "utf8") + fs.readFileSync("src/PortalHome.tsx", "utf8") + fs.readFileSync("src/PortalFooter.tsx", "utf8");
  const workflow = fs.readFileSync(".github/workflows/deploy-pages.yml", "utf8");
  assert.match(main, /locale === "en" \? <AppEnglish \/> : <App \/>/);
  assert.match(catalog, /VITE_GOOGLE_SHEETS_EN_GID/);
  assert.match(catalog, /catalogo-en\.csv/);
  assert.match(english, /Portuguese/);
  assert.match(fs.readFileSync("src/TopicRadar.tsx", "utf8"), /Collection topic radar/);
  assert.match(fs.readFileSync("src/panorama/PanoramaPage.tsx", "utf8"), /`\$\{PANORAMA_SITE\}en\/`/);
  assert.match(fs.readFileSync("src/portalStructure.ts", "utf8"), /href: "#panorama"/);
  assert.match(fs.readFileSync("src/panorama/PanoramaPage.tsx", "utf8"), /Global Generative AI Landscape/);
  assert.doesNotMatch(english, /generative AI · PT/);
  assert.match(workflow, /GOOGLE_SHEETS_EN_GID/);
});

/* O Panorama inglês já morou copiado em public/panorama/, e a cópia envelhecia
   em silêncio: o cron semanal do Panorama reescreve benchmarks e catálogo
   sozinho, e a planilha ganha lançamentos sem que ninguém toque no Observatório.
   Este teste existe para que a cópia não volte: sem iframe, os dois idiomas
   têm de ler os dados ao vivo do site do Panorama, que é quem atualiza. */
test("both Panorama pages read the live Panorama site, never a local copy", () => {
  const pt = fs.readFileSync("src/App.tsx", "utf8");
  const english = fs.readFileSync("src/AppEnglish.tsx", "utf8") + fs.readFileSync("src/PortalHome.tsx", "utf8") + fs.readFileSync("src/PortalFooter.tsx", "utf8");
  const page = fs.readFileSync("src/panorama/PanoramaPage.tsx", "utf8");
  const timeline = fs.readFileSync("src/panorama/Timeline.tsx", "utf8");
  const data = fs.readFileSync("src/panoramaData.ts", "utf8");
  assert.match(data, /PANORAMA_SITE = "https:\/\/lapig-ufg\.github\.io\/app-panorama-global-da-ia-generativa\/"/);
  assert.doesNotMatch(pt, /iframe|panoramaEmbedUrl|\?embed=1/);
  assert.doesNotMatch(english, /iframe|panoramaEnglishEmbedUrl|\?embed=1/);
  assert.doesNotMatch(fs.readFileSync("src/styles.css", "utf8"), /\.panorama-frame/);
  assert.match(page, /<Timeline english=\{english\} catalogTotal=\{context\?\.releases \?\? 0\} \/>/);
  assert.match(timeline, /loadPanoramaLaunches\(locale/);
  assert.match(timeline, /loadPanoramaCatalog|loadPanoramaBenchmarks/);
  // Desde dez/2026 os dois idiomas usam a mesma guia v6; o inglês passa pela
  // camada english.mjs, que traduz o que a v6 desenha.
  assert.match(page, /<GuiaV6 english=\{english\} \/>/);
  assert.match(fs.readFileSync("src/panorama/guia/v6/GuiaV6.tsx", "utf8"), /PANORAMA_SITE/);
  assert.match(fs.readFileSync("src/panorama/guia/v6/english.mjs", "utf8"), /traduzirAoVivo/);
  assert.match(page, /<FreeTools english=\{english\} referenceDate=\{context\?\.date\} \/>/);
  assert.doesNotMatch(page, /UsageGuide|como-usar"/, "a aba Como usar saiu: o curso a substituiu");
  assert.doesNotMatch(page, /ComingSoon|está sendo preparada|being prepared/);
  for (const path of ["src/panorama/FreeTools.tsx", "src/panoramaEditorial.ts"]) {
    assert.doesNotMatch(fs.readFileSync(path, "utf8"), /\.panorama-ref|public\/panorama/);
  }
  for (const path of ["src/panorama/guia/v6/GuiaV6.tsx", "src/panorama/guia/v6/pagina.mjs", "src/panorama/guia/v6/english.mjs"]) {
    assert.doesNotMatch(fs.readFileSync(path, "utf8"), /assets\/benchmarks(?:-en)?\.json|\.panorama-ref/);
  }
  assert.equal(fs.existsSync("public/panorama"), false,
    "public/panorama/ is back: a vendored Panorama goes stale on its own — read the live site instead");
});

test("English homepage includes the interactive lesson, OBIA and the complete featured history", () => {
  const english = fs.readFileSync("src/AppEnglish.tsx", "utf8") + fs.readFileSync("src/PortalHome.tsx", "utf8") + fs.readFileSync("src/PortalFooter.tsx", "utf8");
  assert.match(english, /Inside AI/);
  assert.match(english, /From a sentence to the next token/);
  assert.match(english, /href=\{assetUrl\("por-dentro-da-ia\/"\)\}/);
  assert.match(english, /Healthy vegetation has high reflectance in the near infrared\./);
  assert.match(english, /Other references: /);
  assert.match(english, /What has been featured before\?/);
  assert.match(english, /Previously featured topics/);
  const portuguese = fs.readFileSync("src/App.tsx", "utf8");
  assert.equal((english.match(/eventLabel: "/g) || []).length, (portuguese.match(/eventLabel: "/g) || []).length);
  assert.match(english, /title: "Using AI beyond the browser"/);
});

test("English version includes the UFG ecosystem and linked curator emails", () => {
  const english = fs.readFileSync("src/AppEnglish.tsx", "utf8") + fs.readFileSync("src/PortalHome.tsx", "utf8") + fs.readFileSync("src/PortalFooter.tsx", "utf8") + fs.readFileSync("src/EcosystemPage.tsx", "utf8");
  const locale = fs.readFileSync("src/locale.ts", "utf8");
  assert.match(fs.readFileSync("src/portalStructure.ts", "utf8"), /href: "#ufg-ecosystem"/);
  assert.match(english, /UFG ecosystem in artificial intelligence/);
  assert.match(english, /Graduate Program in Intelligent Systems and Agents/);
  assert.match(english, /Mapping AI initiatives at UFG/);
  assert.doesNotMatch(english, /UFG ecosystem <small>\(PT\)<\/small>/);
  assert.match(english, /mailto:laerte@ufg\.br/);
  assert.match(english, /mailto:victor\.amaral@ufg\.br/);
  assert.match(english, /mailto:tiagogoncalves@discente\.ufg\.br/);
  assert.match(locale, /#ufg-ecosystem/);
  assert.match(locale, /#ecossistema-ufg/);
  for (const initiativeId of [
    "ceia-ufg", "ciap-ufg", "bacharelado-ia-inf-ufg", "pasto-legal", "cempa-cerrado",
    "lamcad-ufg", "cerise-ufg", "akcit-ufg", "labmol-ufg",
  ]) assert.match(english, new RegExp(`"${initiativeId}"`), `missing English translation for ${initiativeId}`);
  assert.match(english, /initiatives=\{translatedInitiatives\(catalog\?\.initiatives \?\? fallbackInitiatives\)\}/);
  assert.match(english, /visibleInitiatives\.map/);
});

test("both languages share the approved separate institutional logos", () => {
  const portuguese = fs.readFileSync("src/App.tsx", "utf8");
  const english = fs.readFileSync("src/AppEnglish.tsx", "utf8") + fs.readFileSync("src/PortalHome.tsx", "utf8") + fs.readFileSync("src/PortalFooter.tsx", "utf8");
  assert.match(english, /<PortalFooter english/);
  assert.doesNotMatch(english, /<InstitutionalBand/);
  assert.match(fs.readFileSync("src/PortalFooter.tsx", "utf8"), /<RealizationBand english=\{english\} \/>[\s\S]*<footer/);
  for (const source of [fs.readFileSync("src/CatalogExperience.tsx", "utf8")]) {
    const lapig = source.indexOf('key: "lapig"');
    const iesa = source.indexOf('key: "iesa"');
    const ufg = source.indexOf('key: "ufg"');
    assert.ok(lapig >= 0 && iesa > lapig && ufg > iesa);
    assert.match(source, /url: "https:\/\/lapig\.iesa\.ufg\.br\/"/);
    assert.match(source, /url: "https:\/\/iesa\.ufg\.br\/"/);
    assert.match(source, /url: "https:\/\/ufg\.br\/"/);
  }
  // Protect the exact artwork approved by UFG communications, including its colors and full names.
  const approved = fs.readFileSync("public/brand/lapig-iesa-ufg-approved.svg", "utf8").replace(/\r\n/g, "\n");
  assert.equal(createHash("sha256").update(approved).digest("hex"), "66a389d201a7b0117dd2f069c97a49f869594571d7f2fb08c15059b25010cb60");
  assert.match(fs.readFileSync("src/CatalogExperience.tsx", "utf8"), /brand\/lapig-iesa-ufg-approved\.svg/);
});

test("translated catalog preserves the same public scientific-paper selection", async () => {
  const source = fs.readFileSync("src/paperResearch.ts", "utf8");
  const compiled = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const { isPublicResearchPaper } = await import(`data:text/javascript;base64,${Buffer.from(compiled).toString("base64")}`);
  const asArticles = (file) => parseCsv(fs.readFileSync(file, "utf8")).filter((record) => record.ativo === "TRUE").map((record) => ({
    id: record.id, type: record.tipo, theme: record.tema, title: record.titulo,
    summary: record.resumo, tags: record.palavras_chave.split("|").map((tag) => tag.trim()),
  }));
  const portuguese = asArticles("public/catalogo.csv").filter(isPublicResearchPaper).map((article) => article.id).sort();
  const english = asArticles("public/catalogo-en.csv").filter(isPublicResearchPaper).map((article) => article.id).sort();
  assert.ok(portuguese.includes("paper-economic-scenarios-transformative-ai"));
  assert.deepEqual(english, portuguese);
});

test("English daily news uses the same archive and preserves source headlines", () => {
  const english = fs.readFileSync("src/AppEnglish.tsx", "utf8") + fs.readFileSync("src/PortalHome.tsx", "utf8") + fs.readFileSync("src/PortalFooter.tsx", "utf8");
  const page = fs.readFileSync("src/DailyNewsPageEnglish.tsx", "utf8");
  assert.match(fs.readFileSync("src/portalStructure.ts", "utf8"), /href: "#daily-news"/);
  assert.match(english, /<DailyNewsPageEnglish \/>/);
  assert.match(page, /loadFolhaIndex/);
  assert.match(page, /loadFolhaYear/);
  assert.match(page, /lang="pt-BR"/);
});

test("every news coverage area has an English label while source headlines remain intact", async () => {
  const source = fs.readFileSync("src/folhaEnglish.ts", "utf8");
  const compiled = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const { englishSectionGroups, englishSectionGroup, englishSourceSection } = await import(`data:text/javascript;base64,${Buffer.from(compiled).toString("base64")}`);
  const index = JSON.parse(fs.readFileSync("public/folha-ia/index.json", "utf8"));
  for (const { label } of index.sections) {
    assert.ok(Object.hasOwn(englishSectionGroups, label), `untranslated section group: ${label}`);
    assert.ok(englishSectionGroup(label), `empty translation: ${label}`);
  }
  assert.equal(englishSourceSection("C-Level — IA", "Outras seções"), "C-Level — AI");
  assert.equal(englishSourceSection("Mercado", "Mercado e trabalho"), "Business");
  assert.equal(englishSourceSection("Colunas — Mônica Bergamo", "Colunas e opinião"), "Columns and opinion");
  const page = fs.readFileSync("src/DailyNewsPageEnglish.tsx", "utf8");
  assert.match(page, /<span>\{englishSourceSection\(article\.section, article\.sectionGroup\)\}<\/span>/);
  assert.doesNotMatch(page, /<span>\{article\.section\}<\/span>/);
  assert.match(page, /<h3 lang="pt-BR"><a href=\{article.url\}[^>]*>\{article\.title\}<\/a><\/h3>/);
});

test("build creates a direct English entry point with parent asset URLs", () => {
  const script = fs.readFileSync("scripts/include-english-entry.mjs", "utf8");
  const pkg = JSON.parse(fs.readFileSync("package.json", "utf8"));
  assert.match(script, /dist\/en\/index\.html|en\/index\.html/);
  assert.match(pkg.scripts["build:all"], /include-english-entry/);
});
