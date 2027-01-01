

const $=id=>document.getElementById(id), m=$('modal'), box=$('body');
let i=1,step=0;const reveal={2:[450],5:[275,358,441],12:[526],19:[332,518],30:[342],32:[526],37:[368,526]};
const labs={2:'Testar o filtro',5:'Comparar laboratórios',19:'Trocar o estado',32:'Testar o filtro',34:'Mover o ponto',35:'Variar os pesos',36:'Mover o ponto',37:'Planejar uma visita'};
pages.forEach((p,j)=>$('jump').add(new Option((j+1)+' · '+p.title,j+1)));
function go(n,k=0){
 i=Math.max(1,Math.min(pages.length,n));step=k;const p=pages[i-1];$('jump').value=i;
 const img=$('pic');img.src=p.img;img.alt=p.text;
 $('stage').querySelectorAll('a').forEach(a=>a.remove());
 p.links.forEach(([title,url,x,y,w,h])=>{let a=document.createElement('a');a.href=url;a.title=title;a.setAttribute('aria-label',title);a.target='_blank';a.rel='noopener noreferrer';a.style.cssText='left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+h+'%';$('stage').append(a)});
 $('veil').style.transition='none';update();$('veil').getBoundingClientRect();$('veil').style.transition='';
 $('stage').classList.remove('appear');void $('stage').offsetWidth;$('stage').classList.add('appear');
 $('exp').hidden=!labs[i];$('exp').textContent=labs[i]||'';$('prev').disabled=i===1;$('next').disabled=i===pages.length;
 $('progress').style.width=i/pages.length*100+'%';
}
function update(){let h=reveal[i]?.[step];$('veil').style.height=h?(720-h)/7.2+'%':'0';$('next').textContent=h?'Revelar ↓':i===pages.length?'Fim':'Avançar →';$('count').textContent=i+' / '+pages.length+(h?' · '+(step+1)+' de '+(reveal[i].length+1):'')}
function next(){if(reveal[i]?.[step]){step++;update()}else if(i<pages.length)go(i+1)}
function prev(){if(step){step--;update()}else if(i>1)go(i-1,reveal[i-1]?.length||0)}
function openBox(title,html){$('topic').textContent=title;box.innerHTML=html;if(!m.open)m.showModal();m.scrollTop=0}
function button(t,fn,to=box){let b=document.createElement('button');b.textContent=t;b.onclick=fn;to.append(b);return b}
function choices(title,lead,options,credit){openBox(title,'<p>'+lead+'</p><div id="opts"></div><p class="answer" id="answer" aria-live="polite">Escolha uma opção para discutir.</p><small>'+credit+'</small>');for(let [name,value] of options)button(name,e=>{for(let b of $('opts').children)b.setAttribute('aria-pressed',b===e.target);$('answer').textContent=value},$('opts'))}
function experiment(n){
 if(n===2||n===32)return choices('O que um alerta detecta?','A mensagem A pede uma senha. A B alerta contra esse pedido. Se o filtro marcar as duas como fraude, o que você consegue concluir?',[
 ['O filtro reconhece a intenção','O resultado mostra uma classificação errada em B. Ainda precisamos separar a reação a palavras sobre senhas da reação ao pedido em si.'],
 ['Há um falso alarme','Sim. B é uma orientação de segurança. Para testar a utilidade do sinal, compare filtros em outras mensagens com o mesmo limite de falsos alarmes.'],
 ['O filtro é inútil','Dois exemplos não medem a utilidade do filtro. O próximo passo é contar também as fraudes que ele deixa passar.']],'Exercício hipotético inspirado em Gemma Scope 2. Consulte os slides 28 a 32.');
 if(n===5)return choices('Quatro maneiras de investigar o alerta','Imagine que as duas mensagens ativaram o mesmo sinal. Qual seria a próxima pergunta?',[
 ['Goodfire','Conseguimos descrever um neurônio e prever sua atividade em outras mensagens? Inclua avisos legítimos no teste.'],
 ['Anthropic','O sinal contribui para o alerta? Altere sua ativação e compare o efeito com o de alterações em sinais de controle.'],
 ['OpenAI','Podemos treinar uma rede com menos pesos diferentes de zero e localizar o caminho do alerta? Meça também o custo em desempenho.'],
 ['Google DeepMind','O sinal interno melhora a detecção em mensagens novas? Compare o filtro com uma alternativa simples.']],'Aplicações hipotéticas das estratégias estudadas. Os laboratórios não executaram este experimento conjunto.');
 if(n===19){openBox('A frase ainda menciona Dallas','<p>Qual é a capital do estado onde fica Dallas?</p><div id="flow" aria-live="polite"></div><div id="opts"></div><p id="reason"></p><small>Reconstituição esquemática de Lindsey et al. (2025). O grafo também inclui um caminho direto até Austin. A demonstração reproduz os resultados publicados e não executa o Claude.</small>');
 function flow(change){$('flow').innerHTML='<div id="route"><span>Dallas</span><span>'+(change?'Califórnia':'Texas')+' + capital</span><span>'+(change?'Sacramento':'Austin')+'</span></div>';$('reason').textContent=change?'A equipe reduziu o sinal do Texas e reforçou o da Califórnia. O texto da pergunta permaneceu igual.':'O grafo sugere uma etapa intermediária ligada ao Texas. O que aconteceria se o sinal apontasse para a Califórnia?'}
 button('Sem intervenção',()=>flow(false),$('opts'));button('Trocar o sinal interno',()=>flow(true),$('opts'));flow(false);return}
 if(n===37)return choices('Onde fazer a visita de campo?','Dois piquetes tiveram quedas parecidas no índice de vegetação. A chuva voltou e o manejo é semelhante. O piquete A recuperou o vigor. O B ainda não.',[
 ['Visitar primeiro A','A pode servir de referência. Se a meta é investigar recuperação lenta, B é o primeiro candidato.'],
 ['Visitar primeiro B','B merece investigação. A série temporal ajuda a priorizar a visita. A causa da recuperação lenta ainda precisa ser verificada.'],
 ['Concluir que B está degradado','A queda do índice admite explicações distintas. Há uma hipótese para investigar em B, sem diagnóstico confirmado.']],'Exercício hipotético do Cerrado. Retome a distinção de Boden entre gerar uma proposta e avaliar seu valor.');
 if(n===35){openBox('Pesos diferentes, mesmo resultado','<p>Mude o peso de uma diagonal. Os dois vértices de cada diagonal recebem parcelas iguais.</p><div class="split"><svg viewBox="0 0 330 290"><path d="M60 244H270V34H60Z M60 244L270 34M60 34L270 244" stroke="#8fb7b3" stroke-width="2" fill="none"/><g fill="#b64720"><circle id="a" cx="60" cy="244"/><circle id="c" cx="270" cy="34"/></g><g fill="#007a74"><circle id="b" cx="270" cy="244"/><circle id="d" cx="60" cy="34"/></g><circle cx="165" cy="139" r="6" fill="#073944"/><text x="175" y="143">(1, 1)</text><text x="16" y="250">A</text><text x="302" y="250">B</text><text x="302" y="40">C</text><text x="16" y="40">D</text></svg><div><label>Peso total de A e C<input type="range" id="diag" value="50" min="0" max="100" step="2"></label><output id="res"></output><p>O centro permanece em (1, 1). A saída não identifica uma única distribuição de pesos.</p></div></div><small>Exemplo geométrico do slide 35. A área de cada círculo acompanha o peso do vértice.</small>');
 const calc=()=>{let a=+$('diag').value/2;for(let id of 'abcd')$(id).setAttribute('r',3.6*Math.sqrt('ac'.includes(id)?a:50-a));$('res').textContent='A e C recebem '+a+'% cada. B e D recebem '+(50-a)+'% cada.'};$('diag').oninput=calc;calc();return}
 openBox('Explore o fecho convexo','<p>Mova os controles. O peso de A completa 100%. Se B e C ultrapassarem esse limite, o outro controle diminui.</p><div class="split"><svg viewBox="0 0 360 320"><path d="M60 265V25L300 265Z" stroke="#007a74" fill="#dbf2e9" stroke-width="3"/><path id="guide" stroke="#558880" stroke-dasharray="5 4" fill="none"/><text x="35" y="292">A (0, 0)</text><text x="270" y="292">B (4, 0)</text><text x="75" y="26">C (0, 4)</text><circle cx="240" cy="85" r="6" fill="#52696e"/><text x="253" y="90">Q (3, 3)</text><circle id="pt" r="9" fill="#b64720" stroke="white" stroke-width="2"/></svg><div><label>Peso de B<input type="range" id="B" min="0" max="100" value="25"></label><label>Peso de C<input type="range" id="C" min="0" max="100" value="25"></label><output id="res"></output><button id="reset">Restaurar</button><button id="edge">Ir à borda</button><p>Para chegar a Q precisaríamos de 75% em B e 75% em C. Isso obrigaria A a ter peso negativo.</p></div></div><small>Exemplo do slide 34. A demonstração percorre o fecho matemático, incluindo a borda. Uma cabeça com softmax e escores finitos atribui pesos positivos aos vetores disponíveis.</small>');
 const calc=e=>{let b=+$('B').value,c=+$('C').value;if(b+c>100){if(e?.target.id==='B')$('C').value=c=100-b;else $('B').value=b=100-c}
 const x=60+b*2.4,y=265-c*2.4;$('pt').setAttribute('cx',x);$('pt').setAttribute('cy',y);$('guide').setAttribute('d','M60 '+y+'H'+x+'V265');const fmt=v=>(v*.04).toFixed(2).replace('.',',');$('res').textContent='A '+(100-b-c)+'% · B '+b+'% · C '+c+'%';$('res').append(document.createElement('br'),'P = ('+fmt(b)+'  ;  '+fmt(c)+')')};
 $('B').oninput=$('C').oninput=calc;$('reset').onclick=()=>{$('B').value=$('C').value=25;calc()};$('edge').onclick=()=>{$('B').value=$('C').value=50;calc()};calc()
}
$('jump').onchange=e=>go(+e.target.value);$('prev').onclick=prev;$('next').onclick=next;$('exp').onclick=()=>experiment(i);$('exit').onclick=()=>m.close();
$('labs').onclick=()=>{openBox('Experimentos da aula','<p>Escolha uma atividade para abrir o slide correspondente e experimentar.</p>');for(let j of [2,5,19,34,35,37])button(j+' · '+labs[j],()=>{go(j,reveal[j]?.length||0);experiment(j)})};
$('notes').onclick=()=>{openBox('Slide '+i+' · Notas e fontes','');for(let t of pages[i-1].notes){const el=document.createElement(['Sources','Notes'].includes(t)?'h3':'p');if(t==='Notes')t='Para apresentar';if(t==='Sources')t='Fontes';for(const part of t.split(/(https?:\/\/[^\s]+)/)){if(!part.startsWith('http'))el.append(part);else{let a=document.createElement('a');a.href=part;a.target='_blank';a.rel='noopener noreferrer';a.textContent=part;el.append(a)}}box.append(el)}};
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{openBox('Tela cheia','<p>Use o menu Visualizar do navegador para entrar em tela cheia.</p>')}};
document.addEventListener('keydown',e=>{if(m.open||e.target.tagName==='SELECT'||e.altKey||e.ctrlKey||e.metaKey)return;if(e.key==='ArrowRight'||e.key==='PageDown'||(e.key===' '&&e.target.tagName!=='BUTTON')){next();e.preventDefault()}if(e.key==='ArrowLeft'||e.key==='PageUp'){prev();e.preventDefault()}if(e.key==='Home')go(1);if(e.key==='End')go(pages.length)});
const start = Number(new URLSearchParams(location.search).get("slide"));
go(Number.isInteger(start) && start>0 && start<=pages.length ? start : 1);
if (location.hash==="#experimento" && labs[i]) experiment(i);
