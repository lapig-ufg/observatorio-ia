// Respostas, resultados registrados e entrega. Tudo fica no navegador: nada é enviado para servidor nenhum.
'use strict';
const CHAVE = 'lugar-em-numeros'; // nome antigo mantido para não perder respostas já salvas
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

let dados = {};
try { dados = JSON.parse(localStorage.getItem(CHAVE)) || {}; } catch (e) { dados = {}; }
dados.textos = dados.textos || {};
dados.resultados = dados.resultados || {};
dados.tutoriais = dados.tutoriais || {};
// Questão 3 antiga, com 5 itens (até 07/12/2026): o ponto inspecionado (3c) vira o item b, as respostas
// de 3d e 3e juntam no item c e o antigo 3b (outra classe) sai. A imagem do 3c é movida mais abaixo.
// Roda uma vez só: depois disso o formato fica marcado como 2. (A antiga migração 4a→3d saiu em
// 07/12/2026: a Questão 4 nova usa a chave 4a, e a migração apagava a resposta a cada recarga.)
const q3Antiga = dados.formato !== 2 && ('3d' in dados.textos || '3e' in dados.textos || !!dados.resultados['3c']);
if (q3Antiga) {
  dados.textos['3b'] = dados.textos['3c'] || '';
  if (dados.resultados['3c']) dados.resultados['3b'] = dados.resultados['3c']; else delete dados.resultados['3b'];
  delete dados.resultados['3c'];
  dados.textos['3c'] = [dados.textos['3d'], dados.textos['3e']].filter(t => (t || '').trim()).join('\n\n');
  delete dados.textos['3d']; delete dados.textos['3e'];
}
dados.formato = 2;
// O recorte sai da matrícula por uma conta fixa: a mesma matrícula abre sempre o mesmo recorte,
// em qualquer computador, e a página não guarda lista nenhuma de alunos.
const SAL = 'obs4128';
const soDigitos = m => String(m || '').replace(/\D/g, '');
function hashTexto(t) {
  let h = 0x811c9dc5;
  for (const c of t) { h ^= c.charCodeAt(0); h = Math.imul(h, 0x01000193) >>> 0; }
  h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b) >>> 0; h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35) >>> 0; h ^= h >>> 16;
  return h >>> 0;
}
// Ajustes pontuais de semente.
const TROCAS = { 2608631030: '0.82699', 2639398891: '0.53798' };
function sementeDaMatricula(m) {
  const d = soDigitos(m);
  if (d.length < 6) return null;
  const h = hashTexto(SAL + d);
  if (TROCAS[h]) return TROCAS[h];
  return '0.' + (10008 + 12 * (Math.floor(h / 12) % 7490) + h % 12); // o resto por 12 é o recorte
}
dados.semente = sementeDaMatricula(dados.textos.matricula);
if (!dados.semente) delete dados.textos.matricula;
document.documentElement.classList.toggle('sem-matricula', !dados.semente);
let avisou = false;
function salvar() {
  try { localStorage.setItem(CHAVE, JSON.stringify(dados)); }
  catch (e) { if (!avisou) { avisou = true; alert('O navegador não deixou salvar as respostas. Baixe uma cópia antes de fechar a página.'); } }
}

// Imagens ficam no IndexedDB (no localStorage não cabem)
const banco = new Promise((ok, erro) => {
  const p = indexedDB.open(CHAVE, 1);
  p.onupgradeneeded = () => p.result.createObjectStore('img');
  p.onsuccess = () => ok(p.result);
  p.onerror = () => erro(p.error);
});
banco.catch(() => {});
async function imgGravar(q, url) {
  const t = (await banco).transaction('img', 'readwrite');
  url ? t.objectStore('img').put(url, q) : t.objectStore('img').delete(q);
  return new Promise((ok, erro) => { t.oncomplete = ok; t.onerror = t.onabort = () => erro(t.error); });
}
async function imgLer(q) {
  const r = (await banco).transaction('img').objectStore('img').get(q);
  return new Promise((ok, erro) => { r.onsuccess = () => ok(r.result); r.onerror = () => erro(r.error); });
}
const imagens = {};

// ---------- resultado registrado (Questões 1 a 3) ----------
function mostrarResultado(q) {
  const caixa = $(`.q[data-q="${q}"] .resultado`);
  if (!caixa) return;
  const r = dados.resultados[q];
  const bt = $(`.q[data-q="${q}"] .bt-registrar`);
  if (bt) bt.textContent = r ? 'Atualizar resultado' : 'Registrar resultado';
  caixa.innerHTML = '';
  caixa.classList.toggle('vazio', !r);
  if (!r) {
    const p = document.createElement('p');
    p.textContent = 'Ainda sem resultado registrado.';
    caixa.append(p);
    depoisDeMudar();
    return;
  }
  if (r.titulo) { const h = document.createElement('p'); h.className = 'r-titulo'; h.textContent = r.titulo; caixa.append(h); }
  if (imagens[q]) { const i = new Image(); i.src = imagens[q]; i.alt = 'Resultado registrado no item ' + q.slice(1); caixa.append(i); }
  if (r.linhas) {
    const ul = document.createElement('ul'); ul.className = 'r-linhas';
    r.linhas.forEach(l => { const li = document.createElement('li'); li.textContent = l; ul.append(li); });
    caixa.append(ul);
  }
  if (r.tabela) {
    const t = document.createElement('table'); t.className = 'r-tabela';
    r.tabela.forEach((linha, i) => {
      const tr = document.createElement('tr');
      linha.forEach(c => { const td = document.createElement(i === 0 ? 'th' : 'td'); td.textContent = c; tr.append(td); });
      if (r.destaque && r.destaque.includes(i)) tr.className = 'r-dest';
      t.append(tr);
    });
    caixa.append(t);
  }
  const tirar = document.createElement('button'); tirar.type = 'button'; tirar.className = 'link r-tirar'; tirar.textContent = 'Remover este resultado';
  tirar.onclick = () => { delete dados.resultados[q]; delete imagens[q]; salvar(); imgGravar(q, null).catch(() => {}); mostrarResultado(q); };
  caixa.append(tirar);
  depoisDeMudar();
}
function depoisDeMudar() { pendencias(); marcarTelas(); montarGaleria(); }
// usado pelas ferramentas: registrar(q, {titulo, linhas, tabela, destaque, img})
window.registrar = async (q, r) => {
  const { img, ...resto } = r;
  dados.resultados[q] = resto; salvar();
  if (img) { imagens[q] = img; try { await imgGravar(q, img); } catch (e) { alert('O resultado aparece na página, mas o navegador não deixou salvar a imagem. Baixe uma cópia das respostas antes de fechar.'); } }
  else { delete imagens[q]; imgGravar(q, null).catch(() => {}); }
  mostrarResultado(q);
};

