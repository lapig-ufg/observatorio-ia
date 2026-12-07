// Questão 2: busca por sentido com um modelo de embeddings de texto que roda no próprio navegador.
'use strict';
(function () {
  const raiz = document.getElementById('frases');
  if (!raiz) return;
  const $ = s => raiz.querySelector(s);
  const MODELO = 'Xenova/paraphrase-multilingual-MiniLM-L12-v2';
  const LIBRARIA = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3';
  const itens = [...raiz.querySelectorAll('.fr-lista li')];
  const textos = itens.map(li => li.textContent.trim());
  const VAZIAS = new Set('a o as os um uma uns umas de da do das dos em na no nas nos e ou com sem por para pra pelo pela pelos pelas que se ao aos à às é ser foi tem há mais muito muita bem já onde como quando não nunca nenhum nenhuma depois antes meio novo nova forte'.split(' '));
  const norm = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const palavras = t => norm(t).match(/[a-z0-9]+/g) || [];
  const proibidasPorAlvo = textos.map(t => new Set(palavras(t).filter(w => !VAZIAS.has(w))));
  const num = v => v.toFixed(2).replace('.', ',');

  let modelo = null, vetores = null, alvo = -1, ultimo = null, itemAtivo = '2a';
  const estado = $('#frEstado');
  function limparBusca() {
    ultimo = null;
    const r = $('#frResultado'); if (r) r.hidden = true;
  }
  function atualizarMissao() {
    const lbl = $('#frLabelBusca');
    if (lbl) {
      lbl.innerHTML = itemAtivo === '2b'
        ? 'Escreva o contrário da descrição (armadilha)'
        : 'Escreva a busca com outras palavras';
    }
    if (ultimo) mostrarVeredito();
  }
  document.addEventListener('item-ativo', e => {
    const q = String(e.detail || '');
    if (q === '2a' || q === '2b') {
      const mudou = q !== itemAtivo;
      itemAtivo = q;
      if (mudou) {
        alvo = -1;
        itens.forEach(l => l.classList.remove('escolhida'));
        const inp = $('#frBusca'); if (inp) inp.value = '';
        limparBusca();
        atualizarAviso();
      }
      atualizarMissao();
    }
  });

  // escolher a descrição-alvo
  itens.forEach((li, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'fr-alvo';
    b.innerHTML = `<span class="fr-n">${i + 1}</span>`; b.append(textos[i]);
    b.onclick = () => {
      if (i !== alvo) limparBusca();
      alvo = i; itens.forEach((l, j) => l.classList.toggle('escolhida', j === i)); atualizarAviso(); $('#frBusca').focus();
    };
    li.textContent = ''; li.append(b);
  });

  async function vetor(lista) { return (await modelo(lista, { pooling: 'mean', normalize: true })).tolist(); }
  const produto = (a, b) => a.reduce((t, x, i) => t + x * b[i], 0);

  $('#frCarregar').onclick = async () => {
    const botao = $('#frCarregar');
    botao.disabled = true; estado.textContent = 'Carregando...';
    try {
      const { pipeline } = await import(LIBRARIA);
      let visto = '';
      modelo = await pipeline('feature-extraction', MODELO, {
        dtype: 'q8',
        progress_callback: p => {
          if (p.status === 'progress' && p.file.endsWith('.onnx')) {
            const s = 'Baixando o modelo: ' + Math.round(p.progress) + '%';
            if (s !== visto) { visto = s; estado.textContent = s; }
          }
        }
      });
      estado.textContent = 'Transformando as oito descrições em números...';
      vetores = await vetor(textos);
      estado.textContent = 'Modelo pronto.';
      botao.hidden = true; raiz.classList.add('pronto');
      $('#frBusca').disabled = false; $('#frBuscar').disabled = false;
      atualizarAviso();
    } catch (e) {
      botao.disabled = false;
      estado.textContent = 'Não consegui carregar o modelo. Confira a internet e tente de novo (Chrome, Edge ou Firefox atualizados).';
    }
  };

  function repetidas() {
    if (alvo < 0) return [];
    const pro = proibidasPorAlvo[alvo];
    return [...new Set(palavras($('#frBusca').value).filter(w => pro.has(w)))];
  }
  function atualizarAviso() {
    const rep = repetidas(), av = $('#frRepetidas');
    if (rep.length) av.textContent = 'Estas palavras já estão na descrição escolhida: ' + rep.join(', ') + '. Troque por outras.';
    else if (modelo && alvo < 0) av.textContent = 'Primeiro clique na descrição que você quer testar.';
    else av.textContent = '';
  }
  $('#frBusca').addEventListener('input', () => {
    if (ultimo && $('#frBusca').value.trim() !== ultimo.busca) limparBusca();
    atualizarAviso();
  });

  async function buscar() {
    const busca = $('#frBusca').value.trim();
    if (!modelo || !busca) return;
    if (alvo < 0 || repetidas().length) { atualizarAviso(); return; }
    $('#frBuscar').disabled = true;
    const [v] = await vetor([busca]);
    const ranking = textos.map((t, i) => ({ i, t, s: produto(v, vetores[i]) })).sort((a, b) => b.s - a.s);
    const pos = ranking.findIndex(r => r.i === alvo) + 1;
    ultimo = { busca, ranking, alvo, pos };
    const ol = $('#frRanking'); ol.innerHTML = '';
    let idx = 0;
    for (const r of ranking) {
      const li = document.createElement('li');
      if (r.i === alvo) li.className = 'e-alvo';
      const barra = document.createElement('span'); barra.className = 'fr-barra'; barra.style.width = Math.max(0, r.s) * 100 + '%';
      const valor = document.createElement('b'); valor.textContent = num(r.s);
      const texto = document.createElement('span'); texto.textContent = `${r.i + 1}. ${r.t}`;
      li.append(valor, texto, barra);
      if (r.i === alvo) { const m = document.createElement('em'); m.textContent = 'a que você queria'; li.append(m); }
      ol.append(li);
      if (idx === 2) { const c = document.createElement('li'); c.className = 'fr-corte'; c.textContent = 'acima: entre as 3 primeiras'; ol.append(c); }
      idx++;
    }
    mostrarVeredito();
    $('#frBuscaFeita').textContent = `“${busca}”`;
    $('#frResultado').hidden = false;
    $('#frBuscar').disabled = false;
  }
  function mostrarVeredito() {
    if (!ultimo) return;
    const veredito = $('#frVeredito'), top3 = ultimo.pos <= 3;
    veredito.className = top3 ? 'acertou' : 'enganou';
    if (itemAtivo === '2b') {
      veredito.textContent = top3
        ? `Caiu na armadilha! Mesmo dizendo o contrário, a descrição ${ultimo.alvo + 1} ficou em ${ultimo.pos}º lugar (entre as 3 primeiras). Clique em Registrar resultado no item b.`
        : `Desta vez o modelo não caiu (ficou em ${ultimo.pos}º lugar). Tente negar um detalhe da descrição (com “sem”, “não”, “nunca”) ou usar um oposto do mesmo tema.`;
    } else {
      veredito.textContent = top3
        ? `A descrição ${ultimo.alvo + 1} ficou em ${ultimo.pos}º lugar (entre as 3 primeiras). Clique em Registrar resultado no item a.`
        : `A descrição ${ultimo.alvo + 1} ficou em ${ultimo.pos}º lugar (fora das 3). Tente outras palavras com o mesmo sentido para trazê-la ao topo.`;
    }
  }
  $('#frBuscar').onclick = buscar;
  $('#frBusca').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); buscar(); } });

  window.registradores['2'] = async q => {
    if (!modelo) return 'Carregue o modelo e faça uma busca antes de registrar.';
    if (!ultimo) return 'Faça uma busca antes de registrar.';
    const top3 = ultimo.pos <= 3;
    if (q === '2a' && !top3) return `A sua descrição ficou em ${ultimo.pos}º lugar (fora das 3). Tente outra busca com o mesmo sentido para colocá-la entre as 3 primeiras.`;
    if (q === '2b') {
      if (!top3) return `A descrição ficou em ${ultimo.pos}º lugar — o modelo não caiu na armadilha. Tente uma busca contrária que ainda assim coloque a descrição entre as 3 primeiras.`;
      const r2a = typeof dados === 'object' && dados.resultados ? dados.resultados['2a'] : null;
      if (r2a && r2a.titulo === `Busca: “${ultimo.busca}”`) return 'Esta é a mesma busca registrada no item a. Faça uma nova busca descrevendo o contrário da paisagem escolhida.';
    }
    const alvoS = ultimo.ranking[ultimo.pos - 1].s;
    const linhas = q === '2b'
      ? [`Descrição escolhida (alvo da armadilha): ${ultimo.alvo + 1}. ${textos[ultimo.alvo]}`,
         `Caiu na armadilha: ficou em ${ultimo.pos}º lugar (similaridade ${num(alvoS)}) mesmo com busca contrária.`]
      : [`Descrição que eu queria: ${ultimo.alvo + 1}. ${textos[ultimo.alvo]}`,
         `Ficou em ${ultimo.pos}º lugar, entre as 3 primeiras (similaridade ${num(alvoS)}).`];
    const tabela = [['Lugar', 'Similaridade', 'Descrição'], ...ultimo.ranking.map((r, i) => [`${i + 1}º`, num(r.s), `${r.i + 1}. ${r.t}`])];
    await window.registrar(q, { titulo: `Busca: “${ultimo.busca}”`, linhas, tabela, destaque: [ultimo.pos] });
    return `Registrado no item ${q.slice(1)}.`;
  };

  // teste automático (usado para montar o gabarito)
  window.frTestar = async buscas => {
    const r = {};
    for (const b of buscas) {
      const [v] = await vetor([b]);
      r[b] = textos.map((t, i) => [+produto(v, vetores[i]).toFixed(2), t]).sort((a, c) => c[0] - a[0]).slice(0, 3);
    }
    return r;
  };
  window.frVetor = async t => (await vetor([t]))[0];
})();
