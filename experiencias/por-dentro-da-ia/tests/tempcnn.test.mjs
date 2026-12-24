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

const backprop = vm.runInNewContext(["parametros.js","motor.js","gradiente.js"].map(read).join("\n")+
 "\n;({S,examples,forwardPixel,reversePixel,tracePaths,weightTerms,reconstruct,newRun,adamStep})");
test("pretraining trace preserves all saved reconstructions and gradients sum across 13 outputs",()=>{
 const {S,examples,forwardPixel,reversePixel,reconstruct}=backprop;
 for(const y of examples)for(const [e,photo] of S.fotos.entries()){
  const t=forwardPixel(y,photo.blocos);
  const original=reconstruct(y,e);
  assert.ok(Math.abs(t.mse-original.mse)<1e-12);
  assert.ok(t.curve.every((v,j)=>Math.abs(v-original.curve[j])<1e-12));
  const g=reversePixel(t),parts=y.map((_,j)=>reversePixel(t,j));
  for(let j=0;j<13;j++){
    const path=backprop.tracePaths(t,j);
    assert.ok(Math.abs(path.total-parts[j][0].grad[30])<1e-10);
  }
  for(const [i,a] of g.entries())for(const [q,v] of a.grad.entries()){
   const total=parts.reduce((s,p)=>s+p[i].grad[q],0);
   assert.ok(Math.abs(v-total)<1e-11);
  }
 }
});
test("central differences check all eight convolution layers and every output filter",()=>{
 const {examples,forwardPixel,reversePixel,newRun,weightTerms}=backprop;
 for (const e of [0,5]){
  const {trace,blocks,y}=newRun(examples[0],e);
  const g=reversePixel(trace),eps=1e-6;
  for(const [i,b] of blocks.entries()){
   const [k,c,n]=b.forma;
   for(let f=0;f<n;f++){
    let q=f;
    for(let a=f;a<k*c*n;a+=n)if(Math.abs(g[i].grad[a])>Math.abs(g[i].grad[q]))q=a;
    const original=b.w[q];
    b.w[q]=original+eps;
    const plus=forwardPixel(y,blocks).mse;
    b.w[q]=original-eps;
    const minus=forwardPixel(y,blocks).mse;
    b.w[q]=original;
    const approx=(plus-minus)/(2*eps);
    assert.ok(Math.abs(g[i].grad[q]-approx)<1e-7,JSON.stringify({i,f,q,approx,analytic:g[i].grad[q]}));
    assert.ok(Math.abs(weightTerms(trace,g,i,q).reduce((s,v)=>s+v,0)-approx)<1e-7);
   }
  }
 }
});
test("one-pixel Adam starts fresh, leaves snapshots intact and uses the full loss",()=>{
 const {S,examples,newRun,reversePixel,adamStep}=backprop;
 const run=newRun(examples[0],0);
 assert.ok(reversePixel(run.trace,4)[0].grad[30]>0);
 assert.ok(reversePixel(run.trace)[0].grad[30]<0);
 adamStep(run);
 assert.ok(Math.abs(run.trace.mse-.7470184878141526)<1e-12);
 assert.equal(run.blocks.reduce((a,b)=>a+b.w.length,0),6432);
 assert.equal(run.blocks.reduce((s,b,i)=>s+b.w.filter((v,q)=>v!==S.fotos[0].blocos[i].w[q]).length,0),5416);
 assert.equal(S.fotos[0].blocos[0].w[30],-.19915);
 assert.equal(newRun(examples[0],0).t,0);
});

const film=vm.runInNewContext(["parametros.js","motor.js","colunas.js","cinema.js","rede.js"].map(read).join("\n")+
  "\n;({monthlyStats,practiceRows,convTrace,denseTrace})");

test("standardization uses each month across pixels, with population variance",()=>{
 const {monthlyStats,practiceRows}=film;
 const a=monthlyStats(practiceRows);
 assert.equal(a.length,13);
 assert.ok(Math.abs(a[5].mean-.5)<1e-12);
 assert.ok(Math.abs(a[5].sd-Math.sqrt(.02))<1e-12);
 for(const {z} of a){
  assert.ok(Math.abs(z.reduce((s,v)=>s+v,0))<1e-10);
  assert.ok(Math.abs(z.reduce((s,v)=>s+v*v,0)/z.length-1)<1e-10);
 }
 const b=monthlyStats(practiceRows.map((row,n)=>row.map((v,i)=>n===4&&i===5?.8:v)));
 assert.ok(Math.abs(b[5].mean-.52)<1e-12);
 assert.ok(b.every((v,j)=>j===5||v.mean===a[j].mean&&v.sd===a[j].sd));
 assert.ok(monthlyStats([[.5],[.5]])[0].z.every(v=>v===0));
});

test("every projected cell reproduces its branch, including edge padding",()=>{
 const {run,M,examples}=model;
 for(const y of examples){
  const r=run(y);
  r.first.forEach((rows,h)=>rows.forEach((row,i)=>row.forEach((value,f)=>{
   const calc=film.convTrace(r.z,M.heads[h][0],i,f);
   assert.equal(calc.terms.length,2*h+3);
   assert.ok(Math.abs(calc.value-value)<1e-12);
   assert.ok(calc.terms.every(t=>t.x===(r.z[t.m]??0)));
  })));
 }
});

