import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";

test("os destaques mudam à meia-noite pelo horário de Brasília", async ({ mock }) => {
  const compilerOptions = { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 };
  const compile = (name) => ts.transpileModule(fs.readFileSync(`src/${name}`, "utf8"), { compilerOptions }).outputText;
  const moduleUrl = (source) => `data:text/javascript;base64,${Buffer.from(source).toString("base64")}`;
  const dependencies = {
    "./analytics": moduleUrl("export function trackEvent() {}"),
    "./catalog": moduleUrl("export const assetUrl = (path) => path;"),
    "./radarPeriod": moduleUrl(compile("radarPeriod.ts")),
  };
  const feature = compile("FeaturedDebate.tsx").replace(/from "([^"]+)"/g, (_, specifier) => `from "${dependencies[specifier] ?? import.meta.resolve(specifier)}"`);
  const { FeaturedDebate, featuredEdition, featuredPeriod, isPastFeaturedEdition } = await import(moduleUrl(feature));
  assert.equal(featuredEdition(new Date("2026-11-28T02:59:59.999Z")), "education");
  assert.equal(featuredEdition(new Date("2026-11-28T03:00:00.000Z")), "cnpq");
  assert.equal(featuredEdition(new Date("2026-12-06T02:59:59.999Z")), "cnpq");
  assert.equal(featuredEdition(new Date("2026-12-06T03:00:00.000Z")), "retrospective");
  const launch = new Date("2026-12-19T03:00:00.000Z");
  assert.equal(featuredEdition(new Date(launch.getTime() - 1)), "retrospective");
  assert.equal(featuredEdition(launch), "fieldGuide");

  mock.timers.enable({ apis: ["Date"], now: launch });
  for (const [language, title, period] of [
    ["pt", "Guia de campo para usar LLMs no trabalho analítico", "20 a 26 dez 2026"],
    ["en", "A field guide to using LLMs in analytical work", "Dec 20–26, 2026"],
  ]) {
    const markup = renderToStaticMarkup(createElement(FeaturedDebate, { language, weeklyBadge: true }));
    assert.ok(markup.includes(`${title}</h3><p class="featured-debate-byline"><strong>Mário Barroso</strong> · The Nature Conservancy (TNC Brasil)</p>`));
    assert.equal(featuredPeriod(language), period);
    assert.ok(markup.includes('href="https://barroso2501.github.io/guia-llm-conservacao/"'));
    assert.ok(markup.includes('href="https://www.gov.br/capes/pt-br/centrais-de-conteudo/documentos/portaria-ia-capes.pdf/@@display-file/file"'));
    for (const width of [640, 1280]) {
      const asset = `covers/guia-llms-trabalho-analitico-2026-12-20-${width}.webp`;
      assert.ok(markup.includes(asset));
      assert.ok(fs.existsSync(`public/${asset}`));
    }
  }

  const anthropicLaunch = new Date("2026-12-27T03:00:00.000Z");
  const productivityLaunch = new Date("2027-01-03T03:00:00.000Z");
  assert.equal(featuredEdition(new Date(anthropicLaunch.getTime() - 1)), "fieldGuide");
  assert.equal(featuredEdition(anthropicLaunch), "anthropic");
  assert.equal(featuredEdition(new Date(productivityLaunch.getTime() - 1)), "anthropic");
  assert.equal(featuredEdition(productivityLaunch), "productivity");
  assert.equal(isPastFeaturedEdition("anthropic-salvaguardas-20261227", "fieldGuide"), false);
  assert.equal(isPastFeaturedEdition("anthropic-salvaguardas-20261227", "anthropic"), false);
  assert.equal(isPastFeaturedEdition("anthropic-salvaguardas-20261227", "productivity"), true);
  assert.equal(isPastFeaturedEdition("guia-llms-20261220", "anthropic"), true);
  assert.equal(isPastFeaturedEdition("retrospectiva-ia-20261206", "productivity"), true);

  mock.timers.setTime(anthropicLaunch.getTime());
  for (const [language, label] of [["pt", "Ler a Constituição do Claude (em inglês)"], ["en", "Read Claude’s constitution"]]) {
    const markup = renderToStaticMarkup(createElement(FeaturedDebate, { language, weeklyBadge: true }));
    assert.ok(markup.includes('href="https://www.anthropic.com/news/expanding-safeguards-ai-research"'));
    assert.equal(markup.split('href="https://www.anthropic.com/constitution"').length, 2);
    assert.ok(markup.includes(label));
    const episode = 'href="https://www.youtube.com/watch?v=iPmKODJXwbY"';
    assert.equal(markup.split(episode).length, 2);
    assert.ok(markup.includes(language === "pt" ? "Assistir ao AI:AM" : "Watch AI:AM"));
    const archive = fs.readFileSync(language === "pt" ? "src/App.tsx" : "src/AppEnglish.tsx", "utf8");
    assert.ok(archive.includes('"href": "https://www.youtube.com/watch?v=iPmKODJXwbY"'));
  }

  mock.timers.setTime(productivityLaunch.getTime());
  for (const [language, title, period, alt, prefix] of [
    ["pt", "Quem ganha mais produtividade com a IA?", "3 a 9 jan 2027", "Dois profissionais de gerações diferentes", "/observatorio-ia/?item="],
    ["en", "Who gets the biggest productivity gains from AI?", "Jan 3–9, 2027", "Two professionals from different generations", "/observatorio-ia/en/?item="],
  ]) {
    const markup = renderToStaticMarkup(createElement(FeaturedDebate, { language, weeklyBadge: true }));
    assert.ok(markup.includes(title));
    assert.ok(markup.includes("<strong>Carlos Hiroshi Usirono</strong>"));
    assert.ok(markup.includes(`alt="${alt}`));
    assert.ok(markup.includes(`${prefix}documento-estadao-usirono-ia-experientes-20261221#item`));
    for (const source of ["estadao.com.br/opiniao/espaco-aberto/como-a-ia-devolveu-vantagem-aos-experientes", "academic.oup.com/qje", "pubmed.ncbi.nlm.nih.gov/37440646", "10.1287/orsc.2025.21838", "10.1287/mnsc.2024.06909", "meta-analysis.cz/ai-productivity/paper"]) assert.ok(markup.includes(source));
    for (const width of [640, 1280]) {
      const asset = `covers/ia-experiencia-produtividade-2027-01-03-${width}.webp`;
      assert.ok(markup.includes(asset));
      assert.ok(fs.existsSync(`public/${asset}`));
    }
    assert.equal(featuredPeriod(language), period);
  }

  const skydiveLaunch = new Date("2027-01-10T03:00:00.000Z");
  assert.equal(featuredEdition(new Date(skydiveLaunch.getTime() - 1)), "productivity");
  assert.equal(featuredEdition(skydiveLaunch), "skydive");
  assert.equal(isPastFeaturedEdition("usirono-produtividade-20270103", "anthropic"), false);
  assert.equal(isPastFeaturedEdition("usirono-produtividade-20270103", "productivity"), false);
  assert.equal(isPastFeaturedEdition("usirono-produtividade-20270103", "skydive"), true);
  mock.timers.setTime(skydiveLaunch.getTime());
  for (const [language, title, period, alt] of [
    ["pt", "Quando a IA opera seu computador, o que você autoriza?", "10 a 16 jan 2027", "Uma mão repousa no trackpad"],
    ["en", "When AI operates your computer, what are you authorizing?", "Jan 10–16, 2027", "A hand rests on the trackpad"],
  ]) {
    const markup = renderToStaticMarkup(createElement(FeaturedDebate, { language, weeklyBadge: true }));
    const opening = markup.split('<details')[0];
    assert.ok(opening.includes(title));
    assert.ok(opening.includes(`alt="${alt}`));
    assert.ok(opening.includes('href="https://drive.google.com/file/d/1zWtY4ZLJPxaRMn3SKddFDcq47EkMIM8O/view"'));
    assert.ok(opening.includes('href="https://www.youtube.com/watch?v=yvkDQRxMd84"'));
    if (language === "en") assert.ok(opening.includes("(Portuguese, 17:16)"));
    for (const width of [640, 1280]) {
      const asset = `covers/skydive-permissoes-2027-01-10-${width}.webp`;
      assert.ok(opening.includes(asset));
      assert.ok(fs.existsSync(`public/${asset}`));
    }
    assert.equal(featuredPeriod(language), period);
  }
});