// ---------- captura manual (só no Extra) ----------
async function reduzir(arquivo) {
  const bmp = await createImageBitmap(arquivo);
  const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  const x = c.getContext('2d');
  x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
  x.drawImage(bmp, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', 0.85);
}
function mostrarCaptura(q, url) {
  const caixa = $(`.q[data-q="${q}"] .img`);
  $('img', caixa)?.remove();
  $('button', caixa).hidden = !url;
  if (url) { imagens[q] = url; const i = new Image(); i.src = url; i.alt = 'Captura do item'; caixa.prepend(i); }
  else delete imagens[q];
  marcarExtra(); pendencias();
}
async function receber(q, arquivo) {
  if (!arquivo || !arquivo.type.startsWith('image/')) return;
  let url;
  try { url = await reduzir(arquivo); } catch (e) { alert('Não consegui abrir essa imagem. Use PNG ou JPG.'); return; }
  mostrarCaptura(q, url);
  try { await imgGravar(q, url); } catch (e) { alert('A imagem aparece na página, mas o navegador não deixou salvar. Baixe uma cópia das respostas antes de fechar.'); }
}
function marcarExtra() {
  const x = $('#extra'); if (x) x.classList.toggle('respondido', ['xa', 'xb'].some(q => (dados.textos[q] || '').trim() || imagens[q]));
}

// ---------- monta cada item ----------
// Todo item segue o mesmo molde: 1 Na ferramenta (o que fazer), 2 Registre o resultado, 3 Responda.
// Itens só de interpretação têm apenas "Responda".
window.registradores = {}; // cada ferramenta põe aqui a função que registra o item: registradores['1'](q)
const passoTit = (n, txt, cls) => {
  const p = document.createElement('p'); p.className = 'passo-tit' + (cls ? ' ' + cls : '');
  p.innerHTML = (n ? `<span class="etapa">${n}</span>` : '') + txt;
  return p;
};
$$('.q').forEach(div => {
  const q = div.dataset.q;
  const nQ = q[0] === 'x' ? 'Extra' : 'Questão ' + q[0];
  div.id = 'item-' + q;
  const cod = document.createElement('b'); cod.className = 'q-letra'; cod.textContent = q.slice(1) + ')'; cod.setAttribute('aria-label', 'Item ' + q.slice(1)); div.prepend(cod);
  const cab = document.createElement('h3'); cab.className = 'q-cab'; cab.innerHTML = `<span>${nQ}</span> Item ${q.slice(1)})`;
  if (div.dataset.sub) { const s = document.createElement('small'); s.className = 'q-sub'; s.textContent = div.dataset.sub; cab.append(s); }
  cod.after(cab);
  const pergunta = $('.pergunta', div); pergunta.id = 'enun-' + q;
  const faca = $('.faca', div);
  let n = 0;
  if (faca) {
    const p = passoTit(++n, 'Na ferramenta');
    // telas até 1200 px: a ferramenta fica acima dos itens; este botão leva até ela
    const ir = document.createElement('button'); ir.type = 'button'; ir.className = 'link ir-ferr'; ir.textContent = '↑ ir para a ferramenta';
    ir.onclick = () => { const f = $('.ferramenta', div.closest('.tela')); f && f.scrollIntoView({ block: 'start', behavior: 'smooth' }); };
    p.append(ir);
    faca.before(p);
  }
  if (div.dataset.res) {
    const faz = document.createElement('div'); faz.className = 'registro';
    const bt = document.createElement('button'); bt.type = 'button'; bt.className = 'botao bt-registrar'; bt.textContent = 'Registrar resultado';
    const av = document.createElement('p'); av.className = 'r-aviso'; av.setAttribute('role', 'status');
    bt.onclick = async () => {
      const f = window.registradores[q[0]];
      if (!f) { av.textContent = 'A ferramenta ainda está carregando. Espere um instante.'; return; }
      av.textContent = await f(q) || '';
    };
    faz.append(bt, av);
    const r = document.createElement('div'); r.className = 'resultado vazio';
    pergunta.before(passoTit(++n, 'Registre o resultado'), faz, r);
  }
  pergunta.before(passoTit(n ? ++n : 0, 'Responda', 'passo-resp'));
  const ta = document.createElement('textarea');
  ta.dataset.campo = q; ta.setAttribute('aria-labelledby', pergunta.id);
  ta.placeholder = 'Escreva aqui a sua resposta.';
  const copia = document.createElement('div'); copia.className = 'copia';
  pergunta.after(ta, copia);
  if (div.dataset.img) {
    const caixa = document.createElement('div'); caixa.className = 'img';
    const dica = document.createElement('p'); dica.textContent = 'Captura do Earth Engine: escolha o arquivo ou cole com Ctrl+V dentro do campo de resposta.';
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*';
    inp.setAttribute('aria-label', 'Captura do Earth Engine');
    inp.onchange = () => { receber(q, inp.files[0]); inp.value = ''; };
    const tirar = document.createElement('button'); tirar.type = 'button'; tirar.className = 'link'; tirar.textContent = 'Remover captura'; tirar.hidden = true;
    tirar.onclick = () => { mostrarCaptura(q, null); imgGravar(q, null).catch(() => {}); };
    caixa.append(dica, inp, tirar); copia.after(caixa);
    ta.addEventListener('paste', e => {
      const f = [...(e.clipboardData?.files || [])].find(a => a.type.startsWith('image/'));
      if (f) { e.preventDefault(); receber(q, f); }
    });
  }
});

// ---------- telas e roteiro ----------
const itemCompleto = d => !!((dados.textos[d.dataset.q] || '').trim()) && (!d.dataset.res || !!dados.resultados[d.dataset.q]);
const itemOpcional = d => d.hasAttribute('data-opcional');
function motivoBloqueio(d) {
  const faltaRes = d.dataset.res && !dados.resultados[d.dataset.q];
  const faltaTxt = !(dados.textos[d.dataset.q] || '').trim();
  if (faltaRes && faltaTxt) return `Complete o item ${d.dataset.q.slice(1)}) antes de avançar: clique em “Registrar resultado” e escreva sua resposta.`;
  if (faltaRes) return `Falta clicar no botão amarelo “Registrar resultado” no item ${d.dataset.q.slice(1)}) antes de avançar.`;
  if (faltaTxt) return `Falta escrever sua resposta no item ${d.dataset.q.slice(1)}) antes de avançar.`;
  return '';
}
function itemLiberado(d) {
  if (!d || itemOpcional(d)) return true;
  const rot = d.closest('.roteiro');
  const itens = $$('.q', rot);
  const idx = itens.indexOf(d);
  for (let k = 0; k < idx; k++) if (!itemOpcional(itens[k]) && !itemCompleto(itens[k])) return false;
  return true;
}
function primeiroPendente(rot) {
  return $$('.q', rot).find(d => !itemOpcional(d) && !itemCompleto(d)) || null;
}
const nomeTela = t => t ? ($(`.telas a[data-tela="${t.id}"] b`)?.textContent.trim() || '') : '';
// título das duas colunas, igual em todas as questões
$$('.tela-corpo').forEach(c => {
  const f = $('.ferramenta', c);
  if (f) { const h = document.createElement('p'); h.className = 'painel-tit'; h.innerHTML = '<b>Ferramenta</b><span>use quando o item pedir</span>'; f.prepend(h); }
});
$$('.roteiro').forEach(rot => {
  const itens = $$('.q', rot);
  const tela = rot.closest('.tela');
  const nome = nomeTela(tela);
  const h = document.createElement('p'); h.className = 'painel-tit';
  h.innerHTML = `<b>Itens da ${nome === 'Extra' ? 'questão extra' : nome}</b>`;
  if (rot.closest('#q2') && $('#exemploQ2')) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'botao sec bt-exemplo'; b.textContent = 'Veja um exemplo'; b.setAttribute('aria-haspopup', 'dialog');
    b.onclick = () => $('#exemploQ2').showModal();
    h.append(b);
  }
  const abas = document.createElement('div'); abas.className = 'r-abas'; abas.setAttribute('role', 'tablist');
  const navAviso = document.createElement('p'); navAviso.className = 'nav-aviso'; navAviso.setAttribute('role', 'status');
  itens.forEach(d => {
    const b = document.createElement('button'); b.type = 'button'; b.dataset.alvo = d.dataset.q;
    b.innerHTML = `${d.dataset.q.slice(1)})<i aria-hidden="true">✓</i><em class="cadeado" aria-hidden="true">🔒</em>`;
    b.setAttribute('role', 'tab'); b.setAttribute('aria-label', 'Item ' + d.dataset.q.slice(1));
    b.onclick = () => {
      if (!itemLiberado(d)) {
        const pend = primeiroPendente(rot);
        navAviso.textContent = pend ? motivoBloqueio(pend) : 'Complete o item anterior antes de avançar.';
        if (pend && !pend.classList.contains('ativo')) ativarItem(pend.dataset.q);
        return;
      }
      navAviso.textContent = '';
      ativarItem(d.dataset.q);
    };
    abas.append(b);
  });
  const corpo = document.createElement('div'); corpo.className = 'r-corpo';
  [...rot.children].forEach(c => corpo.append(c));
  const nav = document.createElement('div'); nav.className = 'r-nav';
  const ant = document.createElement('button'); ant.type = 'button'; ant.className = 'botao sec bt-ant';
  const pos = document.createElement('span'); pos.className = 'r-pos';
  const prox = document.createElement('button'); prox.type = 'button'; prox.className = 'botao bt-prox';
  nav.append(ant, prox);
  abas.append(pos);
  rot.append(h, abas, corpo, navAviso, nav);
  const atual = () => itens.findIndex(d => d.classList.contains('ativo'));
  // telas até 1200 px (itens embaixo da ferramenta): ao trocar de item, mostra o começo do novo item
  const mostrarInicio = () => { if (matchMedia('screen and (max-width:1200px)').matches) rot.scrollIntoView({ block: 'start' }); };
  ant.onclick = () => { navAviso.textContent = ''; const i = atual(); if (i > 0) { ativarItem(itens[i - 1].dataset.q); mostrarInicio(); } else if (tela.previousElementSibling) location.hash = '#' + tela.previousElementSibling.id; };
  prox.onclick = () => {
    const i = atual();
    const dAtual = itens[i];
    if (dAtual && !itemOpcional(dAtual) && !itemCompleto(dAtual)) {
      navAviso.textContent = motivoBloqueio(dAtual);
      const faltaRes = dAtual.dataset.res && !dados.resultados[dAtual.dataset.q];
      const foco = faltaRes ? $('.bt-registrar', dAtual) : $('textarea', dAtual);
      foco?.focus();
      return;
    }
    navAviso.textContent = '';
    if (i < itens.length - 1) { ativarItem(itens[i + 1].dataset.q); mostrarInicio(); }
    else if (tela.nextElementSibling) location.hash = '#' + tela.nextElementSibling.id;
  };
  rot.atualizarNav = () => {
    const i = atual(), tAnt = tela.previousElementSibling, tProx = tela.nextElementSibling;
    const dAtual = itens[i];
    const bloqueado = dAtual && !itemOpcional(dAtual) && !itemCompleto(dAtual);
    ant.textContent = i > 0 ? `← Anterior: item ${itens[i - 1].dataset.q.slice(1)})` : (tAnt ? `← ${nomeTela(tAnt)}` : '');
    ant.hidden = !ant.textContent;
    prox.textContent = i < itens.length - 1 ? `Próximo: item ${itens[i + 1].dataset.q.slice(1)}) →` : (tProx ? `Ir para ${nomeTela(tProx)} →` : '');
    prox.hidden = !prox.textContent;
    prox.classList.toggle('travado', !!bloqueado);
    if (!bloqueado) navAviso.textContent = '';
    pos.textContent = `${i + 1} de ${itens.length}`;
    corpo.scrollTop = 0;
  };
  rot.atualizarTrava = () => {
    const i = atual(), dAtual = itens[i];
    const bloqueado = dAtual && !itemOpcional(dAtual) && !itemCompleto(dAtual);
    prox.classList.toggle('travado', !!bloqueado);
    if (!bloqueado) navAviso.textContent = '';
  };
});
// pop-up do exemplo da Q2
const exemploQ2 = $('#exemploQ2');
if (exemploQ2) {
  exemploQ2.querySelectorAll('[data-fechar]').forEach(b => b.onclick = () => exemploQ2.close());
  exemploQ2.addEventListener('click', e => { if (e.target === exemploQ2) exemploQ2.close(); });
  window.addEventListener('hashchange', () => { if (exemploQ2.open) exemploQ2.close(); });
}
// um aviso antigo não pode continuar na tela depois que a ferramenta mudou
$$('.ferramenta').forEach(f => {
  const tela = f.closest('.tela');
  const limpar = () => $$('.roteiro .r-aviso', tela).forEach(a => { if (!a.classList.contains('ok')) a.textContent = ''; });
  f.addEventListener('click', limpar);
  f.addEventListener('input', limpar);
  f.addEventListener('change', limpar);
});
function ativarItem(q) {
  const d = $(`.q[data-q="${q}"]`); if (!d) return;
  const rot = d.closest('.roteiro');
  const tela = d.closest('.tela');
  if (tela) tela.classList.toggle('sem-ferramenta', !$('.ferramenta', tela) || (d.hasAttribute('data-ver') && !d.querySelector('.faca')));
  $$('.q', rot).forEach(x => x.classList.toggle('ativo', x === d));
  $$('.r-abas button', rot).forEach(b => { b.classList.toggle('ativa', b.dataset.alvo === q); b.setAttribute('aria-selected', b.dataset.alvo === q); });
  rot.atualizarNav && rot.atualizarNav();
  document.dispatchEvent(new CustomEvent('item-ativo', { detail: q }));
}
function marcarTelas() {
  $$('.telas a').forEach(a => {
    const t = $('#' + a.dataset.tela);
    // tela só com itens opcionais (Extra): ganha ✓ quando todos estão completos
    let itens = t ? $$('.q:not([data-opcional])', t) : [];
    if (t && !itens.length) itens = $$('.q', t);
    a.classList.toggle('feita', itens.length > 0 && itens.every(itemCompleto));
  });
  $$('.r-abas button').forEach(b => {
    const d = $(`.q[data-q="${b.dataset.alvo}"]`);
    const lib = itemLiberado(d);
    b.classList.toggle('feito', itemCompleto(d));
    b.classList.toggle('travada', !lib);
    b.setAttribute('aria-disabled', lib ? 'false' : 'true');
  });
  $$('.roteiro').forEach(r => r.atualizarTrava && r.atualizarTrava());
}
function mostrarTela() {
  const h = decodeURIComponent(location.hash.slice(1));
  const id = h.replace(/[^\w-]/g, '');
  let tela = id && !h.startsWith('item-') ? $('#' + id) : null, item = null;
  if (h.startsWith('item-')) { item = h.slice(5); tela = $(`.q[data-q="${item}"]`)?.closest('.tela'); }
  if (!tela || !tela.classList.contains('tela')) tela = $('#inicio');
  $$('.tela').forEach(t => t.classList.toggle('ativa', t === tela));
  $$('.telas a').forEach(a => a.classList.toggle('atual', a.dataset.tela === tela.id));
  const rot = $('.roteiro', tela);
  if (rot) {
    const dPedido = item ? $(`.q[data-q="${item}"]`, rot) : null;
    const dAtivo = $$('.q.ativo', rot)[0];
    const dPadrao = primeiroPendente(rot) || $('.q', rot);
    const escolhido = (dPedido && itemLiberado(dPedido)) ? dPedido : (dAtivo && itemLiberado(dAtivo)) ? dAtivo : dPadrao;
    if (escolhido) ativarItem(escolhido.dataset.q);
  }
  window.scrollTo(0, 0);
  document.dispatchEvent(new CustomEvent('tela-ativa', { detail: tela.id }));
}
window.addEventListener('hashchange', mostrarTela);
// o roteiro cabe na tela desde o início, com os botões Anterior e Próximo sempre à vista
function alturaRoteiro() {
  const rot = $('.tela.ativa .roteiro'); if (!rot) return;
  rot.style.removeProperty('--rot-h');
  if (getComputedStyle(rot).position !== 'sticky') return;
  const topo = rot.getBoundingClientRect().top + window.scrollY;
  rot.style.setProperty('--rot-h', Math.max(360, window.innerHeight - topo - 14) + 'px');
}
window.addEventListener('resize', alturaRoteiro);
document.addEventListener('tela-ativa', () => requestAnimationFrame(alturaRoteiro));

