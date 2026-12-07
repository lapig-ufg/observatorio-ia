// Questão 3: escolha um pixel de referência e veja quais pixels o AlphaEarth acha parecidos com ele.
'use strict';
window.recorte.then(rc => {
  const raiz = document.getElementById('lab3');
  if (!raiz) return;
  const $ = s => raiz.querySelector(s);
  const { N, C } = rc, P = N * N, HA = (rc.info.passo ** 2) / 1e4;
  const cMapa = $('#l3Mapa'), cRef = $('#l3Ref');
  let ref = -1, insp = -1, sim = null, limiar = 0.94, modo = 'ref';
  const camada = document.createElement('canvas'); camada.width = camada.height = N;
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const num = (v, c = 2) => v.toFixed(c).replace('.', ',');
  const pct = f => { const v = f * 100; return (v > 0 && v < 1 ? v.toFixed(1).replace('.', ',') : Math.round(v)) + '%'; };
  const col = k => k % N + 1, lin = k => Math.floor(k / N) + 1;
  const nomeClasse = k => CLASSES[C[k]].nome;

  function marca(x, k, e, tipo) {
    const px = (k % N + 0.5) * e, py = (Math.floor(k / N) + 0.5) * e;
    if (tipo === 'ref') {
      x.lineWidth = 4; x.strokeStyle = '#17251e'; x.beginPath(); x.arc(px, py, 13, 0, 7); x.stroke();
      x.lineWidth = 2.5; x.strokeStyle = '#fff'; x.beginPath(); x.arc(px, py, 13, 0, 7); x.stroke();
    } else {
      const r = 11;
      x.lineWidth = 4; x.strokeStyle = '#17251e'; x.strokeRect(px - r, py - r, 2 * r, 2 * r);
      x.lineWidth = 2.5; x.strokeStyle = '#ff4fa3'; x.strokeRect(px - r, py - r, 2 * r, 2 * r);
    }
  }
  function marcas(x, W) { const e = W / N; if (ref >= 0) marca(x, ref, e, 'ref'); if (insp >= 0 && modo === 'insp') marca(x, insp, e, 'insp'); }
  function desenhar() {
    const x = cMapa.getContext('2d'), W = cMapa.width;
    x.imageSmoothingEnabled = true; x.drawImage(rc.img, 0, 0, W, W);
    if (sim) {
      const rgb = hex(CLASSES[C[ref]].cor);
      const im = camada.getContext('2d').createImageData(N, N);
      for (let k = 0; k < P; k++) if (sim[k] >= limiar) im.data.set([rgb[0], rgb[1], rgb[2], 185], k * 4);
      camada.getContext('2d').putImageData(im, 0, 0);
      x.imageSmoothingEnabled = false; x.drawImage(camada, 0, 0, W, W);
    }
    marcas(x, W);
    const y = cRef.getContext('2d'), im2 = camada.getContext('2d').createImageData(N, N);
    for (let k = 0; k < P; k++) im2.data.set([...hex(CLASSES[C[k]].cor), 255], k * 4);
    camada.getContext('2d').putImageData(im2, 0, 0);
    y.imageSmoothingEnabled = false; y.drawImage(camada, 0, 0, cRef.width, cRef.height);
    marcas(y, cRef.width);
    $('#l3Limiar').value = limiar;
    $('#l3LimiarTxt').textContent = num(limiar);
    resumo();
  }
  function contar(t = limiar) {
    const cont = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }; let n = 0, daClasse = 0, acesaDaClasse = 0;
    for (let k = 0; k < P; k++) {
      if (C[k] === C[ref]) daClasse++;
      if (sim[k] >= t) { n++; cont[C[k]]++; if (C[k] === C[ref]) acesaDaClasse++; }
    }
    return { cont, n, cobertura: daClasse ? acesaDaClasse / daClasse : 0, pureza: n ? cont[C[ref]] / n : 0 };
  }
  function resumo() {
    const caixa = $('#l3Resumo'), barra = $('#l3Barra'), leg = $('#l3Legenda');
    barra.innerHTML = ''; leg.innerHTML = '';
    const legMapa = $('#l3MapaLeg');
    if (!sim) {
      caixa.innerHTML = '<p class="l3-vazio">Clique num pixel de um dos mapas para escolher a referência.</p>';
      if (legMapa) legMapa.innerHTML = 'Os pixels parecidos acendem na cor da classe clicada.';
      $('#l3Insp').textContent = ''; return;
    }
    const { cont, n, cobertura, pureza } = contar(), cl = nomeClasse(ref), cor = CLASSES[C[ref]].cor;
    if (legMapa) legMapa.innerHTML = `<i class="ch" style="--c:${cor}"></i>parecidos com <b>${cl}</b> <span class="l3-r" aria-hidden="true"></span> referência` + (modo === 'insp' ? ` <span class="l3-q" aria-hidden="true"></span> inspecionado` : '');
    caixa.innerHTML =
      `<p>Referência <span class="l3-r" aria-hidden="true"></span>: col. ${col(ref)}, lin. ${lin(ref)}, <b>${cl}</b> no MapBiomas.</p>` +
      `<p>Acenderam <b>${pct(n / P)}</b> do recorte (${Math.round(n * HA).toLocaleString('pt-BR')} ha).</p>` +
      `<div class="l3-metricas">` +
        `<div><span>Pureza: do que acendeu, é ${cl}</span><b>${pct(pureza)}</b></div>` +
        `<div><span>Cobertura: quanto de ${cl} do recorte acendeu</span><b>${pct(cobertura)}</b></div>` +
      `</div>`;
    for (const c of [2, 1, 3, 4, 5]) {
      const f = n ? cont[c] / n : 0;
      const s = document.createElement('span'); s.style.width = f * 100 + '%'; s.style.background = CLASSES[c].cor; barra.append(s);
      const li = document.createElement('li'); li.innerHTML = `<i style="background:${CLASSES[c].cor}"></i>${c === 1 ? 'nativa' : CLASSES[c].nome}: <b>${pct(f)}</b>`; leg.append(li);
    }
    $('#l3Insp').innerHTML = insp >= 0 && modo === 'insp' ? `Ponto inspecionado <span class="l3-q" aria-hidden="true"></span>: coluna ${col(insp)}, linha ${lin(insp)}, <b>${nomeClasse(insp)}</b> no MapBiomas, similaridade ${num(sim[insp])} (${sim[insp] >= limiar ? 'acendeu' : 'não acendeu'}).` : '';
  }
  function pixelDe(c, ev) {
    const b = c.getBoundingClientRect();
    const px = Math.min(N - 1, Math.max(0, Math.floor((ev.clientX - b.left) / b.width * N)));
    const py = Math.min(N - 1, Math.max(0, Math.floor((ev.clientY - b.top) / b.height * N)));
    return py * N + px;
  }
  [cMapa, cRef].forEach(c => {
    c.addEventListener('click', ev => {
      const k = pixelDe(c, ev);
      if (k < 0) return;
      if (modo === 'insp' && sim) insp = k;
      else { ref = k; insp = -1; sim = rc.similaridade(k); }
      desenhar();
    });
    c.addEventListener('mousemove', ev => {
      const k = pixelDe(c, ev), h = $('#l3Mouse');
      if (k < 0) { h.textContent = ''; return; }
      h.textContent = `Sob o mouse: coluna ${col(k)}, linha ${lin(k)}, ${nomeClasse(k)}` + (sim ? `, similaridade ${num(sim[k])}` : '');
    });
    c.addEventListener('mouseleave', () => { $('#l3Mouse').textContent = ''; });
  });
  $('#l3Limiar').addEventListener('input', e => { limiar = +e.target.value; desenhar(); });

  function retrato(comInsp) {
    const s = 420, g = 14, W = 2 * s + 3 * g, H = s + 2 * g + 22, c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, W, H);
    x.drawImage(cMapa, g, g, s, s); x.drawImage(cRef, 2 * g + s, g, s, s);
    x.fillStyle = '#17251e'; x.font = '15px "Atkinson Hyperlegible", sans-serif';
    x.fillText(`Parecidos no AlphaEarth (cor de ${nomeClasse(ref)})`, g, s + g + 18);
    x.fillText('Gabarito do MapBiomas (classes reais)', 2 * g + s, s + g + 18);
    return c.toDataURL('image/jpeg', 0.88);
  }
  window.registradores['3'] = async q => {
    const letra = q.slice(1);
    if (!sim) return 'Clique num pixel para escolher a referência antes de registrar.';
    if (q === '3a' && C[ref] !== 2) return `O item a pede uma referência de pasto. A sua é ${nomeClasse(ref)} no gabarito.`;
    const { cont, n, cobertura, pureza } = contar(), cl = nomeClasse(ref);
    if (q === '3b') {
      if (insp < 0) return 'No modo Inspecionar, clique num ponto em que o mapa aceso e o gabarito discordem antes de registrar.';
      const aceso = sim[insp] >= limiar, daClasse = C[insp] === C[ref];
      if (aceso === daClasse) {
        const motivo = aceso
          ? `o pixel acendeu e o MapBiomas diz que ele é ${cl}, a mesma classe da referência.`
          : `o pixel não acendeu e o MapBiomas diz que ele é ${nomeClasse(insp)}, outra classe.`;
        return `O item b pede um ponto em que o mapa aceso e o gabarito discordem. Neste ponto, ${motivo} Escolha outro ponto.`;
      }
    }
    const linhas = [];
    if (q === '3b') {
      linhas.push(`Ponto inspecionado: similaridade ${num(sim[insp])}, ${sim[insp] >= limiar ? 'acendeu' : 'não acendeu'}.`);
      linhas.push(`Referência (círculo): coluna ${col(ref)}, linha ${lin(ref)}, ${cl} no MapBiomas.`);
    }
    linhas.push(
      `Limiar: ${num(limiar)}. Acenderam ${pct(n / P)} do recorte (${Math.round(n * HA).toLocaleString('pt-BR')} ha).`,
      `Dos pixels que acenderam, ${pct(pureza)} são ${cl}; de toda a área de ${cl} do recorte, ${pct(cobertura)} acendeu.`,
      'Pelo MapBiomas, os que acenderam são: ' + [2, 1, 3, 4, 5].map(k => `${CLASSES[k].nome} ${pct(n ? cont[k] / n : 0)}`).join(', ') + '.',
      `Recorte ${rc.info.id}, ${rc.info.municipio}; sorteio ${rc.semente}`
    );
    const titulo = q === '3b'
      ? `Ponto inspecionado (quadrado): coluna ${col(insp)}, linha ${lin(insp)}, ${nomeClasse(insp)} no MapBiomas`
      : `Referência (círculo): coluna ${col(ref)}, linha ${lin(ref)}, ${cl} no MapBiomas`;
    const r = { titulo, linhas, ref, limiar, img: retrato() };
    if (q === '3b') r.insp = insp;
    if (q === '3a') {
      // a mesma referência em vários limiares: mostra a troca entre pureza e cobertura
      const ts = [0.88, 0.90, 0.92, 0.94, 0.96];
      if (!ts.some(t => Math.abs(t - limiar) < 1e-6)) ts.push(limiar);
      ts.sort((a, b) => a - b);
      r.tabela = [['Limiar', 'Acendeu (do recorte)', `Pureza (do que acendeu, é ${cl})`, `Cobertura (quanto de ${cl} acendeu)`]];
      ts.forEach(t => { const c = contar(t); r.tabela.push([num(t), pct(c.n / P), pct(c.pureza), pct(c.cobertura)]); });
      r.destaque = [1 + ts.findIndex(t => Math.abs(t - limiar) < 1e-6)];
    }
    await window.registrar(q, r);
    return `Registrado no item ${letra}.`;
  };
  // o item ativo do roteiro sugere o modo do clique, mas o aluno pode alternar nos botões
  function definirModo(m) {
    modo = m;
    $('#l3ModoRef')?.classList.toggle('ativo', modo === 'ref');
    $('#l3ModoInsp')?.classList.toggle('ativo', modo === 'insp');
    $('#l3Clique').innerHTML = modo === 'insp'
      ? '<b>Clique</b> marca um ponto para inspecionar <span class="l3-q" aria-hidden="true"></span>. A referência <span class="l3-r" aria-hidden="true"></span> fica onde está.'
      : '<b>Clique</b> num pixel para escolher a referência <span class="l3-r" aria-hidden="true"></span>.';
    desenhar();
  }
  $('#l3ModoRef')?.addEventListener('click', () => definirModo('ref'));
  $('#l3ModoInsp')?.addEventListener('click', () => definirModo('insp'));
  let itemAtual = '';
  function aplicarItem(q) {
    if (!q.startsWith('3')) return;
    const mudou = !!itemAtual && q !== itemAtual;
    const anterior = itemAtual;
    itemAtual = q;
    if (mudou && q === '3a') {
      ref = -1; insp = -1; sim = null; limiar = 0.94;
    } else if (q === '3b' && anterior !== '3c') {
      // o item b parte da referência e do limiar registrados no item a; o ponto do b é mantido ao voltar do c
      const ra = (typeof dados === 'object' && dados.resultados) ? dados.resultados['3a'] : null;
      if (ra && ra.ref >= 0 && ra.ref < P) { ref = ra.ref; limiar = ra.limiar || 0.94; sim = rc.similaridade(ref); }
      if (mudou) insp = -1;
      const rb = (typeof dados === 'object' && dados.resultados) ? dados.resultados['3b'] : null;
      if (rb && rb.ref === ref && rb.insp >= 0) insp = rb.insp;
    }
    const modos = $('.l3-modos'); if (modos) modos.hidden = q !== '3b'; // Inspecionar só serve no item b
    definirModo(q === '3b' ? 'insp' : 'ref');
  }
  document.addEventListener('item-ativo', e => aplicarItem(String(e.detail || '')));

  window.l3Escolher = k => { ref = k; insp = -1; sim = rc.similaridade(k); desenhar(); };
  window.l3Inspecionar = k => { definirModo('insp'); insp = k; desenhar(); };
  { const atual = document.querySelector('#q3 .q.ativo'); if (atual) aplicarItem(atual.dataset.q); else { const modos = $('.l3-modos'); if (modos) modos.hidden = true; definirModo('ref'); } }
});
