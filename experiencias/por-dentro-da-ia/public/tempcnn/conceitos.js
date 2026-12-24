// As contagens do experimento relatado e os parâmetros da demonstração têm origens distintas.
const countText=n=>n.toLocaleString(L('pt-BR','en-US'))
const projectSource=file=>'https://github.com/boliveirageo/dltempcnn/blob/b0ee96280b26a609cc10781b1b57e6cc743d2b4a/scripts/train_model/'+file+'.py'
function trainingSamples(){
 return `<div class="sampleData panel">
 <div class="row"><b>${L('De onde vêm a média e o desvio padrão?','Where do the mean and standard deviation come from?')}</b>${tag(L('LAPIG · experimento relatado','LAPIG · reported experiment'))}</div>
 <div class="splitSample"><strong>${countText(2817)} ${L('séries','series')}</strong><div><b>${countText(1971)} · ${L('pré-treino','pretraining')}</b><b>846 · ${L('teste','test')}</b></div></div>
 <p>${L('Para cada mês, o cálculo usa a coluna das <b>1.971 séries do pré-treino</b>. As 846 séries de teste ficam de fora. Uma linha representa um pixel em uma safra. O mesmo local pode aparecer em mais de uma safra.','For each month, the calculation uses a column of <b>1,971 pretraining series</b>. The 846 test series are held out. One row is one pixel in a growing season. A location can appear in multiple seasons.')}</p>
 <details><summary>${L('Por que padronizar? Compare dois meses','Why standardize? Compare two months')}</summary>
 <p>${L('Um aumento de 0,05 no EVI2 pode ser comum em um mês e raro em outro. Para comparar as variações, expressamos cada distância da média em unidades de desvio padrão. Isso ajuda a evitar que meses mais dispersos tenham mais influência só pela escala.','An EVI2 increase of 0.05 may be common in one month and unusual in another. Expressing distances from the mean in standard deviation units helps keep months with more spread from dominating solely because of scale.')}</p>
 <label class="sub">${L('Acréscimo à média de cada mês','Amount above each monthly mean')} <b id="amount">${fmt(.05)}</b><input id="spread" type="range" min="0" max="0.10" value="0.05" step="0.01" oninput="compareSpread(+this.value)"></label>
 <div id="spreadBars" aria-live="polite">${spreadBars(.05)}</div>
 <p class="sub">${L('Usamos as escalas salvas do classificador. O mesmo acréscimo equivale a mais desvios padrão no mês menos disperso.','Using the saved classifier scales, the same increase is worth more standard deviations in the less variable month.')}</p></details>
 <details><summary>${L('E as amostras do ajuste fino?','What about fine-tuning samples?')}</summary>
 <p>${L('Primeiro, as 1.971 séries entram sem os rótulos. Depois, a equipe usa 1.478 para ajuste fino e 493 para validação interna. O ajuste fino reutiliza as médias e escalas do pré-treino. As cópias criadas para ampliar o treino ficam fora desse cálculo.','First, 1,971 series are used without labels. Later, 1,478 are used for fine-tuning and 493 for internal validation. Fine-tuning reuses the pretraining means and scales. Augmented copies do not enter this calculation.')}</p>
 <p class="sub">${L('Fonte · LAPIG/UFG, aula original, slides 12 a 17. O','Source · LAPIG/UFG, original slides 12–17. The')} <a target="_blank" rel="noopener" href="${projectSource('0_self_supervised_learning_ssl')}">${L('código','code')}</a> ${L('ajusta o StandardScaler antes da divisão interna. Os parâmetros exportados para esta página não registram quantas linhas foram usadas na execução específica.','fits StandardScaler before the internal split. The exported parameters on this page do not include the row count for their specific run.')}</p></details></div>`
}
function spreadBars(delta){
 const js=[M.scale.indexOf(Math.min(...M.scale)),maxIndex(M.scale)]
 return js.map(i=>`<div class="spreadRow"><b>${month(i)}</b><span>${fmt(delta)} ÷ ${fmt(M.scale[i],3)} ≈ <b>${fmt(delta/M.scale[i])}</b></span><div><i style="width:${100*delta/.1*M.scale[js[0]]/M.scale[i]}%"></i></div></div>`).join('')
}
function compareSpread(delta){
 $('amount').textContent=fmt(delta)
 $('spreadBars').innerHTML=spreadBars(delta)
}
function batchValues(raw,B,f){
 const mean=B.mean[f],variance=B.var[f],gain=B.gamma[f],shift=B.beta[f],eps=B.epsilon
 const centered=raw-mean,denom=Math.sqrt(variance+eps),standard=centered/denom
 return {mean,variance,eps,centered,denom,standard,gain,shift,out:standard*gain+shift}
}
function batchPanel(raw,B,f){
 const v=batchValues(raw,B,f),n=x=>fmt(x,4)
 const stages=L(['Soma + viés','Subtrair a média','Dividir pela escala','Ajuste aprendido'],['Sum + bias','Subtract mean','Divide by scale','Learned adjustment'])
 const vals=[raw,v.centered,v.standard,v.out]
 return `<p>${L('BatchNorm significa normalização em lote. Ela ajusta a escala das respostas de cada filtro antes da ReLU, o que pode facilitar o treino da próxima camada. Na entrada da rede, padronizamos o EVI2 por mês. Aqui ajustamos as respostas de um canal dentro da rede.','BatchNorm means batch normalization. It rescales each filter’s responses before ReLU, which can help the next layer train. At the network input, we standardize EVI2 by month. Here we work with a channel inside the network.')}</p>
 <div class="bnLine">${vals.map((x,j)=>`<div><small>${j+1} · ${stages[j]}</small><b>${n(x)}</b></div>`).join('')}</div>
 <p class="sub">${L('Durante o treino, cada canal usa a média e a variância das respostas de todos os meses das séries do lote. Para classificar um pixel, usamos as estimativas de média e variância acumuladas durante o treino. O filtro','During training, a channel uses the mean and variance over the months and series in the batch. At prediction time it uses the stored moving statistics. Filter')} ${f+1} ${L('aprendeu também um multiplicador (γ) e um deslocamento (β).','also learned a multiplier (γ) and a shift (β).')}</p>
 <div class="math">(${n(raw)} − (${n(v.mean)})) ÷ √(${n(v.variance)} + ${numeric(v.eps,5)}) ≈ ${n(v.standard)}<br>${n(v.standard)} × (${n(v.gain)}) + (${n(v.shift)}) ≈ <b>${n(v.out)}</b> → ReLU → ${n(Math.max(0,v.out))}</div>
 <p class="sub">${L('A pequena constante dentro da raiz evita divisão por zero. Valores arredondados.','The small constant inside the square root prevents division by zero. Values are rounded.')} <a target="_blank" rel="noopener" href="https://keras.io/api/layers/normalization_layers/batch_normalization/">Keras · BatchNormalization</a></p>`
}
function denseSize(n){return (624+1)*n+(n+1)*4}
function sizePanel(){
 return `<details class="panel whySize" ontoggle="if(this.open)freeze()"><summary>${L('Por que 32 neurônios? Experimente 16, 32 ou 64','Why 32 neurons? Try 16, 32 or 64')}</summary>
 <p>${L('Cada neurônio aprende uma maneira de combinar as 624 entradas. O número 32 é uma escolha de arquitetura. Mais neurônios permitem mais combinações, exigem mais cálculos e podem facilitar a memorização do treino.','Each neuron learns one way to combine 624 inputs. The width of 32 is an architectural choice. More neurons allow more combinations, require more computation and may encourage memorization.')}</p>
 <div class="sizeDemo"><div class="seg">${[16,32,64].map(n=>`<button aria-pressed="${n===32}" onclick="resizeDemo(this,${n})">${n}</button>`).join('')}</div><div class="sizeOut" aria-live="polite">${sizeDrawing(32)}</div></div>
 <p class="sub">${L('Somamos um viés por neurônio e por saída. Esta simulação só conta parâmetros. O','We count one bias per neuron and output. This simulation only counts parameters. The')} <a href="${projectSource('1_finetunning_model')}" target="_blank" rel="noopener">${L('código de ajuste fino','fine-tuning code')}</a> ${L('fixa 32. Para saber se outra largura funcionaria melhor, seria preciso treinar as alternativas e comparar na mesma validação.','sets 32. To tell whether another width works better, train the alternatives and compare on the same validation data.')}</p></details>`
}
function sizeDrawing(n){
 return `<div class="group"><b>624 →</b><div class="sizeDots">${'<i></i>'.repeat(n)}</div><b>→ 4</b></div><div><b>${countText(denseSize(n))} ${L('pesos e vieses','weights and biases')}</b><br><small>(624 + 1) × ${n} + (${n} + 1) × 4</small></div>`
}
function resizeDemo(el,n){
 const box=el.closest('.sizeDemo')
 box.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b===el))
 box.querySelector('.sizeOut').innerHTML=sizeDrawing(n)
}

