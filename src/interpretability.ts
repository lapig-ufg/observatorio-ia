// Ordem das referências nos slides 25 e 26. Títulos vêm do catálogo no idioma da ficha.
export const presentationId = "apresentacao-interpretabilidade-redes-neurais";
export const labs = ["Goodfire", "Anthropic", "OpenAI", "Google DeepMind"] as const;
export type Lab = typeof labs[number];

export const references: { id: string; lab: Lab }[] = [
  { id: "documento-goodfire-neural-networks-are-already-clean", lab: "Goodfire" },
  { id: "paper-goodfire-neurons-interpretable-basis", lab: "Goodfire" },
  { id: "paper-toy-models-superposition", lab: "Anthropic" },
  { id: "paper-scaling-monosemanticity", lab: "Anthropic" },
  { id: "paper-biology-large-language-model", lab: "Anthropic" },
  { id: "paper-anthropic-neuron-basis", lab: "Anthropic" },
  { id: "documento-openai-explaining-neurons", lab: "OpenAI" },
  { id: "documento-openai-extracting-concepts-gpt-4", lab: "OpenAI" },
  { id: "documento-openai-sparse-circuits", lab: "OpenAI" },
  { id: "paper-atp-2403-00745", lab: "Google DeepMind" },
  { id: "documento-deepmind-gemma-scope-2", lab: "Google DeepMind" },
];

export const isPresentationSource = (id: string) => references.some(ref => ref.id === id);

// A edição de Ensino amplia as 11 fontes do PPTX original, sem alterar seu mapa.
export const lessonSources = [
  ...references.map(ref => ref.id),
  "paper-premack-woodruff-1978",
  "paper-anthropic-circuit-tracing",
  "documento-nanda-pragmatic-interpretability",
  "documento-deepmind-sae-probing",
  "paper-icml-kantamneni-2025",
  "apresentacao-boyd-vandenberghe-convex-sets",
  "paper-attention-is-all-you-need",
  "paper-arxiv-2005-09561",
  "paper-boden-creativity-ai-1998",
];
export const isLessonSource = (id: string) => lessonSources.includes(id);