// Itens que comparam resultados (data-ver="1c,3a") mostram, no próprio item, o que foi registrado antes
function montarGaleria() {
  $$('.q[data-ver]').forEach(div => {
    let g = $('.lembrete', div);
    if (!g) { g = document.createElement('div'); g.className = 'lembrete'; ($('.passo-resp', div) || $('.pergunta', div)).before(passoTit(0, 'Seus resultados registrados', 'passo-ver'), g); }
    g.innerHTML = '';
    div.dataset.ver.split(',').forEach(q => {
      const r = dados.resultados[q], f = document.createElement('figure');
      const rotulo = q === '2a' ? '2a (pelo sentido)' : q === '2b' ? '2b (armadilha do contrário)' : q;
      const cap = document.createElement('figcaption'); cap.innerHTML = `<b>${rotulo}</b> `;
      if (r) cap.append(r.titulo || '');
      else {
        cap.append('ainda não registrado — ');
        const a = document.createElement('a'); a.href = '#item-' + q; a.textContent = 'registrar no item ' + q;
        cap.append(a);
      }
      f.append(cap);
      if (r && imagens[q]) { const i = new Image(); i.src = imagens[q]; i.alt = 'Resultado ' + q; f.append(i); }
      if (r && r.linhas) { const p = document.createElement('p'); p.textContent = r.linhas.slice(0, 2).join(' '); f.append(p); }
      if (!r) f.classList.add('vazio');
      g.append(f);
    });
  });
}

