import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { featuredManifest } from '../scripts/analytics-manifest.mjs';
const source = readFileSync('src/FeaturedDebate.tsx', 'utf8');
const bootstrap = readFileSync('public/analytics-bootstrap.js', 'utf8');

test('published manifest includes every current material with its actual kind and destination', () => {
  const m = featuredManifest(source);
  assert.equal(m.schemaVersion, 1);
  assert.equal(m.startsOn, '2026-11-28');
  assert.equal(m.edition, 'IA na pesquisa e no ensino');
  assert.deepEqual(m.editionAliases, ['AI in research and education']);
  assert.deepEqual(m.materials.map(x => x.kind), ['document', 'document', 'presentation', 'document', 'document', 'document', 'audio']);
  assert.deepEqual(m.materials.map(x => x.title), ['Portaria CNPq nº 3.004/2026', 'Portaria CNPq nº 3.004/2026', 'Guia prático: IA na pesquisa científica', 'Resolução CNE/CP nº 1/2026', 'Resolução CNE/CP nº 1/2026', 'Seven Ways to Use LLMs in the Earth and Space Sciences', 'Regras de IA na educação e ciência']);
  assert.deepEqual(m.materials.map(x => x.href), [
    'https://pesquisa.in.gov.br/imprensa/servlet/INPDFViewer?jornal=600&pagina=1&data=18/11/2026&captchafield=firstAccess',
    'https://drive.google.com/file/d/1LWnSH0xonnHMDB1-XuGaspggNciwu1C4/view',
    'https://drive.google.com/file/d/1QIekZMgybBVzZkaYGpQY4ZdkIsSuw-ud/view',
    'https://mecnormas.mec.gov.br/pesquisa/detalhar/15979',
    'https://lapig-ufg.github.io/observatorio-ia/?item=documento-cne-cp-parecer-15-2026#item',
    'https://eos.org/opinions/seven-ways-to-use-llms-in-the-earth-and-space-sciences/',
    'https://drive.google.com/file/d/1IFDhg_KEOEeP2UK0twbCASNxUgGT1Wik/view',
  ]);
  assert.throws(() => featuredManifest(source.replaceAll('kind: "audio"', 'kind: "unknown"')), /Invalid featured/);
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
