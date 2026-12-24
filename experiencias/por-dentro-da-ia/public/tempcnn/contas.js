// O índice q começa em zero. Na tela, posições, filtros e colunas começam em um.
function traceListCell(r,q){
 const row=Math.floor(q/48),col=q%48,h=Math.floor(col/16),f=col%16
 const B=M.heads[h][1],k=B.kernel.length
 const terms=B.kernel.flatMap((slice,j)=>slice.map((weights,c)=>{
  const m=row+j-(k-1)/2,v=r.first[h][m]?.[c]??0,w=weights[f]
  return {m,c,v,w,product:v*w}
 }))
 const total=sum(terms.map(a=>a.product)),bias=B.bias[f],raw=terms.reduce((s,a)=>s+a.product,bias)
 const norm=batchValues(raw,B,f).out
 return {row,col,h,k,f,terms,total,bias,raw,norm,value:Math.max(0,norm)}
}
function scoresToShares(logits){
 const exp=logits.map(x=>Math.exp(x)),total=sum(exp)
 return {exp,total,shares:exp.map(v=>v/total)}
}
function ledgerRows(values,weights,j){
 let running=0
 return values.map((v,i)=>{
  const w=weights[i][j],product=v*w
  running+=product
  return {v,w,product,running}
 })
}
function calcTitle({scene:s,q,u,c}){
 if(s===3)return L('Como essa célula vira a entrada ','How does this cell become input ')+(q+1)+'?'
 if(s===4)return L('Como o neurônio ','How does neuron ')+(u+1)+L(' calcula sua resposta?',' compute its output?')
 if(s===5)return L('Como a rede calcula a nota de ','How does the network score ')+classes[c]+'?'
 return L('Como as quatro notas viram porcentagens?','How do four scores turn into percentages?')
}
function calcPanel(s){
 const tabs=L([
  ['A segunda camada','A célula','A posição na lista'],
  ['Uma multiplicação','Somar 624 produtos','A resposta'],
  ['Um neurônio','Somar 32 produtos','As quatro notas'],
  ['Transformar as notas','Somar e dividir','Comparar as classes']
 ],[
  ['Second layer','The cell','List position'],
  ['One product','Add 624 products','The output'],
  ['One neuron','Add 32 products','All four scores'],
  ['Transform scores','Add and divide','Compare classes']
 ])[s-3]
 return `<div class="originTabs calcTabs">${tabs.map((v,j)=>`<button onclick="showCalc(${j})">${j+1} · ${v}</button>`).join('')}</div>
 <div id="calcBody" aria-live="polite"></div>
 <div class="originNav"><span class="sub">${L('Só arredondamos os valores exibidos.','Only the displayed values are rounded.')}</span>
 <button class="primary" id="calcNext" onclick="showCalc((reel.part+1)%3)"></button></div>`
}
const f4=v=>fmt(v,4)
function calcTable(header,rows,marked=-1){
 return `<table class="originTable calcTable"><thead><tr>${header.map(h=>`<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map((row,j)=>`<tr class="${j===marked?'picked':''}">${row.map((v,k)=>k?`<td>${v}</td>`:`<th scope="row">${v}</th>`).join('')}</tr>`).join('')}</tbody></table>`
}
const equation=html=>`<div class="sourceHit">${html}</div>`
const valuesFlow=items=>`<div class="originFlow">${items.map(([a,b])=>`<div><small>${a}</small><b>${b}</b></div>`).join('')}</div>`
function secondLedger(d){
 const rows=d.terms.map(({m,c,v,w,product})=>[months[m]?monthTag(m):L('borda','edge'),c+1,f4(v),f4(w),f4(product)])
 return more(L('Conferir os ','Inspect all ')+rows.length+L(' produtos',' products'),`<div class="detailLedger">${calcTable(L(['Mês','Filtro¹','Valor','Peso','Produto'],['Month','Filter¹','Value','Weight','Product']),rows,(d.k-1)*8+14)}</div><p class="sub">${L('¹ Filtro da primeira camada. Fora da série, o valor de entrada é zero.','¹ First-layer filter. Inputs outside the series are zero.')}</p>`)
}
function listMath({r,q},part){
 const d=traceListCell(r,q),{row,col,h,k,f,terms,bias,total,raw,norm,value}=d
 const sample=terms[(k-1)*8+14]
 if(part===0){
  const monthsUsed=Array.from({length:k},(_,j)=>terms[j*16].m)
  const carry=h===0&&row===reel.month?L('Retome a célula laranja do filtro 15.','Follow the orange cell from filter 15.'):L('Veja a coluna 15 da primeira camada deste ramo.','Look at column 15 in this branch’s first layer.')
  return `<p>${carry} ${L('Em ','In ')}${month(row)}, ${L('ela vale','it equals')} <b>${f4(sample.v)}</b>. ${L('Agora usamos outro filtro, o de número ','Now use a different filter, number ')}${f+1} ${L('da segunda camada. Ele lê 16 respostas por mês.','in layer two. It reads 16 responses per month.')}${monthsUsed.some(m=>!months[m])?L(' Onde a janela ultrapassa a série, entram zeros.',' Months outside the series are filled with zeros.'):''}</p>
  <div class="calcWindow">${monthsUsed.map(m=>`<div class="${m===row?'on':''}"><b>${months[m]?monthTag(m):L('borda','edge')}</b><span>${Array.from({length:16},(_,j)=>`<i style="opacity:${Math.min(1,.2+(r.first[h][m]?.[j]??0)*.65)}" class="${m===row&&j===14?'on':''}"></i>`).join('')}</span></div>`).join('')}</div>
  <p>${L('Cada quadrado recebe um peso próprio. Multiplicamos o valor em laranja pelo peso que a segunda camada aprendeu para essa posição.','Each square gets its own weight. Multiply the orange value by the weight the second layer learned for this position.')}</p>
  ${equation(`${f4(sample.v)} × (${f4(sample.w)}) ≈ <b>${f4(sample.product)}</b> · ${L('um dos','one of')} ${k} × 16 = ${terms.length} ${L('produtos','products')}`)}
  ${secondLedger(d)}`
 }
 if(part===1){
  const rows=Array.from({length:k},(_,j)=>{
   const group=terms.slice(16*j,16*j+16),m=group[0].m
   return [months[m]?monthTag(m):L('borda','edge'),16,f4(sum(group.map(a=>a.product)))]
  })
  return `<p>${L('Somamos os 16 produtos de cada mês. Juntamos essas somas e acrescentamos o viés, uma constante aprendida pelo filtro.','Add the 16 products in each month. Combine these subtotals and add the bias, a constant learned by the filter.')}</p>
  ${calcTable(L(['Mês','Produtos','Soma parcial'],['Month','Products','Subtotal']),rows,(k-1)/2)}
  ${equation(L('Soma + viés','Sum + bias')+` &nbsp; ${f4(total)} + (${f4(bias)}) ≈ <b>${f4(raw)}</b>`)}
  <p>${L('A BatchNorm ajusta a escala. A ReLU mantém o valor se for positivo e devolve zero nos demais casos.','BatchNorm rescales the sum. ReLU keeps a positive value and returns zero otherwise.')}</p>
  ${valuesFlow([[L('Soma + viés','Sum + bias'),f4(raw)],['BatchNorm',f4(norm)],['ReLU',f4(value)]])}
  ${more(L('Conferir a BatchNorm','Check BatchNorm'),batchPanel(raw,M.heads[h][1],f))}`
 }
 return `<p>${L('Cada um dos três ramos entrega 16 colunas. A rede põe os resultados lado a lado, na ordem das janelas de 3, 5 e 7 meses.','Each of the three branches delivers 16 columns. The network places the results side by side in order of window size, 3, 5 and 7 months.')}</p>
 <div class="flatBands">${[3,5,7].map((n,j)=>`<div class="${h===j?'on':''}"><b>${n} ${L('meses','months')}</b><span>${L('Colunas','Columns')} ${j*16+1}–${j*16+16}</span></div>`).join('')}</div>
 <p>${L('São 13 linhas de 48 valores, ou 624 entradas. Lemos da esquerda para a direita, começando em outubro.','There are 13 rows of 48 values, making 624 inputs. Read left to right, starting in October.')} ${L('Antes de ','Before ')}${month(row)}, ${L('já percorremos','we have passed')} ${row} ${row===1?L('linha completa','full row'):L('linhas completas','full rows')}.</p>
 ${equation(`${row} × 48 + ${col+1} = <b>${q+1}</b> · ${L('posição na lista','list position')}`)}
 <p>${L('Ao passar da tabela para a lista, preservamos o valor da célula, ','Moving from the table to the list preserves the cell value of ')}<b>${f4(value)}</b>.</p>`
}
function denseMath({scene:s,r,x,q,u,c},part){
 const first=s===4,values=first?x:r.hidden,j=first?u:c,n=first?q:u,B=M.dense[first?0:1]
 const d=denseTrace(values,B,j),v=values[n],w=B[0][n][j],one=d.parts[n]
 const label=first?L('neurônio ','neuron ')+(u+1):classes[c]
 if(part===0){
  const from=first?L('Entrada ','Input ')+(n+1):L('Neurônio ','Neuron ')+(n+1)
  const text=first?L('Na lista de 624 valores, seguimos a entrada destacada em laranja. Cada neurônio aprende um peso para cada entrada. Vamos ver quanto esta entrada contribui para o ','Follow the orange input in the list of 624 values. Each neuron learns one weight per input. See how much this input contributes to '):
  L('Cada classe recebe as 32 respostas dos neurônios. A rede aprendeu pesos diferentes para cada classe. Aqui seguimos a contribuição de um neurônio para ','Each class receives the 32 neuron outputs. The network learned different weights for each class. Follow one neuron’s contribution to ')
  return `<p>${text}<b>${label}</b>.</p>
  ${valuesFlow([[from,f4(v)],[L('Peso aprendido','Learned weight'),f4(w)],[L('Contribuição','Contribution'),f4(one)]])}
  ${equation(`${f4(v)} × (${f4(w)}) ≈ <b>${f4(one)}</b>`)}
  <p class="sub">${one===0?L('Uma entrada zero não acrescenta nada à soma.','A zero input adds nothing to the sum.'):one>0?L('Este produto aumenta a soma.','This product raises the sum.'):L('Este produto reduz a soma.','This product lowers the sum.')} ${L('Troque a seleção acima para seguir outro caminho.','Change the selection above to follow another path.')}</p>`
 }
 if(part===1){
  const others=sum(d.parts.filter((_,idx)=>idx!==n))
  return `<p>${L('Repetimos a multiplicação para todas as entradas. Cada produto entra uma vez na soma. A tabela abaixo permite conferir a soma acumulada, linha por linha.','Repeat the multiplication for every input. Each product enters the sum once. Check the running total row by row in the table below.')}</p>
  ${valuesFlow([[L('Produto destacado','Highlighted product'),f4(one)],[L('Outros ','Other ')+(d.parts.length-1),f4(others)],[L('Total','Total'),f4(d.total)]])}
  <p>${L('Acrescentamos o viés, uma constante que a rede aprendeu para ','Add the bias, a constant the network learned for ')}<b>${label}</b>.</p>
  ${equation(`${f4(d.total)} + (${f4(d.bias)}) ≈ <b>${f4(d.raw)}</b>`)}`
 }
 if(first)return `<p>${L('O neurônio aplica a ReLU à soma com o viés.','The neuron applies ReLU to the sum with bias.')} ${d.raw<0?L('Como a soma é negativa, a resposta é zero.','The sum is negative, so the output is zero.'):L('Como a soma é maior ou igual a zero, o valor é preservado.','The sum is nonnegative, so it stays unchanged.')}</p>
 ${equation(`ReLU(${f4(d.raw)}) = <b>${f4(r.hidden[u])}</b>`)}
 <p>${L('Todos os 32 neurônios leem a mesma lista. Cada um usa seus próprios pesos e viés. Escolha um deles para refazer a conta.','All 32 neurons read the same list. Each uses its own weights and bias. Select one to repeat the calculation.')}</p>
 <div class="unitValues">${r.hidden.map((v,i)=>`<button aria-pressed="${i===u}" onclick="changePath('u',${i})"><small>${i+1}</small>${fmt(v,2)}</button>`).join('')}</div>`
 return `<p>${L('Cada soma com viés é uma nota bruta, chamada logit. Aqui mantemos inclusive valores negativos. A linha laranja mostra a classe escolhida para a conta.','Each sum with its bias is a raw score or logit. Negative scores are kept. The orange row marks the class you selected for inspection.')}</p>
 ${calcTable(L(['Classe','Soma','Viés','Nota'],['Class','Sum','Bias','Score']),classes.map((a,i)=>{
  const row=denseTrace(r.hidden,M.dense[1],i)
  return [a,f4(row.total),f4(row.bias),f4(row.raw)]
 }),c)}
 <p>${L('A maior nota é a de ','The highest score belongs to ')}<b>${classes[r.best]}</b> (${f4(r.logits[r.best])}).</p>`
}

function shareMath({r,c},part){
 const {exp,total,shares}=scoresToShares(r.logits),score=r.logits[c],winner=r.best
 if(part===0)return `<p>${L('As notas podem ser negativas. Para transformá-las em partes de um total, o softmax primeiro calcula a exponencial de cada nota. O resultado é sempre positivo e preserva a ordem das notas.','Scores can be negative. To turn them into shares of a total, softmax first takes the exponential of each score. Results are always positive and preserve the ranking.')}</p>
 ${calcTable(L(['Classe','Nota','Exponencial'],['Class','Score','Exponential']),classes.map((v,j)=>[v,f4(r.logits[j]),f4(exp[j])]),c)}
 ${equation(`${classes[c]} · e<sup>${f4(score)}</sup> ≈ <b>${f4(exp[c])}</b>`)}
 <p class="sub">${L('A letra e é um número fixo, aproximadamente 2,71828. Em uma calculadora científica, use a tecla eˣ.','The number e is a constant, about 2.71828. Use the eˣ key on a scientific calculator.')}</p>`
 if(part===1)return `<p>${L('Some os quatro valores positivos. O resultado é o total que vamos dividir entre as classes.','Add the four positive values to obtain the total shared among the classes.')}</p>
 ${equation(exp.map(f4).join(' + ')+' ≈ <b>'+f4(total)+'</b>')}
 <p>${L('Para obter a parcela de ','To find the share for ')}<b>${classes[c]}</b>, ${L('divida a exponencial dessa classe pelo total. Multiplique a fração por 100 para obter a porcentagem.','divide its exponential by the total. Multiply the fraction by 100 to get a percentage.')}</p>
 ${equation(`${f4(exp[c])} ÷ ${f4(total)} ≈ ${fmt(shares[c],5)}<br>${fmt(shares[c],5)} × 100 ≈ <b>${fmt(shares[c]*100,1)}</b> · ${pct(shares[c])}`)}
 <p class="sub">${L('Para manter os números pequenos, o navegador subtrai a mesma constante (a maior nota) de todas as notas antes de calcular as exponenciais. Como todos os termos são divididos pelo mesmo fator, as proporções são as mesmas.','The browser subtracts the largest score from each score before exponentiation. This keeps numbers small. Dividing every term by the same factor preserves the shares.')}</p>`
 return `<p>${L('O divisor é o mesmo para as quatro classes. As parcelas somam 100% antes do arredondamento.','All four classes use the same denominator. The shares add up to 100% before rounding.')}</p>
 ${calcTable(L(['Classe','Numerador','Divisor','Parcela'],['Class','Numerator','Divisor','Share']),classes.map((v,j)=>[v,f4(exp[j]),f4(total),pct(shares[j])]),winner)}
 ${equation(`${L('Previsão do modelo','Model prediction')} · <b>${classes[winner]} · ${pct(shares[winner])}</b>`)}
 <p>${L('A maior parcela indica a escolha da rede. Para conferir o acerto, precisaríamos saber o uso real da área.','The largest share identifies the prediction. We would need a ground reference to verify it.')}</p>`
}
function showCalc(part){
 const {scene:s}=reel
 reel.part=part
 Array.from(document.querySelectorAll('.calcTabs button')).forEach((b,j)=>b.setAttribute('aria-pressed',j===part))
 const next=L([['Calcular a célula','Localizar na lista'],['Somar os produtos','Aplicar a ReLU'],['Somar os produtos','Ver as quatro notas'],['Calcular a parcela','Ver a decisão']],
 [['Compute the cell','Find in list'],['Sum products','Apply ReLU'],['Sum products','Compare scores'],['Calculate share','See prediction']])
 $('calcNext').textContent=part===2?L('Rever a conta ↺','Review steps ↺'):next[s-3][part]+' →'
 const body=$('calcBody')
 body.innerHTML=s===3?listMath(reel,part):s===6?shareMath(reel,part):denseMath(reel,part)
 helpTerms(body)
 if($('origin').open)$('origin').scrollIntoView({block:'nearest'})
}
function changePath(key,value){
 freeze();reel[key]=value
 paintStory()
}