function atualizar(el) {
  const div = el.closest('.q');
  if (!div) return;
  $('.copia', div).textContent = el.value || '(sem resposta)';
  if (/^x[ab]$/.test(el.dataset.campo)) marcarExtra();
}
function carregarTextos() {
  $$('[data-campo]').forEach(el => { el.value = dados.textos[el.dataset.campo] || ''; if (el.closest('.q')) atualizar(el); });
  $$('[data-espelho]').forEach(e => { e.textContent = dados.textos[e.dataset.espelho] || ''; });
  $$('.semente').forEach(e => { e.textContent = dados.semente ? dados.semente.slice(2) : ''; });
}
document.addEventListener('input', e => {
  const el = e.target.closest('[data-campo]');
  if (!el || el.dataset.campo === 'matricula') return; // a matrícula só vale ao clicar em Abrir meu recorte
  dados.textos[el.dataset.campo] = el.value;
  $$(`[data-espelho="${el.dataset.campo}"]`).forEach(x => { x.textContent = el.value; });
  salvar(); atualizar(el); pendencias(); marcarTelas();
});
function pendencias() {
  const caixa = $('#falta'); if (!caixa) return;
  const f = [];
  if (!(dados.textos.nome || '').trim()) f.push(['Nome', '#inicio']);
  if (!(dados.textos.matricula || '').trim()) f.push(['Matrícula', '#inicio']);
  $$('.q:not([data-opcional])').forEach(d => {
    const q = d.dataset.q, n = d.closest('.tela-unica') ? `Questão ${q[0]}` : q[0] + q.slice(1);
    if (d.dataset.res && !dados.resultados[q]) f.push([`${n}: registrar o resultado`, '#item-' + q]);
    if (!(dados.textos[q] || '').trim()) f.push([`${n}: escrever a resposta`, '#item-' + q]);
  });
  caixa.innerHTML = '';
  caixa.classList.toggle('completo', !f.length);
  if (!f.length) { caixa.textContent = 'Tudo preenchido. Pode gerar o PDF.'; return; }
  const p = document.createElement('p'); p.textContent = f.length === 1 ? 'Falta 1 coisa:' : `Faltam ${f.length} coisas:`; caixa.append(p);
  const ul = document.createElement('ul');
  f.forEach(([t, h]) => { const li = document.createElement('li'); const a = document.createElement('a'); a.href = h; a.textContent = t; li.append(a); ul.append(li); });
  caixa.append(ul);
}

