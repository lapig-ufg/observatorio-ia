const $=id=>document.getElementById(id)
const en=new URLSearchParams(location.search).get('lang')==='en', L=(pt,eng)=>en?eng:pt
const fmt=(v,d=2)=>v.toFixed(d).replace('.',L(',','.')).replace('-','−'),pct=v=>v<.0005?'&lt;0,1%'.replace(',',L(',','.')):fmt(v*100,1)+'%'
const months=L('outubro novembro dezembro janeiro fevereiro março abril maio junho julho agosto setembro outubro','October November December January February March April May June July August September October').split(' ')
const month=i=>months[i]+(i===12?L(' (ano 2)',' (year 2)'):'')
const classes=L(['Agricultura','Pastagem','ILP','Outras'],['Cropland','Pasture','ICL','Other']),short=L(['Agric.','Pasto','ILP','Outras'],['Crop','Past.','ICL','Other'])
const colors=['#a25d0a','#40804d','#006961','#655692']
const chapters=L(['Campo','Série','Encoder','Decisão','Mapa','Teste'],['Field','Series','Encoder','Decision','Map','Test'])
const starts=[0,1,3,6,9,11]
const nexts=L(['Ver os 13 meses','Preparar a curva','Conhecer os filtros','Montar o encoder','Ensinar a rede','Calcular os logits','Aplicar softmax','Corrigir um erro','Mudar a curva','Construir o mapa','Conferir os erros','Recomeçar'],['See all 13 months','Prepare the curve','Explore filters','Build the encoder','Train the network','Compute logits','Apply softmax','Correct an error','Edit the curve','Build the map','Check errors','Restart'])
const intro=(title,lead)=>`<div class="intro"><div class="eyebrow">TempCNN &nbsp; / &nbsp; ${L('Passo','Step')} ${step+1} ${L('de','of')} 12</div><h1 tabindex="-1" id="title">${title}</h1><p class="lead">${lead}</p></div>`
const grid=(a,b)=>`<section class="grid"><div class="panel">${a}</div><aside>${b}</aside></section>`
const more=(a,b)=>`<details><summary>${a}</summary>${b}</details>`
const info=(t,s)=>`<h2>${t}</h2><p>${s}</p>`
const seg=(labels,idx,fn)=>`<div class="seg">${labels.map((v,i)=>`<button aria-pressed="${idx===i}" onclick="${fn}(${i})">${v}</button>`).join('')}</div>`
const legend=(a,b)=>`<div class="legend"><span class="key"><i class="dot"></i>${a}</span><span class="key"><i class="dot orange"></i>${b}</span></div>`
const range=(id,min,max,n,label,inc=1)=>`<input type="range" id="${id}" aria-label="${label}" min="${min}" max="${max}" step="${inc}" value="${n}" oninput="setValue('${id}',+this.value)">`
const auto=(v,end)=>`<div class="controls space"><button id="play" onclick="play('${v}',${end})">▶ ${L('Animar','Play')}</button>${range(v,0,end,state[v],(v==='epoch'||v==='snap')?L('Etapa do treino','Training stage'):L('Mês','Month'))}<b id="when"></b></div>`
let step=0,timer
function initial(){return {part:0,snap:0,toy:toyStart(),pick:0,time:6,prep:5,gap:false,win:5,branch:0,filter:14,chan:0,epoch:0,frame:53,unit:0,cls:2,boost:0,train:[0,0,0,0],updates:0,edit:7,y:examples[0].slice(),tile:4,layer:0,mode:0,row:2,col:0}}
let state=initial()
const point=()=>seg([L('Ponto A','Point A'),L('Ponto B','Point B')],state.pick,'choose')
const letter=()=>state.pick?'B':'A'
const results=examples.map(run)
const active=()=>results[state.pick]
const tag=(v)=>`<div class="eyebrow">${v}</div>`
function choose(i){state.pick=i;state.boost=0;state.y=examples[i].slice();refresh()}
function setValue(key,v){stop();state[key]=v;if(step===4&&key==='row')state.win=v;update()}
function stop(){stopBuild();clearInterval(timer);timer=null;if($('play'))$('play').textContent='▶ '+L('Animar','Play')}
function play(key,end){
 if(timer)return stop()
 $('play').textContent='Ⅱ '+L('Pausar','Pause')
 state[key]=0
 function tick(){ $(key).value=state[key];update();if(state[key]===end)stop() }
 timer=setInterval(()=>{state[key]++;tick()},(key==='epoch'||key==='snap')?1050:730);tick()
}
function chart(id,series,sel=null,band=0,action='',height=190){
 const w=Math.max(266,Math.floor($(id).clientWidth)),left=36,r=18,dx=(w-left-r)/12, x=i=>left+i*dx
 const lo=Math.min(0,Math.floor(Math.min(...series.flat())*5)/5),hi=Math.max(.8,Math.ceil(Math.max(...series.flat())*5)/5)
 const y=v=>14+(hi-v)/(hi-lo)*(height-49)
 let svg=`<svg class="chart" viewBox="0 0 ${w} ${height}" aria-hidden="true">`
 if(sel!==null){
 const v=Math.max(0,sel-band),z=Math.min(12,sel+band)
 svg+=`<rect x="${x(v)-dx*.38}" width="${dx*(z-v+.76)}" y="4" height="${height-32}" rx="6" fill="#f9e8c2"/><path d="M${x(sel)} 5V${height-30}" stroke="#ac6819" stroke-dasharray="3 3"/>`
 }
 for(let i=0;i<=4;i++){let n=lo+(hi-lo)*i/4;svg+=`<path d="M${left-6} ${y(n)}H${w-6}" stroke="#dce5e1"/><text x="0" y="${y(n)+5}" style="font-size:12px">${fmt(n,Number.isInteger(n*10+1e-14)||hi===.8?1:2)}</text>`}
 series.forEach((s,j)=>{
 const col=j?'var(--b)':'var(--a)'
 svg+=`<polyline fill="none" stroke="${col}" stroke-width="${j?2.7:3.5}" stroke-linejoin="round" stroke-dasharray="${j?'7 4':'none'}" points="${s.map((v,i)=>x(i)+','+y(v)).join(' ')}"/>`
 s.forEach((v,i)=>{let k=sel===i?6:3.5;svg+=`<circle cx="${x(i)}" cy="${y(v)}" r="${j?k*.7:k}" stroke="${col}" stroke-width="2" fill="${j?col:'white'}"/>`})
 })
 months.forEach((m,i)=>{
 if(w>490||i%2===0||sel===i&&w>405)svg+=`<text class="${sel===i?'em':''}" x="${x(i)}" y="${height-8}" text-anchor="middle" style="font-size:${w>490?14:12}px">${m.slice(0,3)}</text>`
 if(action)svg+=`<rect x="${Math.max(0,x(i)-dx/2)}" width="${dx}" height="${height}" fill="transparent" class="clickable" onclick="${action}(${i})"><title>${month(i)} · ${series.map(s=>fmt(s[i])).join(' / ')}</title></rect>`
 })
 $(id).innerHTML=svg+'</svg>'
}
function scene(i,mini=false){return `<div class="scene ${mini?'small':''}"><canvas id="scene" aria-hidden="true"></canvas><div class="date" id="date">${month(i)}</div>${examples.map((a,j)=>`<div class="pin ${j?'second':''}"><span class="badge">${j?'B':'A'}</span><span id="pin${j}">${fmt(a[i])}</span></div>`).join('')}</div>`}
function answer(i){
 document.querySelectorAll('.choice button').forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
 $('answer').innerHTML=(i===2?L('<b>Exato.</b> ','<b>Exactly.</b> '):L('<b>É uma hipótese.</b> ','<b>That’s a hypothesis.</b> '))+L('Os dois pontos têm EVI2 de 0,56. Esse índice indica o vigor da vegetação. Sozinho, ele não revela o uso anterior ou posterior da área.','Both points have an EVI2 of 0.56. This index reflects vegetation vigor. On its own it tells us little about earlier or later land use.')
}
function go(n,focus=true,part=0){
 state.part=part
 $('back').style.display=n%12===0?'none':'block'
 stop()
 if(n===4&&step===3){state.chan=state.branch*16+state.filter;state.frame=0;state.win=0}
 if(n===12){state=initial();n=0}
 step=Math.max(0,n)
 history.replaceState(null,'','#'+(step+1)+(step===3?'abcd'[part]:''))
 $('nav').innerHTML=chapters.map((v,i)=>`<button ${step>=starts[i]&&step<(starts[i+1]??12)?'aria-current="step"':''} onclick="go(${starts[i]})"><i>${i+1}</i>${v}</button>`).join('')
 $('main').innerHTML=`<div id="screen"></div><footer>${step?`<button class="bare" onclick="advance(-1)">← ${L('Voltar','Back')}</button>`:`<a class="bare" href="${location.protocol==='file:'?'https://lapig-ufg.github.io/observatorio-ia/por-dentro-da-ia/':'../'}">← ${L('Todas as aulas','All lessons (PT)')}</a>`}<span>${step+1} / 12</span><button id="next" class="primary" onclick="advance(1)">${step===3?filterNext():nexts[step]} &nbsp;${step===11?'↻':'→'}</button></footer>`
 refresh()
 if(focus)$('title').focus({preventScroll:true})
 scrollTo(0,0)
}
function refresh(){stopBuild();
 const s=state
 $('screen').innerHTML=step===3?filterNav()+[bankPage,trainPage,historyPage,pages[3]][s.part](s):pages[step](s)+question(step)
 update()
}
const pages=[
()=>intro(L('Qual dessas áreas combina lavoura e pecuária?','Which field combines crops and livestock?'),L('Na integração lavoura-pecuária (ILP), a mesma área pode produzir grãos e depois servir de pasto. É janeiro. O satélite registra o mesmo índice de vegetação nos dois pontos.','In integrated crop–livestock systems (ICL), the same field can produce grain and later serve as pasture. It’s January. Both points have the same satellite vegetation index.'))+scene(3)+
`<p class="caption">${L('Paisagem ilustrativa · Cada ponto representa um pixel. O EVI2 é o índice de vegetação. A TempCNN vai usar a sequência mensal para prever a classe.','Illustration · Each point represents a pixel. EVI2 measures vegetation. The TempCNN will use each monthly series to predict a class.')}</p><div class="choice"><strong>${L('Qual é o seu palpite?','Your guess?')}</strong>${L(['Ponto A','Ponto B','Ainda não dá para saber'],['Point A','Point B','Too early to tell']).map((a,i)=>`<button onclick="answer(${i})">${a}</button>`).join('')}</div><div class="feedback" id="answer" aria-live="polite"></div>`,
s=>intro(L('O que mudou depois de janeiro?','What changed after January?'),L('Cada curva reúne 13 valores de EVI2 para o mesmo pixel, de outubro a outubro. Clique em um mês ou anime a sequência.','Each curve shows 13 monthly EVI2 values for the same pixel, from October to October. Select a month or play the sequence.'))+scene(s.time,true)+
`<div class="space">${grid(legend('A · EVI2','B · EVI2')+'<div id="plot"></div>'+auto('time',12),'<div id="read"></div>')}</div>`,
s=>intro(L('Como uma imagem vira um número?','How does an image become a number?'),L('O Sentinel-2 mede a luz refletida. Com o vermelho e o infravermelho próximo, calculamos o EVI2. A mediana dos valores válidos representa o mês.','Sentinel-2 measures reflected light. We use red and near-infrared reflectance to calculate EVI2. The median of the valid observations represents each month.'))+
 grid(`<div class="row">${point()}<button aria-pressed="${s.gap}" onclick="state.gap=!state.gap;refresh()">${s.gap?L('Retirar nuvem','Clear cloud'):L('Simular nuvem','Simulate cloud')}</button></div><div id="plot" class="space"></div>${range('prep',0,12,s.prep,L('Mês','Month'))}<p id="read" class="sub"></p>`+more(L('Ver a fórmula do EVI2','Show the EVI2 formula'),`<p>EVI2 = 2.5 × (B8 − B4) / (B8 + 2.4 × B4 + 1)</p><p>${L('Use reflectâncias em escala unitária. Com B8 = 0,40 e B4 = 0,08, o resultado é 0,503, arredondado a três casas.','Use unit-scale reflectance. For B8 = 0.40 and B4 = 0.08 the result is 0.503 to three decimals.')}</p>`),'<div id="side"></div>'),
s=>intro(L('O que um filtro procura?','What does a filter look for?'),L('Agora usamos o classificador treinado. Deslize a faixa dourada. O filtro combina meses vizinhos, sempre com os mesmos pesos. Essa operação é a convolução temporal.','Now we use the trained classifier. Slide the gold band. The filter combines neighboring months with the same weights at each position. This is temporal convolution.'))+
 grid(`<div class="row">${point()}${seg(['3','5','7'].map(k=>k+L(' meses',' months')),s.branch,'branch')}</div><div id="plot" class="space"></div><div class="window" id="window"></div><div id="bars"></div>${auto('win',12)}`,
 `<div class="row">${tag(L('Primeira camada','First layer'))}<select aria-label="${L('Filtro','Filter')}" onchange="state.filter=+this.value;update()">${Array.from({length:16},(_,i)=>`<option value="${i}" ${i===s.filter?'selected':''}>${L('Filtro','Filter')} ${i+1}</option>`).join('')}</select></div><div id="read"></div>`+more(L('Fazer a conta','Show the math'),'<div class="math" id="calc"></div>')),
s=>intro(L('O encoder reúne as pistas','The encoder combines the clues'),L('O encoder é a parte da rede que transforma a curva em uma matriz de características. Três ramos leem a mesma série em paralelo. Cada um aplica duas camadas de 16 filtros.','The encoder is the part of the network that turns a curve into a matrix of features. Three branches read the same series in parallel. Each applies two layers of 16 filters.'))+
 grid(`<div class="row">${point()}<b>${L("Um único pixel","A single pixel")}</b></div>${buildButtons()}<div id="heat" class="space"></div><label class="sub">${L('Mês','Month')}${range('row',0,12,s.win,L('Mês','Month'))}</label><label class="sub">${L('Coluna','Column')}${range('chan',0,47,s.chan,L('Coluna','Column'))}</label><p class="sub" id="read"></p>`,info(L('Por que 48 colunas?','Why 48 columns?'),L('Cada ramo entrega 16 respostas por mês. Juntando os três, cada mês ganha 48 números. Quanto mais escura a célula, maior a resposta.','Each branch outputs 16 responses per month. Together they give us 48 numbers for each month. Darker cells indicate a larger response.'))+`<p class="call" id="side"></p>`+more(L('Por que duas camadas?','Why two layers?'),`<p>${L('A segunda combina os 16 canais da primeira. Com passo 1, duas janelas de tamanho k alcançam até 2k − 1 meses. Assim, 3, 5 e 7 viram 5, 9 e 13. Nas bordas há preenchimento com zeros.','The second layer combines the 16 channels from the first. At stride 1 two windows of size k span up to 2k − 1 months. Thus 3, 5 and 7 become 5, 9 and 13. The edges use zero padding.')}</p>`)),
s=>intro(L('Primeiro, a rede aprende a refazer a curva','First, the network learns to rebuild the curve'),L('No pré-treino, o encoder produz as características e um decodificador tenta recuperar os 13 valores. A diferença orienta o ajuste dos pesos, mesmo sem conhecer a classe.','In pretraining, the encoder produces features and a decoder tries to recover the 13 values. The difference guides weight updates even without a class label.'))+
 grid(`<div class="row">${point()}${legend(L('Original','Original'),L('Reconstrução','Reconstruction'))}</div><div id="plot"></div>${auto('epoch',S.fotos.length-1)}<p class="sub space">${L('A animação usa pesos salvos em diferentes momentos de outro treino demonstrativo do kit, com sua própria padronização.','The replay uses saved weights from a separate demonstration run in the kit with its own standardization.')}</p>`,
 `<div id="read"></div><p class="call">${L('Depois, descartamos o decodificador. O encoder passa a alimentar um classificador, que aprende com exemplos de uso conhecido. Ambos são ajustados juntos.','Next we discard the decoder. The encoder moves on to classification and continues learning from labeled examples.')}</p>`),
s=>intro(L('Como 624 valores viram quatro notas?','How do 624 values become four scores?'),L('A rede lê a tabela linha por linha. Uma camada combina a lista em 32 valores. A camada seguinte os combina de quatro maneiras, uma para cada classe. Cada nota bruta se chama logit.','The network reads the table row by row. One layer combines the list into 32 values. The next combines them in four ways, one per class. Each raw score is a logit.'))+
 grid(`<div class="row">${point()}<b>624 → 32 → 4</b></div><div id="scores" class="space"></div><p class="sub space">${L('Selecione uma classe para ver como a rede calculou a nota. Uma nota pode ser negativa e não tem unidade.','Choose a class to see how the network computed its score. A score can be negative and has no unit.')}</p>`+more(L('Como a lista vira 32 valores?','How does the list become 32 values?'),'<div id="denseLab"></div>')+more(L('Ver os 32 valores e pesos','Inspect all 32 values and weights'),'<div id="terms"></div>'),'<div id="read"></div>'),
s=>intro(L('Quanto vale cada nota no conjunto?','How much does each score count?'),L('O softmax transforma as quatro notas em proporções que somam 100%. A maior nota continua em primeiro lugar. O tamanho da vantagem depende das diferenças entre as notas.','Softmax turns four scores into shares that sum to 100%. The top score stays on top. Its lead depends on the gaps between the scores.'))+
 grid(`<div class="row">${point()}<button onclick="setValue('boost',0);$('boost').value=0">${L('Restaurar','Reset')}</button></div><div id="scores"></div><label for="boost" id="label" class="space" style="display:block"></label>${range('boost',-8,8,s.boost,L('Ajuste no logit da ILP','Change to ICL logit'),.1)}<p class="sub">${L('Experimente tirar 4 pontos da ILP. Esse ajuste manual vale só nesta tela.','Try subtracting 4 points from ICL. This manual change only applies here.')}</p>`,'<div id="read"></div>'),
s=>intro(L('Como a rede aprende com um erro?','How does the network learn from an error?'),L('Imagine que a equipe de campo confirmou ILP. Comece com quatro notas iguais. A cada clique, use a resposta correta para ajustar as notas e observe o erro diminuir.','Suppose the field team confirmed ICL. Start with four equal scores. At each click, use the right answer to adjust the scores and watch the error decrease.'))+
 grid(`<div class="row"><b>${L('Exercício simplificado','Simplified exercise')}</b><span class="sub">${L('Referência','Reference')} · ${classes[2]}</span></div><div id="scores"></div><div class="group space"><button class="primary" onclick="learn()">${L('Ajustar uma vez','Take one step')}</button><button onclick="state.updates=0;state.train=[0,0,0,0];update()">${L('Reiniciar','Reset')}</button></div>`,
 '<div id="read"></div>'+more(L('Do exercício ao treino da TempCNN','From exercise to TempCNN training'),`<p>${L('Aqui, ajustamos apenas quatro notas com passo 1. No ajuste fino do projeto, o erro se propaga de volta pelas camadas e o otimizador Adam atualiza os pesos, inclusive os do encoder. O projeto usou 1.478 séries para ajuste, 493 para validação e 846 para teste.','Here we update only four scores with step size 1. In project fine-tuning, the error signal travels back through the layers and Adam updates the weights, including those of the encoder. The project used 1,478 series for fitting, 493 for validation and 846 for testing.')}</p>`)),
s=>intro(L('Um único mês pode mudar a previsão?','Can a single month change the prediction?'),L('Vamos usar o classificador treinado. No ponto A, troque o EVI2 de maio de 0,29 para 0,55, o valor de B. A cada mudança a rede refaz todas as contas.','Let’s use the trained classifier. At point A, change May from 0.29 to 0.55, the value at B. Each change runs the entire network again.'))+
 grid(`<div class="row">${point()}<button onclick="choose(state.pick)">${L('Restaurar curva','Reset curve')}</button></div><div id="plot"></div><div class="row"><select id="edit" aria-label="${L('Mês','Month')}" onchange="editMonth(+this.value)">${months.map((m,i)=>`<option value="${i}" ${s.edit===i?'selected':''}>${month(i)}</option>`).join('')}</select><b id="value"></b></div>${range('ev',0,.9,s.y[s.edit],'EVI2',.01)}<div class="group"><button onclick="tryMay()">${L('Testar maio com 0,55','Try May at 0.55')}</button>${legend(L('Atual','Current'),L('Original','Original'))}</div>`,
 '<div id="scores"></div><p class="sub call" id="read"></p>'),
s=>intro(L('Repita para cada pixel e surge um mapa','Repeat for each pixel to make a map'),L('A rede lê uma curva por vez. Selecione um quadrado para descobrir quais 13 valores produziram aquela cor. Os pixels vizinhos ficam fora da conta.','The network reads one curve at a time. Select a square to see the 13 values behind its color. Neighboring pixels stay out of the calculation.'))+
 grid(`<div class="row">${seg(L(['Classe prevista','Softmax da ILP'],['Predicted class','ICL softmax']),s.layer,'layer')}<span class="sub">${L('Grade ilustrativa','Example grid')} · 4 × 4</span></div><div class="space"><div class="map" id="map"></div></div><p class="sub space" id="note"></p>`,'<div id="read"></div><div id="plot"></div><div id="scores"></div>'),
s=>intro(L('Quando a rede confunde ILP e agricultura','When the network confuses ICL and cropland'),L('Agora saímos das curvas ilustrativas. No teste relatado pelo LAPIG, a rede acertou 663 das 846 amostras (78,4%). Clique em uma contagem para entender o que aconteceu.','Now we leave the illustrative curves. In the LAPIG test the network got 663 of 846 samples right (78.4%). Select a count to see what happened.'))+
 grid(`<div class="row"><b>${L('Referência ↓','Reference ↓')}</b><b>${L('Previsão da rede →','Prediction →')}</b></div><div id="cm"></div><p class="caption">${L('Verde indica acerto. Laranja destaca as duas confusões mais frequentes. Fonte: aula do LAPIG, slide 20.','Green indicates correct predictions. Orange highlights the two most common errors. Source: LAPIG slides, p. 20.')}</p><div class="space">${seg(L(['ILP de referência','ILP prevista'],['Reference ICL','Predicted ICL']),s.mode,'mode')}</div><p id="rate" class="space"></p>`,
 '<div id="read"></div>'+`<p class="call">${L('Um local pode aparecer em safras diferentes no treino e no teste. Para avaliar novas fazendas, seria preciso separar os locais.','One site may occur in different seasons in training and testing. To assess new farms we would need to hold out entire sites.')}</p>`)+`<div class="panel space"><h3>${L('E os pontos do início?','What about the two starting points?')}</h3>${L('A rede indicou ILP para A e agricultura para B. As curvas mostram como ela decide. Confirmar o manejo exige evidência independente, como o histórico de uso da área.','The network predicted ICL at A and cropland at B. The curves show how the model decides. Confirming management requires independent evidence such as field history.')} <button class="space" onclick="go(9)">${L('Testar outra curva','Test another curve')}</button></div>`
]
function branch(i){state.branch=i;refresh()}
function editMonth(i){state.edit=i;$('edit').value=i;$('ev').value=state.y[i];update()}
function tryMay(){state.pick=0;state.edit=7;state.y=examples[0].slice();state.y[7]=.55;refresh()}
function layer(i){state.layer=i;refresh()}
function mode(i){state.mode=i;refresh()}
function learn(){
 const p=softmax(state.train)
 state.train=state.train.map((v,i)=>v+Number(i===2)-p[i]);state.updates++;update()
}
function prob(p){
 return p.map((v,i)=>`<div class="prob"><div class="row"><span>${classes[i]}</span><b>${pct(v)}</b></div><div class="bar"><div style="background:${colors[i]};width:${100*v}%"></div></div></div>`).join('')
}
const allTiles=M.exemplos.map(run)
const tileId=i=>'ABCD'[Math.floor(i/4)]+(i%4+1)
function changeMonth(i){const key={1:'time',2:'prep',3:'win'}[step];$(key).value=i;setValue(key,i)}
function update(){
 let s=state,r=active(),y=examples[s.pick],i
 if(step===0)paint(3)
 if(step===1){
 i=s.time;paint(i);$('date').textContent=month(i)
 examples.forEach((a,j)=>$('pin'+j).textContent=fmt(a[i]))
 chart('plot',examples,i,0,'changeMonth',160)
 $('read').innerHTML=tag(month(i))+info('A '+fmt(examples[0][i])+' · B '+fmt(examples[1][i]),i<4?L('Até janeiro os valores coincidem. Avance até abril para ver as curvas se afastarem.','Through January the values match. Move to April to see the curves separate.'):i<10?L('Em A, o índice cai de 0,71 em fevereiro para 0,29 em abril. Em B, fica acima de 0,60 nesse intervalo. A diferença é uma pista sobre a vegetação.','At A the index drops from 0.71 in February to 0.29 in April. At B it stays above 0.60 during this period. That difference is a clue about vegetation.'):L('Os valores se aproximam de novo. Se olhássemos só o último outubro, perderíamos a diferença que apareceu em abril.','The values converge again. Looking only at the last October would hide the April difference.'))
 $('when').textContent=months[i]
 }
 if(step===2){
 i=s.prep;let a=y.slice();if(s.gap)a[i]=null
 let d=run(a),v=d.series[i]
 chart('plot',s.gap?[d.series,y]:[y],i,0,'changeMonth')
 $('read').innerHTML=`<b>${month(i)} · ${fmt(v)}</b> · `+(s.gap?L('Estimativa em verde. A linha tracejada mostra a curva original. ','Estimate in green. Dashes show the original. ')+(i===0||i===12?L('Na borda, repetimos o valor válido mais próximo.','At an edge, repeat the closest valid value.'):`(${fmt(y[i-1])} + ${fmt(y[i+1])}) / 2 ≈ ${fmt(v,3)}`):L('Simule uma nuvem para estimar um mês ausente.','Simulate a cloud to estimate a missing month.'))
 $('side').innerHTML=tag(L('Entrada · 13 linhas × 1 coluna','Input · 13 rows × 1 column'))+info(L('Acima ou abaixo da média?','Above or below average?'),L('A padronização compara o valor com o mesmo mês no treino. Subtraímos a média e dividimos pelo desvio padrão.','Standardization compares the value with the same month in training. Subtract the mean and divide by the standard deviation.'))+`<p class="math">(${fmt(v,3)} − ${fmt(M.mean[i],3)}) / ${fmt(M.scale[i],3)} ≈ ${fmt(d.z[i])}</p><p class="sub">${L('Zero indica a média. O teste da nuvem termina aqui. Seguimos com os 13 valores originais.','Zero is average. The cloud experiment ends here. We continue with the original 13 values.')}</p>`
 }
 if(step===3&&s.part===0)showBank()
 if(step===3&&s.part===1)showTraining()
 if(step===3&&s.part===2)showSnapshots()
 if(step===3&&s.part===3){
 i=s.win;let h=s.branch,f=s.filter,B=M.heads[h][0],a=r.first[h].map(row=>row[f]),k=2*h+3,peak=Math.max(...a),weights=B.kernel.map(v=>v[0][f]),z=weights.map((_,j)=>r.z[i+j-h-1]??0),raw=sum(z.map((v,j)=>v*weights[j]))+B.bias[f]
 chart('plot',[y],i,h+1,'changeMonth',160)
 $('window').innerHTML=z.map((v,j)=>{const n=i+j-h-1;return `<span><b>${months[n]?.slice(0,3)??'—'}</b>${fmt(v)}<br>× ${fmt(weights[j])}</span>`}).join('')+`<small>${L('valor padronizado × peso','standardized value × weight')}</small>`
 $('bars').innerHTML=`<div class="sub">${L('Resposta do filtro','Filter response')} ${f+1}</div><div style="display:flex;height:72px;align-items:end;margin:4px 0 0 18px">${a.map((v,j)=>`<button onclick="changeMonth(${j})" aria-label="${month(j)} · ${fmt(v)}" style="border:none;padding:0;height:100%;border-radius:0;border-bottom:1px solid #bacdc3;align-items:end;width:7.69%"><span style="display:block;width:62%;background:${i===j?'#c35521':'#378f80'};height:${100*v/(peak||1)}%;border-radius:4px"></span></button>`).join('')}</div>`
 $('when').textContent=months[i]
 $('read').innerHTML=`<div class="big">${fmt(a[i])}</div><p>${L('Resposta em','Response in')} <b>${month(i)}</b>. ${peak?L('Neste ponto, o filtro responde mais em ','For this point the filter responds most in ')+month(maxIndex(a))+' ('+fmt(peak)+').':L('Este filtro ficou inativo.','This filter was inactive.')}</p><p>${L('A linha mostra o EVI2. O filtro usa os valores padronizados. Barras maiores indicam respostas mais fortes.','The line shows EVI2. The filter uses standardized values. Each bar shows how strongly it responded that month.')}</p>`
 $('calc').innerHTML=z.map((v,j)=>`${fmt(v)} × (${fmt(weights[j],3)})`).join(' +<br>')+`<br>+ (${fmt(B.bias[f],3)}) ≈ ${fmt(raw,3)}<br>BatchNorm → ReLU → ${fmt(a[i])}<br>${L('Valores arredondados. Fora da série usamos zero.','Rounded values. We pad with zeros outside the series.')}`
 }
 if(step===4)heat(r,s)
 if(step===5){
 const out=reconstruct(y,s.epoch)
 chart('plot',[y,out.curve],null,0,'',230)
 $('when').textContent=L('Época ','Epoch ')+S.fotos[s.epoch].epoca
 $('read').innerHTML=tag(L('Erro quadrático médio','Mean squared error'))+`<div class="big">${fmt(out.mse,4)}</div><p>${L('Para cada mês, elevamos a diferença ao quadrado e fazemos a média dos 13 resultados na escala padronizada. Quanto menor, mais fiel a cópia.','Square the difference for each month and average all 13 results on the standardized scale. A smaller number means a closer match.')}</p>`
 }
 if(step>=6)finish(s,r)
 helpTerms($('screen'))
}
function buildButtons(){
 return `<div class="assembly"><div class="row"><button class="primary" id="animate" onclick="animateBuild()"></button><div class="group"><button id="minus" aria-label="${L('Voltar uma linha','Previous row')}" onclick="buildTick(-1)">−</button><button id="plus" onclick="buildTick(1)">${L('+ uma linha','+ one row')}</button></div></div><input id="build" aria-label="${L('Construção das matrizes','Build the matrices')}" type="range" min="0" max="53" oninput="stopBuild();drawBuild(+this.value)"><div class="stagekeys">${L(['Entrada','Camada 1','Camada 2','Juntar','Lista'],['Input','Layer 1','Layer 2','Join','List']).map((v,i)=>`<button onclick="stopBuild();drawBuild(${[13,26,39,40,53][i]})">${v}</button>`).join('')}</div><p id="stageTitle"></p></div>`
}
let animationId=null
function stopBuild(){clearInterval(animationId);animationId=null;if($('animate'))buildLabel()}
function buildLabel(){
 $('animate').textContent=animationId?L('Ⅱ Pausar','Ⅱ Pause'):state.frame===53||!state.frame?L('▶ Construir matrizes','▶ Build matrices'):L('▶ Continuar','▶ Resume')
}
function animateBuild(){
 if(animationId)return stopBuild()
 if(state.frame>=53)drawBuild(0)
 animationId=setInterval(()=>{drawBuild(state.frame+1);if(state.frame===53)stopBuild()},425)
 buildLabel()
}
function buildTick(n){
 stopBuild()
 drawBuild(n===1&&state.frame===53?1:Math.min(53,Math.max(0,state.frame+n)))
}
function drawBuild(frame){
 state.frame=frame
 state.win=frame>40?frame-41:frame===40?0:Math.max(0,frame-1)%13
 $('row').value=state.win
 heat(active(),state)
 helpTerms($('screen'))
}
function heat(r,s){
 const frame=s.frame,m=s.win,j=s.chan,h=Math.floor(j/16),pos=m*48+j
 const phase=frame<=13?0:frame<=26?1:frame<=39?2:frame===40?3:4
 const count=phase===3?13:frame-(phase===4?40:phase*13)
 const stepText=L([
 'O pixel '+letter()+' tem uma medida por mês. Entram os valores de EVI2 já padronizados.',
 'Os filtros leem a coluna da esquerda. Cada ramo produz 16 respostas para o mês destacado.',
 'Cada novo filtro combina 16 canais da primeira camada em meses vizinhos. A forma da tabela se mantém.',
 'As linhas dos três ramos ficam lado a lado. Outubro continua na primeira linha. São 16 + 16 + 16 colunas.',
 'Copiamos 48 números de cada vez para a lista, mantendo a ordem das linhas.'
 ],[
 'Pixel '+letter()+' has one standardized EVI2 value per month.',
 'Filters read the input column. Each branch produces 16 responses for the highlighted month.',
 'Each new filter combines 16 channels from the first layer over neighboring months. The table shape stays the same.',
 'Join the branches side by side. October stays in the first row. There are 16 + 16 + 16 columns.',
 'We copy 48 values at a time to the list, in row order.'
 ])[phase]
 $('build').value=frame;buildLabel()
 $('minus').disabled=frame===0
 document.querySelectorAll('.stagekeys button').forEach((b,i)=>b.setAttribute('aria-pressed',i===phase))
 $('stageTitle').innerHTML=`<b>${['13 × 1','3 × (13 × 16)','3 × (13 × 16)','13 × 48',48*count+' / 624'][phase]}</b> · ${stepText}`
 const table=phase===1?r.z.map((_,i)=>r.first.flatMap(rows=>rows[i])):r.latent
 const peak=Math.max(...table.flat()),v=table[m][j]
 const rows=table.map((row,i)=>`<div class="heatrow ${m===i?'sel':''}"><span>${months[i].slice(0,3)}</span><span>${phase===0&&i>=count?'·':fmt(r.z[i])}</span><span>${phase===0?'':'→'}</span>${row.map((a,f)=>{
 let show=phase>2||(phase>0&&i<count)
 return `<i class="${j===f&&i===m&&show?'chosen':''}" style="background:${show?'rgba('+['0,110,93','178,75,40','151,104,3'][Math.floor(f/16)]+','+(.06+.94*a/peak)+')':'#f2f4f0'};${phase<3&&f%16===0?'border-left:3px solid #fff':''}" ${show?`data-m="${i}" data-j="${f}" title="${month(i)} · ${f+1} · ${fmt(a,3)}"`:''}></i>`
 }).join('')}</div>`).join('')
 $('heat').innerHTML=`<div class="heathead"><span>13 × 1</span>${[3,5,7].map(k=>`<span>${k} ${L('meses','months')}</span>`).join('')}</div>${rows}<div class="heathead"><span></span>${[1,17,33].map(k=>`<span>${k}–${k+15}</span>`).join('')}</div>`
 $('heat').onclick=e=>{if(e.target.dataset.j!==undefined){stopBuild();s.win=+e.target.dataset.m;s.chan=+e.target.dataset.j;$('chan').value=s.chan;$('row').value=s.win;update()}}
 $('read').innerHTML=L('Clique em uma célula preenchida ou use os controles. Cada cor identifica um ramo.','Click a filled cell or use the controls. Each color identifies one branch.')
 const available=phase>=3||phase>0&&m<count
 $('side').innerHTML=!available?`<b>${L('Entrada','Input')} · ${month(m)}</b><br>${phase===0&&m>=count?'…':`EVI2 ${fmt(r.series[m])} → ${fmt(r.z[m],3)}`}`:
 `<b>${month(m)} · ${L('coluna','column')} ${j+1}</b><br>${L('Ramo de','Branch of')} ${3+2*h} ${L('meses','months')} · ${L('filtro','filter')} ${j%16+1}<br>${L('Valor','Value')} <b>${fmt(v,3)}</b>`+
 (phase<3?`<p class="sub">${L('Camada','Layer')} ${phase} · ${L('linha','row')} ${m+1} × ${L('coluna do ramo','branch column')} ${j%16+1}</p>`:
 ` → ${L('posição','position')} <b>${pos+1}</b> / 624<br><span class="sub">${L('A operação Flatten enfileira as linhas.','Flatten places rows end to end.')} ${m} × 48 + ${j+1} = ${pos+1}</span><div class="strip">${Array.from({length:5},(_,k)=>Math.min(619,Math.max(0,pos-2))+k).map(a=>`<span class="${a===pos?'current':''}">${a+1}<br>${a>=count*48?'…':fmt(r.latent.flat()[a])}</span>`).join('')}</div>`)
 if(available){
  const depth=phase===1?0:1,block=M.heads[h][depth],f=j%16
  const inputs=depth?r.first[h]:r.z.map(x=>[x])
  const parts=block.kernel.map((slice,k)=>{
    const time=m+k-h-1,row=inputs[time]
    const part=row?sum(row.map((x,c)=>x*slice[c][f])):0
    return {time,part}
  })
  const raw=sum(parts.map(x=>x.part))+block.bias[f]
  const norm=(raw-block.mean[f])*block.gamma[f]/Math.sqrt(block.var[f]+block.epsilon)+block.beta[f]
  $('side').innerHTML+=more(L('De onde veio esta célula?','Where did this cell come from?'),`<p>${depth?L('Em cada mês da janela, multiplicamos as 16 respostas da primeira camada pelos 16 pesos correspondentes. Cada linha abaixo é a soma desses produtos.','For each month in the window we multiply 16 responses from layer one by their 16 weights. Each row below sums these products.'):L('Cada linha multiplica um valor padronizado pelo peso correspondente.','Each row multiplies a standardized input by its weight.')}</p><div class="math">${parts.map(({time,part})=>(months[time]?.slice(0,3)??'—')+' &nbsp; '+fmt(part,4)).join('<br>')}<br>${L('Viés','Bias')} &nbsp; ${fmt(block.bias[f],4)}<br>${L('Soma','Sum')} ≈ ${fmt(raw,4)}<br>BatchNorm → ${fmt(norm,4)}<br>ReLU → ${fmt(Math.max(0,norm),4)}</div><p>${L('Na borda, meses fora da série contribuem com zero.','Months outside the series contribute zero.')}</p>`)
 }
 if(phase===4)$('side').innerHTML+=`<div style="background:white;height:8px"><div style="background:#007065;height:100%;width:${count/13*100}%"></div></div><small>${count*48} / 624</small>`
}
const quiz={
 4:[L('Quantos pixels há nessa matriz?','How many pixels are in this matrix?'),['1','13','624'],0,L('Toda a matriz descreve um só pixel. São 13 meses e 48 respostas por mês.','The whole matrix describes one pixel. There are 13 months and 48 responses per month.')],
 7:[L('Se os quatro logits forem iguais, quanto a ILP recebe?','If all four logits are equal, what share goes to ICL?'),['0%','25%','100%'],1,L('Os quatro valores exponenciais também são iguais. Cada classe recebe um quarto do total.','All four exponentials are equal. Each class gets one quarter.')],
 9:[L('A previsão mudou. Isso prova que havia gado?','The prediction changed. Does that prove cattle were present?'),L(['Sim','Não'],['Yes','No']),1,L('A rede detecta padrões na vegetação. Precisamos de informação independente sobre o manejo.','The network detects vegetation patterns. Management needs independent evidence.')]
}
function question(n){
 if(!quiz[n])return ''
 const [q,opts]=quiz[n]
 return `<div class="choice check"><strong>${q}</strong>${opts.map((v,i)=>`<button onclick="respond(this,${i})">${v}</button>`).join('')}<div aria-live="polite" id="reply"></div></div>`
}
function respond(b,i){
 document.querySelectorAll('.check button').forEach(a=>a.setAttribute('aria-pressed',b===a))
 $('reply').innerHTML=(quiz[step][2]===i?L('<b>Isso mesmo.</b> ','<b>Correct.</b> '):L('<b>Vamos conferir.</b> ','<b>Let’s check.</b> '))+quiz[step][3]
}
function finish(s,r){
 let i=s.cls
 if(step===6){
 const contributions=r.hidden.map((v,j)=>v*M.dense[1][0][j][i]),b=M.dense[1][1][i],w=Math.max(...r.logits.map(Math.abs))
 $('scores').innerHTML=r.logits.map((v,j)=>`<button class="score" aria-pressed="${i===j}" onclick="state.cls=${j};update()"><span>${classes[j]}</span><span class="axis"><i style="left:${50+Math.min(0,v/w*49)}%;width:${Math.abs(v)/w*49}%"></i></span><b>${fmt(v,3)}</b></button>`).join('')
 $('read').innerHTML=tag('Logit · '+classes[i])+`<div class="big">${fmt(r.logits[i],3)}</div><p>${L('Multiplique cada um dos 32 valores pelo peso da classe e some os produtos. Acrescente o viés, uma parcela fixa aprendida no treino.','Multiply each of the 32 values by its class weight and add the products. Add the bias, a fixed term learned in training.')}</p><p class="math">${fmt(sum(contributions),4)} + (${fmt(b,4)}) ≈ ${fmt(r.logits[i],3)}</p><p class="sub">${L('A classe com a maior nota é','The top scoring class is')} <b>${classes[r.best]}</b>.</p>`
 const u=s.unit,a=r.latent.flat(),weights=M.dense[0][0],bias=M.dense[0][1][u],total=sum(a.map((v,k)=>v*weights[k][u])),idx=s.win*48+s.chan
 $('denseLab').innerHTML=`<p>${L('Escolha uma das 32 colunas da matriz de pesos. Para cada coluna, a rede multiplica os 624 pares e soma os produtos.','Pick one of the 32 weight columns. For each column the network multiplies 624 pairs and sums the products.')}</p><div class="neurons">${r.hidden.map((v,k)=>`<button aria-pressed="${k===u}" onclick="state.unit=${k};update()" style="${k===u?'':'background:rgba(44,152,130,'+(.08+.38*v/Math.max(.001,...r.hidden))+')'}">${k+1}</button>`).join('')}</div><p>${L('A posição','Position')} ${idx+1} ${L('da lista, selecionada no encoder, contribui com','from the encoder contributes')} ${fmt(a[idx],3)} × (${fmt(weights[idx][u],3)}) ≈ ${fmt(a[idx]*weights[idx][u],4)}.</p><p class="math">${L('Soma + viés','Sum + bias')} = ${fmt(total,3)} + (${fmt(bias,3)})<br>ReLU(${fmt(total+bias,3)}) = ${fmt(r.hidden[u],3)}</p>`
 $('terms').innerHTML=`<p>${L('A primeira matriz de pesos tem 624 linhas e 32 colunas. Cada coluna produz uma soma ponderada mais um viés. A ReLU zera resultados negativos. A segunda matriz tem 32 linhas e 4 colunas. Abaixo, a coluna da classe escolhida.','The first weight matrix has 624 rows and 32 columns. Each column produces a weighted sum plus a bias. ReLU sets negative values to zero. The second matrix has 32 rows and 4 columns. Below is the selected class column.')}</p><table><tr><th>#</th><th>${L('Valor','Value')}</th><th>${L('Peso','Weight')}</th><th>${L('Produto','Product')}</th></tr>${contributions.map((v,j)=>`<tr><td>${j+1}</td><td>${fmt(r.hidden[j],3)}</td><td>${fmt(M.dense[1][0][j][i],3)}</td><td>${fmt(v,3)}</td></tr>`).join('')}</table>`
 }
 if(step===7){
 let z=r.logits.slice();z[2]+=s.boost
 const exp=z.map(v=>Math.exp(v)),p=softmax(z)
 $('label').textContent=L('Ajuste no logit da ILP','Change in ICL logit')+'   '+(s.boost>0?'+':'')+fmt(s.boost,1)
 $('scores').innerHTML=`<table class="soft"><tr><th>${L('Classe','Class')}</th><th>Logit</th><th>e<sup>logit</sup></th><th>Softmax</th></tr>${p.map((v,i)=>`<tr class="${i===maxIndex(p)?'top':''}"><td>${classes[i]}</td><td>${fmt(z[i])}</td><td>${exp[i]<.005?'&lt;0.005':fmt(exp[i])}</td><td>${pct(v)}</td></tr>`).join('')}<tr><td>${L('Soma','Sum')}</td><td>—</td><td>${fmt(sum(exp))}</td><td>100%</td></tr></table>`
 $('read').innerHTML=tag(L('Primeiro lugar','Top class'))+info(classes[maxIndex(p)],L('A exponencial transforma cada nota em um valor positivo. Dividimos cada valor pela soma da coluna. Para ILP, temos','The exponential makes each score positive. We divide each value by the column total. For ICL we get'))+`<p class="math">${fmt(exp[2],3)} ÷ ${fmt(sum(exp),3)} ≈ ${pct(p[2])}</p>${prob(p)}<p class="sub">${L('Os percentuais arredondados podem não somar exatamente 100%.','Rounded percentages may not add up to 100%.')}</p>`
 }
 if(step===8){
 let p=softmax(s.train)
 $('scores').innerHTML=prob(p)+`<div class="math space">Logits · ${s.train.map(v=>fmt(v)).join(' | ')}</div>`
 $('read').innerHTML=tag(L('Ajustes','Updates')+' · '+s.updates)+info(L('Perda de ','Loss of ')+fmt(-Math.log(p[2]),3),L('A perda mede a penalidade pelo erro. Quanto menor a proporção atribuída à classe correta, maior a penalidade.','Loss measures the penalty for an error. The smaller the share assigned to the correct class, the larger the penalty.'))+`<p class="math">−ln(${fmt(p[2],4)}) ≈ ${fmt(-Math.log(p[2]),3)}</p><p class="sub">${L('No próximo ajuste, somamos 1 menos a proporção da ILP à nota dela e subtraímos a respectiva proporção das demais notas.','Next we add one minus the ICL share to its score and subtract each remaining class’s share from its score.')}</p>`
 }
 if(step===9){
 s.y[s.edit]=+$('ev').value;let a=run(s.y)
 $('value').textContent='EVI2 · '+fmt(s.y[s.edit])
 chart('plot',[s.y,examples[s.pick]],s.edit,0,'editMonth',214)
 $('scores').innerHTML=tag(L('Previsão','Prediction')+' · '+letter())+`<h2>${classes[a.best]} · ${pct(a.prob[a.best])}</h2>`+prob(a.prob)
 $('read').innerHTML=L('Antes da edição, a rede indicou ','Before editing the network predicted ')+classes[r.best]+` (${pct(r.prob[r.best])}). `+L('A mudança mostra sensibilidade à curva. Ela não comprova manejo nem mede a chance real de acerto.','The change shows sensitivity to the curve. It does not establish management or measure actual accuracy.')
 }
 if(step===10){
 const t=allTiles[s.tile]
 $('map').innerHTML=allTiles.map((a,j)=>`<button aria-pressed="${s.tile===j}" onclick="state.tile=${j};update()" class="tile" style="background:${a?s.layer?'hsl(170 52% '+(87-a.prob[2]*66)+'%)':colors[a.best]:'#dfe5df'};color:${!a||s.layer&&a.prob[2]<.6?'#132d27':'white'}"><span>${tileId(j)}</span><b>${a?s.layer?pct(a.prob[2]):short[a.best]:'—'}</b></button>`).join('')
 $('note').textContent=L('B1 corresponde ao ponto A. D4 não tem observações. Na opção “Softmax da ILP”, mostramos o valor de ILP mesmo quando outra classe vence.','B1 corresponds to point A. D4 has no observations. The ICL softmax view shows the ICL share even when another class wins.')
 $('read').innerHTML=tag('Pixel '+tileId(s.tile))+`<h2>${t?classes[t.best]:L('Sem dados','No data')}</h2>`+(s.tile===9?L('Fevereiro e março foram interpolados.','February and March were interpolated.'):t?'':L('Sem nenhum mês válido não há curva para classificar.','Without a valid month there is no curve to classify.'))
 $('plot').innerHTML='';if(t)chart('plot',[t.series],null,0,'',140)
 $('scores').innerHTML=t?prob(t.prob):''
 }
 if(step===11){
 let u=s.row,v=s.col,n=matrix[u][v],total=sum(matrix[u])
 $('cm').innerHTML=`<table><tr><th></th>${short.map(x=>`<th>${x}</th>`).join('')}</tr>${matrix.map((row,a)=>`<tr><th>${short[a]}</th>${row.map((k,b)=>`<td><button aria-label="${classes[a]} → ${classes[b]} · ${k}" class="cell ${a===b?'hit':k>=29?'err':''}" aria-pressed="${a===u&&b===v}" onclick="state.row=${a};state.col=${b};update()">${k}</button></td>`).join('')}</tr>`).join('')}</table>`
 $('read').innerHTML=tag(classes[u]+' → '+classes[v])+info(n+' / '+total,L('Das '+total+' amostras de referência na classe '+classes[u]+', a rede classificou '+n+' como '+classes[v]+'.','Of '+total+' reference samples in '+classes[u]+', the network classified '+n+' as '+classes[v]+'.'))+`<p class="sub">${pct(n/total)} · ${u===v?L('acertos nesta linha','correct within this row'):L('erros deste tipo na linha','errors of this kind within this row')}</p>`
 $('rate').innerHTML=s.mode?L('Das <b>315</b> previsões de ILP, <b>277</b> coincidiram com a referência. Precisão de <b>87,9%</b>.','Of <b>315</b> ICL predictions, <b>277</b> matched the reference. Precision was <b>87.9%</b>.'):L('Das <b>364</b> amostras de ILP, a rede encontrou <b>277</b>. Revocação de <b>76,1%</b>.','The network found <b>277</b> of the <b>364</b> ICL samples. Recall was <b>76.1%</b>.')
 }
}
