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
  assert.equal(m.startsOn, '2027-01-10');
  assert.equal(m.edition, 'Quando a IA opera seu computador, o que você autoriza?');
  assert.deepEqual(m.editionAliases, ['When AI operates your computer, what are you authorizing?']);
  assert.ok(m.materials.every(item => item.title));
  assert.equal(m.materials.find(item => item.href.includes('1zWtY4ZLJPxaRMn3SKddFDcq47EkMIM8O'))?.kind, 'audio');
  assert.deepEqual(m.materials.map(item => item.href), [
    'https://help.openai.com/en/articles/20001745-using-skydive-on-mac-and-windows',
    'https://www.ibm.com/think/podcasts/mixture-of-experts/openai-skydive-gpt-6-3-astra-ai-agent-security',
    'https://csrc.nist.gov/glossary/term/least_privilege',
    'https://www.nist.gov/blogs/cybersecurity-insights/back-future-why-agentic-ai-needs-strong-identity-foundation',
    'https://www.youtube.com/watch?v=yvkDQRxMd84&t=1577s',
    'https://lapig-ufg.github.io/observatorio-ia/#panorama?retrospectiva',
    'https://drive.google.com/file/d/1zWtY4ZLJPxaRMn3SKddFDcq47EkMIM8O/view',
    'https://www.youtube.com/watch?v=yvkDQRxMd84',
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
