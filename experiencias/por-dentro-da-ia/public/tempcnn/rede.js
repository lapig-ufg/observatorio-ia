// Filme conceitual. Todos os desenhos usam a mesma passagem direta da aula.
function denseTrace(x,[W,b],j){
 const parts=x.map((v,i)=>v*W[i][j])
 return {parts,bias:b[j],total:sum(parts),raw:parts.reduce((s,v)=>s+v,b[j])}
}
function storyButton(mlp=false){
 return `<button class="watch" onclick="openStory(${mlp?4:0})">▶ ${mlp?L('Ver o MLP por dentro','Explore the MLP'):L('Assistir · Do pixel à decisão','Watch · From pixel to decision')}</button>`
}
function openStory(scene=0){
 const r=active(),x=r.latent.flat(),c=r.best
 const u=maxIndex(denseTrace(r.hidden,M.dense[1],c).parts.map(Math.abs))
 const q=maxIndex(denseTrace(x,M.dense[0],u).parts.map(Math.abs))
 reel={scene,r,x,c,u,q}
 const select=(id,name,items)=>`<label>${name} <select id="pick${id}" onchange="freeze();reel.${id}=+this.value;paintStory()">${items.map((a,i)=>`<option value="${i}">${a}</option>`).join('')}</select></label>`
 theater(L('Do pixel à decisão','From pixel to decision'),`
 <div class="row"><div id="sceneTag" class="eyebrow"></div><div class="group commands"><button class="primary" id="motion" onclick="playStory()">▶ ${L('Reproduzir','Play')}</button><button onclick="jumpStory(reel.scene-1)">← ${L('Voltar','Back')}</button><button id="forwardMovie" onclick="jumpStory(reel.scene+1)"></button></div></div>
 <div id="chapters">${L(['Pixel','Escala','Filtros','Lista','Neurônios','Notas','Decisão'],['Pixel','Scale','Filters','List','Neurons','Scores','Decision']).map((v,i)=>`<button onclick="jumpStory(${i})"><span>${i+1}</span> ${v}</button>`).join('')}</div>
 <div id="storyTitle"></div><div id="drawing"></div><button id="zoom" onclick="freeze();this.setAttribute('aria-pressed',$('drawing').classList.toggle('zoom'))">${L('Ampliar desenho ↔','Zoom drawing ↔')}</button><div id="dialogue" aria-live="polite"></div>
 <div id="selectPath" class="commands group">${select('q',L('Entrada','Input'),x.map((_,j)=>j+1))}${select('u',L('Neurônio','Neuron'),r.hidden.map((_,j)=>j+1))}${select('c',L('Classe','Class'),classes)}</div>
 <div id="pathSummary"></div><div id="storyWhy"></div><details id="origin" ontoggle="if(this.open)freeze()"><summary>${L('De onde vêm esses números?','Where do the numbers come from?')}</summary><div id="storyMath"></div><details id="ledger" ontoggle="if(this.open)drawLedger()"><summary id="ledgerName"></summary><div id="allProducts"></div></details></details>`)
 paintStory()
 if(!scene&&!matchMedia('(prefers-reduced-motion: reduce)').matches)playStory()
}
function jumpStory(i){
 freeze()
 reel.scene=i>6?0:Math.max(0,i)
 $('origin').open=false
 paintStory()
}
function playStory(){
 if(clockId)return freeze()
 $('origin').open=false
 if(reel.scene===6){reel.scene=0;paintStory()}
 function next(){
  reel.scene++;paintStory()
  if(reel.scene===6)freeze()
  else schedule(next,10500)
 }
 schedule(next,10500)
}
function paintStory(){
 const {scene:s,r,x,c,u,q}=reel,i=state.prep,a=Math.floor(q/48),b=q%48
 const d=denseTrace(x,M.dense[0],u),o=denseTrace(r.hidden,M.dense[1],c)
 const z=convTrace(r.z,M.heads[0][0],i,14),t=v=>fmt(v,3)
 const titles=L(['Como reconhecer uma área de integração lavoura-pecuária?','Este mês foi mais verde que o habitual?','Por que usar filtros?','Como guardar todas essas respostas?','Como um neurônio combina as pistas?','Como a rede dá uma nota a cada classe?','Qual foi a escolha da rede?'],['How do we recognize a crop–livestock system?','Was this month greener than usual?','Why use filters?','How do we keep all those responses?','How does one neuron combine the clues?','How does the network score each class?','What did the network choose?'])
 const captions=L([
 'Olhe para o quadradinho marcado. O satélite volta ao mesmo lugar. Juntamos uma medida de vegetação por mês e obtemos uma curva. É essa curva que a rede recebe depois da padronização.',
 'Cada mês tem sua própria variação. Comparamos o EVI2 com a média do mês no pré-treino e dividimos pelo desvio padrão. Assim, um valor de +1 significa um desvio acima da média, em qualquer mês.',
 'Um valor isolado pode fazer parte de uma subida ou de uma queda. Os filtros comparam meses vizinhos para reconhecer padrões. O encoder usa três ramos, com janelas de 3, 5 e 7 meses. Cada ramo tem duas camadas de 16 filtros.',
 'Em cada ramo, os 16 filtros da segunda camada combinam as 16 respostas da primeira e produzem 16 novas respostas por mês. Juntamos os três grupos e lemos uma linha de cada vez. A lista preserva a ordem da tabela. Em laranja, acompanhe um dos 624 valores até a próxima cena.',
 'Aqui começa o perceptron multicamadas (MLP). Clique num círculo para escolher um neurônio. Cada um recebe os 624 valores, dá um peso a cada um e soma os produtos com um viés. A ReLU troca resultados negativos por zero. O desenho mostra apenas algumas conexões.',
 'Cada classe recebe os 32 resultados da camada anterior. Muda o conjunto de pesos e o viés. A soma ponderada com o viés é a nota da classe, chamada logit. Em laranja, um dos caminhos.',
 'O softmax transforma as quatro notas em proporções. A maior aponta a classe escolhida. Para saber se a rede acertou neste ponto, precisaríamos de uma referência de campo.'
 ],[
 'Look at the marked square. The satellite returns to the same place. One vegetation measure a month makes a curve. This curve enters the network after standardization.',
 'Each month has its own spread. Subtract its pretraining mean and divide by its standard deviation. Now +1 means one standard deviation above the mean in any month.',
 'A single value can belong to a rise or a fall. Filters compare nearby months to recognize patterns. The encoder uses three branches with 3, 5 and 7 month windows. Each branch has two layers of 16 filters.',
 'In each branch, the 16 filters of the second layer combine the first 16 responses and deliver 16 new responses per month. We join the three groups and read one row at a time. The list keeps the table order. Follow the orange value into the next scene.',
 'Here the multilayer perceptron (MLP) starts. Select a central circle to choose a neuron. Each takes all 624 inputs, weights each one and adds the products and a bias. ReLU sets negative results to zero. Only some connections are drawn.',
 'Each class receives all 32 results. The weights and bias change. The weighted sum plus bias is the class score, called a logit. Orange traces one path.',
 'Softmax turns four scores into proportions. The largest indicates the chosen class. Checking the prediction for this point requires a field reference.'
 ])
 const dot=(a,w,p)=>`${t(a)} × (${t(w)}) ≈ ${t(p)}`
 const detail=(v,j)=>`${L('Soma dos','Sum of')} ${v.parts.length} ${L('produtos + viés','products + bias')} ≈ ${t(v.total)} + (${t(v.bias)}) ≈ ${t(v.raw)}${j?' → ReLU → '+t(r.hidden[u]):''}`
 const notes=[
 L('O ponto A usa a série B1 da grade do passo 11. B combina o início de A com os nove últimos valores de A2. O desenho é ilustrativo. Os 13 valores mensais de EVI2 são','Point A uses series B1 in the grid from step 11. B combines the start of A with the last nine values from A2. The image is illustrative. The 13 monthly EVI2 values are')+' '+r.series.map(v=>fmt(v)).join(' · '),
 month(i)+' · ('+t(r.series[i])+' − '+t(M.mean[i])+') ÷ '+t(M.scale[i])+' ≈ '+t(r.z[i])+' · '+L('Média e escala salvas no pré-treino.','Mean and scale saved in pretraining.'),
 L('Primeira camada, filtro 15 de três meses. ','First layer, three-month filter 15. ')+z.terms.map(v=>dot(v.x,v.w,v.product)).join(' / ')+`. ${L('Com o viés','With bias')} ≈ ${t(z.raw)} → BatchNorm → ${t(z.norm)} → ReLU → ${t(z.value)}. `+L('A segunda camada combina os 16 canais de cada ramo. No passo 4A, abra a animação para explorar cada produto.','Layer two combines the 16 channels in each branch. Open the animation in step 4A to inspect each product.'),
 `13 × (16 + 16 + 16) = 624. ${month(a)} · ${L('coluna','column')} ${b+1} → ${a} × 48 + ${b+1} = ${q+1} → ${t(x[q])}.`,
 `${month(a)} · ${L('coluna','column')} ${b+1} → ${L('entrada','input')} ${q+1}. ${dot(x[q],M.dense[0][0][q][u],d.parts[q])}. ${detail(d,true)}`,
 `${L('Neurônio','Neuron')} ${u+1} → ${classes[c]} · ${dot(r.hidden[u],M.dense[1][0][u][c],o.parts[u])}. ${detail(o,false)}`,
 `${classes[r.best]} · exp(${t(r.logits[r.best])}) ÷ ${t(sum(r.logits.map(v=>Math.exp(v))))} ≈ ${pct(r.prob[r.best])}. ${L('O divisor soma as exponenciais das quatro notas.','The denominator sums the exponentials of all four scores.')}`
 ]
 $('sceneTag').textContent=L('Ponto ','Point ')+letter()+' · '+L('Cena ','Scene ')+(s+1)+' / 7'
 $('forwardMovie').textContent=s===6?L('Recomeçar ↺','Restart ↺'):L('Avançar →','Next →')
 Array.from($('chapters').children).forEach((el,j)=>el.setAttribute('aria-pressed',j===s))
 $('storyTitle').innerHTML='<h3>'+titles[s]+'</h3>'
 $('dialogue').textContent=captions[s]
 const why=$('storyWhy')
 if(why.dataset.scene!==String(s)){
  why.dataset.scene=s
  why.innerHTML=s===2?whyFilters():s===4?sizePanel():''
 }
 $('storyMath').innerHTML=notes[s]+(s===4||s===5?'. '+L('Pesos e vieses vêm do classificador treinado. Os valores exibidos são arredondados.','Weights and biases come from the trained classifier. Numbers are rounded for display.'):'')
 $('selectPath').style.display=s===4||s===5?'flex':'none'
 for(const key of ['q','u','c'])$('pick'+key).value=reel[key]
 const mlp=s===4||s===5
 $('ledger').hidden=$('pathSummary').hidden=!mlp
 if(mlp){
  $('ledgerName').textContent=L('Conferir os ','Inspect all ')+(s===4?624:32)+L(' produtos',' products')
  $('pathSummary').textContent=s===4?
   L('Entrada ','Input ')+(q+1)+' → '+L('neurônio ','neuron ')+(u+1)+' · '+dot(x[q],M.dense[0][0][q][u],d.parts[q]):
   L('Neurônio ','Neuron ')+(u+1)+' → '+classes[c]+' · '+dot(r.hidden[u],M.dense[1][0][u][c],o.parts[u])
  if($('ledger').open)drawLedger()
 }
 $('drawing').classList.remove('paused')
 $('drawing').innerHTML=networkPicture(reel)
 $('drawing').onclick=e=>{
  const node=e.target.closest('[data-unit]')
  if(!node)return
  freeze();reel.u=+node.dataset.unit;paintStory()
 }
 helpTerms($('dialogue'))
 helpTerms($('storyMath'))
}

