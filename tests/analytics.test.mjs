import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { featuredManifest } from '../scripts/analytics-manifest.mjs';
const source = readFileSync('src/FeaturedDebate.tsx', 'utf8');
const bootstrap = readFileSync('public/analytics-bootstrap.js', 'utf8');

test('published manifest includes every material in the latest scheduled edition', () => {
  const m = featuredManifest(source);
  assert.equal(m.schemaVersion, 1);
  assert.equal(m.startsOn, '2027-01-03');
  assert.equal(m.edition, 'Quem ganha mais produtividade com a IA?');
  assert.deepEqual(m.editionAliases, ['Who gets the biggest productivity gains from AI?']);
  assert.ok(m.materials.every(item => item.kind === 'document' && item.title));
  assert.deepEqual(m.materials.map(item => item.href), [
    'https://academic.oup.com/qje/article/140/2/889/7990658',
    'https://pubmed.ncbi.nlm.nih.gov/37440646/',
    'https://doi.org/10.1287/orsc.2025.21838',
    'https://doi.org/10.1287/mnsc.2024.06909',
    'https://meta-analysis.cz/ai-productivity/paper/',
    'https://www.estadao.com.br/opiniao/espaco-aberto/como-a-ia-devolveu-vantagem-aos-experientes/',
    'https://lapig-ufg.github.io/observatorio-ia/?item=documento-estadao-usirono-ia-experientes-20261221#item',
  ]);
  assert.throws(() => featuredManifest(source.replaceAll('kind: "document"', 'kind: "unknown"')), /Invalid featured/);
  assert.throws(() => featuredManifest(source.replaceAll('href:', 'missingHref:')), /Missing featured/);
});

test('no GA script or events are created by development hosts', () => {
  for (const hostname of ['localhost', '127.0.0.1', 'preview.example.org']) {
    const window = { location: {hostname} };
    vm.runInNewContext(bootstrap, {window});
    assert.equal(window.gtag, undefined);
    assert.equal(window.dataLayer, undefined);
  }
});

test('production queues configuration without an automatic page view and loads one tag', () => {
  const scripts=[];
  const window={location:{hostname:'lapig-ufg.github.io',href:'https://lapig-ufg.github.io/observatorio-ia/'}};
  const document={title:'Observatório',createElement:()=>({}),head:{appendChild:s=>scripts.push(s)}};
  vm.runInNewContext(bootstrap,{window,document});
  assert.equal(scripts.length,1);
  assert.match(scripts[0].src,/G-2R8KZB3YJ7/);
  assert.equal(window.dataLayer.length,2);
  assert.equal(window.dataLayer[1][0],'config');
  assert.equal(window.dataLayer[1][2].send_page_view,false);
});

test('every public course page loads the shared GA bootstrap and sends its own page view', () => {
  const pages = ['index.html', 'aula.html', 'pratica.html', 'pratica-3.html', 'instalar.html',
    'missoes.html', 'missao-1.html', 'missao-2.html', 'missao-3.html', 'missao-4.html', 'missao-5.html',
    'mesa.html', 'domino.html', 'centro-de-massa.html', 'responder.html'];
  for (const page of pages) {
    const html = readFileSync(`public/do-chat-ao-agente/${page}`, 'utf8');
    assert.match(html, /<script src="\.\.\/analytics-bootstrap\.js"><\/script>/, page);
    assert.match(html, /window\.gtag\('event', 'page_view'/, page);
  }
});

test('the Earth observation exam loads the shared GA bootstrap and sends its own page view', () => {
  const html = readFileSync('experiencias/por-dentro-da-ia/public/prova-observacao-da-terra/index.html', 'utf8');
  assert.match(html, /<script src="\.\.\/\.\.\/analytics-bootstrap\.js"><\/script>/);
  assert.match(html, /window\.gtag\('event', 'page_view'/);
});
