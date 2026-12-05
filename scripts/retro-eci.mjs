// Congela os números da Retrospectiva 2026 a partir do Epoch Capabilities Index (ECI).
// Uso: node scripts/retro-eci.mjs [caminho/do/eci_scores.csv]
// Sem caminho, baixa https://epoch.ai/data/eci_scores.csv. Grava public/data/retro-2026-eci.json
// e avisa (saída 1) se algum número do roteiro (docs/retrospectiva-2026.md, seção 3) mudou.
import { readFile, writeFile, mkdir } from "node:fs/promises";

const FONTE = "https://epoch.ai/data/eci_scores.csv";
const CORTE = "2026-12-04";
const INICIO = "2026-01-01";
const SAIDA = new URL("../public/data/retro-2026-eci.json", import.meta.url);

function lerCsv(texto) {
  const linhas = [];
  let campo = "", linha = [], aspas = false;
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    if (aspas) {
      if (c === '"' && texto[i + 1] === '"') { campo += '"'; i++; }
      else if (c === '"') aspas = false;
      else campo += c;
    } else if (c === '"') aspas = true;
    else if (c === ",") { linha.push(campo); campo = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && texto[i + 1] === "\n") i++;
      linha.push(campo); campo = "";
      if (linha.some((v) => v !== "")) linhas.push(linha);
      linha = [];
    } else campo += c;
  }
  if (campo || linha.length) { linha.push(campo); linhas.push(linha); }
  const [cab, ...resto] = linhas;
  return resto.map((l) => Object.fromEntries(cab.map((k, j) => [k, l[j] ?? ""])));
}

const EMPRESAS = {
  Anthropic: (o) => o === "Anthropic",
  Google: (o) => o.split(",").some((p) => p.trim().startsWith("Google")),
  OpenAI: (o) => o === "OpenAI",
};

const arred = (v) => Math.round(v * 10) / 10;
// Diferença calculada em centésimos (os valores do CSV têm duas casas), para 14,05 virar 14,1
// e não 14,0 por erro de ponto flutuante.
const dif = (a, b) => Math.round((Math.round(a * 100) - Math.round(b * 100)) / 10) / 10;

