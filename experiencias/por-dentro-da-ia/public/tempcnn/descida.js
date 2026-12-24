// Corte da perda do exercício 4B. Só o peso central varia no gráfico.
function descentExample(rate){
 const {w}=toyStart(),{loss,gradient}=trainingStep(w)
 const axis=v=>trainingStep([w[0],v,w[2]]).loss
 const central=w[1],slope=gradient[1],next=central-rate*slope
 const all=w.map((v,j)=>v-rate*gradient[j])
 const terms=trainingX.map(x=>2*(dot3(x,w)-target(x))*x[1]/trainingX.length)
 return {w,axis,central,slope,loss,gradient,next,after:axis(next),all,joint:trainingStep(all).loss,terms}
}
function slopeButton(){
 return `<button class="watch" onclick="openDescent()">▶ ${L('Assistir · Descida do gradiente','Watch · Gradient descent')}</button>`
}
function openDescent(){
 reel={scene:0,rate:.4}
 theater(L('Como o erro orienta um passo?','How does the error guide a step?'),`
 <div class="row"><div class="eyebrow" id="slopeTag"></div><div class="group commands"><button class="primary" id="motion" onclick="playSlope()">▶ ${L('Reproduzir','Play')}</button><button onclick="slopeJump(reel.scene-1)">← ${L('Voltar','Back')}</button><button id="slopeNext" onclick="slopeJump(reel.scene+1)"></button></div></div>
 <div id="chapters">${L(['Medir o erro','Ver a inclinação','Dar um passo','Conferir','Mover os três'],['Measure error','Find slope','Step','Check','Move all three']).map((v,j)=>`<button onclick="slopeJump(${j})">${j+1} · ${v}</button>`).join('')}</div>
 <div id="storyTitle"></div>
 <div class="slopeLayout"><div id="slopeChart"></div><div class="slopeRead"><div id="slopeNote" aria-live="polite"></div><div class="math" id="slopeMath"></div></div></div>
 <div class="row"><span id="rateLabel">${L('Taxa de aprendizado','Learning rate')}</span><div class="seg" id="rateChoice" role="group" aria-labelledby="rateLabel">${[.1,.4,1.25,3].map(v=>`<button onclick="setRate(${v})">${fmt(v,2)}</button>`).join('')}</div></div>
 <p class="sub" id="rateHint">${L('Experimente 0,40 e depois 3,00. Veja quando um passo grande demais aumenta o erro. A curva representa apenas a mudança do peso central, com os dois vizinhos fixos.','Try 0.40, then 3.00. Check when too large a step raises the loss. The curve only varies the center weight, keeping both neighbors fixed.')}</p>
 <details ontoggle="if(this.open)freeze()"><summary>${L('Como os cinco exemplos dão o gradiente?','How do five examples give the gradient?')}</summary><div id="slopeTable"></div></details>
 <details ontoggle="if(this.open)freeze()"><summary>${L('E no pré-treino da TempCNN?','How does this relate to TempCNN pretraining?')}</summary><p>${L('Neste filme usamos a descida do gradiente simples e os pesos iniciais do exercício 4B. Na TempCNN, o alvo é a própria série. A retropropagação soma as contribuições do erro de reconstrução para cada peso. O Adam usa o histórico dos gradientes e de seus quadrados para adaptar o passo de cada peso. No passo 6D, veja o efeito nos 6.432 pesos das convoluções.','This film uses plain gradient descent with the initial weights from 4B. In TempCNN the target is the series itself. Backpropagation sums reconstruction error contributions for each weight. Adam uses past gradients and squared gradients to adapt each weight’s step. In 6D, see the effect on 6,432 convolution weights.')}</p></details>`)
 renderSlope()
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)playSlope()
}
function slopeJump(i){
 freeze();reel.scene=i>4?0:Math.max(0,i);renderSlope()
}
function setRate(v){
 freeze();reel.rate=v
 if(reel.scene<2)reel.scene=2
 renderSlope()
}
function playSlope(){
 if(clockId)return freeze()
 if(reel.scene===4)slopeJump(0)
 function tick(){
  reel.scene++;renderSlope()
  if(reel.scene===4)freeze()
  else schedule(tick,10500)
 }
 schedule(tick,10500)
}
function slopePlot(d,s){
 const x=w=>64+(w+.8)*213,y=v=>270-160*v
 const path=Array.from({length:121},(_,j)=>{const w=-.8+j*.02;return x(w)+','+y(d.axis(w))}).join(' ')
 const text=(a,b,str,color='#234941')=>`<text x="${a}" y="${b}" text-anchor="middle" fill="${color}" font-size="15" font-weight="600">${str}</text>`
 const line=(a,b,c,e,color='#d0ded6')=>`<line x1="${a}" y1="${b}" x2="${c}" y2="${e}" stroke="${color}" stroke-width="1.5"/>`
 const point=(w,v,color,caption,dy)=>`<path d="M${x(w)},270 V${y(v)} H64" stroke="${color}" stroke-dasharray="5 4" fill="none"/><circle cx="${x(w)}" cy="${y(v)}" r="7" fill="${color}" stroke="white" stroke-width="2"/>`+text(x(w),y(v)+dy,caption,color)
 const motion=s===2&&!matchMedia('(prefers-reduced-motion: reduce)').matches
 const route=Array.from({length:41},(_,j)=>{
  const w=d.central+(d.next-d.central)*j/40
  return (j?'L':'M')+x(w)+','+y(d.axis(w))
 }).join(' ')
 const tangent=w=>d.loss+d.slope*(w-d.central)
 return `<svg viewBox="0 0 606 342" role="img" aria-label="${L('Erro quadrático médio em função do peso central','Mean squared error by center weight')}">
 ${text(154,24,L('Erro quadrático médio ↓','Mean squared error ↓'))}
 ${[0,.5,1,1.5].map(v=>line(64,y(v),578,y(v))+text(35,y(v)+5,fmt(v,1))).join('')}
 ${[-.8,-.4,0,.4,.8,1.2,1.6].map(v=>text(x(v),295,fmt(v,1))).join('')}
 ${line(64,30,64,270)+text(326,328,L('Peso central →','Center weight →'))}
 <polyline points="${path}" fill="none" stroke="#247e71" stroke-width="4" class="unroll"/>
 ${s===1?line(x(-.79),y(tangent(-.79)),x(.88),y(tangent(.88)),'#ad4618')+text(411,62,L('Inclinação ','Slope ')+fmt(d.slope,3),'#ad4618'):''}
 ${point(d.central,d.loss,'#154c42',L('Início','Start'),-20)}
 ${motion?`<circle r="7" fill="#d48519" stroke="white"><animateMotion dur="1.4s" fill="freeze" path="${route}"/></circle>`:''}
 ${s>=2?`<path d="M${x(d.central)} 238 H${x(d.next)}" stroke="#b74819" stroke-width="3" class="trace"/><path d="M${x(d.next)-7} 232 l8 6 -8 6" stroke="#b74819" fill="none" stroke-width="2"/>`+point(d.next,d.after,'#b74819',L('Depois','After'),31):''}</svg>`
}
function renderSlope(){
 const {scene:s,rate}=reel,d=descentExample(rate),f=v=>fmt(v,4)
 const title=L(['Em que ponto estamos?','Para que lado o erro diminui?','Quanto o peso deve mudar?','O erro caiu ou subiu?','E se movermos os três pesos juntos?'],['Where are we?','Which way lowers the loss?','How far should the weight move?','Did the loss fall or rise?','What if all three weights move together?'])
 $('slopeTag').textContent=L('Exercício 4B · cena ','Exercise 4B · scene ')+(s+1)+' / 5'
 $('slopeNext').textContent=s===4?L('Recomeçar ↺','Restart ↺'):L('Avançar →','Next →')
 Array.from($('chapters').children).forEach((b,i)=>b.setAttribute('aria-pressed',s===i))
 Array.from($('rateChoice').children).forEach((b,i)=>b.setAttribute('aria-pressed',rate===[.1,.4,1.25,3][i]))
 $('storyTitle').innerHTML='<h3>'+title[s]+'</h3>'
 $('slopeChart').innerHTML=s===4?`<div class="sub">${L('Peso original → variação → novo peso','Original weight → change → new weight')}</div><div class="weightFlow">${d.w.map((v,i)=>`<div><small>${L(['Esquerda','Centro','Direita'],['Left','Center','Right'])[i]}</small><b>${f(v)}</b><span>${d.all[i]>v?'↑':'↓'} ${signed(d.all[i]-v,4)}</span><b>${f(d.all[i])}</b></div>`).join('')}</div>`:slopePlot(d,s)
 const falls=d.after<d.loss
 const descriptions=L([
 'Vamos recomeçar o exercício 4B. Para cada valor do peso central, medimos o erro nas cinco janelas. Quanto mais baixo o ponto na curva, menor o erro. O ponto verde marca o início.',
 'A reta laranja mostra a inclinação no ponto verde. Como ela desce para a direita, aumentar um pouco o peso reduz o erro. Essa inclinação é a componente do gradiente para o peso central.',
 'Subtraímos do peso a taxa de aprendizado multiplicada pelo gradiente. Como o gradiente é negativo, o peso aumenta. Mude a taxa e observe a distância entre os pontos.',
 falls?'Recalculamos as cinco respostas. O ponto laranja ficou abaixo do verde. O ajuste reduziu o erro.':'O passo ultrapassou o fundo da curva e o erro aumentou. A inclinação indica o que acontece por perto. Tente uma taxa menor.',
 'Calculamos as três inclinações no mesmo ponto de partida. Aplicamos os três ajustes juntos. '+(rate===.4?'Este é o primeiro ajuste do exercício 4B.':d.joint>d.loss?'O erro aumentou. Tente a taxa 0,40 e compare.':'O erro diminuiu. Compare com a taxa 0,40 do exercício 4B.')
 ],[
 'Start exercise 4B again. For each center weight, measure loss across all five windows. A lower point means less error. The green dot marks the start.',
 'The orange line shows the local slope. It falls to the right, so a small increase in the weight lowers the loss. This slope is the center component of the gradient.',
 'Subtract the learning rate times the gradient from the weight. A negative gradient increases the weight. Change the rate to move the orange dot.',
 falls?'We recomputed all five responses. The orange point lies below the green one. This step lowered the loss.':'The step went too far and raised the loss. The slope only tells us about nearby changes. Try a lower rate.',
 'Compute all three slopes at the same starting point and update all weights at once. '+(rate===.4?'This reproduces the first step in exercise 4B.':d.joint>d.loss?'Loss went up. Try 0.40 and compare.':'Loss fell. Compare with the rate of 0.40 used in 4B.')
 ])
 $('rateHint').hidden=s===4
 $('slopeNote').textContent=descriptions[s]
 $('slopeMath').innerHTML=[
 L('Peso','Weight')+' = '+f(d.central)+'<br>'+L('Erro','Loss')+' = '+f(d.loss),
 L('Gradiente central','Center gradient')+' = '+f(d.slope),
 `${f(d.central)} − ${fmt(rate)} × (${f(d.slope)})<br>= <b>${f(d.next)}</b>`,
 L('Erro','Loss')+' &nbsp; '+f(d.loss)+' → <b>'+f(d.after)+'</b>',
 L('Erro','Loss')+' &nbsp; '+f(d.loss)+' → <b>'+f(d.joint)+'</b>'
 ][s]
 $('slopeTable').innerHTML=`<p class="sub">${L('Em cada linha, o erro com sinal é a resposta menos o alvo. A parcela do gradiente é 2 × erro com sinal × entrada central ÷ 5. As cinco parcelas se somam.','In each row, signed error is response minus target. Each gradient term is 2 × signed error × center input ÷ 5. Add the five terms.')}</p>
 <table><thead><tr>${L(['Janela','Erro','Centro','Parcela'],['Window','Error','Center','Term']).map(v=>'<th>'+v+'</th>').join('')}</tr></thead>
 <tbody>${trainingX.map((a,j)=>`<tr><td>${a.join(' · ')}</td><td>${fmt(dot3(a,d.w)-target(a),2)}</td><td>${a[1]}</td><td>${f(d.terms[j])}</td></tr>`).join('')}</tbody></table><b>${L('Soma','Sum')} = ${f(sum(d.terms))}</b>`
 helpTerms($('slopeNote'))
}
