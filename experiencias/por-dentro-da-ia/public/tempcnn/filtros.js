// Passo 4. Os parâmetros de demonstração e os de inferência são independentes.
function filterNav() {
 const labels=L(['Quantos?','Como aprendem?','Pesos no treino','Aplicar'],['How many?','How they learn','Training weights','Apply'])
 return `<div class="filter-tabs">${labels.map((name,i)=>`<button aria-pressed="${i===state.part}" onclick="go(3,true,${i})">${'ABCD'[i]} · ${name}</button>`).join('')}</div>`
}
function advance(direction){
 const lastPage=n=>n===2?1:n===3||n===5?3:0
 const part=state.part+direction
 if(part>=0&&part<=lastPage(step))go(step,true,part)
 else go(step+direction,true,direction===-1?lastPage(step-1):0)
}
function filterNext(){
 return L(['Treinar um filtro','Ver pesos salvos','Aplicar o filtro','Montar o encoder'],['Train a filter','See saved weights','Apply the filter','Build the encoder'])[state.part]
}
function chooseFilter(f){
 state.filter=f
 showBank()
 helpTerms($('screen'))
}
const windowSize=()=>2*state.branch+3
const branches=()=>seg([3,5,7].map(k=>k+L(' meses',' months')),state.branch,'branch')
function bankPage(){
 return intro(L('De onde vêm os 16 filtros?','Where do the 16 filters come from?'),L('Uma subida e uma queda podem passar pelo mesmo valor. Os filtros ajudam a distinguir trajetórias. Em cada ramo, há 16 filtros na primeira camada e outros 16 na segunda. Alterne entre os filtros para comparar suas respostas.','A rise and a fall can pass through the same value. Filters help tell these patterns apart. Each branch has 16 filters in the first layer and another 16 in the second. Select two filters in turn and compare their responses.'))+
 filterLaunch()+grid(`<div class="row">${point()}${branches()}</div><div class="sub space">${L('Um pixel · primeira camada · cada gráfico mostra 13 meses','One pixel · first layer · each plot shows 13 months')}</div><div id="bank"></div><p class="sub">${L('Uma barra por mês, de outubro a outubro, na mesma escala. Os 16 filtros geram as 16 colunas desse ramo.','One bar per month from October to October, on the same scale. The 16 filters produce this branch’s 16 columns.')}</p>`,
 `<div id="inspect"></div>`+more(L('Por que 16 e não 8 ou 32?','Why 16 rather than 8 or 32?'),`<p><a href="${projectSource('0_self_supervised_learning_ssl')}" target="_blank" rel="noopener">${L('Código do pré-treino','Pretraining code')}</a></p><p>${L('O código do pré-treino registra que a equipe comparou configurações em uma busca em grade. A combinação escolhida tem três ramos, duas camadas por ramo e 16 filtros por camada. Esse número é um hiperparâmetro. Com 8, 16 ou 32 filtros por ramo, a junção dos três ramos teria 24, 48 ou 96 colunas. Mais filtros permitem mais combinações e aumentam o custo. Para saber qual opção funciona melhor seria preciso compará-las na validação.','The pretraining code reports a grid search that selected three branches with two layers and 16 filters per layer in each branch. This number is a hyperparameter. With 8, 16 or 32 filters per branch, joining all three would give 24, 48 or 96 columns. More filters allow more combinations at greater cost. Finding the best choice requires a validation comparison.')}</p>`))
}
function showBank(){
 const h=state.branch,f=state.filter,k=windowSize()
 const first=active().first[h],peak=Math.max(.0001,...first.flat())
 const list=Array.from({length:16},(_,j)=>first.map(row=>row[j]))
 if(!$('bank').children.length)$('bank').innerHTML=list.map((col,j)=>`<button aria-label="${L('Filtro','Filter')} ${j+1}" onclick="chooseFilter(${j})"><b>${j+1}</b><span>${col.map(v=>`<i style="height:${v/peak*100}%"></i>`).join('')}</span></button>`).join('')
 Array.from($('bank').children).forEach((b,j)=>b.setAttribute('aria-pressed',j===f))
 const w=M.heads[h][0].kernel.map(t=>t[0][f]),m=maxIndex(list[f])
 $('inspect').innerHTML=tag(L('Filtro ','Filter ')+(f+1)+' · '+L('ponto ','point ')+letter())+
 info(k+L(' pesos e um viés',' weights and a bias'),L('Cada posição recebe um peso. O centro é o mês analisado. −1 é o mês anterior e +1, o seguinte.','Each position has a weight. The center is the selected month. −1 is the preceding month and +1 is the following month.'))+
 `<div class="coeff">${w.map((v,i)=>`<span><small>${i===h+1?L('centro','center'):(i>h+1?'+':'')+(i-h-1)}</small>${fmt(v,3)}</span>`).join('')}</div><p class="sub">${L('Viés','Bias')} ${fmt(M.heads[h][0].bias[f],4)} · ${list[f][m]>0?L('Maior resposta em ','Peak response in ')+month(m):L('Sem ativação nesta curva','Inactive on this curve')}</p>
 <p class="call">${L('Na segunda camada, cada filtro lê os 16 canais anteriores. São ','In layer two each filter reads the previous 16 channels. That gives ')}<b>${k} × 16 = ${k*16}</b> ${L('pesos e um viés por filtro.','weights and a bias per filter.')}</p>`
}

