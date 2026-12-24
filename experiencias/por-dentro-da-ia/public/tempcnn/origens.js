// Detalhes autônomos do filme. O mês acompanha o espectador nas três primeiras cenas.
function originTitle(scene,i){
 const when=month(i)
 if(scene===0)return L('De onde vem o EVI2 de ','Where does the EVI2 value come from in ')+when+'?'
 if(scene===1)return L('Como o valor de '+when+' mudou de escala?','How was the '+when+' value standardized?')
 if(scene===2)return L('Como o filtro 15 preenche a célula de '+when+'?','How does filter 15 fill the cell for '+when+'?')
 return L('De onde vêm esses números?','Where do the numbers come from?')
}
function storyMonths(r,i){
 return `<div class="monthCells" role="group" aria-label="${L('Escolher o mês do pixel','Select the pixel month')}">${r.series.map((v,j)=>`<button aria-label="${month(j)} · EVI2 ${fmt(v)}" aria-pressed="${i===j}" onclick="storyMonth(${j})"><span>${monthTag(j)}</span>${fmt(v)}</button>`).join('')}</div>`
}
function storyMonth(i){
 freeze()
 reel.month=i
 paintStory()
 document.querySelectorAll('#origin .monthCells button')[i].focus({preventScroll:true})
}
function pixelOrigin(r,i){
 const intro=L('O Sentinel-2 mede a luz refletida pelo terreno. Com as bandas do vermelho e do infravermelho próximo, calculamos um índice de vegetação, o EVI2. Para representar cada mês, usamos a mediana dos valores válidos daquele pixel.','Sentinel-2 measures light reflected by the ground. We use the red and near-infrared bands to calculate a vegetation index called EVI2. Each month is represented by the median of the valid values for that pixel.')
 const source=state.pick?L('Para ilustrar outra trajetória, combinamos os quatro primeiros meses da curva A com nove meses de uma segunda série de exemplo.','To illustrate another pattern, we combined the first four months of curve A with nine months from a second example series.'):L('A curva A vem de uma série de exemplo do material didático do LAPIG.','Curve A comes from an example series in the LAPIG teaching materials.')
 return `<p>${intro}</p>
 <p class="sourceHit"><b>${L('Pixel ','Pixel ')+letter()} · ${month(i)} · EVI2 ${fmt(r.series[i])}</b> · ${L('Toque em outro mês para mover o ponto laranja.','Select another month to move the orange point.')}</p>
 ${storyMonths(r,i)}
 <p class="sub">${source} ${L('Os valores mensais já vêm prontos para esta ilustração. Os dois outubros são de anos consecutivos.','The monthly values are supplied for this illustration. The two Octobers are in consecutive years.')}</p>`
}
function scaleOrigin(r,i){
 const z=r.z[i],where=z>0?L('acima da média','above the mean'):L('abaixo da média','below the mean')
 return `<p>${L('Comparamos este pixel com os exemplos de pré-treino do mesmo mês. A média e o desvio padrão ficam guardados no modelo.','We compare this pixel with pretraining samples from the same month. The model stores the monthly mean and standard deviation.')}</p>
 <div class="originFlow">${[r.series[i],M.mean[i],M.scale[i],z].map((v,j)=>`<div><small>${L(['EVI2 de '+month(i),'Média do mês','Desvio padrão','Valor padronizado'],[month(i)+' EVI2','Monthly mean','Standard deviation','Standardized value'])[j]}</small><b>${fmt(v,3)}</b></div>`).join('')}</div>
 <p class="sourceHit">(${fmt(r.series[i],3)} − ${fmt(M.mean[i],3)}) ÷ ${fmt(M.scale[i],3)} ≈ <b>${fmt(z,3)}</b></p>
 <p>${L('Na nova escala, zero é a média. O ponto laranja está ','On this scale, zero is the mean. The orange point is ')}<b>${where}</b>. ${L('Escolha outro mês e compare.','Choose another month to compare.')}</p>
 ${storyMonths(r,i)}`
}
function responseStrip(r,i){
 const peak=Math.max(.001,...r.first[0].flat())
 return `<div class="originStrip" aria-hidden="true">${r.first[0][i].map((v,j)=>`<span style="--tone:${v?'hsl(166 47% '+(82-59*v/peak)+'%)':'#e1eae6'}">${j+1}</span>`).join('')}</div>`
}
function filterOrigin(r,i){
 return `<div class="originHead"><b>${L('Primeira camada · janela de três meses','First layer · three-month window')}</b>
 <span>${L('Linha de ','Row for ')}${month(i)} · ${L('coluna 15','column 15')}</span></div>
 ${responseStrip(r,i)}
 <div class="originTabs">${L(['1 · Os meses','2 · Os pesos','3 · A resposta'],['1 · Months','2 · Weights','3 · Response']).map((v,j)=>`<button onclick="showOriginPart(${j})">${v}</button>`).join('')}</div>
 <div id="cellStory" aria-live="polite"></div>
 <div class="originNav"><span class="sub">${L('Valores arredondados para leitura.','Values rounded for display.')}</span><button class="primary" id="originContinue" onclick="showOriginPart((reel.part+1)%3)"></button></div>`
}
function showOriginPart(part){
 const {r,month:i}=reel,B=M.heads[0][0],f=14
 const {terms,total,bias,raw,norm,value}=convTrace(r.z,B,i,f)
 reel.part=part
 const out=$('cellStory'),d=v=>fmt(v,4)
 const table=(head,rows)=>`<table class="originTable"><thead><tr>${head.map(h=>`<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map((row,j)=>`<tr>${row.map((v,k)=>k?`<td>${v}</td>`:`<th scope="row">${v}</th>`).join('')}</tr>`).join('')}</tbody></table>`
 const name=m=>months[m]?monthTag(m):L('borda','edge')
 const padding=terms.some(({m})=>!months[m])?L(' Fora da série, usamos zero no lugar da entrada ausente.',' Outside the series, we use zero in place of a missing input.'):''
 const names=terms.filter(({m})=>months[m]).map(({m})=>month(m))
 const list=names.slice(0,-1).join(', ')+L(' e ',' and ')+names.at(-1)
 Array.from(document.querySelectorAll('.originTabs button')).forEach((btn,j)=>btn.setAttribute('aria-pressed',j===part))
 $('originContinue').textContent=L(['Multiplicar pelos pesos →','Somar e preencher →','Rever os meses ↺'],['Multiply by weights →','Sum and fill →','Review months ↺'])[part]
 if(part===0){
  out.innerHTML=`<p>${L('Acima está uma linha da primeira matriz. Cada coluna mostra a resposta de um filtro. Para preencher a célula laranja, usamos o mesmo pixel em ','Above is one row of the first matrix. Each column shows one filter’s response. To fill the orange cell, we use the same pixel in ')}<b>${list}</b>.${padding}</p>
  <p class="sub">${L('Para cada mês, subtraímos do EVI2 a média daquele mês no pré-treino e dividimos pelo desvio padrão. O resultado é a entrada do filtro.','For each month, subtract its pretraining mean from EVI2 and divide by its standard deviation. The result goes into the filter.')}</p>
  ${table(L(['Mês','EVI2','Média','Desvio padrão','Entrada'],['Month','EVI2','Mean','Std. dev.','Input']),terms.map(({m,x})=>months[m]?[name(m),fmt(r.series[m]),d(M.mean[m]),d(M.scale[m]),d(x)]:[name(m),'—','—','—',d(x)]))}
  <p class="sourceHit"><b>${month(i)}</b> &nbsp; (${fmt(r.series[i])} − ${d(M.mean[i])}) ÷ ${d(M.scale[i])} ≈ <b>${d(r.z[i])}</b></p>`
 }else if(part===1){
  out.innerHTML=`<p>${L('Escolhemos o filtro 15 para ilustrar a conta. A rede aprendeu três pesos durante o treino, um para cada posição da janela. O filtro usa os mesmos pesos em todos os meses.','Filter 15 is one example. During training the network learned three weights, one per position in the window. The filter reuses them in every month.')}</p>
  ${table(L(['Mês','Entrada','× Peso','Produto'],['Month','Input','× Weight','Product']),terms.map(({m,x,w,product})=>[name(m),d(x),'× '+d(w),d(product)]))}
  <p class="sourceHit">${L('Soma','Sum')} &nbsp; ${terms.map(({product})=>product<0?'('+d(product)+')':d(product)).join(' + ')} ≈ <b>${d(total)}</b></p>`
 }else{
  out.innerHTML=`<ol class="originResult">
  <li><b>${L('Somar o viés','Add the bias')}</b><span>${L('O filtro aprendeu também uma constante. Somamos esse valor ao total dos três produtos.','The filter also learned a constant. We add it to the sum of the three products.')}</span><strong>${d(total)} + (${d(bias)}) ≈ ${d(raw)}</strong></li>
  <li><b>${L('Ajustar a escala','Rescale')}</b><span>${L('A BatchNorm usa a escala que a rede guardou para este filtro.','BatchNorm uses the scale stored for this filter.')}</span><strong>${d(raw)} → ${d(norm)}</strong></li>
  <li><b>${L('Aplicar a ReLU','Apply ReLU')}</b><span>${norm<0?L('O resultado é negativo. A ReLU o substitui por zero.','The result is negative. ReLU replaces it with zero.'):L('A ReLU preserva este valor porque ele é maior ou igual a zero.','ReLU keeps this value because it is zero or positive.')}</span><strong>${d(norm)} → ${d(value)}</strong></li></ol>
  <p class="sourceHit">${L('A célula laranja recebe ','The orange cell receives ')}<b>${d(value)}</b>. ${L('É a resposta do filtro 15 em ','It is the response of filter 15 in ')}${month(i)}.</p>
  <details><summary>${L('Conferir a conta da BatchNorm','Check the BatchNorm calculation')}</summary>${batchPanel(raw,B,f)}</details>`
 }
 helpTerms(out)
 if($('origin').open)$('origin').scrollIntoView({block:'nearest'})

}
