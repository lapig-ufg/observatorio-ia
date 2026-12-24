// Passo 6: experiências isoladas dos parâmetros salvos e do classificador.
function backStart(){
 return {month:4,stage:0,layer:0,f:14,c:0,offset:0,shift:0,run:null}
}
function backNav(){
 return `<div class="filter-tabs">${L(['O erro','O caminho de volta','Um peso','Todos os filtros'],['The error','The way back','One weight','All filters']).map((v,j)=>`<button aria-pressed="${j===state.part}" onclick="go(5,true,${j})">${'ABCD'[j]} · ${v}</button>`).join('')}</div>`
}
function backNext(){
 return L(['Seguir o erro','Investigar um peso','Ajustar os filtros','Calcular os logits'],['Trace the error','Inspect a weight','Update filters','Compute logits'])[state.part]
}
const bp=()=>state.bp
const original=()=>S.fotos[state.epoch].blocos
const inputSeries=()=>examples[state.pick]
function getDemo(){
 const d=bp()
 if(!d.run||d.run.epoch!==state.epoch||d.run.y!==inputSeries())d.run=newRun(inputSeries(),state.epoch)
 return d.run
}
function numeric(v,n=5){
 if(v===0)return '0'
 return Math.abs(v)<10**(-n)?v.toExponential(2).replace('.',L(',','.')).replaceAll('-','−'):fmt(v,n)
}
const signed=(v,n=5)=>(v>0?'+':'')+numeric(v,n)
const ix=()=>{
 const {layer,c,offset,f}=bp(),[k,channels,filters]=original()[layer].forma
 return ((offset+(k-1)/2)*channels+c)*filters+f
}
function layerName(i){
 return i===7?L('Saída','Output'):i===6?L('Decodificador','Decoder'):(3+2*Math.floor(i/2))+L(' meses · camada ',' months · layer ')+(i%2+1)
}
function basicSelect(name,field,opts,selected){
 return `<label>${name}<select id="bp-${field}" onchange="setBP('${field}',+this.value)">${opts.map(([j,t])=>`<option value="${j}" ${selected===j?'selected':''}>${t}</option>`).join('')}</select></label>`
}
const options=(n,fn)=>Array.from({length:n},(_,j)=>[j,fn(j)])
function startBar(){
 return `<div class="row bpTop">${point()}${basicSelect(L('Época de partida','Starting epoch'),'epoch',options(S.fotos.length,i=>S.fotos[i].epoca),state.epoch)}</div>`
}
function inspectBar(){
 const d=bp(),[k,c,n]=original()[d.layer].forma
 return `<div class="bpControls">
 ${basicSelect(L('Camada','Layer'),'layer',options(8,layerName),d.layer)}
 ${basicSelect(L('Filtro','Filter'),'f',options(n,i=>i+1),d.f)}
 ${c>1?basicSelect(L('Canal de entrada','Input channel'),'c',options(c,i=>i+1),d.c):''}
 ${basicSelect(L('Posição','Offset'),'offset',options(k,i=>i-(k-1)/2).map(([_,v])=>[v,v===0?L('Centro','Center'):v>0?'+'+v:v]),d.offset)}
 </div>`
}
function setBP(field,v){
 stop()
 const d=bp()
 if(field==='epoch'){state.epoch=v;d.run=null}
 else d[field]=v
 if(field==='layer'){d.c=0;d.offset=0;d.f=Math.min(d.f,original()[v].forma[2]-1)}
 d.shift=0
 refresh()
 const el=$('bp-'+field)
 if(el)el.focus({preventScroll:true})
}
function selectResidual(i){
 stop();bp().month=i;update()
}
function monthPick(){
 return basicSelect(L('Mês reconstruído','Reconstructed month'),'month',options(13,month),bp().month)
}
function comparison(a,b,c){
 return `<div class="bpNumbers">${[a,b,c].map(([name,val])=>`<div><small>${name}</small><strong>${val}</strong></div>`).join('')}</div>`
}
function errorPage(s){
 return intro(L('Sem rótulo, como a rede sabe que errou?','Without labels, how does the network know it was wrong?'),L('A própria curva é o gabarito. O encoder extrai as características do pixel. O decodificador tenta refazer os 13 valores. Escolha um mês para comparar a tentativa com o valor original.','The curve itself is the answer key. The encoder extracts features from one pixel. The decoder tries to reproduce its 13 values. Pick a month to compare the attempt with the original.'))+
 learningGuide('trainingGuide',bp().month)+grid(`<div class="row">${point()}${legend('Original',L('Reconstrução','Reconstruction'))}</div><div id="plot"></div><div id="bpMonth"></div>${auto('epoch',S.fotos.length-1)}
 <p class="sub space">${L('A animação percorre seis registros do pré-treino demonstrativo. A época selecionada será o ponto de partida das próximas experiências.','Play through six snapshots of the pretraining demo. Your selected epoch is the starting point for the following experiments.')}</p>`,
 `<div id="bpA"></div>`+more(L('Conferir os 13 meses','Inspect all 13 months'),'<div id="bpTable"></div>'))
}
function showError(trace){
 const i=bp().month,y=inputSeries(),v=trace.curve[i],z=trace.errors[i]
 chart('plot',[y,trace.curve],i,0,'selectResidual',210)
 $('when').textContent=L('Época ','Epoch ')+S.fotos[state.epoch].epoca
 $('bpMonth').innerHTML=`<div class="bpControls">${monthPick()}</div>`+comparison(['EVI2 original',fmt(y[i],3)],[L('Reconstruído','Rebuilt'),fmt(v,3)],[L('Diferença','Difference'),signed(v-y[i],3)])
 $('bpA').innerHTML=tag(month(i))+info(L('Quanto faltou ou sobrou?','How far off was it?'),L('A rede faz a conta na escala padronizada. Ela subtrai o valor original da tentativa e eleva a diferença ao quadrado.','The network computes the error on a standardized scale. It subtracts the original from its attempt and squares the difference.'))+
 `<p class="math">${fmt(trace.prediction[i],3)} − (${fmt(trace.z[i],3)}) ≈ ${fmt(z,3)}<br>(${fmt(z,3)})² ≈ ${numeric(z*z,4)}</p><p class="space">${L('A média dos 13 erros ao quadrado dá a perda deste pixel.','The mean of the 13 squared errors gives this pixel’s loss.')}</p><div class="big">${fmt(trace.mse,6)}</div><p class="sub">${L('Para medir esse erro, basta conhecer os valores da curva. A classe ILP só entra na tarefa seguinte, a classificação.','The curve alone is enough to measure this error. ICL labels are used later for classification.')}</p>`
 $('bpTable').innerHTML=`<table class="bpTable"><tr><th>${L('Mês','Month')}</th><th>${L('Alvo','Target')}</th><th>${L('Saída','Output')}</th><th>${L('Erro²','Error²')}</th></tr>${trace.errors.map((e,j)=>`<tr class="${i===j?'marked':''}"><td>${months[j].slice(0,3)}</td><td>${fmt(trace.z[j],2)}</td><td>${fmt(trace.prediction[j],2)}</td><td>${fmt(e*e,3)}</td></tr>`).join('')}</table>`
}
function signalPage(){
 return intro(L('Siga o erro de um mês até o filtro','Follow one month’s error back to a filter'),L('A retropropagação percorre os cálculos de trás para a frente. Em cada etapa ela pergunta quanto o erro mudaria se uma resposta interna variasse um pouquinho.','Backpropagation works backward through the calculations. At each step it asks how much the error would change if an internal response shifted slightly.'))+
 grid(`${startBar()}<div class="row space"><div class="bpControls">${monthPick()}</div><button class="primary" id="traceNext" onclick="nextSignal()"></button></div>
 <div class="signalStrip monthRow">${months.map(m=>`<i>${m.slice(0,3)}</i>`).join('')}</div><div id="signal"></div><p class="sub">${L('Cada faixa tem 13 meses. Cores mais fortes indicam maior sensibilidade dentro da própria faixa. O contorno dourado marca o mês escolhido.','Each strip spans 13 months. Darker colors show greater sensitivity within that strip. The highlight marks your month.')}</p>`,
 `<div id="bpB" aria-live="polite"></div>`+more(L('Ver um caminho com números','See one numerical path'),'<div id="numericPath"></div>')+more(L('Como o sinal volta?','How does the signal travel?'),`<p>${L('Na saída, o sinal é 2 × (tentativa − alvo) ÷ 13. Para voltar por uma multiplicação, multiplicamos o sinal pelo peso usado na ida. Quando vários caminhos chegam ao mesmo ponto, somamos os sinais. A ReLU bloqueia o sinal se sua entrada for negativa ou zero. Esse encadeamento é a regra da cadeia.','At the output the signal is 2 × (prediction − target) ÷ 13. To go back through a multiplication, multiply the signal by the forward weight. Where paths meet, add their signals. ReLU blocks the signal for zero or negative inputs. This is the chain rule.')}</p><p>${L('A cor resume a soma dos valores absolutos dos sinais de cada mês, sem comparar escalas entre faixas. Os cálculos preservam os sinais positivos e negativos.','Color represents the sum of absolute sensitivities per month, scaled separately within each strip. Calculations preserve positive and negative signs.')}</p>`))
}
function nextSignal(){
 bp().stage=(bp().stage+1)%5
 update()
}
function showSignal(trace){
 const {month:m,stage}=bp(),b=reversePixel(trace,m)
 const entries=[b[7].incoming,b[7].dx,b[6].dx,b[1].dx,b[0].delta]
 const rowNames=L(['Saída reconstruída','Decodificador','Junção dos três ramos','Ramo de 3 meses','Primeira camada'],['Reconstructed output','Decoder','All three branches','Three-month branch','First layer'])
 const captions=L(['Um erro dá o sinal','De volta ao decodificador','A volta se divide','Um ramo em detalhe','Chegamos ao peso'],['An error starts the signal','Back to the decoder','The path splits','Inside one branch','Reaching a weight'])
 const texts=L([
 'Partimos de um único mês. Se a tentativa ficou abaixo do alvo, aumentar essa saída um pouco ajudaria. Se ficou acima, diminuir ajudaria.',
 'Para reconstruir um mês, o filtro de saída combinou até três meses de 16 canais. Na volta, cada caminho recebe o sinal multiplicado pelo peso que usou na ida.',
 'O decodificador leu 48 colunas. O sinal volta a cada uma delas e se separa nos três ramos. Cada ramo recebe as suas 16 colunas.',
 'Acompanhe agora o ramo de três meses. A segunda camada devolve o sinal aos 16 canais da primeira. Um só erro pode alcançar vários meses porque as janelas se sobrepõem.',
 'O filtro 15 reutilizou o peso central nos 13 meses. Em cada posição, multiplicamos o sinal local pelo valor de entrada. A soma indica como este mês de saída afeta o peso.'
 ],[
 'Start with one month. If the prediction was too low, increasing that output slightly would help. If it was too high, decreasing it would help.',
 'To rebuild one month, the output filter combined up to three months across 16 channels. Each path sends back the signal multiplied by the weight it used on the way in.',
 'The decoder read 48 columns. The signal goes back to each column and splits into three branches of 16 columns each.',
 'Follow the three-month branch. Layer two sends signals to the 16 channels of layer one. Overlapping windows allow a single error to reach several months.',
 'Filter 15 reused its center weight across 13 months. At each position multiply the local signal by the input. Their sum gives this output month’s contribution to the weight gradient.'
 ])
 $('traceNext').textContent=stage===4?L('↻ Repetir','↻ Replay'):L('Voltar uma camada ↓','Trace back ↓')
 $('signal').innerHTML=entries.map((a,j)=>{
  const values=a.map(row=>sum(row.map(Math.abs))),max=Math.max(...values)||1
  return `<button onclick="bp().stage=${j};update()" class="rung ${j===stage?'here':''} ${j>stage?'waiting':''}" aria-current="${j===stage?'step':'false'}"><span>${j+1} · ${rowNames[j]} <small>13 × ${a[0].length}</small></span><span class="signalStrip">${values.map((v,k)=>`<i class="${k===m?'activeMonth':''}" style="background:rgba(0,105,94,${j>stage?0:.04+.96*v/max})"></i>`).join('')}</span></button>`
 }).join('<div class="down">↓</div>')
 $('numericPath').innerHTML=pathNumbers(trace,m,stage)
 const g=b[0].grad[30]
 $('bpB').innerHTML=tag(L('Etapa ','Stage ')+(stage+1)+' / 5 · '+month(m))+info(captions[stage],texts[stage])+
 (stage===0?`<p class="math">2 × (${fmt(trace.errors[m],4)}) ÷ 13 ≈ ${signed(b[7].incoming[m][0],5)}</p>`:stage===4?`<p class="math">${L('Contribuição de ','Contribution from ')}${month(m)}<br><b>${signed(g,7)}</b></p><p class="sub">${L('Ainda faltam os outros 12 meses. Some as contribuições na próxima tela.','The other 12 months remain. Add their contributions on the next screen.')}</p>`:`<p class="call">${L('Meses com sinal nesta etapa','Months with a signal at this stage')} · ${entries[stage].filter(row=>row.some(v=>v!==0)).length} / 13</p>`)
}

