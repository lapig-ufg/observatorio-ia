const pages=[
  {
    "num": 1,
    "title": "Interpreting neural networks",
    "notes": [
      "Notes",
      "When a model writes a poem, when does the rhyme start to shape the line? The rabbit on the cover refers to Anthropic’s experiment on planning a rhyme.",
      "The illustration is conceptual. The lines show imagined connections without measured weights.",
      "Sources",
      "Anthropic, On the Biology of a Large Language Model, Planning in Poems. https://transformer-circuits.pub/2025/attribution-graphs/biology.html",
      "Nick Cammarata, Neural Networks Are Already Clean. https://already-clean.goodfire.com/",
      "Original AI-generated illustration for this presentation."
    ],
    "links": [],
    "img": "slides/screen-01.webp",
    "text": "Interpreting neural networks From a single neuron to a language model’s answer Research by Goodfire, Anthropic, OpenAI and Google DeepMind"
  },
  {
    "num": 33,
    "title": "Is this email a scam or a warning about scams?",
    "notes": [
      "Notes",
      "Ask the class which message they would send for review. We wrote these examples for discussion and have not tested them on Gemma.",
      "Google DeepMind showed a feature that responds to passages about scams, including advice on spotting a scam. The published figure gives no phishing detection rate.",
      "Keep the difference between talking about fraud and attempting it in mind. At the end, ask what evidence would justify using an internal signal in an email filter.",
      "Sources",
      "Google DeepMind (2025). Gemma Scope 2. https://deepmind.google/blog/gemma-scope-2-helping-the-ai-safety-community-deepen-understanding-of-complex-language-model-behavior/ (figure on Online scams and fraudulent emails)",
      "Nanda et al. (2025). A Pragmatic Vision for Interpretability. https://www.alignmentforum.org/posts/StENzDcD3kpfGJssR/a-pragmatic-vision-for-interpretability (choosing a measurable task)",
      "A Nova Ontologia da Inteligência Artificial (The New Ontology of AI), Gemini Notebook presentation supplied by the instructor, pp. 5 and 12. Teaching inspiration."
    ],
    "links": [],
    "img": "slides/screen-02.webp",
    "text": "Is this email a scam or a warning about scams? Imagine a university testing an email filter. Both messages mention confirming a password Message A “Please confirm your password using the link in this email to keep your account active.” Request for credentials Message B “If anyone asks you to confirm your password through a link, tell the security team.” Security advice If both messages trigger the same signal inside the network, what did it detect? An attempt to steal a password or just the topic of the email? Fictional emails for class discussion, inspired by Google DeepMind’s example of email scams in Gemma Scope 2 (2025)."
  },
  {
    "num": 34,
    "title": "Are these different “theories of mind”?",
    "notes": [
      "Notes",
      "In the classic sense, theory of mind involves attributing mental states to oneself and others to predict behavior. We could separately ask whether a model can track what characters believe.",
      "Here we examine researchers’ hypotheses about network mechanisms. Compare the unit each team studies, the causal hypothesis it tests and its criterion for success.",
      "The emails introduce a testable hypothesis. We make no assumption about consciousness or understanding human intentions.",
      "Sources",
      "Premack and Woodruff (1978). Does the chimpanzee have a theory of mind? https://www.cambridge.org/core/journals/behavioral-and-brain-sciences/article/does-the-chimpanzee-have-a-theory-of-mind/1E96B02CD9850016B7C93BC6D2FEF1D0 (definition in the abstract)",
      "Ameisen et al. (2025). Circuit Tracing: Revealing Computational Graphs in Language Models. https://transformer-circuits.pub/2025/attribution-graphs/methods.html (Attribution Graphs)",
      "Lindsey et al. (2025). On the Biology of a Large Language Model. https://transformer-circuits.pub/2025/attribution-graphs/biology.html (interventions)",
      "Google DeepMind (2025). Gemma Scope 2. https://deepmind.google/blog/gemma-scope-2-helping-the-ai-safety-community-deepen-understanding-of-complex-language-model-behavior/ (scam example)",
      "A Nova Ontologia da Inteligência Artificial (The New Ontology of AI), Gemini Notebook presentation supplied by the instructor, pp. 1 and 10. Teaching inspiration."
    ],
    "links": [],
    "img": "slides/screen-03.webp",
    "text": "Are these different “theories of mind”? The metaphor helps us compare what researchers look for inside a network. The phrase has two distinct meanings here In cognitive science In neural network interpretability What does one person think another believes? Which signals led the model to flag an email? Someone can recognize that another person holds a false belief and predict how that person will act. A hypothesis about how the network computes an answer can predict what will change if we alter an activation. These studies ask how a network works. Finding a signal linked to fraud leaves open whether the model attributes intentions to the sender. Premack and Woodruff (1978) define theory of mind. Ameisen et al. (2025) and Lindsey et al. (2025) examine mechanisms and interventions."
  },
  {
    "num": 27,
    "title": "What are we looking for inside a network?",
    "notes": [
      "Notes",
      "The accompanying presentation calls this choice an ontology. Here that means the units we accept as parts of an explanation. Ask which units already exist in the network and which researchers construct for analysis.",
      "The middle row describes features that an autoencoder extracts. Other definitions are possible. Researchers can also describe a circuit in terms of the network’s own neurons.",
      "Revisit these questions when discussing John, the Golden Gate Bridge and Dallas. What evidence does each example require?",
      "Sources",
      "Cammarata (2026). Neural Networks Are Already Clean. https://already-clean.goodfire.com/ (neurons)",
      "Templeton et al. (2024). Scaling Monosemanticity. https://transformer-circuits.pub/2024/scaling-monosemanticity/index.html (extracted features)",
      "Ameisen et al. (2025). Circuit Tracing: Revealing Computational Graphs in Language Models. https://transformer-circuits.pub/2025/attribution-graphs/methods.html (Attribution Graphs)",
      "Lindsey et al. (2025). On the Biology of a Large Language Model. https://transformer-circuits.pub/2025/attribution-graphs/biology.html (Multi-step Reasoning)",
      "A Nova Ontologia da Inteligência Artificial (The New Ontology of AI), Gemini Notebook presentation supplied by the instructor, pp. 1, 4 and 10. Teaching inspiration."
    ],
    "links": [],
    "img": "slides/screen-04.webp",
    "text": "What are we looking for inside a network? The unit we study determines which questions we can answer Neuron One unit in the network Which passages activate this unit? Feature A pattern we extract from activations Does the same pattern appear across languages? Circuit A set of connections that contribute to an answer Does changing an intermediate signal change the answer? A neuron can have a simple role. Explaining how the network reaches an answer may still require tracing many connections. Based on Cammarata (2026), Templeton et al. (2024), Ameisen et al. (2025) and Lindsey et al. (2025)."
  },
  {
    "num": 35,
    "title": "How do the four approaches fit together?",
    "notes": [
      "Notes",
      "These studies reflect different research choices. The first question concerns predicting activity. The second adds a causal intervention. The third changes training. The fourth requires a performance comparison on an external task.",
      "Compare studying a trained network with building one that is easier to examine. OpenAI forces many weights to zero. Goodfire also tests the effect of keeping only the strongest activations in a trained network.",
      "This comparison is our interpretation. Each lab pursues several lines of research. The labs did not jointly test the email filter. We will return to the second question with Dallas.",
      "Sources",
      "Tigges et al. (2026). Neurons as an Interpretable Basis. https://www.goodfire.com/research/neurons-as-an-interpretable-basis (activation prediction and sparsification)",
      "Lindsey et al. (2025). On the Biology of a Large Language Model. https://transformer-circuits.pub/2025/attribution-graphs/biology.html (Multi-step Reasoning)",
      "OpenAI (2025). Understanding neural networks through sparse circuits. https://openai.com/index/understanding-neural-networks-through-sparse-circuits/ (weight sparsity and capacity cost)",
      "Smith et al. (2025). Negative Results for SAEs On Downstream Tasks and Deprioritising SAE Research (GDM Mech Interp Team Progress Update #2). https://www.alignmentforum.org/posts/4uXCAJNuPKtKBsi28 (Using SAEs for OOD Probing)",
      "Shone and Dunlap (2026). Returning to the neuron basis for interpretability, part 1. https://alignment.anthropic.com/2026/neuron-basis-theory/ (neurons)",
      "Google DeepMind (2025). Gemma Scope 2. https://deepmind.google/blog/gemma-scope-2-helping-the-ai-safety-community-deepen-understanding-of-complex-language-model-behavior/ (transcoders)",
      "A Nova Ontologia da Inteligência Artificial (The New Ontology of AI), Gemini Notebook presentation supplied by the instructor, pp. 2, 4, 9 and 10. Teaching inspiration."
    ],
    "links": [],
    "img": "slides/screen-05.webp",
    "text": "How do the four approaches fit together? Each question leads to the next. The order reflects the lesson plan. The discoveries followed a different timeline Goodfire Describe a neuron Can I predict when it will activate? Anthropic Trace a circuit Does changing the signal change the answer? OpenAI Train a network with fewer active connections Is the computation easier to explain? At what cost? Google DeepMind Test how useful a signal is Does it help detect risks in new examples? The approaches overlap. Anthropic also studies individual neurons, and Google DeepMind also investigates circuits. Based on Tigges et al. (2026), Lindsey et al. (2025), OpenAI (2025), Smith et al. (2025), Shone and Dunlap (2026) and Google DeepMind (2025)."
  },
  {
    "num": 2,
    "title": "Why does one neuron respond to both clues?",
    "notes": [
      "Notes",
      "Ask what a computer program and a biblical passage could have in common. Look for the clue in how the neuron affects the next word.",
      "In Llama-3.1-8B-Instruct, unit L28 n2760 favors the token John in both contexts. The authors use the J-lens to describe the effect on the vocabulary.",
      "Sources",
      "Shone and Dunlap, Returning to the neuron basis for interpretability, part 1, figure 1 and Interpreting output vectors with the J-lens. https://alignment.anthropic.com/2026/neuron-basis-theory/"
    ],
    "links": [],
    "img": "slides/screen-06.webp",
    "text": "Why does one neuron respond to both clues? Anthropic found that the same Llama 3.1 neuron responded to clues about a computer program and a biblical text CONTEXT EXPECTED ANSWER Name of a password auditing tool Traditional name of the author of the fourth Gospel John the Ripper John John Shared term In both cases the neuron favored the word “John.” Its role becomes clearer when we look at its effect on the answer. Shone and Dunlap (2026), Anthropic, Returning to the neuron basis for interpretability, part 1, figure 1."
  },
  {
    "num": 3,
    "title": "What does one neuron contribute to the answer?",
    "notes": [
      "Notes",
      "Start with John. A token is a unit of text the model processes. It can be a word or part of one. At a given position, a layer turns context into numbers.",
      "In a multilayer perceptron (MLP), a neuron produces a number. Multiplying its learned output vector by that number gives a contribution to the shared state that later layers use. The diagram omits other units and normalization.",
      "Ask what happens when the activation is zero. This neuron’s contribution disappears. The next test measures how much that affects the answer.",
      "Sources",
      "Shone and Dunlap (2026). Returning to the neuron basis for interpretability, part 1. Figure 1 and discussion of the output vector. https://alignment.anthropic.com/2026/neuron-basis-theory/",
      "Tigges et al. (2026). Neurons as an Interpretable Basis. Definition of neurons and activation poles. https://www.goodfire.com/research/neurons-as-an-interpretable-basis"
    ],
    "links": [],
    "img": "slides/screen-07.webp",
    "text": "What does one neuron contribute to the answer? For each unit of text, or token, a neuron produces a number called its activation Activation × Output vector = Contribution The value varies with context. The weights the neuron learns determine the direction of its effect. The model adds the result to signals from other neurons. When the activation is zero, this neuron contributes nothing at that position. Shone and Dunlap (2026), Returning to the neuron basis for interpretability, part 1. Tigges et al. (2026), Neurons as an Interpretable Basis."
  },
  {
    "num": 4,
    "title": "How can we test what a neuron does?",
    "notes": [
      "Notes",
      "An MLP neuron produces a scalar activation. Multiplying its output vector by that value gives the term that the network adds to the representation it passes forward.",
      "Setting the activation to zero and measuring the change in probabilities gives us a local causal test. Other paths may contribute to the same result.",
      "Sources",
      "Shone and Dunlap, part 1, introduction, figure 1 and appendix B.1. https://alignment.anthropic.com/2026/neuron-basis-theory/",
      "Google DeepMind, AtP*, abstract and motivation for causal attribution. https://deepmind.google/research/publications/68553/"
    ],
    "links": [],
    "img": "slides/screen-08.webp",
    "text": "How can we test what a neuron does? Researchers can give the model the same text twice and intervene on a single unit Context Neuron Next word Same text Usual activation Probability of “John” Same text Activation set to zero New probability of “John” If setting the activation to zero lowers the probability of “John,” we have evidence that this neuron helped produce that answer in this context. Conceptual diagram of ablation based on Shone and Dunlap (2026), part 1, figure 1 and appendix B.1."
  },
  {
    "num": 5,
    "title": "What is superposition?",
    "notes": [
      "Notes",
      "In the synthetic model by Elhage and colleagues, researchers control which features occur and how often. The network learns to represent them in fewer dimensions.",
      "A unit in a real network may respond to many stimuli. That observation alone leaves open how the network organizes its representations.",
      "Sources",
      "Elhage et al., Toy Models of Superposition, introduction and Demonstrating Superposition. https://transformer-circuits.pub/2022/toy_model/index.html",
      "Cammarata, Neural Networks Are Already Clean, Superposition. https://already-clean.goodfire.com/"
    ],
    "links": [],
    "img": "slides/screen-09.webp",
    "text": "What is superposition? A network can represent more features than it has dimensions ANTHROPIC’S TOY MODEL 5 features 2 dimensions The team varied how often each feature appeared in synthetic data. WHEN FEATURES ARE RARE The network can use overlapping directions in the same space. This lets it represent more features at the risk of interference between them. The experiment shows that superposition is possible. How common it is in language models remains an open question. Elhage et al. (2022), Anthropic, Toy Models of Superposition, introduction and Demonstrating Superposition."
  },
  {
    "num": 6,
    "title": "How can five features fit in a plane?",
    "notes": [
      "Notes",
      "Point to the center. Each arrow shows how the network represents one feature in the plane. The labels A to E stand for the five synthetic features.",
      "Elhage and colleagues set the importance of every feature to 1 and its activation probability to 0.05. In this setting the vector tips formed a regular pentagon. The lengths here are illustrative.",
      "Ask students to add a third direction perpendicular to two independent directions in the plane. This helps explain why five directions can interfere. Infrequent coactivation limits the cost in this example.",
      "Sources",
      "Elhage et al. (2022). Toy Models of Superposition. Uniform reference case with n = 5 and m = 2 in the discussion of nonuniform superposition. https://transformer-circuits.pub/2022/toy_model/index.html"
    ],
    "links": [],
    "img": "slides/screen-10.webp",
    "text": "How can five features fit in a plane? Anthropic gave each feature equal importance. Each appeared in 5% of examples on average A B C D E READING THE DIAGRAM Each arrow represents a feature. All five start at the same point, and their tips form a regular pentagon. The directions share the same plane. When several features occur together, their signals can interfere. Adapted from Elhage et al. (2022), Toy Models of Superposition, experiment with five features in two dimensions."
  },
  {
    "num": 7,
    "title": "Goodfire’s hypothesis about “Miyazaki” and “DIY”",
    "notes": [
      "Notes",
      "Read “Miyazaki” and “do it yourself” aloud. The link seems unlikely until the intermediate terms appear. Two branches start from the same pair of letters.",
      "Cammarata describes recursive generalization as a working hypothesis. He acknowledges the need for a systematic test across the entire model.",
      "Sources",
      "Cammarata, Neural Networks Are Already Clean, October 15, 2026, “iy” example and Is Recursive Generalization Hard to Vary? https://already-clean.goodfire.com/"
    ],
    "links": [],
    "img": "slides/screen-11.webp",
    "text": "Goodfire’s hypothesis about “Miyazaki” and “DIY” Nick Cammarata proposes that a neuron can learn to respond to more contexts through successive associations during training iy Miyazaki diy do it yourself The name contains “iy.” The full phrase lacks the letter sequence “iy.” Its link to the abbreviation may explain why the neuron still responds. Adapted from Nick Cammarata (2026), Goodfire, Neural Networks Are Already Clean, example of recursive generalization."
  },
  {
    "num": 28,
    "title": "Does the “iy” example rule out superposition?",
    "notes": [
      "Notes",
      "Ask the class to separate observation from inference. Seeing varied responses at the end of training leaves open how they arose.",
      "On the left, a controlled experiment establishes that superposition is possible. On the right, recursive generalization offers a hypothesis about a neuron. The numbers on the left apply only to the toy model.",
      "One possible test would track intermediate checkpoints and vary exposure to links in the chain during controlled training runs. Timing alone cannot establish causation.",
      "Sources",
      "Elhage et al. (2022). Toy Models of Superposition. https://transformer-circuits.pub/2022/toy_model/index.html (five features in two dimensions)",
      "Cammarata (2026). Neural Networks Are Already Clean. https://already-clean.goodfire.com/ (“iy” example and Is Recursive Generalization Hard to Vary?)",
      "A Nova Ontologia da Inteligência Artificial (The New Ontology of AI), Gemini Notebook presentation supplied by the instructor, pp. 3 and 8. Teaching inspiration."
    ],
    "links": [],
    "img": "slides/screen-12.webp",
    "text": "Does the “iy” example rule out superposition? One neuron responds to very different passages. That observation raises two questions How does the network represent features? How did the response broaden during training? Five features Two dimensions iy diy do it yourself In the model by Elhage and colleagues, several features share the same space and can interfere with one another. Cammarata proposes that the network learns an association and then extends it to a phrase that lacks the original letters. Both explanations could apply. To test the proposed chain of associations for “iy,” we would need to track the neuron during training. Comparison of different experiments in Elhage et al. (2022), Toy Models of Superposition, and Cammarata (2026), Neural Networks Are Already Clean."
  },
  {
    "num": 8,
    "title": "Which passage activated the neuron?",
    "notes": [
      "Notes",
      "A neuron can produce positive or negative values. The authors examine each extreme separately. For each pole, the evaluator receives a description and two excerpts from held-out documents.",
      "The first control uses random text. In the second, the model routed the passage to the same expert. In both controls, activation stays below the pole’s 90th percentile at every position. The evaluator has to discover which passage contains the strong activation.",
      "Claude Opus 5.5 serves as the evaluator. The team studies Qwen3.6-35B-A3B. Ask the class to predict which comparison will be harder.",
      "Sources",
      "Tigges et al. (2026). Neurons as an Interpretable Basis. Detection and the caption of table 4. https://www.goodfire.com/research/neurons-as-an-interpretable-basis"
    ],
    "links": [],
    "img": "slides/screen-13.webp",
    "text": "Which passage activated the neuron? Goodfire gave the evaluator a description of the neuron and two unseen passages, each with one marked position Passage A Passage B Marked position Marked position Claude Opus 5.5 Compares each passage with the description. A or B? Which position produced the strong signal? The control is harder to dismiss if the same network module processes both passages. The two texts may cover similar topics. Tigges et al. (2026), Neurons as an Interpretable Basis, Detection, table 4. Diagram of the choice between two passages."
  },
  {
    "num": 9,
    "title": "What does Goodfire’s 95% measure?",
    "notes": [
      "Notes",
      "Claude Opus 5.5 receives a description of activation patterns and two unseen passages, each with one marked token. It chooses the passage with strong activation at that token. In the control, activation stays below the 90th percentile throughout.",
      "The researchers analyze positive and negative activations separately. Each sign defines a pole. They obtained results for 496 of the 500 poles they sampled from Qwen3.6-35B-A3B.",
      "The table expresses the All bands column as percentages averaged across poles. Combined accuracy was 91.4%. The same expert means the network selected the same processing module. That makes the topic a less useful clue.",
      "Sources",
      "Tigges et al., Neurons as an Interpretable Basis, Detection, table 4, All bands column. https://www.goodfire.com/research/neurons-as-an-interpretable-basis"
    ],
    "links": [],
    "img": "slides/screen-14.webp",
    "text": "What does Goodfire’s 95% measure? Given a description and two passages, the evaluator chooses the passage in which the neuron activated strongly at the marked position Comparison passage Mean accuracy Random text 94.6% Text from the same expert 88.5% Chance 50% READING THE TABLE An expert is a network module. When the same expert processes both passages, the topic offers fewer clues. The mean covers 496 activation poles. The team assessed positive and negative activations separately. Accuracy measures how well the evaluator predicts an activation. How much of the model’s behavior can we explain? Tigges et al. (2026), Goodfire, Neurons as an Interpretable Basis, table 4, All bands column. Model Qwen3.6-35B-A3B. Evaluator Claude Opus 5.5."
  },
  {
    "num": 10,
    "title": "When is the evaluator more accurate?",
    "notes": [
      "Notes",
      "Each pair of bars covers an activation band. The percentile locates the signal in that pole’s distribution. P97 to P99 spans the 97th to 99th percentiles. Intensity increases from left to right.",
      "Compare the colors within each band. The evaluator chooses correctly more often when the alternative comes from random text. The gap narrows at the highest activations.",
      "The original table also includes the top 1,000 activations. This chart uses only the four percentile bands. For the overall mean on the previous slide, the authors pooled pairs within each pole before averaging across poles.",
      "Sources",
      "Tigges et al. (2026). Neurons as an Interpretable Basis. Table 4, Random-text distractors and Same-expert distractors, columns p97–99, p99–99.9, p99.9–99.99 and p99.99+. Values shown as percentages. https://www.goodfire.com/research/neurons-as-an-interpretable-basis"
    ],
    "links": [],
    "img": "slides/screen-15.webp",
    "text": "When is the evaluator more accurate? In Goodfire’s test, accuracy rose with signal strength under both comparison conditions P denotes the activation percentile. The strongest signals appear on the right. In every band, accuracy was lower when the same expert processed both texts. Tigges et al. (2026), Neurons as an Interpretable Basis, table 4. Mean accuracy by pole and activation band. Chance accuracy is 50%. Random text and same expert, respectively. P97 to P99, 90.6% and 81.2%. P99 to P99.9, 93.2% and 85.2%. P99.9 to P99.99, 95.2% and 90.1%. P99.99 or higher, 97.2% and 93.9%."
  },
  {
    "num": 11,
    "title": "Can one neuron favor two unrelated topics?",
    "notes": [
      "Notes",
      "The authors call it type 3 when the same output direction with the same sign favors two semantically unrelated concepts. They test activation on both topics, cross-topic causal effects, specificity and whether word fragments could explain the effect.",
      "The random sample covered 1,016 to 1,084 directions with measurable effects per model in intermediate layers of Llama-3.1-8B-Instruct, Qwen3-8B, Qwen3-14B and OLMo-3-32B. Zero to two per model passed all four tests. The sensitivity adjustment used synthetic neurons.",
      "The targeted search found 35 neurons that met the criteria. This is a lower bound. In Qwen3-14B, L30 n4527 favors both student debt and static electricity, two senses of “charge.”",
      "Sources",
      "Shone and Dunlap, Returning to the neuron basis for interpretability, part 1, appendices B.1 to B.3. https://alignment.anthropic.com/2026/neuron-basis-theory/"
    ],
    "links": [],
    "img": "slides/screen-16.webp",
    "text": "Can one neuron favor two unrelated topics? Shone and Dunlap asked whether an activation with the same sign could favor two semantically unrelated concepts RANDOM SAMPLE TARGETED SEARCH 0.4% to 1.1% 35 neurons The estimated upper bounds varied across four models. The analysis covers output directions with a measurable effect. The team found these cases across the four models combined. One neuron favored both student debt and static electricity. A random sample helps estimate prevalence. A targeted search helps us find rare examples and study how they work. Shone and Dunlap (2026), Anthropic, Returning to the neuron basis for interpretability, part 1, appendices B.1 to B.3. Qwen3-14B, L30 n4527."
  },
  {
    "num": 12,
    "title": "What does debt have to do with electricity?",
    "notes": [
      "Notes",
      "Ask the audience to connect student finance and static electricity. A charge can be a fee or an electrical property. The illustration suggests both meanings with familiar objects.",
      "In Qwen3-14B, neuron L30 n4527 meets all four criteria. The authors find variants of “charge” when reading the output vector. The shared word provides a clue, but the experiment leaves the neuron’s learning history open.",
      "Compare this with John. In that case the contribution favored the same name. Here interventions showed effects in two distinct domains.",
      "Sources",
      "Shone and Dunlap (2026). Returning to the neuron basis for interpretability, part 1, figure 1 and appendix B.3, Qwen3-14B L30 n4527. https://alignment.anthropic.com/2026/neuron-basis-theory/",
      "Original illustration of the two senses of “charge” created with OpenAI’s image generator."
    ],
    "links": [],
    "img": "slides/screen-17.webp",
    "text": "What does debt have to do with electricity? In Qwen3-14B, one neuron favored two topics linked to different meanings of “charge” charge A fee Electric charge Student debt Static electricity The team found that this neuron affected predictions about both topics. Shone and Dunlap (2026), Returning to the neuron basis for interpretability, part 1, appendix B.3. Conceptual illustration."
  },
  {
    "num": 13,
    "title": "How does a model retrieve a fact?",
    "notes": [
      "Notes",
      "The original question asks which sport Jaromir Jagr plays. The analysis separates direct associations with hockey from paths through winter and Czech origins. Attention transfers information to the position where the model predicts the answer.",
      "The authors traced 10 links between athletes and sports, four between books and authors, and four between software packages and their import names. The first intervention removed the neurons that directly wrote the answer in the set under study.",
      "Sources",
      "Shone and Dunlap, part 1, figure 5, Removing a fact usually takes many neurons and table D1. https://alignment.anthropic.com/2026/neuron-basis-theory/"
    ],
    "links": [],
    "img": "slides/screen-18.webp",
    "text": "How does a model retrieve a fact? When asked which sport Jaromír Jágr plays, Llama 3.1 favors the same answer through different paths Jaromír Jágr Hockey Winter and Czech origins Hockey Direct association Indirect associations For 15 of the 18 facts, the correct answer still ranked first after the team disabled only the neurons that directly favored it. Adapted from Shone and Dunlap (2026), part 1, figure 5 and table D1. Model Llama-3.1-8B-Instruct."
  },
  {
    "num": 29,
    "title": "How does the model get from Dallas to Austin?",
    "notes": [
      "Notes",
      "Ask the class for the capital of the state that contains Dallas. The original prompt was in English. The signal for requesting a capital also contributes to the computation.",
      "The replacement model’s graph suggests a path through Texas and a more direct link from Dallas to Austin. This diagram highlights only the path under test.",
      "To find the group of features associated with California, the researchers used another sentence about Oakland. They then intervened while keeping the original Dallas sentence.",
      "The switch to Sacramento supports a causal role for the intermediate state in this example. Other paths remain possible and the result need not generalize to every question.",
      "Sources",
      "Lindsey et al. (2025). On the Biology of a Large Language Model. https://transformer-circuits.pub/2025/attribution-graphs/biology.html (Introductory Example: Multi-step Reasoning, Validation with Inhibition Experiments and Swapping Alternative Features)",
      "Ameisen et al. (2025). Circuit Tracing: Revealing Computational Graphs in Language Models. https://transformer-circuits.pub/2025/attribution-graphs/methods.html (replacement model and reconstruction errors)",
      "A Nova Ontologia da Inteligência Artificial (The New Ontology of AI), Gemini Notebook presentation supplied by the instructor, p. 6. Teaching inspiration."
    ],
    "links": [],
    "img": "slides/screen-19.webp",
    "text": "How does the model get from Dallas to Austin? Anthropic asked Claude 3.5 Haiku to complete a sentence about the capital of the state that Dallas is in Path suggested by the graph Dallas Texas + capital Austin Same sentence after an intervention Dallas California + capital Sacramento The team weakened the Texas signal and strengthened the California signal. The model answered Sacramento even though the sentence still mentioned Dallas. Lindsey et al. (2025), On the Biology of a Large Language Model, Multi-step Reasoning and Swapping Alternative Features. Simplified diagram."
  },
  {
    "num": 14,
    "title": "When does Claude start choosing a rhyme?",
    "notes": [
      "Notes",
      "The first line ends with “grab it.” At the line break the attribution graph points to candidates such as “rabbit” and “habit.” Suppressing features associated with “rabbit” changed the intervening words in a way consistent with “habit.” The diagram summarizes a hypothesis the authors tested through interventions.",
      "In a separate test with 25 randomly selected poems, the team boosted features related to “rabbit” or “green.” The line ended with the target word in 70% of interventions. This measures the success of steering and leaves spontaneous planning frequency open.",
      "Sources",
      "Anthropic, On the Biology of a Large Language Model, Planning in Poems, interventions at the newline token. https://transformer-circuits.pub/2025/attribution-graphs/biology.html"
    ],
    "links": [],
    "img": "slides/screen-20.webp",
    "text": "When does Claude start choosing a rhyme? In Claude 3.5 Haiku, researchers found signals for possible rhymes at the line break, before the model began the next line LINE ENDING grab it First line CANDIDATES rabbit or habit Possible rhymes LEAD-IN like a Before the rhyme FINAL RHYME rabbit Last word When the team reduced activity linked to “rabbit,” the model also changed the lead-in to set up a rhyme with “habit.” Adapted from Anthropic (2025), On the Biology of a Large Language Model, Planning in Poems."
  },
  {
    "num": 15,
    "title": "Can we steer the last word of a line?",
    "notes": [
      "Notes",
      "Distinguish the interventions. In the previous example, the researchers weakened the signal linked to “rabbit.” In this experiment they reinforced patterns linked to a word chosen in advance.",
      "The authors randomly selected 25 poems and reported the fraction of interventions that produced the desired final word. The passage gives no whole number of successful poems. Use interventions as the denominator.",
      "This provides causal evidence that the signals influence the ending. How often the model spontaneously plans a rhyme remains open.",
      "Sources",
      "Lindsey et al. (2025). On the Biology of a Large Language Model. Planning in Poems, intervention with “rabbit” and “green” on a random sample of 25 poems. https://transformer-circuits.pub/2025/attribution-graphs/biology.html"
    ],
    "links": [],
    "img": "slides/screen-21.webp",
    "text": "Can we steer the last word of a line? In a separate test, Anthropic randomly selected 25 poems and strengthened a signal linked to the target word in Claude 3.5 Haiku rabbit or green Stronger signal The team intervenes at the line break. 70% of interventions led the model to end the line with the chosen word. The test measures how often the intervention worked. How often Claude plans rhymes on its own remains an open question. Lindsey et al. (2025), On the Biology of a Large Language Model, Planning in Poems."
  },
  {
    "num": 16,
    "title": "How did OpenAI evaluate explanations of neurons?",
    "notes": [
      "Notes",
      "GPT-4 wrote and evaluated explanations for GPT-2 neurons. The score summarizes how well a description explained the activation pattern, especially in strongly activating passages. OpenAI reported that most explanations scored poorly.",
      "Goodfire uses a different model, evaluator and two-passage choice task. John illustrates how a poor description of the stimuli can coexist with a specific effect on the output.",
      "Sources",
      "OpenAI, Language models can explain neurons in language models, What we found and Limitations. https://openai.com/index/language-models-can-explain-neurons-in-language-models/",
      "Tigges et al., Detection and table 4. https://www.goodfire.com/research/neurons-as-an-interpretable-basis",
      "Shone and Dunlap, part 1, Polysemanticity and superposition. https://alignment.anthropic.com/2026/neuron-basis-theory/"
    ],
    "links": [],
    "img": "slides/screen-22.webp",
    "text": "How did OpenAI evaluate explanations of neurons? In 2023, GPT-4 wrote and evaluated descriptions of how GPT-2 neurons behave 307,200 GPT-2 neurons received an explanation. Over 1,000 neurons had explanations that scored at least 0.8. Most explanations scored poorly. OpenAI scores descriptions of activity patterns. Goodfire measures accuracy when choosing between two passages. The scales differ. OpenAI (2023), Language models can explain neurons in language models, What we found. Tigges et al. (2026), table 4."
  },
  {
    "num": 17,
    "title": "How can we find a pattern across neurons?",
    "notes": [
      "Notes",
      "A neuron belongs to the original model. A feature here is a unit in the representation the autoencoder learns. The encoder maps activations to a longer list of features, only a few of which activate at each position. The decoder tries to reproduce the input.",
      "Anthropic tested the opening of an entry about the bridge in several languages. OpenAI described GPT-4 features that were hard to interpret or responded in unexpected contexts.",
      "Sources",
      "Templeton et al., Scaling Monosemanticity, Scaling Dictionary Learning to Claude 3 Sonnet and analysis of feature 34M/31164353. https://transformer-circuits.pub/2024/scaling-monosemanticity/index.html",
      "OpenAI, Extracting Concepts from GPT-4, Our research progress and Limitations. https://openai.com/index/extracting-concepts-from-gpt-4/"
    ],
    "links": [],
    "img": "slides/screen-23.webp",
    "text": "How can we find a pattern across neurons? A sparse autoencoder learns to reconstruct a layer’s activity using only a few active features at a time Original activity Active features Reconstruction ANTHROPIC  /  CLAUDE 3 SONNET OPENAI  /  GPT-4 One feature responded to passages about the Golden Gate Bridge in several languages. The pattern persisted even as the words changed. The team extracted 16 million features. Many were still hard to interpret or appeared in unexpected contexts. Templeton et al. (2024), Scaling Monosemanticity, feature 34M/31164353. OpenAI (2024), Extracting Concepts from GPT-4."
  },
  {
    "num": 18,
    "title": "The same bridge in different languages",
    "notes": [
      "Notes",
      "Show the bridge and ask whether texts written in different scripts might trigger the same pattern. The team presented opening sentences about the bridge in several languages to Claude 3 Sonnet after removing parenthetical English text.",
      "In the published examples, feature 34M/31164353 had the highest mean activation. Similar bridges and other landmarks also elicited weaker responses. That qualifies how narrowly we should read the feature label.",
      "The picture identifies the common subject. The experiment used text. The team extracted the feature with the sparse autoencoder described on the previous slide.",
      "Sources",
      "Templeton et al. (2024). Scaling Monosemanticity. Multilingual examples of the Golden Gate Bridge feature, 34M/31164353, and activation specificity. https://transformer-circuits.pub/2024/scaling-monosemanticity/index.html",
      "Original illustration of the Golden Gate Bridge created with OpenAI’s image generator."
    ],
    "links": [],
    "img": "slides/screen-24.webp",
    "text": "The same bridge in different languages Anthropic compared activity in Claude 3 Sonnet as it read the opening sentence of encyclopedia entries about the Golden Gate Bridge TEXTS IN DIFFERENT LANGUAGES Chinese, Japanese, Korean, Russian, Vietnamese and Greek The same feature had the highest mean activation in every example shown. Similar bridges and other landmarks also produced weaker signals. Templeton et al. (2024), Scaling Monosemanticity, Golden Gate Bridge, feature 34M/31164353. The illustration depicts the subject of the texts."
  },
  {
    "num": 30,
    "title": "What does each method try to reconstruct?",
    "notes": [
      "Notes",
      "MLP stands for multilayer perceptron. The network alternates attention operations with MLP blocks. The diagram shows what each tool tries to reconstruct.",
      "A sparse autoencoder (SAE) reproduces its input. A per-layer transcoder (PLT) approximates the transformation performed by one MLP block.",
      "In a cross-layer transcoder (CLT), a feature reads the residual stream at one layer and can contribute to MLP outputs there and in later layers. Each output therefore receives contributions from the current and earlier layers.",
      "The graphs include reconstruction errors. Ask what we might miss if we treated the approximation as an exact copy of the network.",
      "Sources",
      "Templeton et al. (2024). Scaling Monosemanticity. https://transformer-circuits.pub/2024/scaling-monosemanticity/index.html (sparse autoencoder)",
      "Ameisen et al. (2025). Circuit Tracing: Revealing Computational Graphs in Language Models. https://transformer-circuits.pub/2025/attribution-graphs/methods.html (Cross-Layer Transcoders, decoder and reconstruction loss equations)",
      "Lindsey et al. (2025). On the Biology of a Large Language Model. https://transformer-circuits.pub/2025/attribution-graphs/biology.html (Multi-step Reasoning)",
      "A Nova Ontologia da Inteligência Artificial (The New Ontology of AI), Gemini Notebook presentation supplied by the instructor, pp. 6 and 11. Teaching inspiration."
    ],
    "links": [],
    "img": "slides/screen-25.webp",
    "text": "What does each method try to reconstruct? In each layer, a block called an MLP transforms the signals it receives Method Input signal What the method reconstructs Sparse autoencoder (SAE) Activity in one layer The activity of that same layer Per-layer transcoder (PLT) Input to one MLP block The output of that MLP block Cross-layer transcoder (CLT) Inputs to MLP blocks across several layers Outputs of multiple MLPs, using signals from the current and earlier layers The CLT helped trace the path from Dallas to Austin. Since the reconstruction is approximate, the team tested the hypothesis directly in Claude. Templeton et al. (2024), Scaling Monosemanticity. Ameisen et al. (2025), Circuit Tracing. Lindsey et al. (2025), On the Biology of a Large Language Model."
  },
  {
    "num": 21,
    "title": "What does it mean to make a network sparse?",
    "notes": [
      "Notes",
      "Goodfire applies the rule to each layer and token in Qwen3.6-35B-A3B. After applying router weights, the team ranked activations by absolute value and kept the strongest 320 of 4,096. Shared experts remained intact.",
      "Performance fell slightly on evaluations without reasoning traces. Reasoning tasks led to repetition. The researchers reported that further fine-tuning restored performance on the tests they described.",
      "OpenAI instead constrained how many weights could remain nonzero during training. At fixed model size, greater sparsity reduced capacity and made the networks easier to interpret on the tasks studied.",
      "Sources",
      "Tigges et al., Neurons as an Interpretable Basis, Sparsification by Activation Strength. https://www.goodfire.com/research/neurons-as-an-interpretable-basis",
      "OpenAI, Understanding neural networks through sparse circuits, A new approach, figure on capacity and interpretability. https://openai.com/index/understanding-neural-networks-through-sparse-circuits/"
    ],
    "links": [],
    "img": "slides/screen-26.webp",
    "text": "What does it mean to make a network sparse? Goodfire selected activations while running the model. OpenAI constrained connections during training GOODFIRE  /  ACTIVATIONS OPENAI  /  WEIGHTS 320 of 4,096 For each layer and token, the team kept the strongest activations from the selected experts. It left the shared module intact. Fewer connections The team trained networks with many weights set to zero. At a fixed model size, this made circuits easier to analyze and reduced performance. Goodfire’s selection led to repetition on reasoning tasks. Further training restored performance on the reported tests. Tigges et al. (2026), Sparsification by Activation Strength, Qwen3.6-35B-A3B. OpenAI (2025), Understanding neural networks through sparse circuits."
  },
  {
    "num": 22,
    "title": "How does a network learn to close quotation marks?",
    "notes": [
      "Notes",
      "The Python example shows how to break a task into operations. Separate channels register single and double quotes. Early neurons detect quotation marks and distinguish their type.",
      "Attention retrieves the opening quote type across the intervening text. The circuit predicts the closing quote in this specific task. The diagram omits individual channels to make the sequence easier to follow.",
      "Sources",
      "OpenAI, Understanding neural networks through sparse circuits, diagram of the closing quote circuit and description of its four operations. https://openai.com/index/understanding-neural-networks-through-sparse-circuits/"
    ],
    "links": [],
    "img": "slides/screen-27.webp",
    "text": "How does a network learn to close quotation marks? OpenAI isolated a circuit that predicts which quotation mark should close a Python string Opening 'hello The network records the opening quote. Attention single The circuit retrieves the type of quote that opened the string. Closing 'hello' The model predicts the matching quote. Researchers could trace the operations this simple task required. How well the method extends to more complex behavior remains an open question. Adapted from OpenAI (2025), Understanding neural networks through sparse circuits, single and double quotes in Python."
  },
  {
    "num": 19,
    "title": "How can we track a pattern across layers?",
    "notes": [
      "Notes",
      "Gemma Scope 2 provides tools for all layers of Gemma 3 models from 270 million to 27 billion parameters. An autoencoder describes a layer’s state. Transcoders help investigate how one state becomes another.",
      "The team highlights passages about scams and fraudulent emails. An association suggests a hypothesis we can test by intervening. The AtP* paper asks how efficiently we can approximate such tests and how often we might miss causal effects.",
      "Sources",
      "Google DeepMind, Gemma Scope 2, tools and Online scams and fraudulent emails figure. https://deepmind.google/blog/gemma-scope-2-helping-the-ai-safety-community-deepen-understanding-of-complex-language-model-behavior/",
      "Google DeepMind, AtP*, abstract on attribution and false negatives. https://deepmind.google/research/publications/68553/"
    ],
    "links": [],
    "img": "slides/screen-28.webp",
    "text": "How can we track a pattern across layers? Gemma Scope 2 covers Gemma 3 models ranging from 270 million to 27 billion parameters GEMMA SCOPE 2 AN EMAIL EXAMPLE Sparse autoencoders They identify patterns of activity in each layer. Transcoders They help trace how the model transforms those patterns over several steps. The team found a pattern linked to email scams. Phrases such as “Nigerian Prince” and “spot a scam” activated it. To test whether this pattern affects the answer, we can intervene and measure what changes. Google DeepMind (2025), Gemma Scope 2, Online scams and fraudulent emails figure. For causal testing, see the AtP* abstract."
  },
  {
    "num": 20,
    "title": "How can we tell if a signal affects the answer?",
    "notes": [
      "Notes",
      "Compare a quick estimate with a direct test. In activation patching, a researcher substitutes a signal from another run and measures how much the output changes. Testing every component in a large network is expensive.",
      "Google DeepMind tested a gradient approximation to select candidates. The team found two mechanisms that can hide real effects. AtP* reduces these errors and helps estimate the risk that relevant components remain outside the selection.",
      "The diagram describes AtP*. The Gemma Scope 2 scam example is a separate illustration. The authors do not report applying AtP* to that email.",
      "Sources",
      "Google DeepMind (2024). AtP*: Efficient and scalable methods for localizing LLM behaviour to components. Abstract and use of AtP as a prefilter. https://deepmind.google/research/publications/68553/"
    ],
    "links": [],
    "img": "slides/screen-29.webp",
    "text": "How can we tell if a signal affects the answer? Google DeepMind studied how to select components when testing each one costs too much Estimate An approximation ranks signals by their likely influence on the answer. Which should we test? Intervention A researcher replaces an activation with one from another run of the network. What changed? Verification The team measures the effect on the output and estimates the risk of missing relevant signals. What did we miss? An important component can look irrelevant in the initial estimate. The team developed AtP* to reduce these false negatives. Google DeepMind (2024), AtP*: Efficient and scalable methods for localizing LLM behaviour to components. Conceptual diagram."
  },
  {
    "num": 31,
    "title": "Which method detects harmful requests better?",
    "notes": [
      "Notes",
      "Is extracting sparse features worthwhile if our goal is to detect certain requests? Nanda and colleagues suggest comparing each method with a simple alternative on a measurable task.",
      "Smith and colleagues tested on new datasets and held-out wording variations. The counts reflect data augmentation. The team reports more stable results at layer 20 of Gemma 2 9B IT.",
      "The linear probe’s test area under the ROC curve approached 1. This measures how well the probe ranks the two classes across thresholds. It differs from percent correct. Adding features narrowed the gap with the linear probe.",
      "The labels describe requests and cannot establish a person’s private intent. In another study, Kantamneni and colleagues found occasional gains with SAEs but no consistent advantage for combinations that included them. The result concerns classification. Other SAE applications require their own tests.",
      "Sources",
      "Smith et al. (2025). Negative Results for SAEs On Downstream Tasks and Deprioritising SAE Research (GDM Mech Interp Team Progress Update #2). https://www.alignmentforum.org/posts/4uXCAJNuPKtKBsi28 (Using SAEs for OOD Probing, Probing and Results)",
      "Kantamneni et al. (2025). Are Sparse Autoencoders Useful? A Case Study in Sparse Probing. https://proceedings.mlr.press/v267/kantamneni25a.html (abstract, four evaluation settings)",
      "Nanda et al. (2025). A Pragmatic Vision for Interpretability. https://www.alignmentforum.org/posts/StENzDcD3kpfGJssR/a-pragmatic-vision-for-interpretability (Method Minimalism and Proxy Tasks)",
      "A Nova Ontologia da Inteligência Artificial (The New Ontology of AI), Gemini Notebook presentation supplied by the instructor, pp. 2, 5, 12 and 14. Teaching inspiration."
    ],
    "links": [],
    "img": "slides/screen-30.webp",
    "text": "Which method detects harmful requests better? Google DeepMind trained two kinds of classifiers on internal signals from Gemma 2 9B IT and tested them on new examples 4,046 training requests 1,014 validation requests 3,850 out-of-distribution test requests Linear classifier Classifier using SAE features It used the network’s activations directly and separated the two classes almost perfectly on the test set. It used a few features from the sparse autoencoder. Its performance generally fell more on new examples. The classifier distinguishes harmful requests from legitimate ones. How the model decides to respond is a separate question. Smith et al. (2025), Using SAEs for OOD Probing, data and results. Kantamneni et al. (ICML 2025) examined this question on other tasks."
  },
  {
    "num": 23,
    "title": "What can we conclude from each experiment?",
    "notes": [
      "Notes",
      "Read each row as an experimental question. The rows describe selected studies. Each lab works at several scales.",
      "OpenAI has also studied individual neurons. Anthropic has examined both neuronal contributions and circuits connecting representations.",
      "Sources",
      "Tigges et al., Neurons as an Interpretable Basis, table 4. https://www.goodfire.com/research/neurons-as-an-interpretable-basis",
      "Shone and Dunlap, part 1, figure 5. https://alignment.anthropic.com/2026/neuron-basis-theory/",
      "OpenAI, Understanding neural networks through sparse circuits, Python example. https://openai.com/index/understanding-neural-networks-through-sparse-circuits/",
      "Google DeepMind, Gemma Scope 2, scam example. https://deepmind.google/blog/gemma-scope-2-helping-the-ai-safety-community-deepen-understanding-of-complex-language-model-behavior/"
    ],
    "links": [],
    "img": "slides/screen-31.webp",
    "text": "What can we conclude from each experiment? The unit of analysis determines the scope of the evidence Group Research question Evidence Goodfire Can we predict when a neuron will activate? Accuracy depends on how we choose the comparison passage. Anthropic How does a network retrieve a fact? Several associations can support the same answer. OpenAI Can we isolate a circuit for a simple task? A circuit retrieves the opening quote and predicts the closing one. Google DeepMind How can we track a pattern across layers? Gemma Scope 2 helps researchers investigate patterns linked to scams in text. Based on Tigges et al. (2026), table 4. Shone and Dunlap (2026), figure 5. OpenAI (2025), Sparse Circuits. Google DeepMind (2025), Gemma Scope 2."
  },
  {
    "num": 36,
    "title": "When should we use the signal in an email filter?",
    "notes": [
      "Notes",
      "Return to the opening emails. Blocking a legitimate warning is a false positive. Missing a scam is a false negative. A filter that blocks everything can look excellent if we count only scams detected.",
      "Keep variants of the same campaign in the same data split. Set thresholds on validation data and reserve the final test set for comparing errors. This experimental filter requires access to activations.",
      "Gemma Scope 2 illustrates an association. Smith and colleagues studied harmful requests using a different model. Neither study measures how well this university filter works.",
      "To investigate what triggers the alert, plan interventions and controls on matched examples. A causal explanation and a useful prediction answer different questions.",
      "Sources",
      "Google DeepMind (2025). Gemma Scope 2. https://deepmind.google/blog/gemma-scope-2-helping-the-ai-safety-community-deepen-understanding-of-complex-language-model-behavior/ (scam example)",
      "Nanda et al. (2025). A Pragmatic Vision for Interpretability. https://www.alignmentforum.org/posts/StENzDcD3kpfGJssR/a-pragmatic-vision-for-interpretability (comparison with simple methods)",
      "Smith et al. (2025). Negative Results for SAEs On Downstream Tasks and Deprioritising SAE Research (GDM Mech Interp Team Progress Update #2). https://www.alignmentforum.org/posts/4uXCAJNuPKtKBsi28 (distribution shift)",
      "Kantamneni et al. (2025). Are Sparse Autoencoders Useful? A Case Study in Sparse Probing. https://proceedings.mlr.press/v267/kantamneni25a.html (classifier comparison)",
      "Lindsey et al. (2025). On the Biology of a Large Language Model. https://transformer-circuits.pub/2025/attribution-graphs/biology.html (validation through intervention)",
      "A Nova Ontologia da Inteligência Artificial (The New Ontology of AI), Gemini Notebook presentation supplied by the instructor, pp. 5, 12 and 14. Teaching inspiration."
    ],
    "links": [],
    "img": "slides/screen-32.webp",
    "text": "When should we use the signal in an email filter? The university wants to detect fraud attempts while letting security warnings through. Here is one way to test the filter Separate the cases Collect scams, warnings and ordinary emails. Set aside recent messages for testing. Do both classes mention scams? Compare the filters Test the current filter with and without the internal signal on the same messages. Does the signal add information? Count the errors Set the same limit on false alarms. Count how many scams each filter misses. Do fewer scams slip through? A useful signal must improve the filter on new messages. To explain why the network raised an alert, we still need to intervene on the signal. Proposed classroom exercise without measured results. Inspired by Google DeepMind (2025), Nanda et al. (2025), Smith et al. (2025) and Kantamneni et al. (2025)."
  },
  {
    "num": 24,
    "title": "Is the network simpler than it seemed?",
    "notes": [
      "Notes",
      "Distinguish the broad hypothesis in Cammarata’s essay from the specific findings of Tigges and colleagues. A network can combine many signals even when we can identify the stimuli that activate one unit.",
      "Shone and Dunlap explicitly compare their findings with Cammarata’s and agree about a predominant meaning for each sign of activation. They also identify exceptions. The 2022 toy model shows conditions under which superposition emerges. Its prevalence in real models remains open.",
      "Return to the cover. Predicting an association with “rabbit” is a local finding. To show how intervening on that signal alters a line of poetry, we need to trace the connections between several steps.",
      "Sources",
      "Cammarata, Neural Networks Are Already Clean, introduction and recursive generalization hypothesis. https://already-clean.goodfire.com/",
      "Shone and Dunlap, part 1, Polysemanticity and superposition and appendix B. https://alignment.anthropic.com/2026/neuron-basis-theory/",
      "Elhage et al., Toy Models of Superposition, demonstration on synthetic data. https://transformer-circuits.pub/2022/toy_model/index.html",
      "Anthropic, On the Biology of a Large Language Model, Planning in Poems. https://transformer-circuits.pub/2025/attribution-graphs/biology.html"
    ],
    "links": [],
    "img": "slides/screen-33.webp",
    "text": "Is the network simpler than it seemed? A neuron can play a clear role in a complex circuit. Where studies agree Cammarata and the researchers Shone and Dunlap agree that, for each sign of activation, many neurons favor one main concept. Open questions How often does superposition explain the range of stimuli a neuron responds to? How much of that range comes from learning successive associations? Interpretation of Cammarata (2026), Shone and Dunlap (2026), Elhage et al. (2022) and Anthropic (2025). See the speaker notes for references."
  },
  {
    "num": 37,
    "title": "Can an average produce a new point?",
    "notes": [
      "Notes",
      "Consider a single attention head at one position before the final projection and residual addition. The value vectors come from this context. Softmax assigns positive weights to valid positions with finite scores. Masked positions can have zero weight.",
      "The convex hull is the smallest convex set containing A, B and C. Compute x = 0.5 × 0 + 0.25 × 4 + 0.25 × 0 = 1 and y = 0.5 × 0 + 0.25 × 0 + 0.25 × 4 = 1. Inside the triangle x + y ≤ 4. For Q the sum is 6.",
      "The hull bounds the outputs. A trained head may reach only part of the region. A linear projection maps the hull to another hull. With an identity projection, adding the residual (2, 2) to P already gives Q before normalization.",
      "These are mathematical examples. The vertices do not stand for training documents or authors’ opinions.",
      "Sources",
      "Boyd and Vandenberghe. Convex Optimization, lecture 2, Convex Sets. https://web.stanford.edu/~boyd/cvxbook/bv_cvxslides.pdf#page=24",
      "Vaswani et al. (2017). Attention Is All You Need. https://papers.neurips.cc/paper/7181-attention-is-all-you-need.pdf",
      "Richter and Wattenhofer (2020). Normalized Attention Without Probability Cage. https://arxiv.org/abs/2005.09561"
    ],
    "links": [],
    "img": "slides/screen-34.webp",
    "text": "Can an average produce a new point? The convex hull is the set of all averages with nonnegative weights that sum to 1 A (0, 0) B (4, 0) C (0, 4) P (1, 1) Q (3, 3) One attention head with softmax Consider three value vectors, A, B and C. The head combines them using weights that depend on the context. P = 0.50 A + 0.25 B + 0.25 C Point P lies inside the triangle and differs from all three vertices. Point Q lies outside the triangle. No such average of these three vectors can produce Q. Other operations in the network can change this limit. Numerical example for this lesson. Boyd and Vandenberghe, Convex Sets. Vaswani et al. (2017), equation 1. Richter and Wattenhofer (2020)."
  },
  {
    "num": 38,
    "title": "Does the output tell us which signals mattered most?",
    "notes": [
      "Notes",
      "Add the weights on B and C and multiply by two for the horizontal coordinate. Add the weights on C and D and multiply by two for the vertical coordinate. Each sum is 0.50 in both examples.",
      "Multiple combinations work because the square’s four vertices are affinely dependent. The three vertices of the previous triangle were affinely independent, giving unique weights for P.",
      "The demonstration fixes the vectors and varies the weights. These are illustrative distributions. Even if we record the actual weights, we need further tests to determine how a signal affects the final result.",
      "Sources",
      "Boyd and Vandenberghe. Convex Optimization, lecture 2, Convex Sets. https://web.stanford.edu/~boyd/cvxbook/bv_cvxslides.pdf#page=24",
      "Vaswani et al. (2017). Attention Is All You Need. https://papers.neurips.cc/paper/7181-attention-is-all-you-need.pdf",
      "Ameisen et al. (2025). Circuit Tracing: Revealing Computational Graphs in Language Models. https://transformer-circuits.pub/2025/attribution-graphs/methods.html"
    ],
    "links": [],
    "img": "slides/screen-35.webp",
    "text": "Does the output tell us which signals mattered most? Four vectors now form a square. Different distributions of attention can produce the same center point Equal weights A  25% B  25% C  25% D  25% (1, 1) More weight on A and C A  40% B  10% C  40% D  10% (1, 1) Both sets of weights give (1, 1). The output alone cannot tell us the weights. How could we find out which path the network took? Classroom example with A = (0, 0), B = (2, 0), C = (2, 2) and D = (0, 2). Boyd and Vandenberghe define convex combinations."
  },
  {
    "num": 39,
    "title": "What can geometry tell us about creativity?",
    "notes": [
      "Notes",
      "Nearby vectors need not express similar ideas to a reader. The convex hull describes averages of values. Superposition concerns the geometry of representations. Recursive generalization is a hypothesis about learning.",
      "Revisit the pentagon from Elhage and colleagues. We can draw a convex hull around the five tips. Superposition concerns the use of two shared dimensions for five features. The outline alone cannot explain it.",
      "The studies do not establish that any one of these mechanisms accounts for creativity. A vector that differs from every vertex may recur in many examples and express a commonplace idea.",
      "Sources",
      "Vaswani et al. (2017). Attention Is All You Need. https://papers.neurips.cc/paper/7181-attention-is-all-you-need.pdf",
      "Elhage et al. (2022). Toy Models of Superposition. https://transformer-circuits.pub/2022/toy_model/index.html",
      "Cammarata (2026). Neural Networks Are Already Clean. https://already-clean.goodfire.com/",
      "Boden (1998). Creativity and Artificial Intelligence. https://doi.org/10.1016/S0004-3702(98)00055-1"
    ],
    "links": [],
    "img": "slides/screen-36.webp",
    "text": "What can geometry tell us about creativity? Combining familiar points can produce a new point. To see what that means for AI, we need to distinguish three processes Convex combination How do we mix signals now? An attention head averages value vectors available in the current context. Superposition How do we represent many features? Features can share dimensions. Their coefficients need not sum to 1. Recursive generalization How do new associations arise? Cammarata proposes that successive links broaden a neuron’s response during training. The model mixes signals as it runs. Goodfire’s hypothesis asks how training formed some of the associations the model can draw on. Based on Vaswani et al. (2017), Elhage et al. (2022), Cammarata (2026) and Boden (1998)."
  },
  {
    "num": 40,
    "title": "When does a combination become a useful idea?",
    "notes": [
      "Notes",
      "This analogy uses satellite observations, rainfall and management as evidence. They have no literal correspondence with the three triangle vectors. The example describes a proposal for class discussion rather than an observed model output.",
      "Boden distinguishes generating new combinations of familiar ideas from assessing their value. Would this proposal be new to the researcher or to the field? That depends on prior knowledge and the literature.",
      "Give both approaches the same field budget and decide in advance what the team will check. Slow recovery alone cannot establish the cause of a decline.",
      "To connect this case to the lab strategies, look for components sensitive to each clue. Test what happens when you remove a clue. Compare models that are easier to examine and evaluate decisions in held-out areas.",
      "Sources",
      "Boden (1998). Creativity and Artificial Intelligence. https://doi.org/10.1016/S0004-3702(98)00055-1",
      "Nanda et al. (2025). A Pragmatic Vision for Interpretability. https://www.alignmentforum.org/posts/StENzDcD3kpfGJssR/a-pragmatic-vision-for-interpretability"
    ],
    "links": [],
    "img": "slides/screen-37.webp",
    "text": "When does a combination become a useful idea? A researcher in Brazil’s Cerrado sees a drop in a pasture vegetation index. Which areas should the field team visit first? Satellite When did vegetation vigor decline? + Rainfall Did the drop coincide with a dry spell? + Management Did cattle enter or leave the paddock then? A proposal to test Compare paddocks with similar rainfall and management. After the rains return, prioritize the paddocks that take longest to recover. The proposal combines three perspectives. To judge its value, compare what field visits reveal with what the vegetation index alone would have led you to find. Hypothetical classroom example inspired by Boden’s combinational creativity (1998). The proposal still needs a field test."
  },
  {
    "num": 25,
    "title": "Goodfire and Anthropic references",
    "notes": [
      "Notes",
      "Return to the opening question by reading Cammarata’s essay alongside the section on polysemanticity by Shone and Dunlap. Check the chart against table 4 of Tigges and colleagues.",
      "Sources",
      "Cammarata (2026). Neural Networks Are Already Clean. https://already-clean.goodfire.com/",
      "Tigges et al. (2026). Neurons as an Interpretable Basis. https://www.goodfire.com/research/neurons-as-an-interpretable-basis",
      "Elhage et al. (2022). Toy Models of Superposition. https://transformer-circuits.pub/2022/toy_model/index.html",
      "Templeton et al. (2024). Scaling Monosemanticity: Extracting Interpretable Features from Claude 3 Sonnet. https://transformer-circuits.pub/2024/scaling-monosemanticity/index.html",
      "Lindsey et al. (2025). On the Biology of a Large Language Model. https://transformer-circuits.pub/2025/attribution-graphs/biology.html",
      "Shone and Dunlap (2026). Returning to the neuron basis for interpretability, part 1: Answering three objections. https://alignment.anthropic.com/2026/neuron-basis-theory/"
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
    "text": "Goodfire and Anthropic references Select a green title to open the original publication Cammarata (2026) Neural Networks Are Already Clean Tigges et al. (2026) Neurons as an Interpretable Basis Elhage et al. (2022) Toy Models of Superposition Templeton et al. (2024) Scaling Monosemanticity: Extracting Interpretable Features from Claude 3 Sonnet Lindsey et al. (2025) On the Biology of a Large Language Model Shone and Dunlap (2026) Returning to the neuron basis for interpretability, part 1: Answering three objections The speaker notes identify the sections, figures and tables behind the results and diagrams."
  },
  {
    "num": 26,
    "title": "OpenAI and Google DeepMind references",
    "notes": [
      "Notes",
      "Compare OpenAI’s sparse circuits study with the Gemma Scope 2 release. One team changed training. The other published tools for studying trained models.",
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
    "text": "OpenAI and Google DeepMind references Select a green title to open the original publication OpenAI (2023) Language models can explain neurons in language models OpenAI (2024) Extracting Concepts from GPT-4 OpenAI (2025) Understanding neural networks through sparse circuits Google DeepMind (2024) AtP*: Efficient and scalable methods for localizing LLM behaviour to components Google DeepMind (2025) Gemma Scope 2: Helping the AI Safety Community Deepen Understanding of Complex Language Model Behavior The cover, the bridge and the illustration of “charge” use original AI-generated artwork. The diagrams cite their sources."
  },
  {
    "num": 32,
    "title": "References on concepts and methods",
    "notes": [
      "Notes",
      "Ameisen and colleagues describe circuit tracing. Lindsey and colleagues present the Dallas case on the Anthropic reading list.",
      "Nanda and colleagues propose a research strategy. Smith and colleagues published a Google DeepMind progress report. Kantamneni and colleagues published a paper in the ICML proceedings.",
      "The instructor’s material helped organize the questions and compare methods. The lesson distinguishes conceptual interpretations from measured results.",
      "Sources",
      "Premack and Woodruff (1978). Does the chimpanzee have a theory of mind? https://www.cambridge.org/core/journals/behavioral-and-brain-sciences/article/does-the-chimpanzee-have-a-theory-of-mind/1E96B02CD9850016B7C93BC6D2FEF1D0 (definition in the abstract)",
      "Ameisen et al. (2025). Circuit Tracing: Revealing Computational Graphs in Language Models. https://transformer-circuits.pub/2025/attribution-graphs/methods.html",
      "Nanda et al. (2025). A Pragmatic Vision for Interpretability. https://www.alignmentforum.org/posts/StENzDcD3kpfGJssR/a-pragmatic-vision-for-interpretability",
      "Smith et al. (2025). Negative Results for SAEs On Downstream Tasks and Deprioritising SAE Research (GDM Mech Interp Team Progress Update #2). https://www.alignmentforum.org/posts/4uXCAJNuPKtKBsi28",
      "Kantamneni et al. (2025). Are Sparse Autoencoders Useful? A Case Study in Sparse Probing. https://proceedings.mlr.press/v267/kantamneni25a.html",
      "A Nova Ontologia da Inteligência Artificial (The New Ontology of AI), Gemini Notebook presentation supplied by the instructor, pp. 1 to 14. Teaching inspiration."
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
    "text": "References on concepts and methods Select a green title to open the original publication Premack and Woodruff (1978) Does the chimpanzee have a theory of mind? Ameisen et al. (2025) Circuit Tracing: Revealing Computational Graphs in Language Models Nanda et al. (2025) A Pragmatic Vision for Interpretability Smith et al. (2025) Negative Results for SAEs On Downstream Tasks and Deprioritising SAE Research (GDM Mech Interp Team Progress Update #2) Kantamneni et al. (2025) Are Sparse Autoencoders Useful? A Case Study in Sparse Probing Teaching material A Nova Ontologia da Inteligência Artificial, a Gemini Notebook presentation supplied by the instructor. The notes identify the pages that inspired the diagrams and the sources of the experimental results."
  },
  {
    "num": 41,
    "title": "References on geometry and creativity",
    "notes": [
      "Notes",
      "Boyd and Vandenberghe define the convex hull. Vaswani and colleagues present softmax attention in equation 1 and multi-head attention in equation 2. Richter and Wattenhofer explicitly discuss the geometric constraint.",
      "Boden describes three ways of generating ideas. The Cerrado example illustrates only the combination of familiar ideas. This conceptual reference leaves open how a particular model might implement creativity.",
      "Sources",
      "Boyd and Vandenberghe. Convex Optimization, lecture 2, Convex Sets. https://web.stanford.edu/~boyd/cvxbook/bv_cvxslides.pdf#page=24",
      "Vaswani et al. (2017). Attention Is All You Need. https://papers.neurips.cc/paper/7181-attention-is-all-you-need.pdf",
      "Richter and Wattenhofer (2020). Normalized Attention Without Probability Cage. https://arxiv.org/abs/2005.09561",
      "Boden (1998). Creativity and Artificial Intelligence. https://doi.org/10.1016/S0004-3702(98)00055-1"
    ],
    "links": [
      [
        "Convex Optimization, lecture 2, Convex Sets",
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
    "text": "References on geometry and creativity Select a green title for the mathematics of convex sets, attention or creativity Boyd and Vandenberghe Convex Optimization, lecture 2, Convex Sets Vaswani et al. (2017) Attention Is All You Need Richter and Wattenhofer (2020) Normalized Attention Without Probability Cage Boden (1998) Creativity and Artificial Intelligence The vectors, weight distributions and field exercise are teaching examples for this presentation."
  }
];
