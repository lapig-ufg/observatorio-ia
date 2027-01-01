const pages=[
  {
    "num": 1,
    "title": "Como interpretar uma rede neural?",
    "notes": [
      "Notes",
      "Quando o modelo escreve um poema, em que momento a rima começa a influenciar o verso? A figura da capa alude ao experimento de planejamento da Anthropic com a palavra rabbit, em inglês.",
      "A ilustração é conceitual. As conexões desenhadas não reproduzem pesos medidos.",
      "Sources",
      "Anthropic, On the Biology of a Large Language Model, seção Planning in Poems. https://transformer-circuits.pub/2025/attribution-graphs/biology.html",
      "Nick Cammarata, Neural Networks Are Already Clean. https://already-clean.goodfire.com/",
      "Ilustração original gerada para esta apresentação."
    ],
    "links": [],
    "img": "slides/screen-01.webp",
    "text": "Como interpretar uma rede neural? Do neurônio à resposta de um modelo de linguagem Estudos da Goodfire, Anthropic, OpenAI e Google DeepMind"
  },
  {
    "num": 33,
    "title": "Este e-mail é um golpe ou um aviso sobre golpes?",
    "notes": [
      "Notes",
      "Convide a turma a decidir qual mensagem encaminharia para análise. Os textos são exemplos construídos para a aula. Não foram testados no Gemma.",
      "O Google DeepMind mostrou uma característica que responde a trechos sobre fraudes, inclusive a uma expressão sobre como identificar um golpe. A figura publicada não oferece uma taxa de detecção de phishing.",
      "Guarde a distinção entre falar de uma fraude e praticá-la. Ao final, pergunte que evidência justificaria usar um sinal interno em um filtro de e-mail.",
      "Sources",
      "Google DeepMind (2025). Gemma Scope 2. https://deepmind.google/blog/gemma-scope-2-helping-the-ai-safety-community-deepen-understanding-of-complex-language-model-behavior/ (figura Online scams and fraudulent emails)",
      "Nanda et al. (2025). A Pragmatic Vision for Interpretability. https://www.alignmentforum.org/posts/StENzDcD3kpfGJssR/a-pragmatic-vision-for-interpretability (escolha de uma tarefa mensurável)",
      "A Nova Ontologia da Inteligência Artificial, apresentação criada no Gemini Notebook e fornecida pelo professor, p. 5 e 12. Inspiração didática."
    ],
    "links": [],
    "img": "slides/screen-02.webp",
    "text": "Este e-mail é um golpe ou um aviso sobre golpes? Imagine que a universidade adote um filtro de segurança. Duas mensagens mencionam a confirmação de senha Mensagem A “Confirme sua senha pelo link desta mensagem para manter o acesso.” Pedido de credenciais Mensagem B “Se alguém pedir que você confirme sua senha por um link, avise a equipe de segurança.” Orientação de segurança Se um sinal interno da rede aparecer nas duas mensagens, o que ele detectou? A tentativa de fraude ou apenas o assunto do texto? Mensagens fictícias para discussão em aula. O exemplo do Google DeepMind sobre fraudes por e-mail inspirou a pergunta (Gemma Scope 2, 2025)."
  },
  {
    "num": 34,
    "title": "São diferentes “teorias da mente”?",
    "notes": [
      "Notes",
      "No sentido clássico, ter uma teoria da mente envolve atribuir estados mentais a si e a outros para prever condutas. Outra questão seria investigar se um modelo consegue acompanhar as crenças de personagens.",
      "Nesta aula, a pergunta é sobre as hipóteses dos pesquisadores a respeito dos mecanismos da rede. Para comparar laboratórios, distinga a escolha de uma unidade, a existência de uma hipótese causal e o critério de sucesso.",
      "O exemplo das mensagens introduz uma hipótese a ser testada. A aula não pressupõe consciência ou compreensão das intenções humanas.",
      "Sources",
      "Premack e Woodruff (1978). Does the chimpanzee have a theory of mind?. https://www.cambridge.org/core/journals/behavioral-and-brain-sciences/article/does-the-chimpanzee-have-a-theory-of-mind/1E96B02CD9850016B7C93BC6D2FEF1D0 (definição apresentada no resumo)",
      "Ameisen et al. (2025). Circuit Tracing: Revealing Computational Graphs in Language Models. https://transformer-circuits.pub/2025/attribution-graphs/methods.html (Attribution Graphs)",
      "Lindsey et al. (2025). On the Biology of a Large Language Model. https://transformer-circuits.pub/2025/attribution-graphs/biology.html (intervenções)",
      "Google DeepMind (2025). Gemma Scope 2. https://deepmind.google/blog/gemma-scope-2-helping-the-ai-safety-community-deepen-understanding-of-complex-language-model-behavior/ (exemplo de fraude)",
      "A Nova Ontologia da Inteligência Artificial, apresentação criada no Gemini Notebook e fornecida pelo professor, p. 1 e 10. Inspiração didática."
    ],
    "links": [],
    "img": "slides/screen-03.webp",
    "text": "São diferentes “teorias da mente”? A metáfora ajuda a comparar o que os pesquisadores procuram dentro da rede. Vale separar dois sentidos da expressão Na ciência cognitiva Na interpretação de redes neurais Que crença uma pessoa atribui a outra? Que sinais levaram o modelo a emitir um alerta? Uma pessoa pode entender que outra acredita em algo falso e prever como ela agirá. Uma hipótese sobre o cálculo da rede pode prever o que muda quando alteramos uma ativação. Os estudos propõem explicações sobre o funcionamento da rede. Identificar um sinal de fraude não demonstra que o modelo atribui intenções ao remetente. Premack e Woodruff (1978), definição de teoria da mente. Ameisen et al. (2025) e Lindsey et al. (2025), hipóteses sobre mecanismos e intervenções."
  },
  {
    "num": 27,
    "title": "O que procuramos dentro de uma rede?",
    "notes": [
      "Notes",
      "O anexo chama essa escolha de ontologia. Aqui, a palavra designa as unidades que aceitamos como parte de uma explicação. Pergunte qual delas a rede já contém e qual o pesquisador constrói para estudá-la.",
      "A linha do meio descreve características extraídas por um autoencoder. Outras definições de característica são possíveis. Um circuito também pode ser descrito a partir dos próprios neurônios.",
      "Volte às perguntas ao chegar aos casos de John, da ponte Golden Gate e de Dallas. Cada exemplo exige um tipo de evidência.",
      "Sources",
      "Cammarata (2026). Neural Networks Are Already Clean. https://already-clean.goodfire.com/ (neurônios)",
      "Templeton et al. (2024). Scaling Monosemanticity. https://transformer-circuits.pub/2024/scaling-monosemanticity/index.html (características extraídas)",
      "Ameisen et al. (2025). Circuit Tracing: Revealing Computational Graphs in Language Models. https://transformer-circuits.pub/2025/attribution-graphs/methods.html (Attribution Graphs)",
      "Lindsey et al. (2025). On the Biology of a Large Language Model. https://transformer-circuits.pub/2025/attribution-graphs/biology.html (Multi-step Reasoning)",
      "A Nova Ontologia da Inteligência Artificial, apresentação criada no Gemini Notebook e fornecida pelo professor, p. 1, 4 e 10. Inspiração didática."
    ],
    "links": [],
    "img": "slides/screen-04.webp",
    "text": "O que procuramos dentro de uma rede? Em interpretabilidade, a escolha do que estudar muda a pergunta que podemos responder Neurônio Uma unidade da própria rede Quais trechos ativam essa unidade? Característica Um padrão que um método extrai das ativações O mesmo padrão aparece em vários idiomas? Circuito Um conjunto de conexões que contribui para uma resposta Se alterarmos um sinal intermediário, a resposta muda? Um neurônio pode ter uma função fácil de descrever. Explicar como a rede chega a uma resposta pode exigir o exame de várias conexões. Síntese didática de Cammarata (2026), Templeton et al. (2024), Ameisen et al. (2025) e Lindsey et al. (2025)."
  },
  {
    "num": 35,
    "title": "Como as quatro estratégias se conectam?",
    "notes": [
      "Notes",
      "Leia os estudos como escolhas de pesquisa. A primeira pergunta é sobre previsão de atividade. A segunda acrescenta a intervenção causal. A terceira muda o modo de treinar a rede. A quarta exige uma comparação de desempenho em uma tarefa externa.",
      "Há uma tensão produtiva entre estudar uma rede pronta e construir uma rede mais fácil de examinar. A OpenAI força muitos pesos a zero. A Goodfire também testa o que acontece ao preservar apenas as maiores ativações em uma rede pronta.",
      "A comparação é editorial. Os laboratórios trabalham em várias frentes e não testaram todos o mesmo filtro de e-mail. O caso de Dallas permitirá detalhar a segunda pergunta.",
      "Sources",
      "Tigges et al. (2026). Neurons as an Interpretable Basis. https://www.goodfire.com/research/neurons-as-an-interpretable-basis (previsão e esparsificação de ativações)",
      "Lindsey et al. (2025). On the Biology of a Large Language Model. https://transformer-circuits.pub/2025/attribution-graphs/biology.html (Multi-step Reasoning)",
      "OpenAI (2025). Understanding neural networks through sparse circuits. https://openai.com/index/understanding-neural-networks-through-sparse-circuits/ (esparsidade dos pesos e custo em capacidade)",
      "Smith et al. (2025). Negative Results for SAEs On Downstream Tasks and Deprioritising SAE Research (GDM Mech Interp Team Progress Update #2). https://www.alignmentforum.org/posts/4uXCAJNuPKtKBsi28 (Using SAEs for OOD Probing)",
      "Shone e Dunlap (2026). Returning to the neuron basis for interpretability, part 1. https://alignment.anthropic.com/2026/neuron-basis-theory/ (neurônios)",
      "Google DeepMind (2025). Gemma Scope 2. https://deepmind.google/blog/gemma-scope-2-helping-the-ai-safety-community-deepen-understanding-of-complex-language-model-behavior/ (transcodificadores)",
      "A Nova Ontologia da Inteligência Artificial, apresentação criada no Gemini Notebook e fornecida pelo professor, p. 2, 4, 9 e 10. Inspiração didática."
    ],
    "links": [],
    "img": "slides/screen-05.webp",
    "text": "Como as quatro estratégias se conectam? Uma pergunta leva à próxima. A sequência organiza os estudos para esta aula e não descreve a ordem das descobertas Goodfire Descrever um neurônio Consigo prever quando ele se ativa? Anthropic Rastrear um circuito Se eu alterar o sinal, a resposta muda? OpenAI Treinar uma rede com menos conexões ativas Fica mais fácil explicar o cálculo? A que custo? Google DeepMind Testar a utilidade do sinal Ele ajuda a detectar riscos em exemplos novos? As estratégias se cruzam. A Anthropic também estuda neurônios individuais, e o Google DeepMind também investiga circuitos. Síntese dos trabalhos de Tigges et al. (2026), Lindsey et al. (2025), OpenAI (2025), Smith et al. (2025), Shone e Dunlap (2026) e Google DeepMind (2025)."
  },
  {
    "num": 2,
    "title": "O que um neurônio faz em contextos tão diferentes?",
    "notes": [
      "Notes",
      "Pergunte à turma o que um programa de computador e uma passagem bíblica poderiam ter em comum. A pista aparece quando se investiga o efeito do neurônio sobre a próxima palavra.",
      "No Llama-3.1-8B-Instruct, a unidade L28 n2760 favorece o token John nos dois contextos. Os autores descrevem o efeito sobre o vocabulário usando a J-lens.",
      "Sources",
      "Shone e Dunlap, Returning to the neuron basis for interpretability, parte 1, figura 1 e seção Interpreting output vectors with the J-lens. https://alignment.anthropic.com/2026/neuron-basis-theory/"
    ],
    "links": [],
    "img": "slides/screen-06.webp",
    "text": "O que um neurônio faz em contextos tão diferentes? Na análise da Anthropic, o mesmo neurônio do Llama 3.1 se ativou com pistas sobre um programa de computador e sobre um texto bíblico CONTEXTO RESPOSTA ESPERADA Nome de um programa de auditoria de senhas Nome tradicional do autor do quarto Evangelho, em inglês John the Ripper John John Termo em comum Nos dois casos, o neurônio favoreceu a palavra “John”. Sua contribuição fica mais clara quando examinamos o efeito sobre a resposta. Shone e Dunlap (2026), Anthropic, Returning to the neuron basis for interpretability, parte 1, figura 1."
  },
  {
    "num": 3,
    "title": "O que um neurônio acrescenta à resposta?",
    "notes": [
      "Notes",
      "Parta do exemplo de John. Um token é uma unidade de texto que o modelo processa. Pode corresponder a uma palavra ou a parte dela. Em determinada posição, uma camada transforma o contexto em valores numéricos.",
      "Em um bloco MLP, o neurônio produz um número. Esse número multiplica o vetor de saída aprendido pela unidade. O resultado se soma ao estado compartilhado da rede, que as camadas seguintes utilizam. O esquema omite as outras unidades e as operações de normalização.",
      "Peça à turma que preveja o que acontece se a ativação for zero. A contribuição desse neurônio desaparece. O próximo teste mede como isso afeta a resposta.",
      "Sources",
      "Shone e Dunlap (2026). Returning to the neuron basis for interpretability, parte 1. Figura 1 e discussão do vetor de saída. https://alignment.anthropic.com/2026/neuron-basis-theory/",
      "Tigges et al. (2026). Neurons as an Interpretable Basis. Definição de neurônio e polos de ativação. https://www.goodfire.com/research/neurons-as-an-interpretable-basis"
    ],
    "links": [],
    "img": "slides/screen-07.webp",
    "text": "O que um neurônio acrescenta à resposta? Para cada unidade de texto, ou token, um neurônio produz um número chamado ativação Ativação × Vetor de saída = Contribuição O valor varia conforme o contexto. Os pesos aprendidos indicam a direção em que o neurônio atua. O modelo soma esse resultado aos sinais dos outros neurônios. Se a ativação vale zero, o neurônio deixa de contribuir naquela posição. Shone e Dunlap (2026), Returning to the neuron basis for interpretability, parte 1. Tigges et al. (2026), Neurons as an Interpretable Basis."
  },
  {
    "num": 4,
    "title": "Como testar a função de um neurônio?",
    "notes": [
      "Notes",
      "Um neurônio de uma camada MLP produz uma ativação escalar. O produto desse valor pelo vetor de saída do neurônio se soma à representação que segue pela rede.",
      "Zerar a ativação e observar a mudança nas probabilidades é um teste causal localizado. Outros caminhos da rede podem contribuir para o mesmo resultado.",
      "Sources",
      "Shone e Dunlap, parte 1, introdução, figura 1 e apêndice B.1. https://alignment.anthropic.com/2026/neuron-basis-theory/",
      "Google DeepMind, AtP*, resumo e motivação da atribuição causal. https://deepmind.google/research/publications/68553/"
    ],
    "links": [],
    "img": "slides/screen-08.webp",
    "text": "Como testar a função de um neurônio? Os pesquisadores podem apresentar o mesmo texto ao modelo e intervir em uma única unidade Contexto Neurônio Próxima palavra Mesmo texto Ativação normal Probabilidade de “John” Mesmo texto Ativação zerada Nova probabilidade de “John” Se a probabilidade de “John” cair ao zerar a ativação, há evidência de que o neurônio contribuiu para essa resposta naquele contexto. Esquema conceitual de ablação com base em Shone e Dunlap (2026), parte 1, figura 1 e apêndice B.1."
  },
  {
    "num": 5,
    "title": "O que significa superposição?",
    "notes": [
      "Notes",
      "No modelo sintético de Elhage e colaboradores, os pesquisadores controlam quais atributos estão presentes e com que frequência. A rede aprende a representá-los em um espaço de dimensão menor.",
      "Uma rede real pode associar vários estímulos a uma unidade. Essa observação, isoladamente, deixa em aberto como a rede organiza as representações.",
      "Sources",
      "Elhage et al., Toy Models of Superposition, introdução e seção Demonstrating Superposition. https://transformer-circuits.pub/2022/toy_model/index.html",
      "Cammarata, Neural Networks Are Already Clean, seção Superposition. https://already-clean.goodfire.com/"
    ],
    "links": [],
    "img": "slides/screen-09.webp",
    "text": "O que significa superposição? Uma rede pode representar mais atributos do que o número de dimensões disponíveis MODELO EXPERIMENTAL DA ANTHROPIC 5 atributos 2 dimensões A equipe variou a frequência com que os atributos apareciam nos dados sintéticos. QUANDO OS ATRIBUTOS SÃO RAROS A rede pode usar direções que se sobrepõem no mesmo espaço. Isso permite representar mais atributos, com algum risco de interferência entre eles. O experimento demonstra que a superposição é possível. A frequência desse mecanismo em modelos de linguagem continua em investigação. Elhage et al. (2022), Anthropic, Toy Models of Superposition, introdução e seção Demonstrating Superposition."
  },
  {
    "num": 6,
    "title": "Como cinco atributos cabem em um plano?",
    "notes": [
      "Notes",
      "Aponte para o centro do desenho. Cada seta indica como a rede representa um atributo no plano. As letras A a E são rótulos didáticos para os cinco atributos sintéticos.",
      "Elhage e colegas mantiveram a importância igual a 1 para todos os atributos e a probabilidade de ativação de cada um em 0,05. Nessa configuração, as pontas dos vetores formaram um pentágono regular. Os comprimentos no esquema são ilustrativos.",
      "Peça que tentem acrescentar uma terceira direção perpendicular às duas primeiras. Isso mostra por que as cinco direções podem interferir entre si. A frequência reduzida de ativações simultâneas limita esse custo no exemplo.",
      "Sources",
      "Elhage et al. (2022). Toy Models of Superposition. Experimento com n = 5 e m = 2 na discussão sobre superposição não uniforme, caso uniforme de referência. https://transformer-circuits.pub/2022/toy_model/index.html"
    ],
    "links": [],
    "img": "slides/screen-10.webp",
    "text": "Como cinco atributos cabem em um plano? No experimento da Anthropic, cada atributo tinha a mesma importância e aparecia em 5% dos exemplos, em média A B C D E COMO LER A FIGURA Cada seta representa um atributo. As cinco partem do mesmo ponto e suas pontas formam um pentágono regular. As direções compartilham o mesmo plano. Se vários atributos aparecem juntos, seus sinais podem interferir entre si. Esquema geométrico adaptado de Elhage et al. (2022), Toy Models of Superposition, experimento com cinco atributos e duas dimensões."
  },
  {
    "num": 7,
    "title": "A hipótese da Goodfire para “Miyazaki” e “DIY”",
    "notes": [
      "Notes",
      "Leia Miyazaki e do it yourself. A conexão parece improvável até que se introduzam os termos intermediários. O esquema mostra dois ramos a partir da mesma sequência de letras.",
      "Cammarata descreve a generalização recursiva como uma hipótese de trabalho. Ele reconhece que falta um teste sistemático que cubra o modelo inteiro.",
      "Sources",
      "Cammarata, Neural Networks Are Already Clean, 15 de outubro de 2026, exemplo iy e seção Is Recursive Generalization Hard to Vary? https://already-clean.goodfire.com/"
    ],
    "links": [],
    "img": "slides/screen-11.webp",
    "text": "A hipótese da Goodfire para “Miyazaki” e “DIY” Nick Cammarata propõe que um neurônio pode ampliar sua resposta por associações sucessivas durante o treinamento iy Miyazaki diy do it yourself O nome contém “iy”. A expressão por extenso já perdeu as letras “iy”. O elo com a sigla ajuda a explicar por que o neurônio ainda responde a ela. Modelo conceitual adaptado de Nick Cammarata (2026), Goodfire, Neural Networks Are Already Clean, exemplo de generalização recursiva."
  },
  {
    "num": 28,
    "title": "O exemplo “iy” descarta a superposição?",
    "notes": [
      "Notes",
      "Peça à turma que separe o que se observa do que se infere. Observar respostas variadas no fim do treino deixa em aberto como elas surgiram.",
      "À esquerda, um experimento controlado demonstra que a superposição é possível. À direita, há uma hipótese de generalização recursiva para um neurônio. Os números do modelo didático da esquerda não descrevem o neurônio da direita.",
      "Um teste proposto para discussão é acompanhar versões intermediárias da rede e alterar, em treinos controlados, a exposição aos elos da cadeia. A ordem temporal por si só não prova causalidade.",
      "Sources",
      "Elhage et al. (2022). Toy Models of Superposition. https://transformer-circuits.pub/2022/toy_model/index.html (cinco atributos em duas dimensões)",
      "Cammarata (2026). Neural Networks Are Already Clean. https://already-clean.goodfire.com/ (exemplo iy e seção Is Recursive Generalization Hard to Vary?)",
      "A Nova Ontologia da Inteligência Artificial, apresentação criada no Gemini Notebook e fornecida pelo professor, p. 3 e 8. Inspiração didática."
    ],
    "links": [],
    "img": "slides/screen-12.webp",
    "text": "O exemplo “iy” descarta a superposição? Um neurônio responde a trechos muito diferentes. Há duas perguntas sobre essa observação Como a rede representa os atributos? Como a resposta se ampliou no treino? Cinco atributos Duas dimensões iy diy do it yourself No modelo de Elhage e colegas, vários atributos compartilham o mesmo espaço e podem interferir entre si. Cammarata propõe que a rede aprenda uma associação e depois a estenda a uma expressão sem as letras originais. As duas explicações podem coexistir. Para testar a sequência de associações em “iy”, seria preciso acompanhar o neurônio durante o treino. Comparação entre experimentos distintos. Elhage et al. (2022), Toy Models of Superposition, e Cammarata (2026), Neural Networks Are Already Clean."
  },
  {
    "num": 8,
    "title": "Qual dos dois trechos ativou o neurônio?",
    "notes": [
      "Notes",
      "Um mesmo neurônio pode produzir valores positivos ou negativos. Os autores tratam os dois extremos separadamente. Para cada polo, um avaliador recebe uma descrição e dois trechos de documentos reservados para o teste.",
      "No primeiro tipo de controle, o trecho alternativo vem de texto aleatório. No segundo, o modelo encaminhou o trecho ao mesmo especialista. Em ambos, o polo permanece abaixo do próprio percentil 90 ao longo de todo o controle. A posição do trecho que contém a ativação é desconhecida para o avaliador.",
      "O avaliador é o Claude Opus 5.5. A rede estudada é o Qwen3.6-35B-A3B. Pergunte à turma qual comparação parece mais difícil antes de avançar.",
      "Sources",
      "Tigges et al. (2026). Neurons as an Interpretable Basis. Seção Detection e legenda da tabela 4. https://www.goodfire.com/research/neurons-as-an-interpretable-basis"
    ],
    "links": [],
    "img": "slides/screen-13.webp",
    "text": "Qual dos dois trechos ativou o neurônio? A Goodfire entregou ao avaliador uma descrição do neurônio e dois trechos inéditos, cada um com uma posição marcada Trecho A Trecho B Posição marcada Posição marcada Claude Opus 5.5 Compara os trechos com a descrição. A ou B? Qual posição produziu o sinal forte? O trecho de controle fica mais difícil de descartar quando passa pelo mesmo módulo da rede que o trecho correto. Nesse caso, o tema pode ser parecido. Tigges et al. (2026), Neurons as an Interpretable Basis, seção Detection, tabela 4. Esquema do teste de escolha entre dois trechos."
  },
  {
    "num": 9,
    "title": "O que os 95% da Goodfire medem?",
    "notes": [
      "Notes",
      "O avaliador Claude Opus 5.5 recebe a descrição dos padrões de ativação e dois trechos inéditos, cada um com um token marcado. Precisa escolher em qual dos dois o neurônio se ativou fortemente naquele ponto. No trecho de controle, a ativação permanece abaixo do percentil 90 em todas as posições.",
      "Os pesquisadores analisam separadamente ativações positivas e negativas. Cada sinal define um polo. Obtiveram resultados para 496 dos 500 polos sorteados no Qwen3.6-35B-A3B. A tabela reproduz a coluna All bands em porcentagens, com média entre polos. O resultado combinado foi 91,4%.",
      "O mesmo especialista é o mesmo módulo de processamento selecionado pela rede. Esse controle torna o domínio temático uma pista menos útil.",
      "Sources",
      "Tigges et al., Neurons as an Interpretable Basis, seção Detection, tabela 4, coluna All bands. https://www.goodfire.com/research/neurons-as-an-interpretable-basis"
    ],
    "links": [],
    "img": "slides/screen-14.webp",
    "text": "O que os 95% da Goodfire medem? Com uma descrição do neurônio e dois trechos de texto, o avaliador tenta identificar em qual trecho houve forte ativação no ponto marcado Trecho de comparação Acerto médio Texto aleatório 94,6% Texto do mesmo especialista 88,5% Escolha ao acaso 50% COMO LER A TABELA Um especialista é um módulo da rede. Quando os dois trechos passam pelo mesmo módulo, o tema oferece menos pistas. A média inclui 496 polos de ativação, com sinais positivo e negativo avaliados separadamente. O acerto mede a capacidade de prever uma ativação. Quanto do comportamento do modelo conseguimos explicar é outra pergunta. Tigges et al. (2026), Goodfire, Neurons as an Interpretable Basis, tabela 4, coluna All bands. Modelo Qwen3.6-35B-A3B. Avaliador Claude Opus 5.5."
  },
  {
    "num": 10,
    "title": "Quando o avaliador acerta mais?",
    "notes": [
      "Notes",
      "Cada grupo de barras representa uma faixa de intensidade da ativação. O percentil localiza o sinal na distribuição daquele polo. Por exemplo, P97 a P99 corresponde à faixa entre os percentis 97 e 99. A leitura deve ser feita da esquerda para a direita, em ordem crescente de intensidade.",
      "Compare as duas cores dentro de cada faixa. O avaliador escolhe o trecho correto com maior frequência quando a alternativa vem de um texto aleatório. As duas condições se aproximam nas ativações mais intensas.",
      "Na tabela original há também uma seleção das mil maiores ativações. O gráfico usa somente as quatro faixas de percentis. A média geral publicada, vista no slide anterior, reúne os pares de cada polo antes de calcular a média entre polos.",
      "Sources",
      "Tigges et al. (2026). Neurons as an Interpretable Basis. Tabela 4, Random-text distractors e Same-expert distractors, colunas p97–99, p99–99.9, p99.9–99.99 e p99.99+. Valores originais apresentados em porcentagens. https://www.goodfire.com/research/neurons-as-an-interpretable-basis"
    ],
    "links": [],
    "img": "slides/screen-15.webp",
    "text": "Quando o avaliador acerta mais? No teste da Goodfire, o acerto aumentou com a intensidade do sinal nas duas condições de comparação P indica o percentil da ativação. À direita estão os sinais mais intensos. Em todas as faixas, o acerto foi menor quando os dois textos passaram pelo mesmo especialista. Tigges et al. (2026), Neurons as an Interpretable Basis, tabela 4. Acerto médio por polo e faixa de ativação. O acerto ao acaso é de 50%."
  },
  {
    "num": 11,
    "title": "Um neurônio pode favorecer dois temas distintos?",
    "notes": [
      "Notes",
      "As autoras chamam de tipo 3 o caso em que a mesma direção de saída, com o mesmo sinal, favorece dois conceitos sem relação semântica. Elas testam a ativação nos dois temas, o efeito causal cruzado, a especificidade e a possibilidade de o efeito se dever a partes de palavras.",
      "A amostra aleatória incluiu de 1.016 a 1.084 direções com efeito mensurável por modelo, nas camadas intermediárias de Llama-3.1-8B-Instruct, Qwen3-8B, Qwen3-14B e OLMo-3-32B. De zero a duas por modelo passaram nos quatro testes. O ajuste de sensibilidade usou neurônios sintéticos.",
      "Na busca dirigida, 35 neurônios satisfizeram os critérios. É uma contagem mínima. No Qwen3-14B, L30 n4527 favorece dívida estudantil e eletricidade estática, associadas a sentidos diferentes de charge.",
      "Sources",
      "Shone e Dunlap, Returning to the neuron basis for interpretability, parte 1, apêndices B.1 a B.3. https://alignment.anthropic.com/2026/neuron-basis-theory/"
    ],
    "links": [],
    "img": "slides/screen-16.webp",
    "text": "Um neurônio pode favorecer dois temas distintos? Shone e Dunlap investigaram se a mesma ativação, com o mesmo sinal, pode favorecer dois conceitos sem relação semântica AMOSTRA ALEATÓRIA BUSCA DIRIGIDA 0,4% a 1,1% 35 neurônios Os limites superiores estimados variaram entre os quatro modelos. O cálculo considera as direções de saída com efeito mensurável. A busca por candidatos prováveis encontrou esses casos nos quatro modelos juntos. Um deles favorecia tanto dívida estudantil quanto eletricidade estática. A amostra aleatória permite estimar a frequência. A busca dirigida ajuda a encontrar exemplos raros e estudar como funcionam. Shone e Dunlap (2026), Anthropic, Returning to the neuron basis for interpretability, parte 1, apêndices B.1 a B.3. Exemplo do Qwen3-14B, L30 n4527."
  },
  {
    "num": 12,
    "title": "O que uma dívida tem a ver com eletricidade?",
    "notes": [
      "Notes",
      "Peça ao público para encontrar uma ligação entre financiamento estudantil e eletricidade estática. Em inglês, charge pode remeter a cobrança financeira ou a carga elétrica. A gravura sugere os dois sentidos com objetos cotidianos.",
      "No Qwen3-14B, o neurônio L30 n4527 satisfaz os quatro critérios das autoras. Elas identificam variantes de charge na leitura do vetor de saída. A coincidência lexical fornece uma pista, mas o experimento não estabelece a história de aprendizagem daquela unidade.",
      "Compare com o caso John. Ali a contribuição era o mesmo nome. Aqui as intervenções mostraram efeitos em dois domínios distintos.",
      "Sources",
      "Shone e Dunlap (2026). Returning to the neuron basis for interpretability, parte 1, figura 1 e apêndice B.3, Qwen3-14B L30 n4527. https://alignment.anthropic.com/2026/neuron-basis-theory/",
      "Gravura conceitual criada com o gerador de imagens da OpenAI para ilustrar os dois sentidos de charge."
    ],
    "links": [],
    "img": "slides/screen-17.webp",
    "text": "O que uma dívida tem a ver com eletricidade? No Qwen3-14B, o mesmo neurônio favoreceu dois temas ligados a sentidos diferentes da palavra inglesa “charge” charge Cobrança Carga Dívida estudantil Eletricidade estática O teste mostrou que a atividade desse neurônio afetava previsões nos dois temas. Shone e Dunlap (2026), Returning to the neuron basis for interpretability, parte 1, apêndice B.3. Ilustração conceitual."
  },
  {
    "num": 13,
    "title": "Como o modelo recupera um fato?",
    "notes": [
      "Notes",
      "A pergunta original pede o esporte de Jaromir Jagr. A análise distingue associações diretas a hóquei e caminhos que passam por atributos como inverno e origem tcheca. A atenção transfere informação até a posição em que se prevê a resposta.",
      "As autoras rastrearam 10 associações entre atletas e esportes, quatro entre livros e autores e quatro entre pacotes de software e nomes usados para importá-los. A intervenção removeu primeiro os neurônios que escreviam diretamente a resposta no conjunto estudado.",
      "Sources",
      "Shone e Dunlap, parte 1, figura 5, seção Removing a fact usually takes many neurons e tabela D1. https://alignment.anthropic.com/2026/neuron-basis-theory/"
    ],
    "links": [],
    "img": "slides/screen-18.webp",
    "text": "Como o modelo recupera um fato? Quando o Llama 3.1 recebe uma pergunta sobre o esporte de Jaromír Jágr, diferentes caminhos favorecem a mesma resposta Jaromír Jágr Hóquei Inverno e origem tcheca Hóquei Associação direta Associações indiretas Em 15 dos 18 fatos testados, a resposta correta continuou em primeiro lugar depois que a equipe desativou apenas os neurônios que a favoreciam diretamente. Esquema adaptado de Shone e Dunlap (2026), parte 1, figura 5 e tabela D1. Modelo Llama-3.1-8B-Instruct."
  },
  {
    "num": 29,
    "title": "Como o modelo chega de Dallas a Austin?",
    "notes": [
      "Notes",
      "Leia a pergunta em português e peça que a turma antecipe a resposta. Os autores usaram uma frase em inglês. O sinal associado a pedir uma capital também participa do cálculo.",
      "O grafo de um modelo substituto sugeriu o caminho via Texas e também uma ligação mais direta entre Dallas e a produção de Austin. O desenho destaca apenas o caminho testado.",
      "Para identificar o grupo de características ligado à Califórnia, os autores usaram outra frase com Oakland. Depois, intervieram no modelo com a frase original sobre Dallas.",
      "A troca para Sacramento sustenta a contribuição causal do estado intermediário nesse caso. Ela não estabelece um único caminho nem uma regra geral para todas as perguntas.",
      "Sources",
      "Lindsey et al. (2025). On the Biology of a Large Language Model. https://transformer-circuits.pub/2025/attribution-graphs/biology.html (Introductory Example: Multi-step Reasoning, Validation with Inhibition Experiments e Swapping Alternative Features)",
      "Ameisen et al. (2025). Circuit Tracing: Revealing Computational Graphs in Language Models. https://transformer-circuits.pub/2025/attribution-graphs/methods.html (modelo substituto e erros de reconstrução)",
      "A Nova Ontologia da Inteligência Artificial, apresentação criada no Gemini Notebook e fornecida pelo professor, p. 6. Inspiração didática."
    ],
    "links": [],
    "img": "slides/screen-19.webp",
    "text": "Como o modelo chega de Dallas a Austin? A equipe da Anthropic pediu ao Claude 3.5 Haiku que completasse a frase “A capital do estado onde fica Dallas é…” Caminho sugerido pelo grafo Dallas Texas + capital Austin Mesma frase, com uma intervenção no modelo Dallas Califórnia + capital Sacramento A equipe reduziu o sinal do Texas e reforçou o da Califórnia. O modelo respondeu Sacramento, embora a frase ainda mencionasse Dallas. Lindsey et al. (2025), On the Biology of a Large Language Model, seções Multi-step Reasoning e Swapping Alternative Features. Esquema simplificado."
  },
  {
    "num": 14,
    "title": "Quando o Claude começa a escolher a rima?",
    "notes": [
      "Notes",
      "A expressão grab it encerra o primeiro verso. Na quebra de linha, o grafo de atribuição aponta candidatos como rabbit e habit. Suprimir as características ligadas a rabbit alterou as palavras intermediárias de forma compatível com habit. O diagrama resume uma hipótese que os autores testaram por intervenções.",
      "Em um teste separado com 25 poemas sorteados, a equipe reforçou características ligadas a rabbit ou green. Em 70% dos casos, o verso terminou na palavra induzida. A medida é o sucesso da intervenção, sem estimar a frequência espontânea de planejamento.",
      "Sources",
      "Anthropic, On the Biology of a Large Language Model, seção Planning in Poems, intervenções no token de quebra de linha. https://transformer-circuits.pub/2025/attribution-graphs/biology.html"
    ],
    "links": [],
    "img": "slides/screen-20.webp",
    "text": "Quando o Claude começa a escolher a rima? No Claude 3.5 Haiku, a equipe identificou sinais de possíveis rimas na quebra de linha, antes de o modelo começar o verso seguinte FIM DO VERSO grab it pegar CANDIDATOS rabbit ou habit coelho ou hábito TRANSIÇÃO like a como um RIMA FINAL rabbit coelho Ao reduzir a atividade ligada a “rabbit”, a equipe observou que o modelo também mudou a transição do verso, preparando uma rima com “habit”. Esquema adaptado de Anthropic (2025), On the Biology of a Large Language Model, seção Planning in Poems. Traduções livres dos termos."
  },
  {
    "num": 15,
    "title": "É possível induzir a última palavra de um verso?",
    "notes": [
      "Notes",
      "Diferencie as duas intervenções. No exemplo anterior, a equipe reduziu o sinal ligado a rabbit. Neste outro experimento, reforçou padrões ligados a uma palavra que escolheu de antemão.",
      "Os autores sortearam 25 poemas e relatam a proporção de casos em que o termo induzido encerrou o verso. Eles não informam nessa passagem uma contagem inteira de poemas bem-sucedidos. Por isso, o percentual deve ser lido por intervenção.",
      "O efeito fornece evidência causal de que esses sinais influem na escolha do final. O teste deixa em aberto a frequência com que o modelo planeja espontaneamente uma rima.",
      "Sources",
      "Lindsey et al. (2025). On the Biology of a Large Language Model. Seção Planning in Poems, intervenção com rabbit e green em uma amostra aleatória de 25 poemas. https://transformer-circuits.pub/2025/attribution-graphs/biology.html"
    ],
    "links": [],
    "img": "slides/screen-21.webp",
    "text": "É possível induzir a última palavra de um verso? Em outro teste com o Claude 3.5 Haiku, a equipe da Anthropic sorteou 25 poemas e reforçou um sinal associado à palavra que queria obter rabbit ou green Reforço do sinal A intervenção ocorre na quebra de linha. 70% das intervenções levaram o verso a terminar na palavra escolhida. O teste mede o sucesso da intervenção. A frequência com que o Claude planeja rimas por conta própria continua em aberto. Lindsey et al. (2025), On the Biology of a Large Language Model, seção Planning in Poems. Em inglês, “rabbit” significa coelho e “green”, verde."
  },
  {
    "num": 16,
    "title": "Como a OpenAI avaliou explicações de neurônios?",
    "notes": [
      "Notes",
      "No experimento da OpenAI, o GPT-4 escreveu e avaliou explicações para os neurônios do GPT-2. A pontuação resume o quanto a descrição ajudou a explicar o padrão de ativação, sobretudo nos trechos de maior ativação.",
      "O artigo informa que a grande maioria das explicações teve pontuação baixa. O teste da Goodfire usa outro modelo, outro avaliador e um problema de escolha entre dois trechos. O exemplo de John mostra por que uma descrição fraca dos estímulos pode coexistir com um efeito de saída específico.",
      "Sources",
      "OpenAI, Language models can explain neurons in language models, seções What we found e Limitations. https://openai.com/index/language-models-can-explain-neurons-in-language-models/",
      "Tigges et al., seção Detection e tabela 4. https://www.goodfire.com/research/neurons-as-an-interpretable-basis",
      "Shone e Dunlap, parte 1, seção Polysemanticity and superposition. https://alignment.anthropic.com/2026/neuron-basis-theory/"
    ],
    "links": [],
    "img": "slides/screen-22.webp",
    "text": "Como a OpenAI avaliou explicações de neurônios? Em 2023, o GPT-4 escreveu e avaliou descrições do comportamento dos neurônios do GPT-2 307.200 neurônios do GPT-2 receberam uma explicação. Mais de 1.000 neurônios receberam explicações com pontuação de pelo menos 0,8. A maioria das explicações teve pontuação baixa. A pontuação da OpenAI avalia a descrição de um padrão de atividade. A Goodfire mede o acerto ao escolher entre dois trechos. As escalas são diferentes. OpenAI (2023), Language models can explain neurons in language models, seção What we found. Tigges et al. (2026), tabela 4."
  },
  {
    "num": 17,
    "title": "Como identificar um padrão entre neurônios?",
    "notes": [
      "Notes",
      "Um neurônio faz parte do modelo original. Uma característica, ou feature, é uma unidade da representação que o autoencoder aprende. O codificador transforma as ativações da rede em uma lista maior de características, das quais poucas ficam ativas em cada posição. O decodificador tenta reproduzir o sinal de entrada.",
      "A Anthropic testou o início do verbete sobre a ponte em vários idiomas. A OpenAI descreveu casos em que as características do GPT-4 eram difíceis de interpretar ou se ativavam em contextos inesperados.",
      "Sources",
      "Templeton et al., Scaling Monosemanticity, seções Scaling Dictionary Learning to Claude 3 Sonnet e análise da característica 34M/31164353. https://transformer-circuits.pub/2024/scaling-monosemanticity/index.html",
      "OpenAI, Extracting Concepts from GPT-4, seções Our research progress e Limitations. https://openai.com/index/extracting-concepts-from-gpt-4/"
    ],
    "links": [],
    "img": "slides/screen-23.webp",
    "text": "Como identificar um padrão entre neurônios? Um autoencoder esparso aprende a reconstruir a atividade de uma camada usando poucas características ativas de cada vez Atividade original Características ativas Reconstrução ANTHROPIC  /  CLAUDE 3 SONNET OPENAI  /  GPT-4 Uma característica respondeu a trechos sobre a ponte Golden Gate em vários idiomas. O padrão persistiu mesmo quando as palavras mudaram. A equipe extraiu 16 milhões de características. Muitas ainda eram difíceis de interpretar ou apareciam em contextos inesperados. Templeton et al. (2024), Scaling Monosemanticity, característica 34M/31164353. OpenAI (2024), Extracting Concepts from GPT-4."
  },
  {
    "num": 18,
    "title": "A mesma ponte em vários idiomas",
    "notes": [
      "Notes",
      "Mostre apenas a ponte e pergunte se o mesmo padrão interno poderia surgir em textos escritos com alfabetos diferentes. A equipe apresentou ao Claude 3 Sonnet o início de verbetes sobre a ponte em vários idiomas, removendo os trechos em inglês entre parênteses.",
      "Nos exemplos publicados, a característica 34M/31164353 teve a maior ativação média. A equipe também encontrou respostas mais fracas diante de monumentos e pontes semelhantes. Isso qualifica o significado do rótulo atribuído à característica.",
      "A ilustração serve para identificar o referente comum. O teste descrito aqui usou texto. A característica foi extraída com o autoencoder esparso apresentado no slide anterior.",
      "Sources",
      "Templeton et al. (2024). Scaling Monosemanticity. Exemplos multilíngues da característica Golden Gate Bridge, 34M/31164353, e análise da especificidade das ativações. https://transformer-circuits.pub/2024/scaling-monosemanticity/index.html",
      "Gravura conceitual da ponte Golden Gate criada com o gerador de imagens da OpenAI para esta apresentação."
    ],
    "links": [],
    "img": "slides/screen-24.webp",
    "text": "A mesma ponte em vários idiomas A equipe da Anthropic comparou a atividade do Claude 3 Sonnet ao ler a primeira frase de verbetes sobre a ponte Golden Gate TEXTOS EM DIFERENTES IDIOMAS Chinês, japonês, coreano, russo, vietnamita e grego A mesma característica teve a maior ativação média em todos os exemplos apresentados. Pontes semelhantes e outros monumentos também geraram sinais mais fracos. Templeton et al. (2024), Scaling Monosemanticity, Golden Gate Bridge, característica 34M/31164353. A gravura ilustra o tema dos textos."
  },
  {
    "num": 30,
    "title": "O que cada método tenta reconstruir?",
    "notes": [
      "Notes",
      "MLP significa perceptron multicamadas. A rede intercala operações de atenção e blocos MLP. O diagrama mostra apenas o que cada ferramenta tenta reconstruir.",
      "SAE, PLT e CLT vêm de sparse autoencoder, per-layer transcoder e cross-layer transcoder. O SAE tenta reproduzir o sinal que recebeu. Um PLT aprende a aproximar a transformação de um bloco MLP.",
      "No CLT, uma característica lê o fluxo residual de uma camada e pode contribuir para as saídas dos blocos MLP dessa camada e das seguintes. Vista pela saída, a soma recebe contribuições da camada atual e das anteriores.",
      "Os grafos incluem erros de reconstrução. Pergunte o que se perderia se a análise tratasse a aproximação como uma cópia exata da rede.",
      "Sources",
      "Templeton et al. (2024). Scaling Monosemanticity. https://transformer-circuits.pub/2024/scaling-monosemanticity/index.html (autoencoder esparso)",
      "Ameisen et al. (2025). Circuit Tracing: Revealing Computational Graphs in Language Models. https://transformer-circuits.pub/2025/attribution-graphs/methods.html (Cross-Layer Transcoders, equações do decodificador e da perda de reconstrução)",
      "Lindsey et al. (2025). On the Biology of a Large Language Model. https://transformer-circuits.pub/2025/attribution-graphs/biology.html (Multi-step Reasoning)",
      "A Nova Ontologia da Inteligência Artificial, apresentação criada no Gemini Notebook e fornecida pelo professor, p. 6 e 11. Inspiração didática."
    ],
    "links": [],
    "img": "slides/screen-25.webp",
    "text": "O que cada método tenta reconstruir? Em cada camada, um bloco chamado MLP transforma os sinais que recebe Método Sinal de entrada O que o método reconstrói Autoencoder esparso (SAE) Atividade de uma camada A própria atividade da camada Transcodificador por camada (PLT) Entrada de um bloco MLP A saída desse bloco MLP Transcodificador entre camadas (CLT) Entradas dos blocos MLP em várias camadas Saídas de vários blocos MLP, combinando sinais da camada atual e das anteriores O CLT ajudou a traçar o caminho de Dallas até Austin. Como a reconstrução é aproximada, os pesquisadores testaram a hipótese no próprio Claude. Templeton et al. (2024), Scaling Monosemanticity. Ameisen et al. (2025), Circuit Tracing. Lindsey et al. (2025), On the Biology of a Large Language Model."
  },
  {
    "num": 21,
    "title": "O que significa tornar uma rede esparsa?",
    "notes": [
      "Notes",
      "A regra da Goodfire vale para cada camada e token do Qwen3.6-35B-A3B. A equipe ordenou as ativações em valor absoluto após aplicar os pesos do roteador e conservou as 320 mais fortes entre 4.096. Os especialistas compartilhados ficaram intactos.",
      "A queda em avaliações sem geração de raciocínio foi pequena. Em avaliações com raciocínio, surgiram repetições. Os pesquisadores relataram recuperação após ajuste adicional nos testes descritos.",
      "A OpenAI estudou outra intervenção. Durante o treinamento, limitou quantos pesos podiam permanecer diferentes de zero. Para modelos de tamanho fixo, aumentar a esparsidade reduziu a capacidade e facilitou a interpretação nas tarefas avaliadas.",
      "Sources",
      "Tigges et al., Neurons as an Interpretable Basis, seção Sparsification by Activation Strength. https://www.goodfire.com/research/neurons-as-an-interpretable-basis",
      "OpenAI, Understanding neural networks through sparse circuits, seção A new approach, figura sobre capacidade e interpretabilidade. https://openai.com/index/understanding-neural-networks-through-sparse-circuits/"
    ],
    "links": [],
    "img": "slides/screen-26.webp",
    "text": "O que significa tornar uma rede esparsa? A Goodfire selecionou ativações durante o uso do modelo. A OpenAI restringiu as conexões durante o treinamento GOODFIRE  /  ATIVAÇÕES OPENAI  /  PESOS 320 de 4.096 Por camada e por unidade de texto, a equipe manteve as ativações mais fortes dos especialistas selecionados. O módulo compartilhado permaneceu intacto. Menos conexões A equipe treinou redes com muitos pesos iguais a zero. Em modelos de tamanho fixo, isso facilitou a análise dos circuitos e reduziu o desempenho. No teste da Goodfire, a seleção causou repetições em tarefas de raciocínio. A equipe recuperou o desempenho nos testes relatados após um ajuste adicional. Tigges et al. (2026), Sparsification by Activation Strength, Qwen3.6-35B-A3B. OpenAI (2025), Understanding neural networks through sparse circuits."
  },
  {
    "num": 22,
    "title": "Como uma rede aprende a fechar aspas?",
    "notes": [
      "Notes",
      "O caso de Python ilustra como uma sequência de operações pode ser decomposta. Na rede do estudo, canais distintos registram aspas simples e duplas. Neurônios da camada inicial detectam a presença de aspas e distinguem seu tipo.",
      "A atenção permite recuperar o tipo de aspas de abertura apesar do texto intermediário. O circuito estudado operava na tarefa específica de prever o fechamento. O diagrama omite os canais individuais para preservar a sequência funcional.",
      "Sources",
      "OpenAI, Understanding neural networks through sparse circuits, figura do circuito que prevê o fechamento de aspas e descrição das quatro operações. https://openai.com/index/understanding-neural-networks-through-sparse-circuits/"
    ],
    "links": [],
    "img": "slides/screen-27.webp",
    "text": "Como uma rede aprende a fechar aspas? A OpenAI isolou um circuito que prevê qual tipo de aspas deve encerrar um trecho de código Python Abertura 'hello A rede registra a aspa de abertura. Atenção simples O circuito recupera o tipo de aspa que abriu o texto. Fechamento 'hello' O modelo prevê a aspa correspondente. Os pesquisadores conseguiram seguir as operações necessárias para essa tarefa simples. Ainda fica em aberto até onde o método alcança comportamentos mais complexos. Esquema adaptado de OpenAI (2025), Understanding neural networks through sparse circuits, exemplo de aspas simples e duplas em Python."
  },
  {
    "num": 19,
    "title": "Como acompanhar um padrão entre camadas?",
    "notes": [
      "Notes",
      "O Gemma Scope 2 reúne ferramentas para todas as camadas dos modelos Gemma 3, de 270 milhões a 27 bilhões de parâmetros. O autoencoder descreve o estado de uma camada. Os transcodificadores ajudam a investigar transformações entre estados.",
      "No exemplo publicado, a equipe destaca trechos associados a golpes e mensagens fraudulentas. Uma associação observada fundamenta uma hipótese que se pode testar por intervenção. O trabalho AtP* investiga a eficiência e o risco de perder efeitos causais ao aproximar esses testes.",
      "Sources",
      "Google DeepMind, Gemma Scope 2, seção sobre as ferramentas e figura Online scams and fraudulent emails. https://deepmind.google/blog/gemma-scope-2-helping-the-ai-safety-community-deepen-understanding-of-complex-language-model-behavior/",
      "Google DeepMind, AtP*, resumo sobre atribuição e falsos negativos. https://deepmind.google/research/publications/68553/"
    ],
    "links": [],
    "img": "slides/screen-28.webp",
    "text": "Como acompanhar um padrão entre camadas? O Google DeepMind publicou ferramentas para toda a família Gemma 3, de 270 milhões a 27 bilhões de parâmetros GEMMA SCOPE 2 UM EXEMPLO COM E-MAILS Autoencoders esparsos Identificam padrões de atividade em cada camada. Transcodificadores Ajudam a rastrear como o modelo transforma esses padrões ao longo de várias etapas. A equipe identificou um padrão associado a golpes em mensagens. Expressões como “Nigerian Prince” e “spot a scam” ativaram esse padrão. Para saber se o padrão influencia a resposta, é preciso testar o que muda ao intervir nele. Google DeepMind (2025), Gemma Scope 2, figura Online scams and fraudulent emails. Método de teste causal em AtP*, resumo."
  },
  {
    "num": 20,
    "title": "Como saber se um sinal altera a resposta?",
    "notes": [
      "Notes",
      "Destaque a diferença entre uma estimativa rápida e um teste direto. Na troca de ativações, o pesquisador substitui um sinal interno pelo que se observou em outra execução e mede quanto a saída mudou. Repetir a operação em cada componente de uma rede grande é custoso.",
      "A equipe do Google DeepMind testou uma aproximação baseada em gradientes para escolher candidatos. Encontrou dois mecanismos capazes de ocultar efeitos verdadeiros. A variante AtP* reduz esses erros e permite estimar o risco de ainda haver componentes relevantes fora da seleção.",
      "Este esquema apresenta o método AtP*. O exemplo de fraude do Gemma Scope 2 é uma ilustração distinta. Os autores não relatam aqui uma aplicação do AtP* àquela mensagem.",
      "Sources",
      "Google DeepMind (2024). AtP*: Efficient and scalable methods for localizing LLM behaviour to components. Resumo do trabalho e descrição de AtP como pré-filtro. https://deepmind.google/research/publications/68553/"
    ],
    "links": [],
    "img": "slides/screen-29.webp",
    "text": "Como saber se um sinal altera a resposta? O Google DeepMind estudou como escolher quais componentes testar quando é caro intervir em cada um deles Estimativa Uma aproximação calcula quais sinais parecem influenciar mais a resposta. Quais testar? Intervenção O pesquisador troca uma ativação pela de outra execução da rede. O que mudou? Verificação A equipe mede o efeito na saída e estima o risco de ter deixado sinais relevantes de fora. O que escapou? Um componente importante pode parecer irrelevante na estimativa inicial. A equipe desenvolveu o método AtP* para reduzir esses falsos negativos. Google DeepMind (2024), AtP*: Efficient and scalable methods for localizing LLM behaviour to components. Esquema conceitual do método."
  },
  {
    "num": 31,
    "title": "Qual método detecta melhor pedidos nocivos?",
    "notes": [
      "Notes",
      "Comece com uma questão prática. Vale a pena extrair características esparsas se o objetivo é identificar determinados pedidos? Nanda e colegas sugerem comparar cada método com uma alternativa simples em uma tarefa mensurável.",
      "Smith e colegas usaram novos conjuntos de dados e variações de texto reservadas para o teste. Os números representam exemplos após a ampliação dos dados. A equipe relata resultados mais estáveis na camada 20 do Gemma 2 9B IT.",
      "O relatório mostra área sob a curva ROC próxima de 1 para a sonda linear no teste. Essa medida avalia a ordenação dos exemplos das duas classes ao variar o limiar. Ela não equivale à porcentagem de acertos. Com mais características, a diferença em relação à sonda linear diminuiu.",
      "A tarefa usa rótulos atribuídos aos pedidos. Ela não revela a intenção privada de uma pessoa. Em outro estudo, Kantamneni e colegas encontraram ganhos pontuais com SAEs, sem vantagem consistente das combinações que os incluíam. Esse resultado diz respeito à classificação, e não a todas as aplicações de um SAE.",
      "Sources",
      "Smith et al. (2025). Negative Results for SAEs On Downstream Tasks and Deprioritising SAE Research (GDM Mech Interp Team Progress Update #2). https://www.alignmentforum.org/posts/4uXCAJNuPKtKBsi28 (Using SAEs for OOD Probing, Probing e Results)",
      "Kantamneni et al. (2025). Are Sparse Autoencoders Useful? A Case Study in Sparse Probing. https://proceedings.mlr.press/v267/kantamneni25a.html (resumo, quatro regimes de avaliação)",
      "Nanda et al. (2025). A Pragmatic Vision for Interpretability. https://www.alignmentforum.org/posts/StENzDcD3kpfGJssR/a-pragmatic-vision-for-interpretability (Method Minimalism e Proxy Tasks)",
      "A Nova Ontologia da Inteligência Artificial, apresentação criada no Gemini Notebook e fornecida pelo professor, p. 2, 5, 12 e 14. Inspiração didática."
    ],
    "links": [],
    "img": "slides/screen-30.webp",
    "text": "Qual método detecta melhor pedidos nocivos? A equipe do Google DeepMind treinou dois tipos de classificador com sinais internos do Gemma 2 9B IT e os testou em exemplos diferentes dos usados no treino 4.046 pedidos para treino 1.014 para validação 3.850 para teste fora da distribuição Classificador linear Classificador com características do SAE Usou diretamente as ativações da rede e separou quase perfeitamente as duas classes no teste. Usou poucas características extraídas pelo autoencoder. Em geral, seu desempenho caiu mais nos exemplos novos. O classificador distingue pedidos nocivos de pedidos legítimos. Como o modelo decide responder a eles é outra pergunta. Smith et al. (2025), Using SAEs for OOD Probing, dados e resultados. Kantamneni et al. (ICML 2025) avaliaram essa questão em outras tarefas."
  },
  {
    "num": 23,
    "title": "O que cada experimento permite concluir?",
    "notes": [
      "Notes",
      "Leia cada linha como uma pergunta experimental. As linhas representam trabalhos selecionados, sem atribuir uma posição única a cada instituição.",
      "As mesmas equipes trabalham em mais de uma escala. A OpenAI também estudou neurônios individuais. A Anthropic investigou tanto as contribuições dos neurônios quanto os circuitos que ligam representações.",
      "Sources",
      "Tigges et al., Neurons as an Interpretable Basis, tabela 4. https://www.goodfire.com/research/neurons-as-an-interpretable-basis",
      "Shone e Dunlap, parte 1, figura 5. https://alignment.anthropic.com/2026/neuron-basis-theory/",
      "OpenAI, Understanding neural networks through sparse circuits, exemplo de Python. https://openai.com/index/understanding-neural-networks-through-sparse-circuits/",
      "Google DeepMind, Gemma Scope 2, exemplo sobre fraudes. https://deepmind.google/blog/gemma-scope-2-helping-the-ai-safety-community-deepen-understanding-of-complex-language-model-behavior/"
    ],
    "links": [],
    "img": "slides/screen-31.webp",
    "text": "O que cada experimento permite concluir? A unidade de análise determina o alcance da evidência Grupo Pergunta do estudo Evidência obtida Goodfire É possível prever quando um neurônio se ativa? O acerto depende de como se escolhe o trecho de comparação. Anthropic Como uma rede recupera um fato? Várias associações podem sustentar a mesma resposta. OpenAI É possível isolar um circuito para uma tarefa simples? Um circuito recupera a aspa de abertura e prevê o fechamento. Google DeepMind Como rastrear um padrão ao longo das camadas? O Gemma Scope 2 permite investigar padrões ligados a golpes em textos. Síntese dos estudos selecionados. Tigges et al. (2026), tabela 4. Shone e Dunlap (2026), figura 5. OpenAI (2025), Sparse Circuits. Google DeepMind (2025), Gemma Scope 2."
  },
  {
    "num": 36,
    "title": "Quando vale usar o sinal no filtro de e-mail?",
    "notes": [
      "Notes",
      "Retome as duas mensagens do começo. Um aviso legítimo bloqueado é um falso positivo. Uma fraude que passa despercebida é um falso negativo. Mostre como um sistema que bloqueia tudo pode parecer ótimo se medirmos apenas as fraudes detectadas.",
      "Em uma avaliação efetiva, mantenha versões da mesma campanha no mesmo conjunto. Ajuste os limiares na validação e reserve o teste final para comparar os erros. Acesso às ativações é um requisito para esse filtro experimental.",
      "O exemplo de Gemma Scope 2 mostra uma associação. O experimento de Smith e colegas trata de pedidos nocivos com outro modelo. Nenhum dos dois mede o desempenho deste filtro universitário.",
      "Para investigar o mecanismo do alerta, planeje intervenções e controles em exemplos pareados. Uma explicação causal e uma previsão útil respondem a perguntas distintas.",
      "Sources",
      "Google DeepMind (2025). Gemma Scope 2. https://deepmind.google/blog/gemma-scope-2-helping-the-ai-safety-community-deepen-understanding-of-complex-language-model-behavior/ (exemplo de fraudes)",
      "Nanda et al. (2025). A Pragmatic Vision for Interpretability. https://www.alignmentforum.org/posts/StENzDcD3kpfGJssR/a-pragmatic-vision-for-interpretability (comparação com métodos simples)",
      "Smith et al. (2025). Negative Results for SAEs On Downstream Tasks and Deprioritising SAE Research (GDM Mech Interp Team Progress Update #2). https://www.alignmentforum.org/posts/4uXCAJNuPKtKBsi28 (mudança de distribuição)",
      "Kantamneni et al. (2025). Are Sparse Autoencoders Useful? A Case Study in Sparse Probing. https://proceedings.mlr.press/v267/kantamneni25a.html (comparação de classificadores)",
      "Lindsey et al. (2025). On the Biology of a Large Language Model. https://transformer-circuits.pub/2025/attribution-graphs/biology.html (validação por intervenção)",
      "A Nova Ontologia da Inteligência Artificial, apresentação criada no Gemini Notebook e fornecida pelo professor, p. 5, 12 e 14. Inspiração didática."
    ],
    "links": [],
    "img": "slides/screen-32.webp",
    "text": "Quando vale usar o sinal no filtro de e-mail? Proposta de avaliação para a universidade. O objetivo é detectar tentativas de fraude sem bloquear os avisos da equipe de segurança Separar os casos Reunir fraudes, avisos sobre golpes e mensagens comuns. Reservar mensagens recentes para o teste. O tema aparece nas duas classes? Comparar os filtros Testar o filtro atual e o mesmo filtro com o sinal interno. Usar as mesmas mensagens nos dois testes. O sinal acrescenta informação? Contar os erros Fixar o mesmo limite de falsos alarmes. Contar quantas fraudes cada filtro deixa passar. Menos fraudes escapam? Um sinal útil precisa melhorar o filtro em mensagens novas. Para explicar por que a rede emitiu um alerta, ainda precisamos intervir nesse sinal. Exercício proposto para a aula, sem resultados medidos. Inspiração em Google DeepMind (2025), Nanda et al. (2025), Smith et al. (2025) e Kantamneni et al. (2025)."
  },
  {
    "num": 24,
    "title": "A rede é mais simples do que parecia?",
    "notes": [
      "Notes",
      "A comparação distingue a hipótese mais ampla do ensaio de Cammarata dos resultados específicos de Tigges e colegas. A capacidade de reconhecer os estímulos de uma unidade é compatível com uma rede que combina muitos sinais.",
      "Shone e Dunlap comparam explicitamente suas conclusões com as de Cammarata e reconhecem convergência sobre o significado predominante de cada sinal. Elas também identificam exceções. O experimento sintético de 2022 demonstra condições em que a superposição emerge. A extensão desse mecanismo em modelos reais continua em discussão.",
      "Retome a capa. Prever que um sinal se associa a coelho é uma descoberta local. Mostrar como uma intervenção nesse sinal altera a construção do verso exige reconstruir as relações entre várias etapas.",
      "Sources",
      "Cammarata, Neural Networks Are Already Clean, introdução e hipótese da generalização recursiva. https://already-clean.goodfire.com/",
      "Shone e Dunlap, parte 1, seção Polysemanticity and superposition e apêndice B. https://alignment.anthropic.com/2026/neuron-basis-theory/",
      "Elhage et al., Toy Models of Superposition, demonstração em dados sintéticos. https://transformer-circuits.pub/2022/toy_model/index.html",
      "Anthropic, On the Biology of a Large Language Model, Planning in Poems. https://transformer-circuits.pub/2025/attribution-graphs/biology.html"
    ],
    "links": [],
    "img": "slides/screen-33.webp",
    "text": "A rede é mais simples do que parecia? Um neurônio pode ter uma função clara e participar de um circuito complexo. Onde há acordo Cammarata e as pesquisadoras Shone e Dunlap convergem na ideia de que, para cada sinal de ativação, muitos neurônios favorecem um conceito principal. O que fica em aberto Com que frequência a superposição explica a variedade de estímulos de um neurônio? Quanto dessa variedade surge quando ele aprende associações sucessivas? Síntese interpretativa baseada em Cammarata (2026), Shone e Dunlap (2026), Elhage et al. (2022) e Anthropic (2025). Referências nas notas."
  },
  {
    "num": 37,
    "title": "Uma média pode produzir um ponto novo?",
    "notes": [
      "Notes",
      "Tomamos a saída de uma cabeça para uma posição, antes da projeção final e da soma residual. Os vetores de valor são aqueles disponíveis nesse contexto. A softmax atribui pesos positivos às posições válidas com escores finitos. Posições mascaradas podem ter peso zero.",
      "O fecho é o menor conjunto convexo que contém A, B e C. Multiplicando as coordenadas pelos pesos, x = 0,5 × 0 + 0,25 × 4 + 0,25 × 0 = 1 e y = 0,5 × 0 + 0,25 × 0 + 0,25 × 4 = 1. No triângulo, x + y ≤ 4. Para Q, a soma é 6.",
      "O fecho delimita as saídas. Os pesos realizáveis pela cabeça treinada podem alcançar apenas um subconjunto dessa região. Uma projeção linear transforma o fecho em outro fecho. Em um exemplo com projeção identidade, somar o residual (2, 2) a P já produz Q antes da normalização.",
      "Esses vetores são exemplos matemáticos. Os vértices não correspondem a documentos do treino nem a opiniões de autores.",
      "Sources",
      "Boyd e Vandenberghe. Convex Optimization, aula 2, Convex Sets. https://web.stanford.edu/~boyd/cvxbook/bv_cvxslides.pdf#page=24",
      "Vaswani et al. (2017). Attention Is All You Need. https://papers.neurips.cc/paper/7181-attention-is-all-you-need.pdf",
      "Richter e Wattenhofer (2020). Normalized Attention Without Probability Cage. https://arxiv.org/abs/2005.09561"
    ],
    "links": [],
    "img": "slides/screen-34.webp",
    "text": "Uma média pode produzir um ponto novo? O fecho convexo (convex hull) reúne todas as médias ponderadas de um conjunto de pontos, com pesos não negativos que somam 1 A (0, 0) B (4, 0) C (0, 4) P (1, 1) Q (3, 3) Uma cabeça de atenção com softmax Considere três vetores de valor, A, B e C. A cabeça combina esses vetores com pesos que dependem do contexto. P = 0,50 A + 0,25 B + 0,25 C O ponto P fica dentro do triângulo e difere dos três vértices. O ponto Q fica fora do triângulo. Essa média não pode gerar Q com os mesmos três vetores. Outras etapas da rede podem mudar esse limite. Exemplo numérico construído para a aula. Boyd e Vandenberghe, Convex Sets. Vaswani et al. (2017), equação 1. Richter e Wattenhofer (2020)."
  },
  {
    "num": 38,
    "title": "A mesma saída revela quais sinais pesaram mais?",
    "notes": [
      "Notes",
      "Some os pesos em B e C e multiplique por dois para obter a coordenada horizontal. Some os pesos em C e D e multiplique por dois para obter a vertical. Nos dois exemplos, cada uma dessas somas é 0,50.",
      "Há mais de uma combinação porque os quatro vértices do quadrado são afim-dependentes. No triângulo anterior, os três vértices eram afim-independentes e os pesos para P eram únicos.",
      "A demonstração fixa os vetores e varia os pesos. Ela não afirma que uma cabeça específica tenha produzido essas distribuições. Mesmo quando registramos os pesos, a contribuição causal de um sinal para o resultado final requer outros testes.",
      "Sources",
      "Boyd e Vandenberghe. Convex Optimization, aula 2, Convex Sets. https://web.stanford.edu/~boyd/cvxbook/bv_cvxslides.pdf#page=24",
      "Vaswani et al. (2017). Attention Is All You Need. https://papers.neurips.cc/paper/7181-attention-is-all-you-need.pdf",
      "Ameisen et al. (2025). Circuit Tracing: Revealing Computational Graphs in Language Models. https://transformer-circuits.pub/2025/attribution-graphs/methods.html"
    ],
    "links": [],
    "img": "slides/screen-35.webp",
    "text": "A mesma saída revela quais sinais pesaram mais? Agora os quatro vetores formam um quadrado. O centro pode resultar de diferentes distribuições de atenção Pesos iguais A  25% B  25% C  25% D  25% (1, 1) Mais peso em A e C A  40% B  10% C  40% D  10% (1, 1) Nos dois casos, o resultado é (1, 1). Observar a saída, por si só, não permite recuperar os pesos. Como descobrir qual caminho a rede usou? Exemplo algébrico da aula com A = (0, 0), B = (2, 0), C = (2, 2) e D = (0, 2). Definição de combinação convexa em Boyd e Vandenberghe."
  },
  {
    "num": 39,
    "title": "O que a geometria explica sobre a criatividade?",
    "notes": [
      "Notes",
      "Dois vetores próximos no espaço da rede não são necessariamente ideias próximas para um leitor. O fecho convexo é uma propriedade da média de valores. A superposição descreve uma geometria de representação. A generalização recursiva é uma hipótese sobre aprendizagem.",
      "Retome o pentágono de Elhage. É possível desenhar um fecho em torno das cinco pontas. O resultado sobre superposição diz respeito a usar as mesmas duas dimensões para cinco atributos. Não é consequência do contorno do pentágono.",
      "Os estudos aqui reunidos não demonstram que a criatividade dos modelos decorra de qualquer um desses mecanismos isoladamente. Uma combinação vetorial diferente dos vértices pode se repetir em muitos exemplos e expressar uma ideia banal.",
      "Sources",
      "Vaswani et al. (2017). Attention Is All You Need. https://papers.neurips.cc/paper/7181-attention-is-all-you-need.pdf",
      "Elhage et al. (2022). Toy Models of Superposition. https://transformer-circuits.pub/2022/toy_model/index.html",
      "Cammarata (2026). Neural Networks Are Already Clean. https://already-clean.goodfire.com/",
      "Boden (1998). Creativity and Artificial Intelligence. https://doi.org/10.1016/S0004-3702(98)00055-1"
    ],
    "links": [],
    "img": "slides/screen-36.webp",
    "text": "O que a geometria explica sobre a criatividade? Um ponto novo pode surgir da mistura de pontos conhecidos. Para entender o que isso significa para a IA, precisamos distinguir três processos Combinação convexa Como misturar sinais agora? Uma cabeça de atenção calcula uma média de vetores disponíveis naquele contexto. Superposição Como representar muitos atributos? Atributos diferentes podem compartilhar dimensões. Seus coeficientes não precisam somar 1. Generalização recursiva Como surgem novas associações? Na hipótese de Cammarata, o neurônio amplia sua resposta ao longo do treino por meio de elos sucessivos. A mistura ocorre durante o uso do modelo. A hipótese da Goodfire procura explicar como o treino formou parte das associações que o modelo pode mobilizar. Síntese didática de Vaswani et al. (2017), Elhage et al. (2022), Cammarata (2026) e Boden (1998)."
  },
  {
    "num": 40,
    "title": "Quando uma combinação vira uma ideia útil?",
    "notes": [
      "Notes",
      "O caso é uma analogia construída para o curso. Satélite, chuva e manejo são fontes de evidência, sem correspondência literal com os três vetores do triângulo. O exemplo não relata uma saída observada de um modelo.",
      "Boden distingue gerar novas combinações de ideias familiares e avaliar seu valor. Pergunte se a sugestão seria nova para o pesquisador ou para a área científica. A resposta depende do conhecimento anterior e da literatura.",
      "Como exercício, use o mesmo orçamento de visitas e defina previamente o que a equipe de campo deve verificar. A demora na recuperação não identifica sozinha a causa da queda.",
      "A relação com as estratégias da aula é uma proposta de investigação. Procure componentes sensíveis a cada pista, teste o efeito de retirar uma pista, compare modelos mais fáceis de examinar e avalie as decisões em áreas reservadas para teste.",
      "Sources",
      "Boden (1998). Creativity and Artificial Intelligence. https://doi.org/10.1016/S0004-3702(98)00055-1",
      "Nanda et al. (2025). A Pragmatic Vision for Interpretability. https://www.alignmentforum.org/posts/StENzDcD3kpfGJssR/a-pragmatic-vision-for-interpretability"
    ],
    "links": [],
    "img": "slides/screen-37.webp",
    "text": "Quando uma combinação vira uma ideia útil? Exercício no Cerrado. Um pesquisador observa queda no índice de vegetação de uma pastagem e quer escolher quais áreas visitar primeiro Satélite Em que data a vegetação perdeu vigor? + Chuva A queda coincidiu com uma estiagem? + Manejo O gado entrou ou saiu do piquete nesse período? Uma proposta para testar Comparar piquetes com chuva e manejo semelhantes. Priorizar a visita aos que demoram mais para recuperar o vigor após a volta das chuvas. A sugestão combina três perspectivas. Para avaliar seu valor, compare o que as visitas revelam com o que se descobriria usando apenas o índice de vegetação. Exemplo hipotético da aula, inspirado na criatividade combinatória de Boden (1998). A proposta não foi testada em campo."
  },
  {
    "num": 25,
    "title": "Referências da Goodfire e da Anthropic",
    "notes": [
      "Notes",
      "Para retomar a questão inicial, leia o ensaio de Cammarata junto da seção sobre polissemia de Shone e Dunlap. A tabela 4 de Tigges e colaboradores permite conferir os resultados do gráfico.",
      "Sources",
      "Cammarata (2026). Neural Networks Are Already Clean. https://already-clean.goodfire.com/",
      "Tigges et al. (2026). Neurons as an Interpretable Basis. https://www.goodfire.com/research/neurons-as-an-interpretable-basis",
      "Elhage et al. (2022). Toy Models of Superposition. https://transformer-circuits.pub/2022/toy_model/index.html",
      "Templeton et al. (2024). Scaling Monosemanticity: Extracting Interpretable Features from Claude 3 Sonnet. https://transformer-circuits.pub/2024/scaling-monosemanticity/index.html",
      "Lindsey et al. (2025). On the Biology of a Large Language Model. https://transformer-circuits.pub/2025/attribution-graphs/biology.html",
      "Shone e Dunlap (2026). Returning to the neuron basis for interpretability, part 1: Answering three objections. https://alignment.anthropic.com/2026/neuron-basis-theory/"
    ],
    "links": [
      [
        "Neural Networks Are Already Clean",
        "https://already-clean.goodfire.com/",
        31.875,
        23.055555555555557,
        63.28125,
        10.277777777777779
      ],
      [
        "Neurons as an Interpretable Basis",
        "https://www.goodfire.com/research/neurons-as-an-interpretable-basis",
        31.875,
        34.166666666666664,
        63.28125,
        10.277777777777779
      ],
      [
        "Toy Models of Superposition",
        "https://transformer-circuits.pub/2022/toy_model/index.html",
        31.875,
        45.27777777777778,
        63.28125,
        10.277777777777779
      ],
      [
        "Scaling Monosemanticity: Extracting Interpretable Features from Claude 3 Sonnet",
        "https://transformer-circuits.pub/2024/scaling-monosemanticity/index.html",
        31.875,
        56.388888888888886,
        63.28125,
        10.277777777777779
      ],
      [
        "On the Biology of a Large Language Model",
        "https://transformer-circuits.pub/2025/attribution-graphs/biology.html",
        31.875,
        67.5,
        63.28125,
        10.277777777777779
      ],
      [
        "Returning to the neuron basis for interpretability, part 1: Answering three objections",
        "https://alignment.anthropic.com/2026/neuron-basis-theory/",
        31.875,
        78.61111111111111,
        63.28125,
        10.277777777777779
      ]
    ],
    "img": "slides/screen-38.webp",
    "text": "Referências da Goodfire e da Anthropic Os títulos em verde levam às publicações originais Cammarata (2026) Neural Networks Are Already Clean Tigges et al. (2026) Neurons as an Interpretable Basis Elhage et al. (2022) Toy Models of Superposition Templeton et al. (2024) Scaling Monosemanticity: Extracting Interpretable Features from Claude 3 Sonnet Lindsey et al. (2025) On the Biology of a Large Language Model Shone e Dunlap (2026) Returning to the neuron basis for interpretability, part 1: Answering three objections Os slides com resultados e diagramas indicam as seções, figuras ou tabelas de origem nas notas do apresentador."
  },
  {
    "num": 26,
    "title": "Referências da OpenAI e do Google DeepMind",
    "notes": [
      "Notes",
      "Para comparar as estratégias, abra o estudo dos circuitos esparsos da OpenAI e a apresentação do Gemma Scope 2. A primeira equipe alterou o treinamento e a segunda publicou ferramentas para estudar modelos treinados.",
      "Sources",
      "OpenAI (2023). Language models can explain neurons in language models. https://openai.com/index/language-models-can-explain-neurons-in-language-models/",
      "OpenAI (2024). Extracting Concepts from GPT-4. https://openai.com/index/extracting-concepts-from-gpt-4/",
      "OpenAI (2025). Understanding neural networks through sparse circuits. https://openai.com/index/understanding-neural-networks-through-sparse-circuits/",
      "Google DeepMind (2024). AtP*: Efficient and scalable methods for localizing LLM behaviour to components. https://deepmind.google/research/publications/68553/",
      "Google DeepMind (2025). Gemma Scope 2: Helping the AI Safety Community Deepen Understanding of Complex Language Model Behavior. https://deepmind.google/blog/gemma-scope-2-helping-the-ai-safety-community-deepen-understanding-of-complex-language-model-behavior/"
    ],
    "links": [
      [
        "Language models can explain neurons in language models",
        "https://openai.com/index/language-models-can-explain-neurons-in-language-models/",
        31.875,
        23.055555555555557,
        63.28125,
        12.5
      ],
      [
        "Extracting Concepts from GPT-4",
        "https://openai.com/index/extracting-concepts-from-gpt-4/",
        31.875,
        36.52777777777778,
        63.28125,
        12.5
      ],
      [
        "Understanding neural networks through sparse circuits",
        "https://openai.com/index/understanding-neural-networks-through-sparse-circuits/",
        31.875,
        50.0,
        63.28125,
        12.5
      ],
      [
        "AtP*: Efficient and scalable methods for localizing LLM behaviour to components",
        "https://deepmind.google/research/publications/68553/",
        31.875,
        63.47222222222222,
        63.28125,
        12.5
      ],
      [
        "Gemma Scope 2: Helping the AI Safety Community Deepen Understanding of Complex Language Model Behavior",
        "https://deepmind.google/blog/gemma-scope-2-helping-the-ai-safety-community-deepen-understanding-of-complex-language-model-behavior/",
        31.875,
        76.94444444444444,
        63.28125,
        12.5
      ]
    ],
    "img": "slides/screen-39.webp",
    "text": "Referências da OpenAI e do Google DeepMind Os títulos em verde levam às publicações originais OpenAI (2023) Language models can explain neurons in language models OpenAI (2024) Extracting Concepts from GPT-4 OpenAI (2025) Understanding neural networks through sparse circuits Google DeepMind (2024) AtP*: Efficient and scalable methods for localizing LLM behaviour to components Google DeepMind (2025) Gemma Scope 2: Helping the AI Safety Community Deepen Understanding of Complex Language Model Behavior As figuras conceituais da capa, da ponte e da palavra “charge” são ilustrações originais geradas por IA. Os diagramas indicam as respectivas fontes."
  },
  {
    "num": 32,
    "title": "Referências sobre conceitos e métodos",
    "notes": [
      "Notes",
      "Ameisen e colegas descrevem o método de rastreamento. O estudo de caso com Dallas está em Lindsey e colegas, citado na página de referências da Anthropic.",
      "Nanda e colegas defendem uma estratégia de pesquisa. Smith e colegas publicaram um relatório de progresso do Google DeepMind. Kantamneni e colegas publicaram um artigo nos anais da ICML.",
      "O material fornecido pelo professor orientou a organização das perguntas e a comparação dos métodos. A aula distingue interpretações conceituais de resultados medidos.",
      "Sources",
      "Premack e Woodruff (1978). Does the chimpanzee have a theory of mind?. https://www.cambridge.org/core/journals/behavioral-and-brain-sciences/article/does-the-chimpanzee-have-a-theory-of-mind/1E96B02CD9850016B7C93BC6D2FEF1D0 (definição no resumo)",
      "Ameisen et al. (2025). Circuit Tracing: Revealing Computational Graphs in Language Models. https://transformer-circuits.pub/2025/attribution-graphs/methods.html",
      "Nanda et al. (2025). A Pragmatic Vision for Interpretability. https://www.alignmentforum.org/posts/StENzDcD3kpfGJssR/a-pragmatic-vision-for-interpretability",
      "Smith et al. (2025). Negative Results for SAEs On Downstream Tasks and Deprioritising SAE Research (GDM Mech Interp Team Progress Update #2). https://www.alignmentforum.org/posts/4uXCAJNuPKtKBsi28",
      "Kantamneni et al. (2025). Are Sparse Autoencoders Useful? A Case Study in Sparse Probing. https://proceedings.mlr.press/v267/kantamneni25a.html",
      "A Nova Ontologia da Inteligência Artificial, apresentação criada no Gemini Notebook e fornecida pelo professor, p. 1 a 14. Inspiração didática."
    ],
    "links": [
      [
        "Does the chimpanzee have a theory of mind?",
        "https://www.cambridge.org/core/journals/behavioral-and-brain-sciences/article/does-the-chimpanzee-have-a-theory-of-mind/1E96B02CD9850016B7C93BC6D2FEF1D0",
        31.875,
        21.944444444444443,
        63.28125,
        10.694444444444445
      ],
      [
        "Circuit Tracing: Revealing Computational Graphs in Language Models",
        "https://transformer-circuits.pub/2025/attribution-graphs/methods.html",
        31.875,
        32.916666666666664,
        63.28125,
        10.694444444444445
      ],
      [
        "A Pragmatic Vision for Interpretability",
        "https://www.alignmentforum.org/posts/StENzDcD3kpfGJssR/a-pragmatic-vision-for-interpretability",
        31.875,
        43.888888888888886,
        63.28125,
        10.694444444444445
      ],
      [
        "Negative Results for SAEs On Downstream Tasks and Deprioritising SAE Research (GDM Mech Interp Team Progress Update #2)",
        "https://www.alignmentforum.org/posts/4uXCAJNuPKtKBsi28",
        31.875,
        54.861111111111114,
        63.28125,
        10.694444444444445
      ],
      [
        "Are Sparse Autoencoders Useful? A Case Study in Sparse Probing",
        "https://proceedings.mlr.press/v267/kantamneni25a.html",
        31.875,
        65.83333333333333,
        63.28125,
        10.694444444444445
      ]
    ],
    "img": "slides/screen-40.webp",
    "text": "Referências sobre conceitos e métodos Os títulos em verde levam às publicações originais Premack e Woodruff (1978) Does the chimpanzee have a theory of mind? Ameisen et al. (2025) Circuit Tracing: Revealing Computational Graphs in Language Models Nanda et al. (2025) A Pragmatic Vision for Interpretability Smith et al. (2025) Negative Results for SAEs On Downstream Tasks and Deprioritising SAE Research (GDM Mech Interp Team Progress Update #2) Kantamneni et al. (2025) Are Sparse Autoencoders Useful? A Case Study in Sparse Probing Material didático A Nova Ontologia da Inteligência Artificial, apresentação criada no Gemini Notebook e fornecida pelo professor. As notas identificam as páginas do material didático que inspiraram os novos esquemas e as fontes dos resultados experimentais."
  },
  {
    "num": 41,
    "title": "Referências sobre geometria e criatividade",
    "notes": [
      "Notes",
      "Boyd e Vandenberghe definem o fecho convexo. Vaswani e colegas mostram a atenção com softmax na equação 1 e a composição de várias cabeças na equação 2. Richter e Wattenhofer discutem expressamente a restrição geométrica.",
      "Boden descreve três formas de geração de ideias. O exemplo do Cerrado ilustra apenas a combinação de ideias familiares. A referência conceitual não demonstra como um modelo particular implementa criatividade.",
      "Sources",
      "Boyd e Vandenberghe. Convex Optimization, aula 2, Convex Sets. https://web.stanford.edu/~boyd/cvxbook/bv_cvxslides.pdf#page=24",
      "Vaswani et al. (2017). Attention Is All You Need. https://papers.neurips.cc/paper/7181-attention-is-all-you-need.pdf",
      "Richter e Wattenhofer (2020). Normalized Attention Without Probability Cage. https://arxiv.org/abs/2005.09561",
      "Boden (1998). Creativity and Artificial Intelligence. https://doi.org/10.1016/S0004-3702(98)00055-1"
    ],
    "links": [
      [
        "Convex Optimization, aula 2, Convex Sets",
        "https://web.stanford.edu/~boyd/cvxbook/bv_cvxslides.pdf#page=24",
        35.78125,
        27.916666666666668,
        59.375,
        12.36111111111111
      ],
      [
        "Attention Is All You Need",
        "https://papers.neurips.cc/paper/7181-attention-is-all-you-need.pdf",
        35.78125,
        40.97222222222222,
        59.375,
        12.36111111111111
      ],
      [
        "Normalized Attention Without Probability Cage",
        "https://arxiv.org/abs/2005.09561",
        35.78125,
        54.02777777777778,
        59.375,
        12.36111111111111
      ],
      [
        "Creativity and Artificial Intelligence",
        "https://doi.org/10.1016/S0004-3702(98)00055-1",
        35.78125,
        67.08333333333333,
        59.375,
        12.36111111111111
      ]
    ],
    "img": "slides/screen-41.webp",
    "text": "Referências sobre geometria e criatividade Os títulos em verde dão acesso às fontes da definição matemática, da atenção e da discussão sobre criatividade Boyd e Vandenberghe Convex Optimization, aula 2, Convex Sets Vaswani et al. (2017) Attention Is All You Need Richter e Wattenhofer (2020) Normalized Attention Without Probability Cage Boden (1998) Creativity and Artificial Intelligence Os vetores, as distribuições de pesos e o exercício de campo são exemplos didáticos elaborados para esta apresentação."
  }
];