function whyFilters(){
 const rows=[[.3,.5,.7],[.7,.5,.3]]
 return `<details id="contrast" ontoggle="if(this.open){freeze();$('origin').open=false}"><summary>${L('Mesmo valor no centro. Como distinguir subida de queda?','Same center value. How can we tell a rise from a fall?')}</summary>
 <p>${L('Para entender a ideia, vamos inventar duas séries de três meses e um filtro simples. No mês central, ambas valem 0,50. O filtro com pesos −1, 0 e +1 subtrai o primeiro valor do último.','For this example we make up two three-month series and a simple filter. Both have 0.50 in the middle. The filter with weights −1, 0 and +1 subtracts the first value from the last.')}</p>
 <div class="filmFilter">${rows.map(([a,b,c],j)=>`<div><svg viewBox="0 0 110 64" aria-hidden="true"><polyline points="10,${82-100*a} 55,32 100,${82-100*c}" stroke="${j?'#ad451f':'#126957'}" stroke-width="4" fill="none"/><circle cx="55" cy="32" r="7" fill="#dc9626"/></svg><div>${[a,b,c].map(v=>fmt(v)).join(' · ')}<br><b>${j?L('Queda','Fall'):L('Subida','Rise')} · ${fmt(c)} − ${fmt(a)} = ${signed(c-a,2)}</b></div></div>`).join('')}</div>
 <p>${L('Na matriz do desenho, os filtros usam pesos aprendidos durante o treino. Em cada ramo, a primeira camada lê a série e produz 16 colunas. A segunda usa outros 16 filtros, cada um lendo as 16 colunas anteriores. Por isso o ramo entrega 16 colunas no fim.','The filters in the diagram use weights learned during training. In each branch, layer one reads the series and produces 16 columns. Layer two uses 16 other filters, each reading all 16 previous columns. The branch therefore ends with 16 columns.')}</p></details>`
}