// ---------- Extra: script do Earth Engine preenchido ----------
const montarScript = async () => {
  const r = await fetch('gee.js', { cache: 'no-cache' }); if (!r.ok) throw new Error(r.status);
  let s = await r.text();
  const nome = ($('#gNome')?.value || '').trim().replace(/['\\]/g, '');
  const nums = ($('#gCoord')?.value || '').match(/-?\d+(?:[.,]\d+)?/g);
  if (nome) s = s.replace(/var NOME = '[^']*';/, `var NOME = '${nome}';`);
  if (nums && nums.length >= 2) {
    const lat = +nums[0].replace(',', '.'), lon = +nums[1].replace(',', '.');
    s = s.replace(/var LUGAR = \[[^\]]*\];/, `var LUGAR = [${lon}, ${lat}];`);
  }
  return s.replace(/var SORTEIO = \d+;/, `var SORTEIO = ${dados.semente.slice(2)};`);
};
if ($('#copiar')) {
  ['#gNome', '#gCoord'].forEach(s => $(s)?.addEventListener('input', () => { const av = $('#avisoCopia'); if (av) av.textContent = ''; }));
  $('#copiar').onclick = async () => {
  const aviso = $('#avisoCopia');
  const nome = ($('#gNome')?.value || '').trim();
  const nums = ($('#gCoord')?.value || '').match(/-?\d+(?:[.,]\d+)?/g);
  if (!nome || !nums || nums.length < 2) {
    aviso.className = 'r-aviso';
    aviso.textContent = 'Preencha o nome do lugar e cole as duas coordenadas do Google Maps antes de copiar o script.';
    return;
  }
  try {
    await navigator.clipboard.writeText(await montarScript());
    aviso.className = 'r-aviso ok';
    aviso.textContent = 'Script copiado, já com o seu lugar e o seu número de sorteio. Cole num arquivo novo do Earth Engine e clique em Run.';
  } catch (e) {
    aviso.className = 'r-aviso';
    aviso.textContent = 'Não consegui copiar daqui. Clique em “Ver o script”, selecione tudo, copie e preencha as três linhas do topo.';
  }
  };
}

// ---------- entrega ----------
$('#pdf').onclick = () => {
  const t = document.title;
  document.title = 'Prova final - ' + (dados.textos.nome || 'sem nome');
  window.print();
  document.title = t;
};
$('#baixar').onclick = () => {
  const b = new Blob([JSON.stringify({ ...dados, imagens })], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(b); a.download = 'prova-final-respostas.json'; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
};
$('#abrir').onchange = async e => {
  const arq = e.target.files[0]; e.target.value = '';
  if (!arq) return;
  try {
    const d = JSON.parse(await arq.text());
    if (!d || typeof d.textos !== 'object' || !d.textos || !sementeDaMatricula(d.textos.matricula)) throw new Error('formato');
    if (Object.keys(dados.textos).length && !confirm('Isso troca as respostas desta página pelas da cópia. Continuar?')) return;
    const textos = {};
    $$('[data-campo]').forEach(el => { const v = d.textos[el.dataset.campo]; if (typeof v === 'string') textos[el.dataset.campo] = v; });
    const resultados = {};
    for (const [q, r] of Object.entries(d.resultados || {})) if ($(`.q[data-q="${q}"][data-res]`) && r && typeof r === 'object') resultados[q] = r;
    const tutoriais = {};
    for (const t of ['q1', 'q2', 'q3', 'q4', 'extra']) if (d.tutoriais && d.tutoriais[t] === true) tutoriais[t] = true;
    dados = { textos, resultados, formato: 2, tutoriais, semente: sementeDaMatricula(textos.matricula) };
    salvar();
    for (const q of new Set([...Object.keys(imagens), ...Object.keys(d.imagens || {})])) {
      const u = (d.imagens || {})[q];
      await imgGravar(q, typeof u === 'string' && u.startsWith('data:image/jpeg;base64,') ? u : null).catch(() => {});
    }
    location.reload(); // recarrega para abrir o recorte da matrícula da cópia
  } catch (err) {
    $('#avisoEntrega').textContent = 'Esse arquivo não é uma cópia das respostas desta prova.';
  }
};

// avisos do "Registrar resultado": verde quando registrou, vermelho quando falta algo
// (só dentro de .registro; os outros avisos, como o do "Copiar o script", escolhem a cor sozinhos)
new MutationObserver(ms => ms.forEach(m => {
  const el = m.target.nodeType === 1 ? m.target : m.target.parentElement;
  if (el && el.classList.contains('r-aviso') && el.closest('.registro')) el.classList.toggle('ok', el.textContent.startsWith('Registrado'));
})).observe(document.body, { subtree: true, childList: true, characterData: true });

// ---------- matrícula e recorte ----------
(function () {
  const inp = $('input[data-campo="matricula"]'), bt = $('#btMatricula'), av = $('#avisoMatricula');
  if (!inp || !bt) return;
  const travar = () => {
    const ok = !!dados.semente;
    inp.readOnly = ok;
    bt.textContent = ok ? 'Trocar matrícula' : 'Abrir meu recorte';
    bt.classList.toggle('sec', ok);
  };
  inp.value = dados.textos.matricula || '';
  travar();
  inp.addEventListener('input', () => { av.textContent = ''; });
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); bt.click(); } });
  bt.onclick = async () => {
    if (inp.readOnly) { inp.readOnly = false; bt.textContent = 'Abrir meu recorte'; bt.classList.remove('sec'); inp.select(); inp.focus(); return; }
    const nova = soDigitos(inp.value), s = sementeDaMatricula(nova);
    if (!s) { av.textContent = 'Digite a sua matrícula do SIGAA (pelo menos 6 números).'; return; }
    if (s === dados.semente) { inp.value = nova; travar(); return; }
    const temResultados = Object.keys(dados.resultados).length > 0;
    if (temResultados && !confirm('Outra matrícula abre outro recorte. Os resultados registrados nas questões serão apagados (as respostas escritas ficam). Continuar?')) {
      inp.value = dados.textos.matricula || ''; travar(); return;
    }
    if (temResultados) {
      for (const q of Object.keys(dados.resultados)) await imgGravar(q, null).catch(() => {});
      dados.resultados = {};
    }
    dados.textos.matricula = nova; dados.semente = s;
    salvar();
    location.reload();
  };
  // nas telas das questões, sem matrícula aparece só o aviso
  $$('.tela').forEach(t => {
    if (t.id === 'inicio' || t.id === 'entrega') return;
    const p = document.createElement('p'); p.className = 'pede-matricula';
    p.innerHTML = 'Para abrir esta questão, preencha a sua matrícula na tela <a href="#inicio">Início</a> e clique em <b>Abrir meu recorte</b>. O recorte de satélite das questões depende da matrícula.';
    t.prepend(p);
  });
})();

