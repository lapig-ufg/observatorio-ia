import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";

const source = readFileSync("src/interpretability.ts", "utf8");
const js = ts.transpileModule(source, { compilerOptions: {
  module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022,
} }).outputText;
const { references, labs, presentationId, isPresentationSource, lessonSources, isLessonSource } = await import(
  'data:text/javascript;base64,' + Buffer.from(js).toString('base64')
);

test("interpretabilidade: 11 referências únicas em quatro grupos, na ordem dos slides", () => {
  assert.equal(references.length, 11);
  assert.equal(new Set(references.map(ref => ref.id)).size, 11);
  assert.deepEqual(labs.map(lab => references.filter(ref => ref.lab === lab).length), [2, 4, 3, 2]);
  assert.equal(references.filter(ref => ref.id.startsWith("paper-")).length, 6);
  assert.equal(references.filter(ref => ref.id.startsWith("documento-")).length, 5);
  assert.equal(references[0].id, "documento-goodfire-neural-networks-are-already-clean");
  assert.equal(references[10].id, "documento-deepmind-gemma-scope-2");
  assert.ok(references.every(ref => isPresentationSource(ref.id)));
  assert.equal(isPresentationSource(presentationId), false);
  assert.equal(isPresentationSource("video-6M6NGnJP1WA"), false);
});

test("the extended teaching guide links both languages to the same 20 catalog entries in slide order", () => {
  const guide = readFileSync("experiencias/por-dentro-da-ia/public/interpretabilidade/index.html", "utf8");
  assert.equal(new Set(lessonSources).size, 20);
  assert.ok(lessonSources.every(isLessonSource));
  assert.ok(!isLessonSource(presentationId));
  for (const prefix of ["../../","../../en/"]) {
    const ids = [...guide.matchAll(/class="entry" href="([^?]+)\?item=([^#]+)#item"/g)]
      .filter(match => match[1] === prefix).map(match => match[2]);
    assert.deepEqual(ids, lessonSources);
  }
});
