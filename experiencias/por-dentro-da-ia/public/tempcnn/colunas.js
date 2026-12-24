// Cinco curvas sintéticas. Somente este exercício recalcula a escala.
const practiceRows=[
 [14,19,21,32,41,30,22,18,15,13,10,12,15],
 [19,23,32,44,58,40,29,23,21,17,14,13,16],
 [21,28,43,53,67,50,33,28,22,17,14,16,21],
 [24,35,53,61,65,60,54,50,36,25,20,19,23],
 [28,39,54,65,72,70,62,54,43,35,24,22,29]
].map(row=>row.map(x=>x/100))
function monthlyStats(rows){
 return rows[0].map((_,i)=>{
  const x=rows.map(row=>row[i]),mean=sum(x)/x.length
  const squares=x.map(v=>(v-mean)**2),variance=sum(squares)/x.length
  const sd=Math.sqrt(variance)
  return {x,mean,squares,variance,sd,z:x.map(v=>(v-mean)/(sd||1))}
 })
}
function monthTag(i){
 return months[i].slice(0,3)+(i===0?'¹':i===12?'²':'')
}
function prepNav(){
 return '<div class="filter-tabs">'+L(['Da imagem ao EVI2','Matriz dos 13 meses'],['From image to EVI2','13-month matrix']).map((a,i)=>`<button aria-pressed="${state.part===i}" onclick="go(2,true,${i})">${'AB'[i]} · ${a}</button>`).join('')+'</div>'
}
function columnPage(){
 const rows=state.practice
 return intro(L('Por que padronizar mês a mês?','Why standardize month by month?'),L('Uma diferença de 0,05 no EVI2 se destaca mais num mês em que os valores variam pouco. A padronização expressa a distância da média em desvios padrão do próprio mês. São 13 médias e 13 desvios, um par por coluna.','An EVI2 difference of 0.05 stands out more in a month with little variation. Standardization expresses the distance from each monthly mean in standard deviation units. There are 13 means and 13 standard deviations, one pair per column.'))+
 trainingSamples()+`<section class="panel study">
 <div class="row">${tag(L('Exemplo ilustrativo · 5 pixels × 13 meses','Illustration · 5 pixels × 13 months'))}
 <select id="monthChoice" aria-label="${L('Mês','Month')}" onchange="selectEntry(state.sample,+this.value)">${months.map((_,j)=>`<option value="${j}">${month(j)}</option>`).join('')}</select></div>
 <p class="sub">${L('Agora usamos só cinco séries fictícias. Toque em um valor e leia a coluna de cima para baixo. Os dois outubros pertencem a anos consecutivos e ocupam colunas separadas.','Now use five synthetic series. Select a value and read down the column. The two Octobers belong to consecutive years and occupy separate columns.')}</p>
 <div id="sheet"><table aria-label="${L('EVI2 mensal de cinco pixels fictícios','Monthly EVI2 for five illustrative pixels')}"><thead><tr><th>Pixel ↓</th>${months.map((_,i)=>`<th scope="col">${monthTag(i)}</th>`).join('')}</tr></thead><tbody>
 ${rows.map((r,n)=>`<tr><th scope="row">P${n+1}</th>${r.map((v,i)=>`<td><button onclick="selectEntry(${n},${i})"></button></td>`).join('')}</tr>`).join('')}</tbody>
 <tfoot>${L(['Média','Desvio padrão'],['Mean','Std. deviation']).map(a=>`<tr><th scope="row">${a}</th>${'<td></td>'.repeat(13)}</tr>`).join('')}</tfoot></table></div>
 <div class="labEdit"><label for="sampleEdit" id="editLabel"></label><input id="sampleEdit" type="range" min="0" max="0.95" step="0.01" oninput="state.practice[state.sample][state.prep]=+this.value;drawColumns()"><button onclick="state.practice=practiceRows.map(r=>r.slice());drawColumns()">${L('Restaurar','Reset')}</button></div>
 <p class="sub">${L('Mova o controle e observe as duas últimas linhas. Só a coluna escolhida muda.','Drag the slider and watch the last two rows. Only the chosen column changes.')}</p>
 </section>
 <div class="columnSteps space" id="arithmetic" aria-live="polite"></div>
 <details class="panel space"><summary>${L('Como calcular os cinco quadrados?','How are the five squares calculated?')}</summary><div id="squares"></div>
 <p class="sub">${L('A variância é a média dos quadrados das diferenças. O projeto usa o','Variance is the mean of the squared differences. The project uses')} <a target="_blank" rel="noopener" href="https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.StandardScaler.html">StandardScaler</a>${L(', que divide por N (aqui, 5). Se todos os valores forem iguais, a escala usada é 1 e todos viram zero. Os cálculos usam a precisão completa.',' which divides by N (here, 5). When values are identical, the scale is 1 and all values become zero. Calculations use full precision.')}</p></details>
 <aside class="space"><div class="row">${tag(L('De volta ao classificador · parâmetros salvos','Back to the classifier · saved parameters'))}${point()}</div><p id="realZ"></p>
 <p class="sub">${L('Os cinco pixels acima servem só para a demonstração. O modelo guarda as 13 médias e as 13 escalas do pré-treino e as reutiliza no ajuste fino e na previsão. Cada linha padronizada vira uma sequência de 13 meses com um canal de EVI2.','The five pixels above are for practice only. The model reuses the 13 means and 13 scales from pretraining in fine-tuning and prediction. Each standardized row becomes a sequence of 13 months with one EVI2 channel.')}</p></aside>`
}
function selectEntry(n,i){
 state.sample=n;state.prep=i
 drawColumns()
}
function drawColumns(){
 const {practice:rows,prep:i,sample:n}=state,stats=monthlyStats(rows)
 const {mean,sd,x,squares,variance,z}=stats[i]
 const table=$('sheet').querySelector('table')
 Array.from(table.rows).forEach((row,t)=>{
  stats.forEach((s,j)=>{
   const cell=row.cells[j+1]
   cell.classList.toggle('selectedCol',j===i)
   if(t>5)cell.textContent=fmt(t===6?s.mean:s.sd,3)
   else if(t){
    const b=cell.firstElementChild
    b.textContent=fmt(s.x[t-1])
    b.setAttribute('aria-pressed',j===i&&t===n+1)
    b.setAttribute('aria-label',`P${t} · ${month(j)} · ${b.textContent}`)
   }
  })
 })
 const col=table.rows[0].cells[i+1],wrap=$('sheet')
 if(wrap.dataset.selection!==String(i)||wrap.dataset.size!==String(wrap.clientWidth)){
  wrap.scrollLeft=col.offsetLeft-(wrap.clientWidth+table.rows[0].cells[0].offsetWidth-col.offsetWidth)/2
  wrap.dataset.selection=i;wrap.dataset.size=wrap.clientWidth
 }
 $('monthChoice').value=i
 $('editLabel').textContent=`P${n+1} · ${month(i)} · ${fmt(x[n])}`
 $('sampleEdit').value=x[n]
 const card=(t,eq,body)=>`<div class="panel"><h3>${t}</h3><div class="eq">${eq}</div><p class="sub">${body}</p></div>`
 $('arithmetic').innerHTML=card('1 · '+L('Média de ','Mean for ')+month(i),`(${x.map(a=>fmt(a)).join(' + ')}) ÷ 5 = <b>${fmt(mean,3)}</b>`,L('Some os cinco valores da coluna e divida por cinco.','Add the five values in this column and divide by five.'))+
 card('2 · '+L('Desvio padrão','Standard deviation'),`√(${fmt(sum(squares),6)} ÷ 5) ≈ <b>${fmt(sd,3)}</b>`,L('Subtraia a média de cada valor e eleve cada diferença ao quadrado. Some os cinco quadrados, divida por cinco e tire a raiz.','Subtract the mean from each value and square each difference. Add the five squares, divide by five and take the square root.'))+
 card('3 · '+L('Padronização de P','Standardize P')+(n+1),`(${fmt(x[n])} − ${fmt(mean,3)}) ÷ ${fmt(sd||1,3)} ≈ <b>${fmt(z[n],2)}</b>`,Math.abs(z[n])<1e-9?L('O valor coincide com a média.','The value equals the mean.'):L('Em unidades de desvio padrão, P','In standard deviation units, P')+(n+1)+L(' está ',' is ')+fmt(Math.abs(z[n]))+(z[n]>0?L(' acima da média.',' above the mean.'):L(' abaixo da média.',' below the mean.')))
 $('squares').innerHTML=x.map((v,j)=>`<div class="sub">P${j+1} &nbsp; (${fmt(v,3)} − ${fmt(mean,3)})² = ${fmt(squares[j],6)}</div>`).join('')+`<b>${L('Soma','Sum')} = ${fmt(sum(squares),6)} · ${L('Variância','Variance')} = ${fmt(variance,6)}</b>`
 $('realZ').innerHTML=`<b>${L('Ponto ','Point ')}${letter()} · ${month(i)}</b> &nbsp; (${fmt(active().series[i],3)} − ${fmt(M.mean[i],3)}) ÷ ${fmt(M.scale[i],3)} ≈ <b>${fmt(active().z[i],3)}</b>`
 helpTerms($('screen'))
}
