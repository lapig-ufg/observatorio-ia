// Duas vistas do mesmo cálculo. Nunca substituem os parâmetros do classificador.
let reel,clockId
function freeze(){
 clearTimeout(clockId);clockId=null
 if($('drawing'))$('drawing').classList.add('paused')
 if($('bulk'))$('bulk').textContent='▶ '+L('Formar a matriz','Build matrix')
 if($('motion'))$('motion').textContent='▶ '+L('Reproduzir','Play')
}
function closeCinema(){
 freeze()
 if($('cinema').open)$('cinema').close()
}
function theater(title,body){
 stop()
 const d=$('cinema')
 d.innerHTML=`<div class="row"><h2 id="filmTitle">${title}</h2><button onclick="closeCinema()">${L('Fechar','Close')} ×</button></div>`+body
 d.oncancel=freeze
 d.showModal();d.scrollTop=0
}
function schedule(fn,ms){
 clearTimeout(clockId)
 if($('drawing'))$('drawing').classList.remove('paused')
 clockId=setTimeout(fn,ms)
 $('motion').textContent='Ⅱ '+L('Pausar','Pause')
}
function convTrace(z,B,i,f){
 const center=(B.kernel.length-1)/2
 const terms=B.kernel.map((slice,j)=>{
  const m=i+j-center,x=z[m]??0,w=slice[0][f]
  return {m,x,w,product:x*w}
 })
 const total=sum(terms.map(t=>t.product)),bias=B.bias[f]
 const raw=terms.reduce((s,t)=>s+t.product,bias)
 const norm=(raw-B.mean[f])*(B.gamma[f]/Math.sqrt(B.var[f]+B.epsilon))+B.beta[f]
 return {terms,total,bias,raw,norm,value:Math.max(0,norm)}
}
function filterLaunch(){
 return `<button class="watch" onclick="openFilters()">▶ ${L('Ver os 16 filtros em ação','Watch all 16 filters at work')}</button>`
}
function openFilters(){
 const r=active(),h=state.branch
 reel={i:state.prep,f:state.filter,h,r,t:0,filled:new Set(),peak:Math.max(.00001,...r.first[h].flat())}
 theater(L('Um pixel, 16 filtros','One pixel, 16 filters'),`
 <div class="row">${tag(L('Ponto ','Point ')+letter()+L(' · 1ª camada · ',' · layer 1 · ')+windowSize()+L(' meses',' months'))}
 <div class="group commands"><button class="primary" id="motion" onclick="playCell()">▶ ${L('Reproduzir','Play')}</button><button onclick="cellStep(-1)">← ${L('Voltar','Back')}</button><button onclick="cellStep(1)">${L('Avançar','Step')} →</button></div></div>
 <p class="sub">${L('Cada quadrado é o mesmo pixel em um mês. O filtro lê os valores padronizados na faixa destacada. Selecione um mês para mover a janela.','Each square shows the same pixel in one month. The filter reads standardized values in the highlighted window. Select a month to shift it.')}</p>
 <div id="zStrip">${r.z.map((v,i)=>`<button onclick="pickCell(${i},reel.f)" aria-label="${month(i)} · ${fmt(v,3)}"><small>${monthTag(i)}</small><i style="background:hsl(${38+110*r.series[i]} 39% ${79-54*r.series[i]}%)"></i>${fmt(v)}</button>`).join('')}</div>
 <div class="projection"><div class="panel">
 <h3 id="focusCell"></h3><div id="products"></div><div id="whyCell" aria-live="polite"></div>
 <details id="bnHelp" ontoggle="if(this.open){freeze();showBatch()}"><summary>${L('O que é BatchNorm? Ver a conta','What is BatchNorm? See the math')}</summary><div id="bnDetail"></div></details>
 <details ontoggle="if(this.open)freeze()"><summary>${L('De onde vêm os valores?','Where do these values come from?')}</summary><div class="sub" id="numbers"></div></details>
 </div><div><div class="row"><b>${L('Meses ↓  Filtros →','Months ↓  Filters →')}</b><b id="counterFilm"></b></div>
 <div id="outputs"><span></span>${Array.from({length:16},(_,f)=>`<span>${f+1}</span>`).join('')}${months.map((_,i)=>`<span>${monthTag(i)}</span>`+r.first[h][i].map((v,f)=>`<button id="resp${i*16+f}" onclick="pickCell(${i},${f})"></button>`).join('')).join('')}</div>
 <div class="group commands"><button class="primary" id="bulk" onclick="if(clockId&&reel.bulk)freeze();else sweep()">▶ ${L('Formar a matriz','Build matrix')}</button><button onclick="completeGrid()">${L('Ver completa','Show all')}</button><button onclick="rewindGrid()">↺ ${L('Reiniciar','Reset')}</button></div>
 <p class="sub">${L('Clique em uma célula para refazer a conta. Branco indica que falta calcular. Um ponto indica zero. Quanto mais escuro o verde, maior a resposta.','Click a cell to replay it. White means pending. A dot means zero. Darker green means a stronger response.')}</p>
 </div></div>`)
 helpTerms($('cinema').querySelector('p'))
 drawCell()
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)playCell()
}
function pickCell(i,f){
 freeze();Object.assign(reel,{i,f,t:0,bulk:false});drawCell()
}
function cellStep(direction){
 freeze()
 reel.bulk=false
 reel.t=Math.min(windowSize()+3,Math.max(0,reel.t+direction))
 drawCell()
}
function playCell(){
 if(clockId)return freeze()
 if(reel.bulk)return sweep()
 const end=windowSize()+3
 if(reel.t===end)reel.t=0
 drawCell()
 function next(){
  reel.t++;drawCell()
  if(reel.t===end)freeze()
  else schedule(next,1750)
 }
 schedule(next,1700)
}
function rewindGrid(){
 reel.filled.clear();pickCell(state.prep,state.filter)
}
function completeGrid(){
 freeze();reel.bulk=false;reel.filled=new Set(Array.from({length:208},(_,j)=>j));reel.t=windowSize()+3;drawCell()
}
function sweep(){
 if(clockId)freeze()
 if(reel.filled.size===208)reel.filled.clear()
 reel.bulk=true
 $('bulk').textContent='Ⅱ '+L('Pausar matriz','Pause matrix')
 const first=reel.i
 const order=Array.from({length:208},(_,j)=>(first*16+j)%208).filter(id=>!reel.filled.has(id))
 function next(){
  const id=order.shift()
  Object.assign(reel,{i:Math.floor(id/16),f:id%16,t:windowSize()+3})
  drawCell()
  if(order.length)schedule(next,reel.i===first?650:90)
  else {reel.bulk=false;freeze()}
 }
 next()
}
function showBatch(){
 const {i,f,h,r}=reel,B=M.heads[h][0]
 $('bnDetail').innerHTML=batchPanel(convTrace(r.z,B,i,f).raw,B,f)
 helpTerms($('bnDetail'))
}
function drawCell(){
 if($('bnHelp').open)showBatch()
 const {i,f,h,r,t,filled,peak}=reel,k=windowSize(),B=M.heads[h][0]
 const {terms,total,bias,raw,norm,value}=convTrace(r.z,B,i,f)
 const id=i*16+f,done=t===k+3
 if(done)filled.add(id)
 const digit=x=>fmt(x,3)
 Array.from($('zStrip').children).forEach((b,j)=>{
  b.className=Math.abs(j-i)<=h+1?'inRange':''
  b.classList.toggle('lit',j===terms[t-1]?.m)
  b.setAttribute('aria-pressed',i===j)
 })
 $('focusCell').textContent=month(i)+' · '+L('Filtro ','Filter ')+(f+1)
 $('products').innerHTML=`<div>${L('Mês','Month')}</div><div>${L('Entrada','Input')}</div><div>× ${L('Peso','Weight')}</div><div>${L('Produto','Product')}</div>`+terms.map(({m,x,w,product},j)=>[months[m]?monthTag(m):L('borda','edge'),digit(x),'× '+digit(w),t>j?digit(product):'…'].map(v=>`<b class="${t===j+1?'lit':''}">${v}</b>`).join('')).join('')
 const note=reel.bulk&&filled.size<208?L('Mesma linha, mesmos meses. A cada coluna, mudam o filtro, seus pesos e seu viés.','Same row, same months. Each column changes the filter, its weights and its bias.'):t===0?L('Usamos uma janela do mesmo pixel ao longo do tempo. Fora da série, entra zero.','We use a window on one pixel over time. Outside the series we use zero.'):
 t<=k?L('Some os produtos já calculados.','Add the products so far.')+' '+L('Soma parcial','Running total')+' ≈ '+digit(sum(terms.slice(0,t).map(a=>a.product))):
 t===k+1?L('Some o viés à soma dos produtos.','Add the bias to the sum of products.'):
 t===k+2?L('A BatchNorm ajusta a escala com os parâmetros salvos deste filtro.','BatchNorm rescales with this filter’s stored parameters.'):
 filled.size===208?L('Matriz completa. Cada coluna corresponde a um dos 16 gráficos da tela anterior.','Matrix complete. Each column matches one of the 16 plots on the previous screen.'):
 L('A ReLU zera valores negativos. A resposta entra na célula marcada. Clique em “Formar a matriz” para continuar.','ReLU sets negative values to zero. Write the result in the marked cell. Select “Build matrix” to continue.')
 $('whyCell').innerHTML=`<div class="math">${L('Soma + viés','Sum + bias')} &nbsp; ${t>k?digit(total)+' + ('+digit(bias)+') ≈ '+digit(raw):'…'}<br>BatchNorm → ${t>=k+2?digit(norm):'…'} &nbsp; ReLU → <b>${done?digit(value):'…'}</b></div><div class="sub">${note}</div>`
 $('numbers').innerHTML=L('Do passo 3, EVI2 menos média, dividido pela escala.','From step 3, EVI2 minus mean, divided by scale.')+'<br>'+terms.map(({m,x})=>months[m]?`${monthTag(m)} &nbsp; (${digit(r.series[m])} − ${digit(M.mean[m])}) ÷ ${digit(M.scale[m])} ≈ ${digit(x)}`:L('Fora da série → 0','Outside the series → 0')).join('<br>')+'<br>'+L('Pesos, viés e parâmetros da BatchNorm vêm do classificador treinado. Valores exibidos com arredondamento.','Weights, bias and BatchNorm parameters come from the trained classifier. Display values are rounded.')
 $('counterFilm').textContent=filled.size+' / 208'
 for(let n=0;n<208;n++){
  const b=$('resp'+n),a=Math.floor(n/16),c=n%16,v=r.first[h][a][c]
  const ready=filled.has(n)
  b.className=n===id?'marked':a===i||c===f?'guide':''
  if(b.dataset.ready===String(ready))continue
  b.dataset.ready=ready
  b.style.backgroundColor=ready?(v?'hsl(168 56% '+(86-60*v/peak)+'%)':'#eeeae1'):'white'
  b.textContent=ready&&!v?'·':''
  b.title=month(a)+' · F'+(c+1)+(ready?' · '+digit(v):'')
  b.setAttribute('aria-label',b.title)
 }
}