// ---------- Tutorial interativo (? Dúvida) ----------
const ROTEIROS_TOUR = {
  inicio: [
    { sel: '.c-aluno', titulo: 'Identificação', texto: 'Preencha seu nome e sua matrícula e clique em Abrir meu recorte. As questões só abrem depois disso. Nome e matrícula saem no topo do PDF.' },
    { sel: '.c-recorte', titulo: 'Seu recorte', texto: 'A sua matrícula define uma área real de 3,2 km no Cerrado. É sempre a mesma, em qualquer computador. Suas respostas devem se basear nos mapas desse recorte.' },
    { sel: '.telas', titulo: 'Navegação por telas', texto: 'Cada questão fica numa tela própria. Um ✓ aparece na aba quando todos os itens daquela questão estão completos.' },
    { sel: '#inicio a.botao', titulo: 'Comece pela Questão 1', texto: 'Clique aqui para iniciar. Você pode abrir este botão “? Dúvida” em qualquer questão para ver o que cada parte faz.' }
  ],
  q1: [
    { sel: '#lab1 .l1-barra fieldset:first-of-type', titulo: '1. Escolha os dados de entrada', texto: 'Alterna entre 2 bandas do Sentinel-2 (vermelho e infravermelho) e os 64 números do AlphaEarth.' },
    { sel: '#lab1 .contador', titulo: '2. Neurônios na camada oculta', texto: 'Use − e + para mudar quantos neurônios a rede tem. Ao avançar de item, a tela limpa automaticamente.' },
    { sel: '#lab1 .l1-treino', titulo: '3. Treinar e conferir o acerto', texto: 'Clique em Treinar e compare a barra amarela (rede) com a barra cinza (chute fixo) logo abaixo.' },
    { sel: '#lab1 .b-mapas', titulo: 'Os 3 mapas', texto: 'À esquerda está o satélite; no meio, o gabarito do MapBiomas; à direita, onde a rede acertou (amarelo) ou errou (vermelho/azul).' },
    { sel: '#q1 .roteiro', titulo: 'Painel de itens', texto: 'Fica à direita da ferramenta (em tela estreita, logo abaixo dela). Siga os passos 1, 2 e 3. Você só libera o próximo item depois de clicar em Registrar resultado (botão amarelo) e escrever sua resposta.' }
  ],
  q2: [
    { sel: '#frases .fr-carga', titulo: 'Carregar o modelo', texto: 'Clique aqui uma vez para baixar o modelo de embeddings (~120 MB). Ele roda direto no seu navegador.' },
    { sel: '#frases .fr-lista', titulo: '1. Escolha uma descrição', texto: 'Clique na paisagem que você quer testar. A busca não pode repetir palavras da descrição escolhida.' },
    { sel: '#frases .fr-busca', titulo: '2. Escreva a busca e veja o ranking', texto: 'No item a, descreva a paisagem com outras palavras. No item b, escreva o contrário dela para tentar enganar o modelo.' },
    { sel: '#q2 .bt-exemplo', titulo: 'Veja um exemplo', texto: 'Se ficar em dúvida sobre o que digitar, abra este pop-up com dois casos ilustrativos.' },
    { sel: '#q2 .roteiro', titulo: 'Registre e responda', texto: 'Quando a busca cumprir o objetivo do item, clique no botão amarelo Registrar resultado e escreva sua resposta para liberar o próximo item.' }
  ],
  q3: [
    { sel: '#lab3 .l3-mapas', titulo: 'Clique no mapa', texto: 'Escolha um ponto do recorte para usar os 64 números do AlphaEarth desse pixel como base da comparação.' },
    { sel: '#lab3 .l3-modos', titulo: 'Referência e Inspecionar', texto: 'Use Referência para trocar o pixel base e Inspecionar (só disponível no item b) para checar um ponto sem mudar a referência.' },
    { sel: '#lab3 .limiar', titulo: 'Ajuste o limiar', texto: 'Mova o controle para definir a similaridade mínima: limiar alto acende poucos pixels e limiar baixo acende muitos.' },
    { sel: '#q3 .roteiro', titulo: 'Siga os três itens', texto: 'Faça os itens a, b e c na ordem e clique no botão amarelo para registrar antes de responder.' }
  ],
  q4: [
    { sel: '#q4 .roteiro', titulo: 'Questão aberta de fechamento', texto: 'Esta questão não usa ferramenta: basta escrever um parágrafo direto (de 4 a 6 linhas) com o conselho que você daria a um colega.' }
  ],
  extra: [
    { sel: '#extra .gee', titulo: 'Nome e coordenadas', texto: 'Copie as coordenadas de um ponto em Goiânia no Google Maps e cole aqui junto com o nome do lugar.' },
    { sel: '#copiar', titulo: 'Copiar o script pronto', texto: 'A página preenche o script do Earth Engine automaticamente com seu lugar e número de sorteio. Cole no Code Editor e clique em Run.' },
    { sel: '#extra .roteiro', titulo: 'Resposta e captura', texto: 'Escreva sua análise e anexe a captura do mapa com o painel (pode colar com Ctrl+V direto no campo de resposta). Este extra é opcional.' }
  ],
  entrega: [
    { sel: '#falta', titulo: 'Lista de conferência', texto: 'Aqui aparecem todos os itens pendentes com links diretos. Quando ficar verde, sua prova está completa.' },
    { sel: '#pdf', titulo: 'Gerar o PDF', texto: 'Clique aqui, escolha “Salvar como PDF” e envie o arquivo no SIGAA dentro do prazo.' },
    { sel: '#baixar', titulo: 'Trocar de computador', texto: 'Use este botão para baixar uma cópia .json das suas respostas e abrir em outro computador se precisar.' }
  ]
};
let tourEl = null, tourPassos = [], tourIdx = 0;
function fecharTour() {
  if (!tourEl) return;
  tourEl.backdrop.remove(); tourEl.foco.remove(); tourEl.caixa.remove();
  window.removeEventListener('resize', posicionarTour);
  window.removeEventListener('scroll', posicionarTour, true);
  document.removeEventListener('keydown', teclaTour);
  tourEl = null;
}
function teclaTour(e) {
  if (e.key === 'Escape') fecharTour();
  else if (e.key === 'ArrowRight') irPassoTour(tourIdx + 1);
  else if (e.key === 'ArrowLeft') irPassoTour(tourIdx - 1);
}
function posicionarTour() {
  if (!tourEl) return;
  const passo = tourPassos[tourIdx];
  const alvo = $(passo.sel);
  if (!alvo) return;
  const r = alvo.getBoundingClientRect(), pad = 6;
  const top = Math.max(4, r.top - pad), left = Math.max(4, r.left - pad);
  const w = Math.min(window.innerWidth - left - 4, r.width + 2 * pad);
  const h = Math.min(window.innerHeight - top - 4, r.height + 2 * pad);
  Object.assign(tourEl.foco.style, { top: top + 'px', left: left + 'px', width: w + 'px', height: h + 'px' });
  const cx = tourEl.caixa;
  if (window.innerWidth <= 760) {
    Object.assign(cx.style, { top: 'auto', bottom: '12px', left: '12px', right: '12px', width: 'auto' });
    return;
  }
  const cw = Math.min(340, window.innerWidth - 24);
  Object.assign(cx.style, { bottom: 'auto', right: 'auto', width: cw + 'px' });
  const ch = cx.offsetHeight || 180;
  let ct = r.bottom + 14, cl = Math.min(Math.max(12, r.left), window.innerWidth - cw - 12);
  if (ct + ch > window.innerHeight - 12) ct = r.top - ch - 14;
  if (ct < 12) {
    ct = Math.max(12, Math.min(window.innerHeight - ch - 12, r.top));
    cl = r.right + 14 + cw <= window.innerWidth - 12 ? r.right + 14 : Math.max(12, r.left - cw - 14);
  }
  ct = Math.max(12, Math.min(window.innerHeight - ch - 12, ct));
  cl = Math.max(12, Math.min(window.innerWidth - cw - 12, cl));
  Object.assign(cx.style, { top: ct + 'px', left: cl + 'px' });
}
function irPassoTour(i) {
  if (i < 0 || i >= tourPassos.length) { fecharTour(); return; }
  tourIdx = i;
  const passo = tourPassos[tourIdx], alvo = $(passo.sel);
  if (alvo) alvo.scrollIntoView({ behavior: 'instant', block: 'center', inline: 'nearest' });
  tourEl.caixa.innerHTML =
    `<div class="tour-topo"><span>Passo ${tourIdx + 1} de ${tourPassos.length}</span><button type="button" class="link tour-x" aria-label="Fechar tutorial">Fechar</button></div>` +
    `<h3>${passo.titulo}</h3><p>${passo.texto}</p>` +
    `<div class="tour-acoes">` +
      `<button type="button" class="botao sec tour-ant" ${tourIdx === 0 ? 'hidden' : ''}>← Anterior</button>` +
      `<button type="button" class="botao tour-prox">${tourIdx === tourPassos.length - 1 ? 'Entendi ✓' : 'Próximo →'}</button>` +
    `</div>`;
  $('.tour-x', tourEl.caixa).onclick = fecharTour;
  $('.tour-ant', tourEl.caixa).onclick = () => irPassoTour(tourIdx - 1);
  $('.tour-prox', tourEl.caixa).onclick = () => irPassoTour(tourIdx + 1);
  requestAnimationFrame(posicionarTour);
}
function iniciarTutorial() {
  fecharTour();
  const tela = $('.tela.ativa');
  const id = tela ? tela.id : 'inicio';
  if (document.documentElement.classList.contains('sem-matricula') && id !== 'inicio' && id !== 'entrega') {
    tourPassos = [{ sel: `#${id} .pede-matricula`, titulo: 'Preencha sua matrícula primeiro', texto: 'Volte à tela Início, digite sua matrícula do SIGAA e clique em “Abrir meu recorte” para liberar esta questão.' }];
  } else {
    const base = ROTEIROS_TOUR[id] || [];
    const visiveis = base.filter(p => {
      const el = $(p.sel);
      if (!el) return false;
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden';
    });
    if (tela && tela.classList.contains('sem-ferramenta')) {
      visiveis.unshift({ sel: `#${id} .q.ativo .lembrete`, titulo: 'Seus resultados anteriores', texto: 'Neste item não há ferramenta: compare aqui os resultados que você já registrou antes de responder.' });
    }
    tourPassos = visiveis.filter(p => { const el = $(p.sel); return el && el.getBoundingClientRect().width > 0; });
  }
  if (!tourPassos.length) return;
  const backdrop = document.createElement('div'); backdrop.className = 'tour-backdrop'; backdrop.onclick = fecharTour;
  const foco = document.createElement('div'); foco.className = 'tour-foco';
  const caixa = document.createElement('div'); caixa.className = 'tour-caixa'; caixa.setAttribute('role', 'dialog'); caixa.setAttribute('aria-label', 'Tutorial da tela');
  document.body.append(backdrop, foco, caixa);
  tourEl = { backdrop, foco, caixa };
  window.addEventListener('resize', posicionarTour);
  window.addEventListener('scroll', posicionarTour, true);
  document.addEventListener('keydown', teclaTour);
  irPassoTour(0);
}
$('#btDuvida')?.addEventListener('click', () => iniciarTutorial());
window.addEventListener('hashchange', fecharTour);
// mostra o tutorial automaticamente na primeira visita a cada questão (depois só pelo botão ? Dúvida)
const TELAS_AUTO_TOUR = new Set(['q1', 'q2', 'q3', 'q4', 'extra']);
document.addEventListener('tela-ativa', e => {
  const id = String(e.detail || '');
  if (!dados.semente || !TELAS_AUTO_TOUR.has(id)) return;
  if (dados.tutoriais && dados.tutoriais[id]) return;
  dados.tutoriais = dados.tutoriais || {};
  dados.tutoriais[id] = true;
  salvar();
  setTimeout(() => { if ($('.tela.ativa')?.id === id) iniciarTutorial(); }, 180);
});

carregarTextos(); salvar();
$$('.q[data-res]').forEach(d => mostrarResultado(d.dataset.q));
mostrarTela(); marcarTelas();
const moverImg3 = q3Antiga
  ? imgLer('3c').then(u => (u ? imgGravar('3b', u) : imgGravar('3b', null)).then(() => imgGravar('3c', null))).catch(() => {})
  : Promise.resolve();
moverImg3.then(() => Promise.all($$('.q[data-res], .q[data-img]').map(d => imgLer(d.dataset.q).then(u => {
  if (!u) return;
  imagens[d.dataset.q] = u;
  if (d.dataset.img) mostrarCaptura(d.dataset.q, u); else mostrarResultado(d.dataset.q);
}).catch(() => {})))).then(depoisDeMudar);
pendencias();