test("the MLP film traces every hidden unit and logit in both examples",()=>{
 const {run,M,examples}=model;
 for(const y of examples){
  const r=run(y);
  r.hidden.forEach((v,u)=>{
   const d=film.denseTrace(r.latent.flat(),M.dense[0],u);
   assert.equal(d.parts.length,624);
   assert.equal(Math.max(0,d.raw),v);
  });
  r.logits.forEach((v,c)=>{
   const d=film.denseTrace(r.hidden,M.dense[1],c);
   assert.equal(d.parts.length,32);
   assert.equal(d.raw,v);
  });
 }
});

const teaching=vm.runInNewContext(["parametros.js","motor.js","filtros.js","cinema.js","conceitos.js","descida.js"].map(read).join("\n")+
 "\n;({descentExample,trainingStep,denseSize,convTrace,batchValues})");

test("the descent film shows the real five-window loss and distinguishes joint updates",()=>{
 const d=teaching.descentExample(.4);
 const central=(d.axis(d.central+1e-6)-d.axis(d.central-1e-6))/2e-6;
 assert.ok(Math.abs(central-d.slope)<1e-9);
 assert.ok(Math.abs(d.terms.reduce((a,b)=>a+b)-d.slope)<1e-12);
 assert.ok(Math.abs(d.slope+.392)<1e-12);
 assert.ok(d.after<d.loss);
 assert.deepEqual(d.all,teaching.trainingStep(d.w).next);
 assert.ok(d.joint<d.after);
 const high=teaching.descentExample(3);
 assert.ok(high.after>high.loss);
 const best=teaching.descentExample(1.25);
 assert.ok(best.after<d.after);
});

test("each BatchNorm illustration uses the matching classifier channel",()=>{
 for(const example of model.examples){
  const r=model.run(example);
  r.first.forEach((rows,h)=>rows.forEach((row,i)=>row.forEach((v,f)=>{
   const B=model.M.heads[h][0];
   const {raw,norm}=teaching.convTrace(r.z,B,i,f);
   const calc=teaching.batchValues(raw,B,f);
   assert.ok(Math.abs(calc.out-norm)<1e-12);
   assert.ok(Math.abs(Math.max(0,calc.out)-v)<1e-12);
  })));
 }
});

test("dense parameter counts include biases and exclude the convolution layers",()=>{
 const actual=model.M.dense.reduce((n,[w,b])=>n+w.flat().length+b.length,0);
 assert.equal(teaching.denseSize(32),actual);
 assert.deepEqual([16,32,64].map(teaching.denseSize),[10068,20132,40260]);
});

test("film follows one monthly value from the pixel to the first-layer cell",()=>{
 const origin=vm.runInNewContext(["parametros.js","motor.js","cinema.js","origens.js"].map(read).join("\n")+ `
  const state={pick:0}, L=pt=>pt, fmt=(v,n=2)=>v.toFixed(n),month=j=>'mes'+j,monthTag=month,letter=()=>'A';
  ({pixelOrigin,scaleOrigin,filterOrigin,originTitle,convTrace})
 `);
 for(const y of model.examples){
  const r=model.run(y);
  for(let i=0;i<13;i++){
   const z=origin.convTrace(r.z,model.M.heads[0][0],i,14);
   assert.ok(origin.pixelOrigin(r,i).includes('EVI2 '+r.series[i].toFixed(2)));
   assert.ok(origin.scaleOrigin(r,i).includes(r.z[i].toFixed(3)));
   assert.ok(origin.filterOrigin(r,i).includes('mes'+i));
   assert.equal(z.terms[1].x,r.z[i]);
   assert.equal(z.value,r.first[0][i][14]);
   for(let s=0;s<3;s++)assert.ok(origin.originTitle(s,i).includes('mes'+i));
  }
 }
});

const steps=vm.runInNewContext(["parametros.js","motor.js","conceitos.js","contas.js"].map(read).join("\n")+
 "\n;({traceListCell,scoresToShares,ledgerRows})");
test("each list position uses the full temporal window and all 16 input channels",()=>{
 for(const y of model.examples){
  const r=model.run(y);
  for(const [q,v] of r.latent.flat().entries()){
   const d=steps.traceListCell(r,q);
   assert.equal(d.terms.length,(3+2*d.h)*16);
   assert.equal(d.row*48+d.col,q);
   assert.equal(d.terms[(d.k-1)*8+14].v,r.first[d.h][d.row][14]);
   assert.ok(Math.abs(d.value-v)<1e-12);
   assert.ok(Math.abs(d.total+d.bias-d.raw)<1e-12);
  }
 }
});
test("running sums reproduce hidden activations and scores, including negative logits",()=>{
 for(const y of model.examples){
  const r=model.run(y);
  for(const first of [true,false]){
   const a=first?r.latent.flat():r.hidden;
   const [W,b]=model.M.dense[first?0:1];
   for(let j=0;j<b.length;j++){
    const rows=steps.ledgerRows(a,W,j);
    assert.equal(rows.length,a.length);
    const raw=rows.at(-1).running+b[j];
    const diff=first?Math.max(0,raw)-r.hidden[j]:raw-r.logits[j];
    assert.ok(Math.abs(diff)<1e-12);
   }
  }
 }
});
test("displayed softmax arithmetic matches the stable model calculation on both pixels",()=>{
 for(const y of model.examples){
  const r=model.run(y),d=steps.scoresToShares(r.logits);
  assert.ok(d.exp.every(v=>v>0));
  assert.ok(d.shares.every((v,j)=>Math.abs(v-r.prob[j])<1e-12));
  assert.ok(Math.abs(d.shares.reduce((a,b)=>a+b)-1)<1e-12);
 }
});
