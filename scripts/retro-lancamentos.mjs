// Conta os lançamentos da régua do Panorama (aba Lancamentos) de 1º de janeiro a 4 de dezembro
// de 2025 e de 2026, para a cena da quantidade da Retrospectiva. Grava public/data/retro-2026-lancamentos.json.
// Conta marcos (publicado) e secundários: é o que a régua ampliada mostra. "restrito" (sem acesso público) fica fora.
// Uso: node scripts/retro-lancamentos.mjs [--arquivo dump-gviz.js]
import { readFile, writeFile } from "node:fs/promises";

const PLANILHA = "1RsaiSCZBTUB4XTSj_mVbNgsLSHpky7wsjKltZboDaPA";
const URL = `https://docs.google.com/spreadsheets/d/${PLANILHA}/gviz/tq?sheet=Lancamentos&tqx=responseHandler:cb`;
const CORTE = "12-04";
const CONTA = new Set(["publicado", "secundario"]);

const i = process.argv.indexOf("--arquivo");
const bruto = i > 0 ? await readFile(process.argv[i + 1], "utf8") : await (await fetch(URL)).text();
const json = JSON.parse(bruto.slice(bruto.indexOf("cb(") + 3, bruto.lastIndexOf(")")));
const cols = json.table.cols.map((c) => c.label);
// A data vem como "Date(2026,0,15)" em v; o texto formatado (f) varia de linha para linha.
const iso = (v) => {
  const m = /Date\((\d+),(\d+),(\d+)/.exec(String(v));
  return m ? `${m[1]}-${String(+m[2] + 1).padStart(2, "0")}-${m[3].padStart(2, "0")}` : String(v ?? "");
};
const linhas = json.table.rows.map((r) =>
  Object.fromEntries(cols.map((c, k) => [c, c === "data" ? iso(r.c[k]?.v) : r.c[k]?.f ?? r.c[k]?.v ?? null])));

const saida = { contadoEm: "", criterio: "marcos e secundários com acesso público, 1º jan. a 4 dez." };
for (const ano of [2025, 2026]) {
  const doAno = linhas.filter((l) => CONTA.has(l.status) && l.data >= `${ano}-01-01` && l.data <= `${ano}-${CORTE}`);
  const porStatus = {}, porCategoria = {};
  for (const l of doAno) {
    porStatus[l.status] = (porStatus[l.status] || 0) + 1;
    porCategoria[l.categoria] = (porCategoria[l.categoria] || 0) + 1;
  }
  saida[`ano${ano}`] = doAno.length;
  saida[`detalhe${ano}`] = { porStatus, porCategoria, empresas: new Set(doAno.map((l) => l.empresa)).size };
}
// Data da contagem (AAAA-MM-DD, horário de Brasília); a cena escreve no idioma da página.
saida.contadoEm = new Date().toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" });
await writeFile(new globalThis.URL("../public/data/retro-2026-lancamentos.json", import.meta.url), JSON.stringify(saida, null, 2) + "\n");
console.log(JSON.stringify(saida, null, 2));