function onePage(){
 return intro(L('Aumentar ou diminuir este peso?','Raise or lower this weight?'),L('Cada mês reconstruído contribui para o gradiente do mesmo peso. Some as 13 contribuições e faça um teste. Mude só esse peso e observe o erro da curva inteira.','Each reconstructed month contributes to the gradient of the same weight. Add all 13 contributions and test the result. Change only that weight and watch the error for the full curve.'))+
 slopeButton()+grid(`${startBar()}${inspectBar()}<div class="row space">${legend(L('Pede aumento','Favors increase'),L('Pede redução','Favors decrease'))}</div><div id="contributions"></div><div id="bpSum"></div>`,
 `${tag(L('Experimento com um peso','One-weight experiment'))}<div id="bpDirection"></div><div class="group space"><button id="less" onclick="perturb(-1)">−0${L(',','.')}001</button><button onclick="perturb(0)">${L('Original','Original')}</button><button id="more" onclick="perturb(1)">+0${L(',','.')}001</button></div><div id="bpEffect" aria-live="polite"></div>`+
 more(L('Como conferir o gradiente?','How to verify the gradient'),'<div id="bpVerify"></div>'))
}
function perturb(dir){
 bp().shift=dir
 showEffect(forwardPixel(inputSeries(),original()))
}
function changeWeight(trace,delta){
 const d=bp(),i=d.layer,q=ix()
 const blocks=trace.layers.map(l=>l.b)
 const w=blocks[i].w.slice()
 w[q]+=delta
 blocks[i]={...blocks[i],w}
 return forwardPixel(inputSeries(),blocks).mse
}
function showEffect(trace){
 const d=bp(),delta=d.shift*.001,loss=delta?changeWeight(trace,delta):trace.mse
 const w=trace.layers[d.layer].b.w[ix()]
 $('bpEffect').innerHTML=`<p class="sub space">${L('Peso','Weight')} · ${numeric(w,6)} → ${numeric(w+delta,6)}</p>
 <div class="bpLoss">${L('Erro médio antes','Loss before')} <b>${fmt(trace.mse,8)}</b></div>
 <div class="bpLoss">${L('Erro médio depois','Loss after')} <b>${fmt(loss,8)}</b></div>
 <p class="call">${delta===0?L('Escolha um dos dois sentidos. Todos os outros pesos ficam fixos.','Choose either direction. All other weights stay fixed.'):loss===trace.mse?L('O erro permaneceu igual.','No change in the loss.'):(loss<trace.mse?L('O erro diminuiu.','Loss decreased.'):L('O erro aumentou.','Loss increased.'))+' Δ = '+signed(loss-trace.mse,8)}</p>`
}
function showOne(trace){
 const d=bp(),i=d.layer,q=ix(),m=d.month
 const g=reversePixel(trace)[i].grad[q]
 const contributions=trace.errors.map((_,j)=>reversePixel(trace,j)[i].grad[q])
 const peak=Math.max(...contributions.map(Math.abs))||1
 $('contributions').innerHTML=contributions.map((v,j)=>`<button class="${j===m?'marked':''}" onclick="selectResidual(${j})"><span>${months[j].slice(0,3)}</span><span class="axis"><i style="background:${v<0?'var(--a)':'var(--b)'};left:${50+Math.min(0,48*v/peak)}%;width:${48*Math.abs(v/peak)}%"></i></span><span>${signed(v,6)}</span></button>`).join('')
 const dir=v=>v<0?L('aumentar','increase'):v>0?L('diminuir','decrease'):L('sem direção','no direction')
 $('bpSum').innerHTML=`<div class="bpLoss">${L('Soma · gradiente','Sum · gradient')} <b>${signed(g,7)}</b></div><p class="sub">${month(m)} → ${dir(contributions[m])} · ${L('13 meses','13 months')} → ${dir(g)}</p>`+
 more(L('Como se formou a parcela de ','What contributes to ')+month(m)+'?',`<p>${L('O peso é compartilhado. Para cada posição da janela multiplicamos o sinal recebido pela entrada correspondente e somamos os produtos.','The weight is shared. For each window center, multiply the returning signal by the corresponding input, then add the products.')}</p><div class="math">${weightTerms(trace,reversePixel(trace,m),i,q).map((v,j)=>months[j].slice(0,3)+' &nbsp; '+signed(v,7)).join('<br>')}<br>Σ ≈ ${signed(contributions[m],7)}</div>`)
 $('bpDirection').innerHTML=info(g<0?L('Tente aumentar','Try increasing'):g>0?L('Tente diminuir','Try decreasing'):L('Gradiente zero','Zero gradient'),L('Um gradiente negativo indica que aumentar um pouco o peso tende a reduzir a perda. Se o gradiente for positivo, vale testar a direção contrária. Com zero, não há direção indicada.','With a negative gradient, a small increase in the weight tends to reduce the loss. For a positive gradient, try the opposite. Zero gives no preferred direction.'))
 const eps=1e-6,check=(changeWeight(trace,eps)-changeWeight(trace,-eps))/(2*eps)
 $('bpVerify').innerHTML=`<p>${L('Fiz duas tentativas com variações de ±0,000001. A diferença entre as perdas dividida por 0,000002 estima o gradiente.','Two trials with changes of ±0.000001 estimate the gradient by dividing the difference in losses by 0.000002.')}</p><p class="math">${L('Estimativa','Estimate')} ≈ ${signed(check,7)}<br>${L('Retropropagação','Backpropagation')} ≈ ${signed(g,7)}</p><p class="sub">${L('O teste manual é independente do ajuste seguinte. Passos grandes podem ultrapassar um mínimo.','Manual changes do not carry over. Large steps can overshoot a minimum.')}</p>`
 showEffect(trace)
}
function updatePage(){
 return intro(L('Agora ajuste os filtros juntos','Now update the filters together'),L('Clique em “Ajustar uma vez”. O Adam usa o gradiente de cada peso e o histórico de ajustes. A rede reconstrói a mesma curva novamente. Compare o erro antes e depois.','Click “Update once”. Adam uses each weight’s gradient and the history of updates. The network reconstructs the same curve again. Compare the loss before and after.'))+
 slopeButton()+grid(`${startBar()}<div class="row space">${legend('Original',L('Reconstrução atual','Current reconstruction'))}<b id="bpCount"></b></div><div id="plot"></div><div class="group"><button class="primary" id="adam" onclick="adjustPixel(1)">${L('Ajustar uma vez','Update once')}</button><button onclick="adjustPixel(5)">${L('+ 5 ajustes','+ 5 steps')}</button><button onclick="adjustPixel(0)">${L('Reiniciar','Reset')}</button></div><div id="bpCompare" aria-live="polite"></div>
 <p class="sub space">${L('Treino didático de um pixel. Mexemos apenas nos pesos das convoluções. A cópia treinada aqui não altera o classificador.','Single-pixel training exercise. Only convolution weights change. These updates do not affect the classifier.')}</p>`,
 `${tag(L('Inspecionar o último ajuste','Inspect the last update'))}${inspectBar()}<div id="bpChanges"></div>`+
 more(L('O que foi simplificado?','What is simplified?'),`<p>${L('Aqui usamos um pixel, a perda de reconstrução e Adam com memória inicial zerada. Ajustamos só os 6.432 pesos das convoluções. Vieses e BatchNorm ficam fixos. Não usamos dropout nem regularização. No projeto, o treino usa lotes de séries, BatchNorm em modo de treino, dropout e regularização L2. Esta experiência não reproduz a evolução entre as épocas salvas.','This demo uses one pixel, reconstruction loss and Adam with zero initial moments. Only 6,432 convolution weights change. Biases and BatchNorm are fixed, with no dropout or regularization. Project training uses batches, training-mode BatchNorm, dropout and L2 regularization. This does not reproduce the updates between saved snapshots.')}</p><p class="math">Adam · α = 0.001 · β₁ = 0.9 · β₂ = 0.999 · ε = 10⁻⁷</p>`))+
 `<div class="space call">${L('Depois do pré-treino, o projeto descarta o decodificador. O encoder passa a alimentar o classificador. A partir daí o treino usa rótulos de uso da terra.','After pretraining the project discards the decoder. The encoder feeds the classifier. Training now uses land-use labels.')}</div>`
}
function adjustPixel(n){
 if(!n)bp().run=null
 const run=getDemo()
 for(let j=0;j<n;j++)adamStep(run)
 update()
}
function showAdam(initial){
 const run=getDemo(),trace=run.trace,last=run.last,prev=last?.trace??trace,d=bp(),i=d.layer,q=ix()
 const back=last?.back??reversePixel(trace)
 const block=run.blocks[i],old=prev.layers[i].b
 const deltas=run.blocks.map((b,k)=>b.w.map((v,j)=>v-prev.layers[k].b.w[j]))
 const changed=sum(deltas.map(delta=>delta.filter(v=>v!==0).length))
 chart('plot',[inputSeries(),trace.curve],null,0,'',198)
 $('bpCount').textContent=L('Ajustes','Updates')+' · '+run.t
 $('bpCompare').innerHTML=comparison([L('Início','Start'),fmt(initial.mse,6)],[L('Antes','Before'),fmt(prev.mse,6)],[L('Depois','After'),fmt(trace.mse,6)])+
 `<p>${last?L('Pesos alterados no último ajuste','Weights changed in last update')+' · <b>'+changed+' / 6432</b>':L('Antes do primeiro ajuste, observe a distância entre as curvas.','Before the first update, look at the gap between the curves.')}</p>`
 const n=block.forma[2]
 const mag=Array.from({length:n},(_,f)=>Math.max(...deltas[i].filter((_,a)=>a%n===f).map(Math.abs)))
 const max=Math.max(...mag)||1
 const diff=deltas[i][q]
 $('bpChanges').innerHTML=`<div class="bpTiles">${mag.map((v,j)=>`<button aria-pressed="${j===d.f}" onclick="setBP('f',${j})" style="background:rgba(0,105,94,${.04+.35*v/max})">${j+1}</button>`).join('')}</div><p class="sub">${L('Escolha um filtro. A cor mostra a maior mudança absoluta entre seus pesos nesta camada.','Pick a filter. Color shows the largest absolute change among its weights within this layer.')}</p>
 <div class="bpLoss">${L('Peso anterior','Previous weight')}<b>${numeric(old.w[q],7)}</b></div>
 <div class="bpLoss">${L('Gradiente','Gradient')}<b>${signed(back[i].grad[q],7)}</b></div>
 <div class="bpLoss">${L('Ajuste','Update')}<b>${signed(diff,7)}</b></div>
 <div class="bpLoss">${L('Peso atual','Current weight')}<b>${numeric(block.w[q],7)}</b></div>
 ${more(L('Ver todos os pesos deste filtro','See every weight of this filter'),`<div class="bpScroll"><table class="bpTable"><tr><th>${L('Pos. / canal','Pos. / ch.')}</th><th>${L('Antes','Before')}</th><th>${L('Gradiente','Gradient')}</th><th>${L('Depois','After')}</th></tr>${block.w.map((w,j)=>j%n!==d.f?'':`<tr class="${j===q?'marked':''}"><td>${Math.floor(j/(n*block.forma[1]))-(block.forma[0]-1)/2} / ${Math.floor(j/n)%block.forma[1]+1}</td><td>${fmt(old.w[j],5)}</td><td>${signed(back[i].grad[j],4)}</td><td>${fmt(w,5)}</td></tr>`).join('')}</table></div>`)}
 <p class="sub space">${L('Um gradiente zero pode deixar o peso igual. Em ajustes posteriores, o histórico do Adam também influencia a direção.','A zero gradient can leave a weight unchanged. In later steps Adam’s history also influences the direction.')}</p>`
}
function renderBP(){
 const trace=forwardPixel(inputSeries(),original())
 ;[showError,showSignal,showOne,showAdam][state.part](trace)
}
function pathNumbers(trace,m,stage){
 const {best,total,count}=tracePaths(trace,m)
 if(!count)return L('Para este mês, todos os caminhos até esse peso têm contribuição zero. Experimente outro mês.','For this month every path to this weight contributes zero. Try another month.')
 return `<p>${L('Há ','There are ')}<b>${count}</b> ${L('caminhos com contribuição diferente de zero. Acompanhe o de maior contribuição em valor absoluto.','paths with nonzero contributions. Follow the one with the largest absolute contribution.')}</p>
 ${best.slice(0,stage+1).map(({value,t,f,scale,factor},i)=>`<p class="math"><b>${i+1} · ${month(t)} ${i?' · '+L('canal ','channel ')+(f+1):''}</b><br>${i?numeric(best[i-1].value,6)+' × ('+numeric(scale,5)+') × ('+numeric(factor,5)+') ≈ ':''}${signed(value,7)}</p>`).join('')}
 <p class="sub">${stage<4?L('Avance uma etapa para ver a próxima conta. A cada multiplicação entram o sinal anterior, a derivada local da ativação e normalização e o peso da conexão.','Advance to see the next calculation. Multiply the previous signal by the local activation and normalization derivative and by the connection weight.'):L('No último passo, multiplicamos pela entrada em vez do peso. A soma de todos os caminhos é ','In the last step we multiply by the input instead of the weight. All paths sum to ')+signed(total,7)+'.'}</p>`
}