async function main() {
  const caminho = process.argv[2];
  const texto = caminho ? await readFile(caminho, "utf8") : await (await fetch(FONTE)).text();
  const modelos = lerCsv(texto)
    // Só acesso público: "Unreleased" fica fora (ex.: modelos restritos a parceiros).
    .filter((r) => r["Model accessibility"] !== "Unreleased" && r.eci && r.date)
    .map((r) => ({
      nome: r["Display name"] || r.Model,
      eci: Number(r.eci), lo: Number(r.eci_ci_low), hi: Number(r.eci_ci_high),
      data: r.date.slice(0, 10), org: r.Organization, aberto: r["Accessibility group"] === "Open weights",
    }))
    .filter((m) => m.data <= CORTE);

  const melhor = (lista) => lista.reduce((a, b) => (b.eci > a.eci ? b : a));
  const ate = (d, f = () => true) => modelos.filter((m) => m.data <= d && f(m));
  const enxuto = ({ nome, eci, lo, hi, data }) => ({ nome, eci: arred(eci), lo: arred(lo), hi: arred(hi), data });

  // Escada de cada empresa: o melhor em 1º de janeiro e cada recorde da empresa no ano.
  const escadas = Object.entries(EMPRESAS).map(([empresa, ehDela]) => {
    const dela = modelos.filter((m) => ehDela(m.org)).sort((a, b) => a.data.localeCompare(b.data) || a.eci - b.eci);
    const abriu = melhor(dela.filter((m) => m.data <= INICIO));
    const degraus = [abriu];
    for (const m of dela) if (m.data > INICIO && m.eci > degraus.at(-1).eci) degraus.push(m);
    const fecha = degraus.at(-1);
    return { empresa, abriu: enxuto(abriu), fecha: enxuto(fecha), ganho: dif(fecha.eci, abriu.eci), degraus: degraus.map(enxuto) };
  }).sort((a, b) => b.ganho - a.ganho);

  const topoJan = melhor(ate(INICIO, (m) => !m.aberto));
  const topoHoje = melhor(ate(CORTE, (m) => !m.aberto));
  const abertoJan = melhor(ate(INICIO, (m) => m.aberto));
  const abertoHoje = melhor(ate(CORTE, (m) => m.aberto));
  const achar = (nome) => enxuto(modelos.find((m) => m.nome === nome));
  // Cenas 2 e 5: recordes do melhor fechado e do melhor aberto no ano, com a empresa de cada um.
  const recordes = (f) => {
    const lista = modelos.filter(f).sort((a, b) => a.data.localeCompare(b.data) || a.eci - b.eci);
    const r = [melhor(lista.filter((m) => m.data <= INICIO))];
    for (const m of lista) if (m.data > INICIO && m.eci > r.at(-1).eci) r.push(m);
    return r.map((m) => ({ ...enxuto(m), org: m.org }));
  };

  const dados = {
    fonte: "Epoch AI, Epoch Capabilities Index (ECI), CC BY",
    url: FONTE,
    corte: CORTE,
    gerado: new Date().toISOString(),
    fronteira: { jan: enxuto(topoJan), hoje: enxuto(topoHoje), ganho: dif(topoHoje.eci, topoJan.eci) },
    escadas,
    curvas: { fechado: recordes((m) => !m.aberto), aberto: recordes((m) => m.aberto) },
    abertos: {
      jan: enxuto(abertoJan), hoje: enxuto(abertoHoje),
      distanciaJan: dif(topoJan.eci, abertoJan.eci), distanciaHoje: dif(topoHoje.eci, abertoHoje.eci),
    },
    // Cena 4: o Qwen4-35B-A3B ainda não tem nota no ECI (04/12/2026); estes são o Opus 4.5 e os
    // abertos que já estavam na faixa dele. Quando o Qwen4 entrar no CSV, ele aparece aqui.
    cena4: {
      opus45: achar("Claude Opus 4.5"),
      qwen38_27b: achar("Qwen 3.8 27B"),
      inkling2mini: achar("Inkling 2 Mini"),
      qwen4: modelos.find((m) => /^Qwen4-35B/i.test(m.nome)) ? enxuto(modelos.find((m) => /^Qwen4-35B/i.test(m.nome))) : null,
    },
  };

  // ─── Retrospectiva do site (versão de 05/12/2026) ───
  // Com que modelo cada laboratório de fronteira abriu e com qual fecha o ano: o melhor modelo da
  // empresa com nota na Epoch até 1º de janeiro e até o corte. `aberto`: pesos abertos.
  const LABS = {
    OpenAI: (o) => o === "OpenAI", Anthropic: (o) => o === "Anthropic",
    Google: (o) => o.split(",").some((p) => p.trim().startsWith("Google")), xAI: (o) => o === "xAI",
    Meta: (o) => o === "Meta AI", DeepSeek: (o) => o === "DeepSeek", Alibaba: (o) => o === "Alibaba",
    "Moonshot AI": (o) => o === "Moonshot", "Zhipu AI": (o) => o.startsWith("Z.ai"),
  };
  const comAcesso = ({ aberto, ...m }) => ({ ...enxuto(m), aberto });
  dados.labs = Object.entries(LABS).map(([empresa, ehDela]) => {
    const dela = modelos.filter((m) => ehDela(m.org));
    const abriu = melhor(dela.filter((m) => m.data <= INICIO));
    const fecha = melhor(dela);
    return { empresa, abriu: comAcesso(abriu), fecha: comAcesso(fecha), ganho: dif(fecha.eci, abriu.eci) };
  }).sort((a, b) => b.fecha.eci - a.fecha.eci);
  // Versão nova da régua lançada depois do melhor modelo com nota e que a Epoch ainda não avaliou
  // (ex.: GLM-5.4, 23/11/2026). A tela mostra o nome dela ao lado, para o leitor não achar que a
  // empresa parou no modelo com nota. Versão que já tem nota, mesmo menor (ex.: Grok 4.7), não entra.
  const normal = (n) => n.toLowerCase().replace(/[\s\-_.]/g, "");
  const comNota = new Set(lerCsv(texto).map((r) => normal(r["Display name"] || r.Model)));
  const lanc = JSON.parse(await readFile(new URL("../public/data/retro-2026-lancamentos.json", import.meta.url), "utf8"));
  for (const l of dados.labs) {
    const depois = lanc.fronteira.versoes2026.filter((v) => v.c === l.empresa && v.d > l.fecha.data && v.d <= CORTE);
    const semNota = depois.filter((v) => ![...comNota].some((n) => n.startsWith(normal(v.m)))).at(-1);
    if (semNota) l.semNota = { nome: semNota.m, data: semNota.d };
  }
  // Quem teve o melhor modelo (nota mais alta entre os de acesso público) em cada trecho do ano.
  // Abertos entram na conta, mas nenhum chegou à frente.
  const todos = recordes(() => true);
  const lideranca = [];
  for (const r of todos) {
    const de = r.data < INICIO ? INICIO : r.data;
    if (lideranca.at(-1)?.org !== r.org) lideranca.push({ org: r.org, de, modelos: [] });
    lideranca.at(-1).modelos.push(r.nome);
  }
  lideranca.forEach((p, i) => { p.ate = lideranca[i + 1]?.de ?? CORTE; });
  dados.lideranca = lideranca;
  // As três primeiras hoje, cada uma com o seu melhor modelo.
  dados.frenteHoje = ["Anthropic", "Google", "OpenAI"].map((empresa) => ({ empresa, ...enxuto(melhor(modelos.filter((m) => LABS[empresa](m.org)))) }))
    .sort((a, b) => b.eci - a.eci);
  // O Claude mais barato (Haiku) de janeiro e de hoje, contra o melhor modelo de janeiro.
  dados.economico = { haikuJan: achar("Claude Haiku 4.5"), haikuHoje: achar("Claude Haiku 5.5"), melhorJan: enxuto(topoJan) };
  // Abertos e pequenos na faixa do Opus 4.5 (o melhor da Anthropic em 1º de janeiro), e o melhor
  // aberto de janeiro, para a comparação de tamanho. Parâmetros: fichas dos modelos (ver o doc).
  dados.abertoPequeno = {
    opus45: achar("Claude Opus 4.5"),
    qwen38_27b: { ...achar("Qwen 3.8 27B"), bilhoes: 27 },
    inkling2mini: { ...achar("Inkling 2 Mini"), bilhoes: 26.4 },
    melhorAbertoJan: { ...enxuto(abertoJan), bilhoes: 671 },
  };
  // País de quem teve o melhor aberto em cada recorde do ano.
  dados.abertosPaises = [...new Set(dados.curvas.aberto.map((r) => modelos.find((m) => m.nome === r.nome)?.org))];
  dados.gpt4 = achar("GPT-4 (Mar 2023)");

  // Números que o roteiro usa. Se algum mudar, o roteiro tem de mudar junto.
  const esperado = {
    "fronteira jan (GPT-5.2 Pro)": [dados.fronteira.jan.nome + " " + dados.fronteira.jan.eci, "GPT-5.2 Pro 157.3"],
    "fronteira hoje (Fable 5.2)": [dados.fronteira.hoje.nome + " " + dados.fronteira.hoje.eci, "Claude Fable 5.2 172.9"],
    "ganho da fronteira": [dados.fronteira.ganho, 15.5],
    ...Object.fromEntries(escadas.map((e) => [`ganho ${e.empresa}`, [e.ganho, { Anthropic: 21.2, Google: 18.6, OpenAI: 14.1 }[e.empresa]]])),
    "distância jan": [dados.abertos.distanciaJan, 11.1],
    "distância hoje": [dados.abertos.distanciaHoje, 12],
    "Opus 4.5": [dados.cena4.opus45.eci, 151.7],
    "Qwen 3.8 27B": [dados.cena4.qwen38_27b.eci, 152.6],
  };
  const mudou = Object.entries(esperado).filter(([, [v, e]]) => String(v) !== String(e));

  await mkdir(new URL(".", SAIDA), { recursive: true });
  await writeFile(SAIDA, JSON.stringify(dados, null, 2) + "\n");
  console.log(`Gravado ${SAIDA.pathname} (corte ${CORTE}, ${modelos.length} modelos).`);
  for (const e of escadas) console.log(`  ${e.empresa}: ${e.degraus.map((d) => `${d.nome} ${d.eci}`).join(" → ")}`);
  for (const [k, c] of Object.entries(dados.curvas)) console.log(`  ${k}: ${c.map((d) => `${d.nome} (${d.org}) ${d.eci}`).join(" → ")}`);
  if (dados.cena4.qwen4) console.log(`  AVISO: o Qwen4-35B já tem nota no ECI (${dados.cena4.qwen4.eci}). Refazer a cena 4 com a comparação direta.`);
  if (mudou.length) {
    console.log("ATENÇÃO: números do roteiro mudaram:");
    for (const [k, [v, e]] of mudou) console.log(`  ${k}: roteiro ${e}, ECI agora ${v}`);
    process.exitCode = 1;
  } else console.log("Todos os números do roteiro conferem.");
}

main();
