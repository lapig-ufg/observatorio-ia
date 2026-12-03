import assert from "node:assert/strict";
import test from "node:test";
import { ranking_preferencia } from "../src/panorama/guia/motor/motor.mjs";

/* Base mínima: três famílias com LMArena e uma sem. A ferramenta tem de trazer quem lidera
   na categoria (não um par escolhido a esmo), marcar empate pela margem de erro e avisar
   quando o 1º desta página não é o 1º do ranking completo. */
function base({ topoPosicao = 1 } = {}) {
  const arena = (nota, min, max, posicao) => ({ nota, min, max, posicao, total: 400, votos: 1000 });
  const familia = (id, nome, empresa) => ({ id, nome, empresa, variantes: [{ esforco: "high", notas: { intelligence: 60 }, custo: 2.5, tempo: 40 }] });
  return {
    familias: [familia("carbon", "Gemini Carbon", "Google"), familia("opus", "Claude Opus", "Anthropic"), familia("astra", "GPT Astra", "OpenAI"), familia("sem", "Sem Arena", "X")],
    fontesInfo: { lmarena: { id: "lmarena", mede: "preferência" } },
    fontes: {
      info: { lmarena: { mede: "preferência" } },
      familias: new Map([
        ["carbon", { lmarena: [{ esforco: "high", geral: arena(1530, 1520, 1540, topoPosicao), categorias: { creative_writing: arena(1535, 1525, 1545, topoPosicao) } }] }],
        ["opus", { lmarena: [{ esforco: "high", geral: arena(1510, 1500, 1520, 4), categorias: { creative_writing: arena(1532, 1522, 1542, 2) } }] }],
        ["astra", { lmarena: [{ esforco: "high", geral: arena(1420, 1410, 1430, 70), categorias: { creative_writing: arena(1421, 1411, 1431, 73) } }] }],
        ["sem", { lmarena: [] }],
      ]),
    },
  };
}

test("ranking_preferencia traz os líderes da categoria, com empate pela margem", () => {
  const r = ranking_preferencia(base(), { categoria: "Escrita", limite: 3 });
  assert.equal(r.ok, true);
  assert.deepEqual(r.lideres.map((l) => l.modelo), ["carbon", "opus", "astra"]);
  assert.deepEqual(r.empate_tecnico, ["Gemini Carbon", "Claude Opus"], "as margens de Carbon e Opus se cruzam; a do Astra não");
  assert.equal(r.lideres[0].aa.custo_txt.startsWith("US$"), true, "custo da AA no mesmo esforço");
  assert.equal(r.ver.cartao, "comparar_fontes");
  assert.ok(!r.frases.join(" ").includes("não está nesta página"));
});

test("ranking_preferencia avisa quando o 1º daqui não é o 1º do ranking completo", () => {
  const r = ranking_preferencia(base({ topoPosicao: 3 }), { categoria: "escrita" });
  assert.match(r.frases.join(" "), /3º no ranking completo; quem vem antes não está nesta página/);
});

test("ranking_preferencia recusa categoria desconhecida", () => {
  assert.equal(ranking_preferencia(base(), { categoria: "culinária" }).ok, false);
});

test("ranking_teste acha o teste do Epoch por tema e avisa quando poucos modelos foram medidos", async () => {
  const { ranking_teste } = await import("../src/panorama/guia/motor/motor.mjs");
  const b = base();
  b.fontesInfo.epoch = { id: "epoch", mede: "testes" };
  const t = (nota) => ({ esforco: "high", testes: [{ chave: "simpleqa_verified", nome: "SimpleQA Verified", nota }] });
  const notas = { carbon: 77.7, opus: 94, astra: 78.5 };
  for (const [id, nota] of Object.entries(notas)) b.fontes.familias.get(id).epoch = t(nota);
  const r = ranking_teste(b, { teste: "qual alucina menos" });
  assert.equal(r.chave, "simpleqa_verified");
  assert.deepEqual(r.lideres.map((l) => [l.modelo, l.atras_do_1o]), [["opus", 0], ["astra", 15.5], ["carbon", 16.3]]);
  assert.equal(r.poucos_modelos, true);
  assert.match(r.frases.join(" "), /não serve para dizer quem lidera/);
  assert.ok(ranking_teste(b, { teste: "" }).testes.length, "sem teste, lista os disponíveis");
});
