// Congela os números da cena dos testes da Retrospectiva 2026: em cada teste, a melhor nota entre os
// modelos com acesso público lançados até 31/12/2025 (o que havia em 1º de janeiro) e até 4/12/2026.
// Fonte: Epoch AI, Capabilities & benchmarking (CC BY), https://epoch.ai/data/benchmark_data.zip.
// Uso: node scripts/retro-testes.mjs [pasta/com/os/csv]
// Sem pasta, baixa o zip e extrai com `tar` numa pasta temporária. Grava public/data/retro-2026-testes.json.
import { mkdtemp, readFile, writeFile } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import path from "node:path";

const FONTE = "https://epoch.ai/data/benchmark_data.zip";
const CORTE = "2026-12-04";
const JANEIRO = "2025-12-31";
// Sem acesso público (restrito, pré-lançamento ou sistema fechado de pesquisa): fora da comparação.
const RESTRITO = /mythos|pre-release|co-mathematician/i;

// Os quatro testes da cena, na ordem da tela. `ehPorcentagem`: a nota é fração de acertos.
const TESTES = [
  { arquivo: "frontiermath_tier_4_v2.csv", chave: "frontiermath4", nome: "FrontierMath, nível 4" },
  { arquivo: "arc_agi_2_external.csv", chave: "arcagi2", nome: "ARC-AGI-2" },
  { arquivo: "chess_puzzles.csv", chave: "xadrez", nome: "Chess Puzzles" },
  { arquivo: "rli_external.csv", chave: "rli", nome: "Remote Labor Index" },
];

// Nome de tela a partir da versão da Epoch ("claude-fable-5-2_max" → "Claude Fable 5.2").
const NOMES = {
  "claude-fable-5-2": "Claude Fable 5.2", "claude-opus-4-5-20251101": "Claude Opus 4.5", "gpt-6.2-astra": "GPT-6.2 Astra",
  "gpt-6.1-sol": "GPT-6.1 Sol", "gpt-5.2-pro-2025-12-11": "GPT-5.2 Pro", "gpt-5.2-2025-12-11": "GPT-5.2",
  "gemini-4-neon": "Gemini 4 Neon", "gemini-3-pro-preview": "Gemini 3 Pro",
};
function nomeDe(versao) {
  const base = versao.replace(/_[a-z]+$/, "");
  if (!NOMES[base]) throw new Error(`Modelo sem nome de tela: ${versao}. Acrescente em NOMES.`);
  return NOMES[base];
}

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

let pasta = process.argv[2];
if (!pasta) {
  pasta = await mkdtemp(path.join(tmpdir(), "epoch-"));
  const zip = path.join(pasta, "benchmark_data.zip");
  await writeFile(zip, Buffer.from(await (await fetch(FONTE)).arrayBuffer()));
  if (spawnSync("tar", ["-xf", zip, "-C", pasta], { stdio: "inherit" }).status !== 0) throw new Error("tar não extraiu o zip da Epoch.");
}

const meta = lerCsv(await readFile(path.join(pasta, "benchmark_metadata.csv"), "utf8"));
const saida = { fonte: "Epoch AI, Capabilities & benchmarking, CC BY", url: FONTE, corte: CORTE, gerado: new Date().toISOString(), testes: [] };
for (const teste of TESTES) {
  const m = meta.find((r) => r.source_file === teste.arquivo);
  if (!m) throw new Error(`${teste.arquivo} não está em benchmark_metadata.csv`);
  const linhas = lerCsv(await readFile(path.join(pasta, teste.arquivo), "utf8"))
    .map((r) => ({ versao: r["Model version"], data: r["Release date"], nota: Number.parseFloat(r[m.score_column]) }))
    .filter((r) => /^\d{4}-\d{2}-\d{2}$/.test(r.data) && r.data <= CORTE && Number.isFinite(r.nota) && !RESTRITO.test(r.versao));
  const melhor = (ate) => {
    const lista = linhas.filter((r) => r.data <= ate);
    const topo = Math.max(...lista.map((r) => r.nota));
    // Empates (mesma nota) entram todos, sem repetir o modelo em variantes de esforço diferentes.
    const nomes = [...new Set(lista.filter((r) => r.nota === topo).sort((a, b) => a.data.localeCompare(b.data)).map((r) => nomeDe(r.versao)))];
    return { nota: Math.round(topo * 1000) / 10, modelos: nomes };
  };
  saida.testes.push({ chave: teste.chave, nome: teste.nome, acaso: Math.round(Number(m.random_baseline) * 1000) / 10, jan: melhor(JANEIRO), hoje: melhor(CORTE) });
}
await writeFile(new URL("../public/data/retro-2026-testes.json", import.meta.url), JSON.stringify(saida, null, 2) + "\n");
for (const t of saida.testes) console.log(`${t.nome}: ${t.jan.nota}% (${t.jan.modelos.join(", ")}) → ${t.hoje.nota}% (${t.hoje.modelos.join(", ")}); acaso ${t.acaso}%`);
