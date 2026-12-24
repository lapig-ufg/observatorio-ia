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

test("TempCNN demonstrates per-channel weights, MSE updates and saved snapshots", () => {
  assert.match(read("index.html"), /filtros\.js[\s\S]*aula\.js[\s\S]*gloss\.js/);
  const demo=vm.runInNewContext(["parametros.js", "motor.js", "filtros.js"].map(read).join("\n")+
    "\n;({toyStart,trainingStep,savedKernel,S,M})");
  let w=demo.toyStart().w;
  for (let i=0;i<60;i++){
    const {loss,next}=demo.trainingStep(w);
    assert.ok(demo.trainingStep(next).loss < loss);
    w=next;
  }
  assert.ok(Math.abs(w[1]-1)<0.001 && Math.abs(w[0]+0.5)<0.001 && Math.abs(w[2]+0.5)<0.001);
  for(const [h,head] of demo.M.heads.entries()){
    for(const [layer,b] of head.entries()){
      assert.equal(b.kernel.length,3+2*h);
      assert.equal(b.kernel[0].length,layer ? 16 : 1);
      assert.equal(b.kernel[0][0].length,16);
    }
    for(let f=0;f<16;f++)for(let i=0;i<demo.S.fotos.length;i++){
      const w=demo.savedKernel(i,h,f);
      assert.equal(w.length,3+2*h);
      assert.ok(w.every(Number.isFinite));
    }
  }
  assert.equal(demo.savedKernel(0,0,14)[1],-0.19915);
  assert.equal(demo.savedKernel(5,0,14)[1],-0.08428);
});
