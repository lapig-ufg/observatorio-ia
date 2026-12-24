const terms=[
['canal','channel','Uma coluna de valores. A entrada tem um canal de EVI2. Depois de uma camada com 16 filtros, há 16 canais de resposta.','One column of values. The input is one EVI2 channel. A layer with 16 filters produces 16 response channels.'],
['erro quadrático médio','mean squared error','A média das diferenças elevadas ao quadrado. Erros grandes pesam mais, e erros positivos e negativos não se anulam.','Average squared differences. Large errors count more, and positive and negative errors do not cancel.'],
['classificador','classifier','Parte da rede que recebe as características e atribui uma nota a cada classe possível.','The part that takes features and assigns a score to each possible class.'],
['treino','training','Processo de aprender com exemplos, usando o erro para ajustar os pesos. Neste projeto, o treino inclui o pré-treino e o ajuste fino.','Learning from examples by using error to update weights. Here training includes pretraining and fine-tuning.'],
['referência','reference','Classe atribuída a cada amostra para comparar com a previsão. A referência também pode conter erros.','Label used to assess a prediction. A reference label can itself be wrong.'],
['teste','test','Exemplos separados para avaliar um modelo depois de treinado. Aqui, foram 846 amostras.','Examples reserved for evaluation after training. Here there were 846 test samples.'],
['TempCNN','TempCNN','Rede neural convolucional temporal. Ela procura padrões em uma sequência ordenada de valores. Aqui cada passo corresponde a um mês.','A temporal convolutional neural network looks for patterns in ordered data. Each step here is one month.'],
['ILP','ICL','Integração lavoura-pecuária. Cultivos e criação de animais fazem parte do manejo da mesma área, em rotação, sucessão ou consórcio.','Integrated crop–livestock systems combine crop and livestock production on the same land, in rotation, succession or association.'],
['pixel','pixel','Uma célula de uma imagem. Para este modelo, acompanhamos o mesmo pedaço de terreno ao longo de 13 meses.','One image cell. Here we track the same patch of land for 13 months.'],
['Sentinel-2','Sentinel-2','Satélites que observam a Terra em várias faixas de luz. Usamos as bandas B4 e B8.','Satellites that observe Earth in multiple spectral bands. We use B4 and B8.'],
['EVI2','EVI2','Índice de vegetação realçado de duas bandas. Em geral, vegetação verde e vigorosa eleva o índice. Um valor alto pode ocorrer tanto em uma lavoura quanto em um pasto.','Two-band enhanced vegetation index. Vigorous green vegetation generally increases it. Both crops and pasture can give high values.'],
['infravermelho próximo','near-infrared','Luz invisível aos nossos olhos. Folhas saudáveis costumam refletir muito dessa radiação e absorver boa parte do vermelho.','Light invisible to our eyes. Healthy leaves typically reflect much of it and absorb much of the red light.'],
['mediana','median','Ordene as medições de um mês. O valor central é a mediana. Se houver dois centrais, use a média dos dois.','Sort the monthly observations. The middle value is the median. If there are two middle values, average them.'],
['padronização','standardization','Expressa cada medida em desvios padrão em relação à média da mesma posição no treino. Uma medida exatamente na média vira 0.','Expresses a measurement in standard deviations relative to the training mean for that position. The mean becomes 0.'],
['desvio padrão','standard deviation','Indica a dispersão dos valores em torno da média. Se a média é 0,4 e o desvio é 0,1, um valor de 0,5 está um desvio acima da média.','Measures spread about a mean. If the mean is 0.4 and the standard deviation is 0.1, then 0.5 is one standard deviation above the mean.'],
['filtro','filter','Um conjunto de pesos que percorre os meses. Cada peso multiplica um valor. A soma, mais um viés, produz a resposta inicial.','A set of weights that moves along the months. Each weight multiplies a value. Add the products and a bias to get the raw response.'],
['pesos','weights','Números ajustados durante o treino. Podem reforçar ou reduzir a contribuição de cada entrada. O mesmo filtro reutiliza seus pesos em todos os meses.','Numbers adjusted by training. They can strengthen or reduce the contribution of each input. A filter reuses its weights across months.'],
['convolução temporal','temporal convolution','Aplicação do mesmo filtro em sucessivos trechos da série. Os vizinhos são meses anteriores e seguintes do mesmo pixel.','Applying the same filter to successive parts of a series. Neighbors are earlier and later months at the same pixel.'],
['camada','layer','Um passo de cálculo. A saída de uma camada vira a entrada da seguinte.','One computational step. The output of one layer becomes the input of the next.'],
['BatchNorm','BatchNorm','Normalização em lote. No treino, ajusta as respostas de cada canal com a média e a variância do lote. Na previsão, usa estatísticas salvas. Aprende também um multiplicador e um deslocamento por canal.','Batch normalization rescales each channel using batch statistics during training and stored statistics during inference. It also learns a multiplier and shift per channel.'],
['ReLU','ReLU','Substitui números negativos por zero e mantém os positivos. Por exemplo, −2 vira 0 e 3 continua 3.','Keeps positive values and replaces negative ones with zero. For example, −2 becomes 0 and 3 stays 3.'],
['encoder','encoder','Também chamado de codificador. Recebe 13 medidas e cria 48 descrições numéricas em cada mês. Ele ainda não escolhe uma classe.','Takes 13 measurements and creates 48 numerical features per month. It has not selected a class yet.'],
['ramo','branch','Um caminho de cálculo. Os três caminhos recebem a mesma curva, mas usam janelas de tamanhos diferentes.','One computational path. All three receive the same curve but use windows of different sizes.'],
['matriz','matrix','Tabela de números. As dimensões vêm na ordem linhas × colunas. Em 13 × 48, leia os meses de cima para baixo e os canais da esquerda para a direita.','A table of numbers, described as rows × columns. In 13 × 48, months run down and channels run across.'],
['características','features','Respostas numéricas aprendidas a partir dos dados. Uma resposta alta pode coincidir com uma queda, mas não identifica sozinha um evento de manejo.','Numerical responses learned from data. A high response may coincide with a drop but cannot identify management by itself.'],
['Flatten','Flatten','Organiza os mesmos números em uma lista. As posições 1 a 48 vêm de outubro, as de 49 a 96 de novembro e assim por diante.','Rearranges the same values as a list. Positions 1 through 48 are October, 49 through 96 are November and so on.'],
['pré-treino','pretraining','Primeira fase do aprendizado. A própria curva fornece o alvo que a rede deve reconstruir. É uma forma de aprendizado autossupervisionado.','An initial stage of learning. The original curve provides the target for reconstruction. This is self-supervised learning.'],
['decodificador','decoder','Recebe a tabela de características e tenta recuperar os 13 valores. Só participa do pré-treino.','Uses the feature table to recover the 13 values. Only needed for pretraining.'],
['época','epoch','Uma passagem pelo conjunto de treino. A animação mostra alguns momentos salvos. O erro de uma curva individual pode oscilar.','One pass over the training set. The animation shows saved snapshots. Error for a single curve can fluctuate.'],
['logit','logit','Nota bruta de uma classe antes do softmax. Pode ser positiva ou negativa. A maior nota define a classe escolhida.','A raw class score before softmax. It can be positive or negative. The largest score determines the predicted class.'],
['viés','bias','Parcela aprendida somada aos produtos. Mesmo que todas as entradas sejam zero, o viés pode deslocar a nota.','A learned term added to the products. Even if all inputs are zero, the bias can shift the score.'],
['softmax','softmax','Transforma as notas em proporções positivas que somam 1. Notas iguais recebem proporções iguais. A saída não garante a frequência de acerto no campo.','Converts scores into positive shares summing to 1. Equal scores have equal shares. This does not guarantee field accuracy.'],
['exponencial','exponential','Elevar e, aproximadamente 2,718, à potência indicada pela nota. O resultado é sempre positivo. Uma nota 0 vira 1.','Raise e, about 2.718, to the power of the score. The result is always positive. A score of 0 gives 1.'],
['perda','loss','Número que mede o erro a reduzir. Na reconstrução usamos o erro quadrático médio. Na classificação usamos a entropia cruzada.','A measure of the error to minimize. Reconstruction uses mean squared error. Classification uses cross-entropy.'],
['ajuste fino','fine-tuning','Também chamado de fine-tuning. Usa exemplos com classe conhecida para ensinar o classificador e adaptar os pesos do encoder pré-treinado.','Training with known classes to adapt the network to the final task. The encoder is updated too.'],
['Adam','Adam','Método que atualiza os pesos usando a direção e a magnitude dos ajustes sugeridos pelo erro ao longo do treino.','A method that updates weights using the direction and size of error gradients over training.'],
['validação','validation','Amostras usadas para escolher o modelo durante o desenvolvimento. O teste fica reservado para avaliar o resultado.','Samples used to select a model during development. The test set is reserved for evaluation.'],
['precisão','precision','Entre as previsões de ILP, qual fração está correta? Leia a coluna da ILP.','What fraction of ICL predictions is correct? Read down the ICL column.'],
['revocação','recall','Entre os exemplos de referência de ILP, qual fração o modelo encontrou? Leia a linha da ILP.','What fraction of reference ICL samples did the model find? Read across the ICL row.'],
['classe','class','Uma categoria possível da previsão. A rede escolhe entre agricultura, pastagem, ILP e outros usos ou coberturas.','One of the prediction categories. The network chooses among cropland, pasture, ICL and other uses or covers.'],
['hiperparâmetro','hyperparameter','Uma escolha feita antes de treinar. A equipe pode comparar configurações com dados de validação. A quantidade de filtros é uma dessas escolhas.','A setting chosen before training. The team can compare settings using validation data. Filter count is one such choice.'],
['gradiente','gradient','Um número por peso. Indica quanto o erro mudaria para uma pequena variação daquele peso. Na descida do gradiente damos um pequeno passo no sentido contrário.','One number per weight. It tells us how sensitive the loss is to small changes in that weight. Gradient descent takes a small step in the opposite direction.'],
['retropropagação','backpropagation','Cálculo que parte da perda e percorre a rede de trás para a frente, obtendo os gradientes dos pesos. O otimizador usa esses valores para ajustar os pesos.','A calculation that begins at the loss and works backward through the network to find the weight gradients. An optimizer uses them to update the weights.'],
['lote','batch','Conjunto de exemplos que a rede usa para calcular uma atualização dos pesos. Uma época costuma conter muitos lotes.','A group of examples used to compute a single update. An epoch usually contains many batches.'],
['regra da cadeia','chain rule','Para medir como uma mudança no início afeta o fim, multiplicamos as sensibilidades de cada etapa do caminho. Quando há vários caminhos, somamos as contribuições.','Multiply local sensitivities along a path to find how a change at the start affects the end. Add contributions from different paths.'],
['sensibilidade','sensitivity','Mede quanto a perda mudaria para uma variação muito pequena em uma quantidade interna da rede.','How much the loss would change for a tiny change to a value inside the network.'],
['dropout','dropout','No treino, algumas respostas são zeradas ao acaso para reduzir a dependência de poucas unidades. Aqui deixamos todas disponíveis para repetir o experimento.','Randomly sets some activations to zero during training to reduce dependence on particular units. Here it is off so the experiment is repeatable.'],
['regularização','regularization','Termo que altera o objetivo de treino para desencorajar, por exemplo, pesos muito grandes. A penalidade L2 usa uma soma de quadrados dos pesos.','An addition to the training objective that can discourage very large weights. L2 uses a sum of squared weights.'],
['média','mean','A soma dos valores dividida pela quantidade de valores. Para padronizar o EVI2, fazemos essa conta separadamente para cada mês.','The sum of the values divided by their count. For EVI2 standardization, we compute this separately for each month.'],
['variância','variance','Neste exemplo, é a média dos quadrados das diferenças entre cada valor e a média do mês. Sua raiz quadrada dá o desvio padrão.','Here it is the mean of the squared deviations from the monthly mean. Its square root gives the standard deviation.'],
['MLP','MLP','Perceptron multicamadas. Parte da rede que combina as 624 entradas em 32 respostas e depois em quatro notas.','Multilayer perceptron. The part of this network that combines 624 inputs into 32 responses and then four scores.'],
['neurônio','neuron','Uma unidade de cálculo. Multiplica as entradas por seus pesos, soma os produtos e o viés e pode aplicar uma função como a ReLU.','A computing unit. It weights its inputs, adds the products and bias and can apply a function such as ReLU.'],
['taxa de aprendizado','learning rate','Controla o tamanho do passo de atualização. Na descida simples, multiplicamos essa taxa pelo gradiente e subtraímos o resultado do peso.','Controls the update size. In plain gradient descent, subtract the learning rate times the gradient from the weight.'],
['busca em grade','grid search','Compara combinações de hiperparâmetros definidas previamente. Cada combinação é treinada e avaliada segundo o critério escolhido.','Trains and evaluates predefined combinations of hyperparameters using a chosen criterion.'],
['interpolados','interpolated','Valores estimados entre meses observados, seguindo a reta entre as duas medições. Uma estimativa pode ocultar uma mudança rápida.','Values estimated on a line between observed months. An estimate can hide a rapid change.']
]
function explain(j){stop();
 $('definition').innerHTML=info(terms[j][+en],terms[j][2+Number(en)])
 $('glossary').showModal()
}
function dictionary(){stop();
 $('definition').innerHTML=`<h2>${L('Glossário','Glossary')}</h2>`+terms.slice().sort((a,b)=>a[+en].localeCompare(b[+en])).map(t=>more(t[+en],'<p>'+t[2+Number(en)]+'</p>')).join('')
 $('glossary').showModal()
}
function helpTerms(root){
 // Um botão por conceito por tela. A explicação também está no glossário.
 const seen=new Set(Array.from(root.querySelectorAll('[data-help]'),b=>+b.dataset.help))
 const walk=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),nodes=[]
 while(walk.nextNode())if(!walk.currentNode.parentElement.closest('button,select,.chart,svg,.heatrow,.strip,.soft,td,th,.eyebrow,h1,h2,summary,.bar,.legend,.prob'))nodes.push(walk.currentNode)
 for(const node of nodes){
 const hits=[]
 terms.forEach((t,j)=>{
  if(seen.has(j)||j===3&&/pré-treino/i.test(node.data))return
  let match=new RegExp('(?<![a-zÀ-ÿ])'+t[+en]+'s?(?![a-zÀ-ÿ])','i').exec(node.data)
  if(!match)return
  seen.add(j);hits.push([match.index+match[0].length,j])
 })
 hits.sort((a,b)=>b[0]-a[0]).forEach(([pos,j])=>{
  const b=document.createElement('button');b.className='tip';b.dataset.help=j;b.textContent='i';b.setAttribute('aria-label',L('Explicar ','Explain ')+terms[j][+en]);b.onclick=()=>explain(j)
  node.splitText(pos);node.after(b)
 })
 }
}
document.documentElement.lang=L('pt-BR','en')
$('language').textContent=L('EN','PT')
$('language').onclick=()=>location.href=location.pathname+(en?'':'?lang=en')+location.hash
$('book').textContent=L('Glossário','Glossary')
$('close').textContent=L('Fechar','Close')
$('back').textContent=L('Por dentro da IA','All lessons (PT)')
$('back').href=location.protocol==='file:'?'https://lapig-ufg.github.io/observatorio-ia/por-dentro-da-ia/':'../'
if(en){
 document.title='TempCNN · Fields over time | Observatório UFG-IA'
 $('nav').ariaLabel='Lesson chapters'
 $('aboutBtn').textContent='About'
 $('about').innerHTML=`<div class="row"><h2>Fields over time</h2><button onclick="$('about').close()">Close</button></div><p>Explore integrated crop–livestock systems (ICL) with a temporal convolutional neural network. Use the left and right arrow keys outside controls to change steps.</p><h3>Illustrative data</h3><p>A is an example from the LAPIG teaching materials. B joins the first four values of A to the last nine values of another example. The fields have no verified labels. The May edit tests sensitivity.</p><h3>Local computation</h3><p>Weights and standardization parameters come from the <a target="_blank" rel="noopener" href="https://boliveirageo.github.io/dltempcnn/slides_models/tempcnn-example.html">SIGEO-PD app</a>. Reconstruction uses a separate training run and scaler. The metrics come from the LAPIG/UFG slides, especially slide 20. We have not established whether those results used these exact weights.</p><h3>Reading</h3><p><a href="https://doi.org/10.3390/rs11050523">Pelletier et al. (2019)</a> on temporal convolution and <a href="https://doi.org/10.1016/j.rse.2008.06.006">Jiang et al. (2008)</a> on EVI2.</p>`
}
document.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||document.querySelector('dialog[open]')||e.target.closest('input,select'))return
 if(e.key==='ArrowRight'||e.key==='ArrowLeft')advance((e.key==='ArrowRight'?1:-1))
})
let delay
window.addEventListener('resize',()=>{clearTimeout(delay);delay=setTimeout(update,150)})
function openStep(){
 if(location.hash==='#treino'){go(5,false,0);$('trainingGuide').open=true;return}
 if(location.hash==='#gradiente'){go(3,false,1);openDescent();return}
 if(location.hash==='#filme'){go(0,false);openStory();return}
 if(location.hash==='#filtros'){go(3,false);openFilters();return}
const filterLink=location.hash.match(/^#([346])([a-d])?$/)
if(filterLink&&!(filterLink[1]==="3"&&/[cd]/.test(filterLink[2])))go(+filterLink[1]-1,false,'abcd'.indexOf(filterLink[2]||'a'))
else go(/^#([1-9]|1[0-2])$/.test(location.hash)?+location.hash.slice(1)-1:0,false)
}
window.addEventListener('hashchange',openStep)
openStep()
