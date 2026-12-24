import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const read = name => readFileSync(new URL("../dist/tempcnn/" + name, import.meta.url), "utf8");
const model = vm.runInNewContext(read("parametros.js") + "\n" + read("motor.js") +
  "\n;({run, examples, M, S, matrix, reconstruct, softmax})");

test("TempCNN assets and local links are present", () => {
  const page = read("index.html");
  for (const [, asset] of page.matchAll(/<script src="([^"]+)"/g)) assert.ok(read(asset).length > 0);
  assert.ok(page.includes('href="../"'));
  assert.ok(read("campo.webp").startsWith("RIFF"));
});

test("one pixel, three branches, by-month flattening and four scores", () => {
  const { run, examples, M } = model;
  const a = run(examples[0]), b = run(examples[1]);
  assert.equal(a.z.length, 13);
  assert.equal(a.first.length, 3);
  assert.equal(a.latent.length, 13);
  assert.ok(a.latent.every(row => row.length === 48));
  assert.equal(a.hidden.length, 32);
  assert.equal(a.logits.length, 4);
  assert.ok(Math.abs(a.prob[2] - 0.9341349768168655) < 1e-10);
  assert.ok(Math.abs(b.prob[0] - 0.7230031409493008) < 1e-10);
  const changed = examples[0].slice();
  changed[7] = 0.55;
  assert.ok(Math.abs(run(changed).prob[0] - 0.7521249904592241) < 1e-10);
  assert.equal(run(M.exemplos[15]), null);
  assert.ok(Math.abs(run(M.exemplos[9]).series[4] - (0.64 - 0.11 / 3)) < 1e-10);
  for (const y of M.exemplos.slice(0, 15)) {
    assert.ok(Math.abs(run(y).prob.reduce((a,b)=>a+b) - 1) < 1e-12);
  }
  assert.equal(model.softmax([999,999,999,999])[0], 0.25);
});

test("pretraining uses its own parameters and test totals use the slide matrix", () => {
  const { S, M, reconstruct, examples, matrix } = model;
  assert.notEqual(S.scaler.media[0], M.mean[0]);
  for (const y of examples) for (const [i] of S.fotos.entries()) {
    const { curve, mse } = reconstruct(y,i);
    assert.equal(curve.length, 13);
    assert.ok(Number.isFinite(mse));
  }
  assert.equal(matrix.flat().reduce((a,b)=>a+b), 846);
  assert.equal(matrix.reduce((a,row,i)=>a+row[i],0), 663);
  assert.equal(matrix.reduce((a,row)=>a+row[2],0), 315);
  assert.equal(matrix[2].reduce((a,b)=>a+b),364);
});