// Um problema linear pequeno com cinco janelas artificiais, sem viés.
// A resposta desejada mede o centro menos a média dos extremos.
const trainingX=[[0,1,0],[1,0,1],[1,1,1],[1,0,0],[0,0,1]]
const target=x=>x[1]-(x[0]+x[2])/2
const dot3=(x,w)=>sum(x.map((v,j)=>v*w[j]))
function trainingStep(w){
 const residual=trainingX.map(x=>dot3(x,w)-target(x))
 const loss=sum(residual.map(e=>e*e))/trainingX.length
 const gradient=w.map((_,j)=>2*sum(residual.map((e,i)=>e*trainingX[i][j]))/trainingX.length)
 return {loss,gradient,next:w.map((v,j)=>v-.4*gradient[j])}
}
function toyStart(){return {w:[.22,-.14,.08],n:0,example:0}}
function trainFilter(n){
 if(!n)state.toy=toyStart()
 const t=state.toy
 for(let i=0;i<n;i++){t.w=trainingStep(t.w).next;t.n++}
 showTraining()
 helpTerms($('screen'))
}
function trainPage(){
 return intro(L('Como o erro muda os pesos?','How does error change the weights?'),L('Treine um filtro de três meses para destacar picos. Neste exercício, queremos uma resposta positiva no pico, negativa no vale e zero numa linha plana. Clique em “Ajustar uma vez”.','Train a three-month filter to highlight peaks. In this exercise, we want a positive response at a peak, a negative one in a dip and zero on a flat line. Click “Take one step”.'))+
 `<div class="group"><button class="watch" onclick="openFilters()">▶ ${L('Rever os 16 filtros do classificador','Replay the 16 classifier filters')}</button>${slopeButton()}</div>`+grid(`${tag(L('Exercício · cinco exemplos inventados','Exercise · five artificial examples'))}<div class="row space"><b>${L('Três pesos do filtro','Three filter weights')}</b><span id="counter" class="sub"></span></div>
 <div id="weightView"></div><div class="group space"><button class="primary" id="adjust" onclick="trainFilter(1)">${L('Ajustar uma vez','Take one step')}</button><button id="repeat" onclick="trainFilter(10)">${L('+ 10 ajustes','+ 10 steps')}</button><button onclick="trainFilter(0)">${L('Reiniciar','Reset')}</button></div>
 <p class="sub space">${L('Nos desenhos, baixo vale 0 e alto vale 1. O alvo é o centro menos a média dos dois vizinhos. Selecione uma linha para ver a conta.','In the plots low is 0 and high is 1. The target is the center minus the average of its neighbors. Select a row to see the math.')}</p><div id="samples" class="space"></div><div class="sub space" id="exampleCalc"></div><button class="space" onclick="animateToy()">▶ ${L('Ver as três multiplicações','Watch the three products')}</button>`,
 `<div id="learning" aria-live="polite"></div>`+more(L('Ver o próximo ajuste','Inspect the next update'),'<div id="mathNext"></div>')+more(L('A TempCNN procura picos assim?','Does TempCNN look for peaks this way?'),`<p>${L('Só neste exercício escolhemos os picos como alvo. No projeto, o erro vem da reconstrução da curva e, depois, da classificação. A retropropagação calcula como cada peso contribui para o erro. O otimizador Adam usa essa informação para ajustar os pesos de todos os filtros.','Only this exercise assigns a peak target. The project uses reconstruction and then classification error. Backpropagation computes the sensitivity of the loss to each weight. The Adam optimizer uses that information to update all filters.')}</p>`))
}
function showTraining(){
 freeze()
 const t=state.toy,{loss,gradient,next}=trainingStep(t.w)
 const x=trainingX[t.example]
 $('counter').textContent=L('Ajustes','Updates')+' · '+t.n
 $('weightView').innerHTML=`<div class="weightblocks">${t.w.map((v,j)=>`<div><small>${L(['Antes','Centro','Depois'],['Before','Center','After'])[j]}</small><b>${fmt(v,3)}</b><span class="axis"><i style="background:${v>=0?'#007663':'#bf542c'};left:${50+Math.min(0,48*v)}%;width:${48*Math.abs(v)}%"></i></span></div>`).join('')}</div>`
 const names=L(['Pico','Vale','Plana','Queda','Subida'],['Peak','Dip','Flat','Drop','Rise'])
 if(!$('samples').children.length)$('samples').innerHTML=`<div class="sampleline sub"><span>${L('Janela','Window')}</span><span>${L('Alvo','Target')}</span><span>${L('Resposta','Response')}</span></div>`+trainingX.map((z,i)=>`<button class="sampleline" onclick="state.toy.example=${i};showTraining()"><span><svg width="52" height="22" viewBox="0 0 52 22" aria-hidden="true"><polyline fill="none" stroke="currentColor" stroke-width="3" points="${z.map((v,j)=>[j*23+3,18-v*14].join(',')).join(' ')}"/></svg>${names[i]}</span><span>${fmt(target(z),1)}</span><b></b></button>`).join('')
 $('samples').querySelectorAll('button').forEach((b,i)=>{b.setAttribute('aria-pressed',i===t.example);b.querySelector('b').textContent=fmt(dot3(trainingX[i],t.w),3)})
 $('exampleCalc').textContent=x.map((v,j)=>v+' × ('+fmt(t.w[j],3)+')').join(' + ')+' ≈ '+fmt(dot3(x,t.w),3)
 $('learning').innerHTML=tag(L('Erro quadrático médio','Mean squared error'))+`<div class="big">${loss<.00005?'&lt; '+fmt(.00005,5):fmt(loss,4)}</div><p>${L('Cada ajuste usa os cinco exemplos. A rede compara as respostas com os alvos e calcula em que direção mudar cada peso para reduzir o erro.','Each step uses all five examples. The network compares responses with targets and computes which way to move each weight to reduce error.')}</p><p class="call">${t.n===0?L('Repare no pico. Só o centro vale 1. O peso central ainda é negativo, por isso a resposta tem o sinal errado.','Notice the peak. Only the center is 1. The center weight is still negative, so the response has the wrong sign.'):L('Veja como o centro se aproxima de 1 e os lados se aproximam de −0,5. Juntos, os pesos comparam o centro com a média dos vizinhos.','The center approaches 1 and the sides approach −0.5. Together they compare the center with the average of its neighbors.')}</p>`
 $('mathNext').innerHTML=`<p>${L('O gradiente indica como o erro varia quando cada peso muda. Para o peso central, o próximo valor será o peso atual menos 0,4 vezes o gradiente.','The gradient tells us how the loss changes with each weight. The next center weight equals its current value minus 0.4 times the gradient.')}</p><p class="math">${fmt(t.w[1],4)} − ${fmt(.4,1)} × (${fmt(gradient[1],4)}) ≈ ${fmt(next[1],4)}</p><p class="sub">${L('Aqui usamos descida do gradiente, sem viés. O gradiente de cada peso é a média de 2 × (resposta − alvo) × entrada correspondente.','We use gradient descent without bias. Each gradient is the average of 2 × (response − target) × corresponding input.')}</p>`
}
function savedKernel(i,h,f){
 const b=S.fotos[i].blocos[2*h]
 return Array.from({length:b.forma[0]},(_,j)=>b.w[j*b.forma[2]+f])
}
function historyPage(){
 return intro(L('O que aconteceu no treino da rede?','What happened in network training?'),L('Aqui você vê pesos salvos em uma demonstração de pré-treino. Eles começam com pequenos valores sorteados. Avance pelas épocas e observe como cada peso muda enquanto a rede aprende a reconstruir curvas.','These weights were saved during a demonstration pretraining run. They start at small random values. Step through epochs to see each weight change while the network learns to reconstruct curves.'))+
 grid(`<div class="row">${branches()}<select id="snapFilter" aria-label="${L('Filtro','Filter')}" onchange="state.filter=+this.value;update()">${Array.from({length:16},(_,i)=>`<option value="${i}" ${i===state.filter?'selected':''}>${L('Filtro','Filter')} ${i+1}</option>`).join('')}</select></div>
 <div class="space">${legend(L('Início','Initial'),L('Época selecionada','Selected epoch'))}</div><div id="snapWeights"></div>${auto('snap',S.fotos.length-1)}
 <p class="sub space">${L('A posição 0 é o mês central. Os números à esquerda e à direita dele indicam meses anteriores e posteriores.','Position 0 is the center month. Negative and positive offsets indicate earlier and later months.')}</p>`,
 `<div id="snapshot"></div><p class="call">${L('No projeto, a rede aprende a reconstruir a curva e depois a reconhecer as classes. Ninguém escolhe uma tarefa para cada filtro. Este exemplo de pré-treino e o classificador a seguir vêm de execuções distintas.','The network learns to reconstruct the curve, then to recognize classes. Nobody assigns a task to each filter. This pretraining example and the next classifier come from separate runs.')}</p>`+
 more(L('De onde vêm esses números?','Where do these numbers come from?'),`<p>${L('Este pré-treino demonstrativo e o classificador da próxima tela são execuções distintas. Não é possível seguir o mesmo peso de uma execução até a outra.','This pretraining demo and the classifier on the next screen are different runs. We cannot trace a single weight from one run into the other.')}</p><p>${L('O código deixa a inicialização a cargo da camada','The code uses the default initializer of')} <a href="https://keras.io/api/layers/convolution_layers/convolution1d/" target="_blank" rel="noopener">Conv1D</a> (Glorot uniform). <a target="_blank" rel="noopener" href="https://github.com/boliveirageo/dltempcnn/blob/b0ee96280b26a609cc10781b1b57e6cc743d2b4a/scripts/train_model/0_self_supervised_learning_ssl.py">${L('Pré-treino','Pretraining')}</a> · <a target="_blank" rel="noopener" href="https://github.com/boliveirageo/dltempcnn/blob/b0ee96280b26a609cc10781b1b57e6cc743d2b4a/scripts/train_model/1_finetunning_model.py">${L('Ajuste fino','Fine-tuning')}</a></p>`))
}
function showSnapshots(){
 const {branch:h,filter:f,snap:i}=state
 const before=savedKernel(0,h,f),after=savedKernel(i,h,f)
 const w=Math.max(...S.fotos.flatMap((_,j)=>savedKernel(j,h,f).map(Math.abs)))
 const bar=(v,color)=>`<span class="axis"><i style="left:${50+Math.min(0,v/w*48)}%;width:${Math.abs(v/w)*48}%;background:${color}"></i></span><b>${fmt(v,4)}</b>`
 $('snapWeights').innerHTML=after.map((v,j)=>`<div class="snapshot"><strong>${j>h+1?'+':''}${j-h-1}</strong>${bar(before[j],'var(--a)')}${bar(v,'var(--b)')}</div>`).join('')
 $('when').textContent=L('Época ','Epoch ')+S.fotos[i].epoca
 $('snapshot').innerHTML=tag(L('Peso central · filtro ','Center weight · filter ')+(f+1))+info(fmt(before[h+1],4)+' → '+fmt(after[h+1],4),L('Na época zero, a rede ainda não aprendeu com os exemplos. Em cada época, ela percorre o conjunto de treino e ajusta os pesos em vários lotes.','At epoch zero the network has not yet learned from examples. In each epoch it goes through the training set and updates weights across batches.'))
}