function networkPicture({scene:s,r,x,u,c,q}){
 const i=state.prep,green='#00695d',rust='#ba481c',black='#163e38'
 const svg=body=>`<svg viewBox="0 0 840 268" role="img" aria-label="${$('storyTitle').textContent}">${body}</svg>`
 const txt=(x,y,v,n=17,color=black)=>`<text x="${x}" y="${y}" font-size="${n}" fill="${color}" font-weight="600" text-anchor="middle">${v}</text>`
 const box=(x,y,w,h,color,extra='')=>`<rect rx="2" x="${x}" y="${y}" width="${w}" height="${h}" fill="${color}" ${extra}/>`
 const circle=(x,y,r,fill)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`
 const line=(x,y,a,b,active=false)=>`<path d="M${x},${y} L${a},${b}" stroke="${active?rust:'#b6cdc5'}" stroke-width="${active?3:1}" class="${active?'trace':''}"/>`
 const repeat=(n,fn)=>Array.from({length:n},(_,j)=>fn(j)).join('')
 const chips=(data,x0,y0,w,h,cols,focus=-1)=>{
  const max=Math.max(.001,...data)
  return repeat(data.length,j=>box(x0+j%cols*w,y0+Math.floor(j/cols)*h,w-.6,h-.6,j===focus?rust:data[j]?'hsl(166 47% '+(82-59*data[j]/max)+'%)':'#e1eae6',j===focus?'stroke="#9b3e1f" stroke-width="3"':''))
 }
 if(s<2){
  const series=s?r.z:r.series,pos=j=>295+42*j,y=v=>s?144-v*41:203-214*v
  const field=repeat(49,j=>box(34+j%7*24,46+Math.floor(j/7)*24,23,23,`hsl(${52+(j*19)%54} 36% ${44+(j*11)%28}%)`))+
  box(106,118,23,23,'#ffbb41','stroke="#fff" stroke-width="4"')+line(118,130,275,130,true)+txt(118,32,L('Pixel ','Pixel ')+letter(),19)+txt(117,244,L('Ilustração','Illustration'),15)
  const scale=txt(125,53,month(i),21)+txt(125,94,'EVI2  '+fmt(r.series[i]),22)+txt(125,140,'↓',30,rust)+txt(125,183,fmt(r.z[i],3),28,green)+txt(125,210,L('após padronização','standardized'))
  return svg((s?scale:field)+line(270,y(0),819,y(0))+txt(257,y(0)+6,'0')+txt(545,21,s?L('Distância da média em desvios padrão','Distance from mean in standard deviations'):'EVI2')+
  `<polyline class="unroll" points="${series.map((v,j)=>pos(j)+','+y(v)).join(' ')}" stroke="${green}" stroke-width="4" fill="none"/>`+
  repeat(13,j=>circle(pos(j),y(series[j]),i===j?8:5,j===i?rust:green)+txt(pos(j),235,monthTag(j),15))+txt(pos(i),y(series[i])-15,fmt(series[i]),17,rust))
 }
 if(s===2)return svg(txt(121,26,L('Meses','Months'))+txt(418,26,L('1ª camada · 16 filtros','Layer 1 · 16 filters'))+txt(688,26,L('2ª camada · 16 filtros','Layer 2 · 16 filters'))+
 repeat(3,h=>{
  const y=66+77*h,k=3+2*h
  return txt(22,y+7,k,20,rust)+repeat(13,j=>box(45+13*j,y-9,12,18,Math.abs(i-j)<=h+1?rust:'#c8ddd3'))+
  line(224,y,302,y,true)+chips(r.first[h].flat(),314,y-31,13,4.8,16)+line(536,y,574,y,true)+chips(r.latent.flatMap(row=>row.slice(h*16,h*16+16)),585,y-31,13,4.8,16)
 }))
 if(s===3)return svg(txt(243,37,L('13 meses × 48 canais','13 months × 48 channels'),21)+chips(x,28,58,9,13,48,q)+line(477,139,555,139,true)+txt(680,78,L('Uma lista','One list'),22)+txt(680,136,'624',53,green)+txt(680,178,L('Posição ','Position ')+(q+1),20)+txt(680,210,fmt(x[q],3),21,rust))
 if(s===6)return svg(txt(286,30,L('Nota','Score'))+txt(540,30,'Softmax')+repeat(4,j=>{
  const y=67+53*j
  return txt(117,y+5,classes[j],20)+txt(286,y+5,fmt(r.logits[j]),20)+line(341,y,384,y,true)+box(404,y-14,301,26,'#e3ebe6')+box(404,y-14,301*r.prob[j],26,j===r.best?green:'#80b5aa','class="growBar"')+txt(766,y+6,pct(r.prob[j]),18)
 }))
 // Os 32 círculos formam uma só camada, disposta em grade para facilitar a leitura.
 const nx=j=>357+j%4*45,ny=j=>48+Math.floor(j/4)*25,oy=j=>58+j*53
 const left=txt(108,21,L('624 entradas','624 inputs'))+chips(x,27,36,6.8,6.9,24,q)
 const hidden=txt(423,21,L('32 neurônios','32 neurons'))+repeat(32,j=>`<g data-unit="${j}">`+circle(nx(j),ny(j),11,j===u?rust:r.hidden[j]>0?green:'#ccdfd8')+txt(nx(j),ny(j)+4,j+1,11,j===u||r.hidden[j]>0?'white':black)+'</g>')
 const right=txt(713,21,L('4 notas','4 scores'))+repeat(4,j=>circle(667,oy(j),10,c===j?rust:green)+txt(751,oy(j)+5,short[j]+' '+fmt(r.logits[j]),16,j===c?rust:black))
 const links=repeat(32,j=>line(198,39+5.6*j,nx(j),ny(j))+line(nx(j),ny(j),667,oy(c)))+repeat(4,j=>line(nx(u),ny(u),667,oy(j)))
 return svg(links+line(30+q%24*6.8,39+Math.floor(q/24)*6.9,nx(u),ny(u),s===4)+line(nx(u),ny(u),667,oy(c),s===5)+left+hidden+right+txt(113,254,'#'+(q+1)+' · '+fmt(x[q],3),17,rust)+txt(423,254,'#'+(u+1)+' · '+fmt(r.hidden[u],3),17,rust)+txt(726,254,classes[c],17,rust))
}

function drawLedger(){
 const {scene:s,r,x,u,c,q}=reel
 if(s!==4&&s!==5)return
 const values=s===4?x:r.hidden,[W]=M.dense[s===4?0:1],j=s===4?u:c,n=s===4?q:u
 $('allProducts').innerHTML=`<table><thead><tr><th>#</th><th>${L('Valor','Value')}</th><th>${L('Peso','Weight')}</th><th>${L('Produto','Product')}</th></tr></thead><tbody>${values.map((v,i)=>`<tr class="${i===n?'picked':''}"><td>${i+1}</td><td>${fmt(v,4)}</td><td>${fmt(W[i][j],4)}</td><td>${fmt(v*W[i][j],4)}</td></tr>`).join('')}</tbody></table>`
 const tr=$('allProducts').querySelector('.picked')
 $('allProducts').scrollTop=tr.offsetTop-$('allProducts').querySelector('table').offsetTop-90
}