test("destaque bilíngue abre os gráficos no idioma da edição e preserva as edições anteriores", () => {
  const feature = fs.readFileSync("src/FeaturedDebate.tsx", "utf8");
  const pt = fs.readFileSync("src/App.tsx", "utf8") + fs.readFileSync("src/PortalHome.tsx", "utf8");
  const en = fs.readFileSync("src/AppEnglish.tsx", "utf8") + fs.readFileSync("src/PortalHome.tsx", "utf8");

  assert.ok(feature.includes('panoramaPt: "https://lapig-ufg.github.io/observatorio-ia/#panorama?retrospectiva"'));
  assert.ok(feature.includes('panoramaEn: "https://lapig-ufg.github.io/observatorio-ia/en/#panorama?retrospectiva"'));
  assert.ok(feature.includes('label: "Explorar os gráficos do Panorama", href: retrospectiveLinks.panoramaPt'));
  assert.ok(feature.includes('label: "Explore the Panorama charts", href: retrospectiveLinks.panoramaEn'));
  assert.match(pt, /"href": "https:\/\/lapig-ufg.github.io\/observatorio-ia\/#panorama\?retrospectiva"/);
  assert.match(en, /"href": "https:\/\/lapig-ufg.github.io\/observatorio-ia\/en\/#panorama\?retrospectiva"/);
  for (const history of [pt, en]) {
    assert.match(history, /"eventLabel": "retrospectiva-ia-20261206"/);
    for (const link of ["1aoCpePe2_taST5z83PEbUaegnBjRTC5S", "1LOfr_rFcIDjp9yyQLBhRFiw5Ot1bC0FG", "1zWtY4ZLJPxaRMn3SKddFDcq47EkMIM8O"]) assert.ok(history.includes(link));
  }

  assert.match(feature, /28 nov a 5 dez 2026/);
  assert.match(feature, /Nov 28–Dec 5, 2026/);
  for (const link of ["1LWnSH0xonnHMDB1-XuGaspggNciwu1C4", "mecnormas.mec.gov.br/pesquisa/detalhar/15979", "seven-ways-to-use-llms-in-the-earth-and-space-sciences", "1IFDhg_KEOEeP2UK0twbCASNxUgGT1Wik"]) assert.ok(feature.includes(link));
  assert.match(feature, /guide: "https:\/\/drive\.google\.com\/file\/d\/1QIekZMgybBVzZkaYGpQY4ZdkIsSuw-ud\/view"/);
  assert.match(feature, /label: "Ver a apresentação \(PDF\)", href: cnpqLinks\.guide/);
  assert.match(feature, /label: "View the slides \(Portuguese PDF\)", href: cnpqLinks\.guide/);
  for (const width of [640, 1280]) {
    const asset = `ia-pesquisa-cnpq-2026-11-29-${width}.webp`;
    assert.ok(feature.includes(asset));
    assert.ok(fs.existsSync(`public/covers/${asset}`));
  }
  for (const history of [pt, en]) {
    assert.match(history, /"eventLabel": "ia-educacao-brasileira-20261120"/);
    for (const link of ["744136563", "documento-cne-cp-parecer-15-2026", "1fnq7F2oIsrEtgSSmKknfFpWA80D3Udpo", "1tbsRLBdu299Yv8lXj0ytUO7dIyCwP4Nk"]) assert.ok(history.includes(link));
  }

  assert.match(feature, /20 a 28 nov 2026/);
  assert.match(feature, /Nov 20–28, 2026/);
  assert.match(feature, /Art(icle|\.) 23/);
  for (const width of [640, 1280]) {
    const asset = `ia-educacao-brasileira-2026-11-22-${width}.webp`;
    assert.match(feature, new RegExp(asset));
    assert.ok(fs.existsSync(`public/covers/${asset}`));
  }
  for (const history of [pt, en]) {
    assert.match(history, /"eventLabel": "do-chat-ao-agente-20261115"/);
    for (const page of ["aula.html", "pratica.html", "pratica-3.html"]) assert.ok(history.includes(`do-chat-ao-agente/${page}`));
  }
  assert.match(feature, /15 a 20 nov 2026/);
  assert.match(feature, /Nov 15–20, 2026/);
  assert.match(feature, /Do chat ao agente/);
  assert.match(feature, /From chat to agent/);
  assert.match(feature, /Open the course \(Portuguese\)/);
  assert.match(feature, /https:\/\/lapig-ufg\.github\.io\/observatorio-ia\/do-chat-ao-agente\//);
  for (const file of ["index.html", "aula.html", "pratica.html", "pratica-3.html", "assets/img/domino.jpg"]) {
    assert.ok(fs.existsSync(`public/do-chat-ao-agente/${file}`));
    if (file !== "index.html") assert.ok(feature.includes(file));
  }
  assert.match(pt, /8 a 14 de novembro de 2026/);
  assert.match(en, /Nov 8–14, 2026/);
  for (const history of [pt, en]) {
    assert.match(history, /State of AI Report 2026/);
    for (const link of [
      "https://www.stateof.ai/State-of-AI-Report-2026.pdf",
      "https://www.stateof.ai/2026-explore/",
      "https://drive.google.com/file/d/1t6HZOeQTxRr_Jp6CIVfmQUJPDdZaiY-K/view",
    ]) assert.ok(history.includes(link));
  }
  for (const file of ["infraestrutura-ia-2026-11-08.png", "infraestrutura-ia-2026-11-08-640.webp", "infraestrutura-ia-2026-11-08-1280.webp"]) assert.ok(fs.existsSync(`public/covers/${file}`));
  assert.match(pt, /Do neurônio ao campus: entender para decidir/);
  assert.match(en, /From neuron to campus: understand, then decide/);
  for (const link of ["https://lapig-ufg.github.io/observatorio-ia/por-dentro-da-ia/redes-neurais/", "https://lapig-ufg.github.io/observatorio-ia/#levantamentos/ia-propria"]) {
    assert.ok(pt.includes(link));
    assert.ok(en.includes(link));
  }
  for (const file of ["do-neuronio-ao-campus-2026-11-01.png", "do-neuronio-ao-campus-2026-11-01-640.webp", "do-neuronio-ao-campus-2026-11-01-1280.webp"]) assert.ok(fs.existsSync(`public/covers/${file}`));
  assert.match(pt, /Magnifica Humanitas: a dignidade humana na era da IA/);
  assert.match(en, /Magnifica Humanitas: human dignity in the age of AI/);
  for (const link of ["185ViyhuZnuPq3rQPnsGMAGsxhpJH0-Ws", "1iHJIoj-6ywqf7uh8DGKd8M29nFEg2GFK", "1SnHeGl1MMMoj-K5EVSdMMyvf6NxRcEVt", "/pt/encyclicals/documents/20260515-magnifica-humanitas.html", "/en/encyclicals/documents/20260515-magnifica-humanitas.html"]) { assert.ok(pt.includes(link)); assert.ok(en.includes(link)); }
  assert.match(pt, /IA na publicação científica: regras diversas, responsabilidade humana/);
  assert.match(en, /AI in scientific publishing: different rules, human responsibility/);
  for (const link of ["#levantamentos/politicas-ia", "180BdIVjxxTz5s9gLMt36JAg8AS98yikV", "1WIHOYWwecUKKJScm4CiileJJz18qVNe9", "1-db96LJfCQAyWV8c_frRAtkeulupacHg"]) {
    assert.ok(pt.includes(link));
    assert.ok(en.includes(link));
  }
  assert.match(pt, /Assinaturas invisíveis: até onde resistem as marcas d’água da IA\?/);
  assert.match(en, /Invisible signatures: how well do AI watermarks survive\?/);
  for (const link of ["1L1ChcDaz6ves1ddobAzVgPyBmYIgwi7x", "1BwCAoazLO6euEso_W63046oPTuTFsIc9", "HIUzrxQxTtw"]) {
    assert.ok(pt.includes(link));
    assert.ok(en.includes(link));
  }
  assert.match(pt, /<FeaturedDebate language=\{english \? "en" : "pt"\} weeklyBadge \/>/);
  assert.match(en, /<FeaturedDebate language=\{english \? "en" : "pt"\} weeklyBadge \/>/);
  assert.match(pt, /Como usar a IA fora do navegador/);
  assert.match(en, /Using AI beyond the browser/);
  assert.match(pt, /IA entre o alarme e a evidência/);
  assert.match(en, /AI between alarm and evidence/);
  assert.match(pt, /IA na ciência: da ferramenta ao agente/);
  assert.match(en, /AI in science: from tool to agent/);
  assert.match(pt, /Da intuição ao J-Space: padrões, linguagem e reflexão/);
  assert.match(en, /From intuition to J-Space: patterns, language and reflection/);
  for (const previousLink of [
    "semiengineering.com\/intuition-and-ai",
    "transformer-circuits.pub\/2026\/workspace\/index.html",
    "1ro42roPdwrfXNghWYzhM7n3R1RIiWYr0",
  ]) {
    assert.match(pt, new RegExp(previousLink));
    assert.match(en, new RegExp(previousLink));
  }
  assert.match(pt, /O que já foi destaque\?/);
  assert.match(en, /What has been featured before\?/);
  for (const link of [
    "s41586-026-11044-y",
    "d41586-026-02804-x",
    "how-ai-math-breakthrough-ignited-controversy",
    "a-warning-about-model-welfare",
    "sem-apocalipse-ou-redencao",
    "anthropic.com\/institute\/econ-scenarios",
  ]) {
    assert.match(pt, new RegExp(link));
    assert.match(en, new RegExp(link));
  }
  assert.match(pt, /weekly-highlight-history-links/);
  assert.match(en, /weekly-highlight-history-links/);
});
