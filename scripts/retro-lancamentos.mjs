// Conta os lançamentos da régua do Panorama (aba Lancamentos) de 1º de janeiro a 4 de dezembro
// de 2025 e de 2026, para as cenas de lançamentos da Retrospectiva. Grava public/data/retro-2026-lancamentos.json.
// Conta marcos (publicado) e secundários: é o que a régua ampliada mostra. "restrito" (sem acesso público) fica fora.
// Também grava a régua de 2026 ponto a ponto (data, ecossistema, empresa, cor, marco), para a cena que
// desenha todos os lançamentos do ano. Ecossistema e cor seguem a mesma regra da linha do tempo do site
// (`companyEcosystem` e `companyColor` em src/panoramaData.ts, com o data.js do Panorama).
// E grava as versões novas da linha principal dos 9 laboratórios de fronteira nos dois anos (tipo
// `versao` na tabela de níveis da revisão de 04/12/2026, no repositório da régua: METODO.md, seções 3 e 4),
// com a data da régua.
// Uso: node scripts/retro-lancamentos.mjs [--arquivo dump-gviz.js] [--datajs data.js] [--niveis niveis-decisoes.tsv]
import { readFile, writeFile } from "node:fs/promises";
import { canonicalCompany, companyColor, companyEcosystem, panoramaConfigFromDataJs, PANORAMA_SITE } from "../src/panoramaData.ts";

// Grupo fixo da edição 2026: os 9 laboratórios de fronteira da comparação 2025 × 2026 (METODO.md da
// régua, seção 3). Fica aqui, e não importado da régua, para que uma mudança na camada do site não
// altere uma comparação já publicada quando este arquivo for regerado.
const FRONTIER_LABS = ["OpenAI", "Anthropic", "Google", "xAI", "Meta", "DeepSeek", "Alibaba", "Moonshot AI", "Zhipu AI"];
const PLANILHA = "1RsaiSCZBTUB4XTSj_mVbNgsLSHpky7wsjKltZboDaPA";
const URL = `https://docs.google.com/spreadsheets/d/${PLANILHA}/gviz/tq?sheet=Lancamentos&tqx=responseHandler:cb`;
const CORTE = "12-04";
const CONTA = new Set(["publicado", "secundario"]);