function animateToy(){
 const {example,w}=state.toy,x=trainingX[example]
 theater(L('Três valores, três pesos','Three inputs, three weights'),`
 <p>${L('Este é o filtro do exercício. Os valores 0 e 1 descrevem a forma escolhida. Multiplique cada valor pelo peso da sua posição e some os produtos. Aqui não há viés.','This is the practice filter. Zeros and ones describe your chosen shape. Multiply each value by its matching weight, then add the products. There is no bias here.')}</p>
 <div class="space" id="products"></div><div class="math" id="toyTotal"></div>
 <div class="group commands"><button class="primary" id="motion">▶ ${L('Reproduzir','Play')}</button><button id="toyStep">${L('Avançar','Step')} →</button></div>`)
 let frame=0
 const render=()=>{
  $('products').innerHTML=L(['Posição','Entrada','× Peso','Produto'],['Position','Input','× Weight','Product']).map(a=>`<div>${a}</div>`).join('')+
  x.map((v,j)=>[L(['Antes','Centro','Depois'],['Before','Center','After'])[j],v,'× '+fmt(w[j],3),j<frame?fmt(v*w[j],3):'…'].map(a=>`<b class="${j===frame-1?'lit':''}">${a}</b>`).join('')).join('')
  $('toyTotal').textContent=(frame===3?L('Resposta','Response'):L('Soma parcial','Running total'))+' ≈ '+fmt(dot3(x.slice(0,frame),w),3)+' · '+L('Alvo','Target')+' = '+fmt(target(x),1)
 }
 function next(){frame++;render();if(frame===3)freeze();else schedule(next,1600)}
 $('motion').onclick=()=>{if(clockId)return freeze();if(frame===3)frame=0;render();schedule(next,1300)}
 $('toyStep').onclick=()=>{freeze();frame=(frame+1)%4;render()}
 render()
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)$('motion').click()
}
