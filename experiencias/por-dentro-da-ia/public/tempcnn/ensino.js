// A mesma série ilustra dois objetivos. A classe escolhida aqui é hipotética.
function learningGuide(id,monthIndex){
 return `<details class="learningGuide" id="${id}" data-month="${monthIndex}" ontoggle="if(this.open)startGuide(this)">
 <summary>${L('Treino, pré-treino e ajuste fino · qual é a diferença?','Training, pretraining and fine-tuning · what changes?')}</summary>
 <p>${L('<b>Treino</b> é o processo de aprender com exemplos. A rede faz uma tentativa, compara com um alvo e ajusta os pesos. Neste projeto, o treino tem duas fases. A primeira ensina a reconstruir a curva. A segunda ensina a reconhecer a classe.','<b>Training</b> means learning from examples. The network makes a prediction, compares it with a target and updates its weights. Here training has two phases. First it learns to reconstruct the curve. Then it learns to identify the class.')}</p>
 <div class="guideSteps"><div><span>${L('TREINO · OS PESOS MUDAM','TRAINING · WEIGHTS CHANGE')}</span>
 <button onclick="guideStage(this,0)">1 · ${L('Pré-treino','Pretraining')}</button><button onclick="guideStage(this,1)">2 · ${L('Ajuste fino','Fine-tuning')}</button></div>
 <div><span>${L('PESOS FIXOS','FIXED WEIGHTS')}</span><button onclick="guideStage(this,2)">${L('Previsão','Prediction')}</button></div></div>
 <div class="learnBody" aria-live="polite"></div>
 <p class="sub">${L('As duas demonstrações usam a mesma curva ilustrativa e modelos salvos em execuções diferentes. Os controles mostram como o erro é medido. Os parâmetros salvos permanecem intactos.','Both examples use the same illustrative series and models from separate runs. The controls show how error is measured. The saved parameters remain unchanged.')}</p></details>`
}
function startGuide(panel){
 freeze()
 if(panel.id==='filmGuide')$('origin').open=false
 if(!panel.querySelector('.learnBody').children.length||panel.dataset.month!==panel.dataset.shownMonth){
  panel.dataset.shownMonth=panel.dataset.month
  panel.dataset.label=active().best
  panel.dataset.epoch=0
  guideStage(panel,0)
 }
 panel.scrollIntoView({block:'nearest'})
}
function guideStage(el,s,key='',value=0){
 const panel=el.closest('.learningGuide')
 if(key)panel.dataset[key]=value
 const i=+panel.dataset.month,c=+panel.dataset.label,j=+panel.dataset.epoch
 const r=active(),data=r.series
 const copy=L([
 ['Refazer a curva','A própria série','Encoder e decodificador'],
 ['Reconhecer a classe','Rótulo de referência','Encoder e classificador'],
 ['Prever uma classe','Sem gabarito','Nenhum peso']
 ],[
 ['Rebuild the curve','The series itself','Encoder and decoder'],
 ['Identify the class','Reference label','Encoder and classifier'],
 ['Predict a class','No answer key','No weights']
 ])[s]
 const panelBody=panel.querySelector('.learnBody')
 Array.from(panel.querySelectorAll('.guideSteps button')).forEach((b,n)=>b.setAttribute('aria-pressed',n===s))
 let example
 if(s===0){
  const {curve,mse}=reconstruct(data,j)
  const series=(arr,color)=>`<polyline points="${arr.map((x,t)=>(12+t*28)+','+(98-x*117)).join(' ')}" stroke="${color}" stroke-width="3" fill="none"/>`
  example=`<p>${L('O encoder transforma os 13 meses em características. O decodificador tenta refazer os valores originais a partir delas. Podemos medir o erro mesmo sem saber se o pixel é lavoura, pasto ou ILP.','The encoder turns 13 months into features. The decoder uses those features to reconstruct the original values. We can measure error without knowing whether this is crop, pasture or ICL.')}</p>
  <div class="guideCompare"><div>${legend(L('Original','Original'),L('Reconstrução','Reconstruction'))}
  <svg viewBox="0 0 360 112" role="img" aria-label="${L('Curva original e reconstruída','Original and reconstructed curves')}"><path stroke="#dfbe69" stroke-width="14" opacity=".3" d="M${12+i*28},6 v96"/>${series(data,'#006c68')}${series(curve,'#b74819')}</svg></div>
  <div><b>${L('Pixel ','Pixel ')+letter()} · ${month(i)}</b>
  <p>${L('Alvo','Target')} ${fmt(data[i],3)} · ${L('Tentativa','Attempt')} ${fmt(curve[i],3)}</p>
  <div class="seg">${[0,S.fotos.length-1].map(n=>`<button aria-pressed="${n===j}" onclick="guideStage(this,0,'epoch',${n})">${L('Época ','Epoch ')}${S.fotos[n].epoca}</button>`).join('')}</div></div></div>
  <p class="sub">${L('Compare o início e o fim do exemplo. O gráfico mostra EVI2. Para orientar os ajustes, a rede mede a média dos quadrados dos erros dos 13 meses na escala padronizada.','Compare the first and last snapshots. The graph shows EVI2. To guide updates, the network averages the squared errors for all 13 months on the standardized scale.')} <b>${L('Erro quadrático médio','Mean squared error')} ≈ ${fmt(mse,5)}</b></p>`
 }else if(s===1){
  example=`<p>${L('No ajuste fino (<i>fine-tuning</i>), a equipe mantém o encoder pré-treinado e troca o decodificador por um classificador. O classificador começa com pesos novos. Os rótulos orientam os ajustes tanto do classificador quanto do encoder.','In fine-tuning, the team keeps the pretrained encoder and replaces the decoder with a classifier. The classifier starts with new weights. Labels guide updates to both the classifier and the encoder.')}</p>
  <div class="labelDemo"><b>${L('Experimente um rótulo hipotético para o pixel ','Try a hypothetical label for pixel ')+letter()}</b>
  <div class="group">${classes.map((v,n)=>`<button aria-pressed="${n===c}" onclick="guideStage(this,1,'label',${n})">${v}</button>`).join('')}</div>
  <p>${L('Parcela atribuída a ','Share assigned to ')}${classes[c]} · <b>${pct(r.prob[c])}</b> &nbsp; ${L('Penalidade','Penalty')} ≈ <b>${fmt(-Math.log(r.prob[c]),4)}</b></p></div>
  <p class="sub">${L('Mude o rótulo e mantenha a previsão. Quanto menor a parcela atribuída à classe indicada, maior a penalidade. Aqui mostramos apenas −ln(p), antes dos pesos por classe. O uso real deste pixel é desconhecido.','Change the label while holding the prediction fixed. The less probability assigned to that label, the larger the penalty. We show only −ln(p), before class weighting. This pixel’s true use is unknown.')}</p>
  <details><summary>${L('Como se calcula a penalidade?','How is the penalty computed?')}</summary>
  <p>${L('A letra p representa a fração atribuída à classe escolhida como gabarito. O logaritmo natural, indicado por ln, vale zero quando p é 1. À medida que p diminui, o sinal negativo transforma o resultado em uma penalidade cada vez maior.','Here p is the share assigned to the chosen reference class. Its natural logarithm, ln, is zero at p = 1. As p falls, the minus sign turns its logarithm into an increasing penalty.')}</p>
  <div class="math">p ≈ ${fmt(r.prob[c],6)}<br>−ln(${fmt(r.prob[c],6)}) ≈ ${fmt(-Math.log(r.prob[c]),4)}</div></details>`
 }else{
  example=`<p>${L('Com o treino concluído, usamos os pesos salvos. O encoder lê a série e o classificador produz quatro notas. A rede pode fazer uma previsão sem conhecer a resposta correta.','After training we use the saved weights. The encoder reads the series and the classifier produces four scores. Prediction requires no reference label.')}</p>
  <div class="labelDemo"><b>${L('Pixel ','Pixel ')+letter()} → ${classes[r.best]} · ${pct(r.prob[r.best])}</b>${prob(r.prob)}</div>
  <p class="sub">${L('É o que acontece no filme. Uma referência independente permitiria avaliar a previsão. Avaliar também mantém os pesos fixos.','This is what the film shows. An independent reference would let us evaluate the prediction. Evaluation also leaves weights fixed.')}</p>`
 }
 panelBody.innerHTML=valuesFlow(copy.map((v,n)=>[L(['Tarefa','Gabarito','O que muda'],['Task','Target','What changes'])[n],v]))+example
 helpTerms(panelBody)
 if(key)panel.querySelector('.learnBody button[aria-pressed="true"]')?.focus({preventScroll:true})
}