const arg = (nome) => { const i = process.argv.indexOf(nome); return i > 0 ? process.argv[i + 1] : ""; };
const bruto = arg("--arquivo") ? await readFile(arg("--arquivo"), "utf8") : await (await fetch(URL)).text();
const datajs = arg("--datajs") ? await readFile(arg("--datajs"), "utf8") : await (await fetch(PANORAMA_SITE + "assets/data.js")).text();
const config = panoramaConfigFromDataJs(datajs);
const NIVEIS = arg("--niveis") || "C:/Users/amara/OneDrive/Documentos/Antigravity/Regua/panorama-llms/panorama-llms-github/automation/revisao/2026-12-04-niveis-decisoes.tsv";
const niveis = (await readFile(NIVEIS, "utf8")).split(/\r?\n/).slice(1).filter(Boolean).map((l) => l.split("\t"));
const json = JSON.parse(bruto.slice(bruto.indexOf("cb(") + 3, bruto.lastIndexOf(")")));
const cols = json.table.cols.map((c) => c.label);
// A data vem como "Date(2026,0,15)" em v; o texto formatado (f) varia de linha para linha.
const iso = (v) => {
  const m = /Date\((\d+),(\d+),(\d+)/.exec(String(v));
  return m ? `${m[1]}-${String(+m[2] + 1).padStart(2, "0")}-${m[3].padStart(2, "0")}` : String(v ?? "");
};
const linhas = json.table.rows.map((r) =>
  Object.fromEntries(cols.map((c, k) => [c, c === "data" ? iso(r.c[k]?.v) : r.c[k]?.f ?? r.c[k]?.v ?? null])));

const ECO = { "ECOSSISTEMA NORTE-AMERICANO": "na", "ECOSSISTEMA CHINÊS": "cn", "OUTROS PAÍSES": "out" };
const eco = (l) => ECO[companyEcosystem(String(l.empresa || ""), config, String(l.grupo || ""))];

// Cores muito escuras (xAI é preta) somem no fundo do vídeo: clareia até um mínimo de luminância.
function corVisivel(hex) {
  const n = parseInt(hex.slice(1), 16);
  let [r, g, b] = [n >> 16, (n >> 8) & 255, n & 255];
  const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  if (lum < 0.42) {
    const f = (0.42 - lum) / (1 - lum);
    [r, g, b] = [r, g, b].map((c) => Math.round(c + (255 - c) * f));
  }
  return "#" + [r, g, b].map((c) => c.toString(16).padStart(2, "0")).join("");
}

const saida = { contadoEm: "", criterio: "marcos e secundários com acesso público, 1º jan. a 4 dez." };
for (const ano of [2025, 2026]) {
  const doAno = linhas.filter((l) => CONTA.has(l.status) && l.data >= `${ano}-01-01` && l.data <= `${ano}-${CORTE}`);
  const porStatus = {}, porCategoria = {}, porEcossistema = { na: 0, cn: 0, out: 0 }, porEmpresa = {};
  for (const l of doAno) {
    porStatus[l.status] = (porStatus[l.status] || 0) + 1;
    porCategoria[l.categoria] = (porCategoria[l.categoria] || 0) + 1;
    porEcossistema[eco(l)]++;
    const empresa = canonicalCompany(l.empresa, config);
    porEmpresa[empresa] = (porEmpresa[empresa] || 0) + 1;
  }
  const empresasMais = Object.entries(porEmpresa).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([nome, n]) => ({ nome, n }));
  saida[`ano${ano}`] = doAno.length;
  saida[`detalhe${ano}`] = { porStatus, porCategoria, porEcossistema, empresasMais, empresas: Object.keys(porEmpresa).length };
  if (ano === 2026) {
    // Um ponto por lançamento, em ordem de data. `m`: marco (publicado), o resto é secundário.
    saida.regua2026 = doAno
      .sort((a, b) => a.data.localeCompare(b.data))
      .map((l) => ({ d: l.data, e: eco(l), c: canonicalCompany(l.empresa, config), cor: corVisivel(companyColor(l.empresa, config)), m: l.status === "publicado" ? 1 : 0 }));
  }
}
// Versões novas dos 9 laboratórios de fronteira, com a data da régua (a mesma janela de 1º jan. a 4 dez.).
const versoes = { 2025: [], 2026: [] };
for (const [empresa, modelo, tipo] of niveis) {
  if (tipo !== "versao" || !FRONTIER_LABS.includes(empresa)) continue;
  const achadas = linhas.filter((l) => l.empresa === empresa && l.modelo === modelo && CONTA.has(l.status));
  if (achadas.length !== 1) throw new Error(`Versão sem linha única na régua: ${empresa} ${modelo} (${achadas.length})`);
  const { data } = achadas[0];
  const ano = data.slice(0, 4);
  if (versoes[ano] && data.slice(5) <= CORTE) versoes[ano].push({ d: data, c: empresa, m: modelo });
}
for (const lista of Object.values(versoes)) lista.sort((a, b) => a.d.localeCompare(b.d));
saida.fronteira = {
  fonte: "revisão da régua de 04/12/2026, com o ajuste de 05/12/2026 (DeepSeek-R1 pela N6); METODO.md, seções 3, 4 e 10",
  labs: FRONTIER_LABS.map((nome) => ({ nome, cor: corVisivel(companyColor(nome, config)), eco: eco({ empresa: nome, grupo: "" }) })),
  versoes2025: versoes[2025], versoes2026: versoes[2026],
  // Ganho mediano dos recordes próprios na ECI (> 1 ponto), 9 labs: METODO.md, seção 4 (metricas.py).
  ganhoMediano: { ano2025: 3.9, ano2026: 2.9 },
};
// Data da contagem (AAAA-MM-DD, horário de Brasília); a cena escreve no idioma da página.
saida.contadoEm = new Date().toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" });
await writeFile(new globalThis.URL("../public/data/retro-2026-lancamentos.json", import.meta.url), JSON.stringify(saida, null, 1) + "\n");
const { regua2026, fronteira, ...resumo } = saida;
console.log(JSON.stringify(resumo, null, 2), `\n${regua2026.length} pontos na régua de 2026`);
console.log(`Versões novas, 9 labs: ${fronteira.versoes2025.length} em 2025, ${fronteira.versoes2026.length} em 2026`);
for (const l of fronteira.labs) console.log(`  ${l.nome}: ${fronteira.versoes2025.filter((v) => v.c === l.nome).length} → ${fronteira.versoes2026.filter((v) => v.c === l.nome).length}`);
