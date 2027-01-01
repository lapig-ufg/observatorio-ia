import { PortalHome } from "./PortalHome";
import { smoothScrollIntoView } from "./scrollTo";
import { PortalFooter } from "./PortalFooter";
import { EcosystemPage } from "./EcosystemPage";
import {
  CheckCircle2,
  ChevronDown,
  Clock3,
  FileText,
  LoaderCircle,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { loadCatalog, type Article, type ArticleType, type CatalogLoadResult, type Initiative } from "./catalog";
import { fallbackInitiatives } from "./initiativeSnapshot";
import { trackEvent, trackPageView } from "./analytics";
import { DailyNewsPage } from "./DailyNewsPage";
import { PortalCollections } from "./PortalDiscovery";
import { TopicRadar } from "./TopicRadar";
import { addedInWindow, radarDateWindow } from "./radarPeriod";
import { PortalNavigation } from "./PortalNavigation";
import { canonicalPortalHash, portalPage, combineInitiatives } from "./portalStructure";
import { AboutPage } from "./AboutPage";
import { useNewsSummary } from "./PressSummary";
import { defaultCatalogView } from "./discoverySelection";
import { catalogDate, newestFirst } from "./catalogOrdering";
import { catalogSearchMatcher } from "./catalogSearch";
import { useKeywordSelection } from "./useKeywordSelection";
import { isPublicResearchPaper, paperResearchArea, paperResearchAreas } from "./paperResearch";
import { ArticleDetail, CatalogCard, useCatalogExperience } from "./CatalogExperience";
import { MediumReadingsPage } from "./MediumReadingsPage";
import { PanoramaPage } from "./panorama/PanoramaPage";
import { PoliticasIAPage } from "./levantamentos/PoliticasIAPage";
import { IAPropriaPage } from "./levantamentos/IAPropriaPage";
import { skipToContent, usePageNavigation } from "./usePageNavigation";
import { catalogThemeOptions, readingTopic } from "./readingTopics";

const typeLabels: Record<"todos" | ArticleType, string> = {
  todos: "Todos",
  medium: "Leituras em IA",
  documento: "Documentos gerais",
  "link-video": "Links e vídeos",
  audio: "Áudios",
  noticia: "Jornais e notícias",
  paper: "IA na pesquisa científica",
  apresentacao: "Apresentações",
  entrevista: "Entrevistas",
};

// Notícias têm página editorial própria em “IA como notícia diária”. Os registros
// permanecem na fonte, mas não fazem parte do catálogo público geral.
const categoryTypes: ArticleType[] = ["medium", "documento", "link-video", "audio", "entrevista", "paper", "apresentacao"];
const catalogFilterTypes: Array<"todos" | ArticleType> = ["todos", ...categoryTypes];

const pageTitles: Record<string, string> = {
  ecosystem: "Ecossistema UFG", "daily-news": "IA como notícia diária", readings: "Leituras em IA",
  panorama: "Panorama da IA generativa", catalog: "Acervo", about: "Sobre", survey: "Políticas de IA na publicação científica", "survey-ia": "Quanto custa uma IA própria na universidade",
};
const pageFromHash = () => portalPage(window.location.hash);
const ecosystemFeaturedInitiatives: Initiative[] = [
  {
    id: "pos-graduacao-sistemas-agentes-inteligentes",
    acronym: "PÓS-AGENTES",
    name: "Especialização Lato Sensu — Pós-Graduação em Sistemas e Agentes Inteligentes",
    summary: "Formação da UFG voltada à construção de sistemas com agentes inteligentes. Realizada on-line aos sábados, articula 11 disciplinas e TCC.",
    areas: ["Agentes inteligentes", "Sistemas de IA", "Formação on-line", "11 disciplinas + TCC"],
    url: "https://agentes.inf.ufg.br/index.html",
    sourceUrl: "https://agentes.inf.ufg.br/index.html",
    color: "azul",
    order: -1,
    actionLabel: "Conhecer curso",
    // O serviço de favicons retorna 404 para este curso; o ícone padrão já o representa.
    useFavicon: false,
  },
  {
    id: "curso-do-chat-ao-agente",
    acronym: "CHAT→AGENTE",
    name: "Do chat ao agente: IA trabalhando no seu computador",
    summary: "Curso prático do Observatório UFG-IA para quem já usa chat de IA e quer deixá-la trabalhar nos próprios arquivos, com segurança e conferindo o resultado. Usa só ferramentas gratuitas.",
    areas: ["Curso prático", "Agentes de IA", "Ferramentas gratuitas", "Sem programação"],
    url: "https://lapig-ufg.github.io/observatorio-ia/do-chat-ao-agente/",
    sourceUrl: "https://lapig-ufg.github.io/observatorio-ia/do-chat-ao-agente/",
    color: "verde",
    order: -1,
    actionLabel: "Conhecer curso",
    useFavicon: false,
  },
];

const featuredHistory = [
  {
    "date": "3 a 9 de janeiro de 2027",
    "source": "Carlos Hiroshi Usirono · Estadão · análise do Observatório UFG-IA",
    "title": "Quem ganha mais produtividade com a IA?",
    "summary": "A edição confronta o relato de Usirono com cinco estudos sobre produtividade, experiência e domínio da tarefa.",
    "links": [
      { "label": "Ler o artigo no Estadão", "href": "https://www.estadao.com.br/opiniao/espaco-aberto/como-a-ia-devolveu-vantagem-aos-experientes/" },
      { "label": "Ver a ficha no acervo", "href": "https://lapig-ufg.github.io/observatorio-ia/?item=documento-estadao-usirono-ia-experientes-20261221#item" }
    ],
    "eventLabel": "usirono-produtividade-20270103"
  },
  {
    "date": "27 de dezembro de 2026 a 2 de janeiro de 2027",
    "source": "Anthropic · curadoria do Observatório UFG-IA",
    "title": "Claude, segurança e pesquisa independente",
    "summary": "A edição examina as salvaguardas da Anthropic para pesquisa de pré-treinamento e suas implicações para a replicação e o escrutínio independente.",
    "links": [
      { "label": "Ler o comunicado (em inglês)", "href": "https://www.anthropic.com/news/expanding-safeguards-ai-research" },
      { "label": "Ler a Constituição do Claude (em inglês)", "href": "https://www.anthropic.com/constitution" },
      { "label": "Assistir ao episódio do AI:AM (em inglês)", "href": "https://www.youtube.com/watch?v=iPmKODJXwbY" },
      { "label": "Ver a avaliação da METR (em inglês)", "href": "https://metr.org/blog/2026-11-05-anthropic-ai-rd-acceleration-assessment/" },
      { "label": "Ver a ficha no acervo", "href": "https://lapig-ufg.github.io/observatorio-ia/?item=documento-anthropic-salvaguardas-pesquisa-ia-20261218#item" }
    ],
    "eventLabel": "anthropic-salvaguardas-20261227"
  },
  {
    "date": "20 a 26 de dezembro de 2026",
    "source": "Mário Barroso · The Nature Conservancy (TNC Brasil)",
    "title": "Guia de campo para usar LLMs no trabalho analítico",
    "summary": "O guia combina exemplos de conservação e análise espacial com práticas de verificação, documentação e proteção de dados. A edição aproxima essas práticas da Portaria CAPES nº 494.",
    "links": [
      { "label": "Ler o guia de Mário Barroso", "href": "https://barroso2501.github.io/guia-llm-conservacao/" },
      { "label": "Ler a Portaria CAPES nº 494 (PDF)", "href": "https://www.gov.br/capes/pt-br/centrais-de-conteudo/documentos/portaria-ia-capes.pdf/@@display-file/file" }
    ],
    "eventLabel": "guia-llms-20261220"
  },
  {
    "date": "6 a 19 de dezembro de 2026",
    "source": "Laerte Guimarães Ferreira · Observatório UFG-IA",
    "title": "Retrospectiva IA 2026",
    "summary": "O ensaio acompanha como agentes e modelos de pesos abertos repercutiram na pesquisa, na educação, no trabalho e nas disputas por segurança, soberania e infraestrutura.",
    "links": [
      { "label": "Ler a retrospectiva (PDF)", "href": "https://drive.google.com/file/d/1aoCpePe2_taST5z83PEbUaegnBjRTC5S/view" },
      { "label": "Explorar os gráficos do Panorama", "href": "https://lapig-ufg.github.io/observatorio-ia/#panorama?retrospectiva" },
      { "label": "Ver a apresentação (12 slides)", "href": "https://drive.google.com/file/d/1LOfr_rFcIDjp9yyQLBhRFiw5Ot1bC0FG/view" },
      { "label": "Ouvir o podcast (17 min)", "href": "https://drive.google.com/file/d/1zWtY4ZLJPxaRMn3SKddFDcq47EkMIM8O/view" }
    ],
    "eventLabel": "retrospectiva-ia-20261206"
  },
  {
    "date": "28 de novembro a 5 de dezembro de 2026",
    "source": "CNPq e Conselho Nacional de Educação · curadoria do Observatório UFG-IA",
    "title": "IA na pesquisa e no ensino",
    "summary": "A edição aproxima a Portaria CNPq nº 3.004/2026 das diretrizes do CNE para a educação pelo princípio da responsabilidade humana. Reúne os textos oficiais, uma apresentação, um artigo de opinião da Eos e um podcast.",
    "links": [
      { "label": "Ler a portaria no DOU (PDF)", "href": "https://pesquisa.in.gov.br/imprensa/servlet/INPDFViewer?jornal=600&pagina=1&data=18/11/2026&captchafield=firstAccess" },
      { "label": "PDF da portaria no Drive", "href": "https://drive.google.com/file/d/1LWnSH0xonnHMDB1-XuGaspggNciwu1C4/view" },
      { "label": "Ver a apresentação (PDF)", "href": "https://drive.google.com/file/d/1QIekZMgybBVzZkaYGpQY4ZdkIsSuw-ud/view" },
      { "label": "Ler a resolução no MEC Normas", "href": "https://mecnormas.mec.gov.br/pesquisa/detalhar/15979" },
      { "label": "Ver a síntese do Observatório", "href": "https://lapig-ufg.github.io/observatorio-ia/?item=documento-cne-cp-parecer-15-2026#item" },
      { "label": "Ler na Eos (em inglês)", "href": "https://eos.org/opinions/seven-ways-to-use-llms-in-the-earth-and-space-sciences/" },
      { "label": "Ouvir o podcast (24 min)", "href": "https://drive.google.com/file/d/1IFDhg_KEOEeP2UK0twbCASNxUgGT1Wik/view" }
    ],
    "eventLabel": "ia-pesquisa-ensino-cnpq-20261128"
  },
  {
    "date": "20 a 28 de novembro de 2026",
    "source": "Conselho Nacional de Educação · curadoria do Observatório UFG-IA",
    "title": "IA na educação brasileira",
    "summary": "A Resolução CNE/CP nº 1/2026 define regras por etapa, protege os dados dos estudantes e preserva a responsabilidade pedagógica humana. A edição reúne a norma, uma síntese, uma apresentação e o podcast.",
    "links": [
      { "label": "Ler a resolução no DOU", "href": "https://www.in.gov.br/web/dou/-/resolucao-cne/cp-n-1-de-11-de-novembro-de-2026-744136563" },
      { "label": "Ler no MEC Normas", "href": "https://mecnormas.mec.gov.br/pesquisa/detalhar/15979" },
      { "label": "Ver a síntese e o parecer", "href": "https://lapig-ufg.github.io/observatorio-ia/?item=documento-cne-cp-parecer-15-2026#item" },
      { "label": "Ver a apresentação (PDF)", "href": "https://drive.google.com/file/d/1fnq7F2oIsrEtgSSmKknfFpWA80D3Udpo/view" },
      { "label": "Ouvir o episódio (12 min)", "href": "https://drive.google.com/file/d/1tbsRLBdu299Yv8lXj0ytUO7dIyCwP4Nk/view" }
    ],
    "eventLabel": "ia-educacao-brasileira-20261120"
  },
  {
    "date": "15 a 20 de novembro de 2026",
    "source": "Curso prático do Observatório UFG-IA",
    "title": "Do chat ao agente",
    "summary": "Curso de oito horas, em dois encontros, para usar IA com documentos, planilhas e fotos. Da conversa no navegador à prática com arquivos no computador, com conferência dos resultados em cada etapa.",
    "links": [
      { "label": "Acessar o curso", "href": "https://lapig-ufg.github.io/observatorio-ia/do-chat-ao-agente/" },
      { "label": "Abrir a aula", "href": "https://lapig-ufg.github.io/observatorio-ia/do-chat-ao-agente/aula.html" },
      { "label": "Praticar no navegador", "href": "https://lapig-ufg.github.io/observatorio-ia/do-chat-ao-agente/pratica.html" },
      { "label": "Praticar no computador", "href": "https://lapig-ufg.github.io/observatorio-ia/do-chat-ao-agente/pratica-3.html" }
    ],
    "eventLabel": "do-chat-ao-agente-20261115"
  },
  {
    "date": "8 a 14 de novembro de 2026",
    "source": "Nathan Benaich / Air Street Capital · curadoria do Observatório UFG-IA",
    "title": "State of AI Report 2026",
    "summary": "Panorama anual da IA, de pesquisa e indústria a regulação, segurança e previsões. O relatório reúne 244 lâminas e o Explorador Web reorganiza o conteúdo em nove capítulos. O podcast em português destaca a infraestrutura física da IA.",
    "links": [
      {
        "label": "Relatório completo · 244 lâminas",
        "href": "https://www.stateof.ai/State-of-AI-Report-2026.pdf"
      },
      {
        "label": "Explore the 2026 report",
        "href": "https://www.stateof.ai/2026-explore/"
      },
      {
        "label": "O gargalo da IA é físico · podcast em português",
        "href": "https://drive.google.com/file/d/1t6HZOeQTxRr_Jp6CIVfmQUJPDdZaiY-K/view"
      }
    ],
    "eventLabel": "state-of-ai-20261108"
  },
  {
    "date": "1 a 7 de novembro de 2026",
    "source": "Observatório UFG-IA · aula interativa e levantamento",
    "title": "Do neurônio ao campus: entender para decidir",
    "summary": "Uma rede pequena e treinável torna visível o aprendizado, da passagem direta à atualização dos pesos. O levantamento compara estimativas de operação de IA própria no campus com a contratação por uso.",
    "links": [
      {
        "label": "Explorar a rede neural",
        "href": "https://lapig-ufg.github.io/observatorio-ia/por-dentro-da-ia/redes-neurais/"
      },
      {
        "label": "Quanto custa uma IA própria?",
        "href": "https://lapig-ufg.github.io/observatorio-ia/#levantamentos/ia-propria"
      }
    ],
    "eventLabel": "do-neuronio-ao-campus-20261101"
  },
  {
    "date": "25 a 31 de outubro de 2026",
    "source": "Leão XIV / Santa Sé · curadoria do Observatório UFG-IA",
    "title": "Magnifica Humanitas: a dignidade humana na era da IA",
    "summary": "Encíclica sobre dignidade humana, discernimento ético, acesso desigual à IA e responsabilidade. Texto original da Santa Sé, podcast complementar e apresentação; a gravura editorial aborda o risco de ampliar desigualdades.",
    "links": [
      {
        "label": "Encíclica original (PDF)",
        "href": "https://drive.google.com/file/d/185ViyhuZnuPq3rQPnsGMAGsxhpJH0-Ws/view"
      },
      {
        "label": "Texto oficial em português",
        "href": "https://www.vatican.va/content/leo-xiv/pt/encyclicals/documents/20260515-magnifica-humanitas.html"
      },
      {
        "label": "Texto oficial em inglês",
        "href": "https://www.vatican.va/content/leo-xiv/en/encyclicals/documents/20260515-magnifica-humanitas.html"
      },
      {
        "label": "Ouvir podcast",
        "href": "https://drive.google.com/file/d/1iHJIoj-6ywqf7uh8DGKd8M29nFEg2GFK/view"
      },
      {
        "label": "Ver apresentação",
        "href": "https://drive.google.com/file/d/1SnHeGl1MMMoj-K5EVSdMMyvf6NxRcEVt/view"
      }
    ],
    "eventLabel": "magnifica-humanitas-20261025"
  },
  {
    "date": "18 a 24 de outubro de 2026",
    "source": "Curadoria do Observatório UFG-IA",
    "title": "IA na publicação científica: regras diversas, responsabilidade humana",
    "summary": "Levantamento de 149 registros de políticas e diretrizes, dossiê final, podcast e apresentação sobre autoria, declaração, confidencialidade e responsabilidade. A apresentação conserva indicadores anteriores: consulte a base vigente e o dossiê para verificar os números.",
    "links": [
      {
        "label": "Explorar o levantamento",
        "href": "#levantamentos/politicas-ia"
      },
      {
        "label": "Dossiê final (DOCX)",
        "href": "https://drive.google.com/file/d/180BdIVjxxTz5s9gLMt36JAg8AS98yikV/view"
      },
      {
        "label": "Ouvir o podcast",
        "href": "https://drive.google.com/file/d/1WIHOYWwecUKKJScm4CiileJJz18qVNe9/view"
      },
      {
        "label": "Ver apresentação (PDF)",
        "href": "https://drive.google.com/file/d/1-db96LJfCQAyWV8c_frRAtkeulupacHg/view"
      }
    ],
    "eventLabel": "politicas-ia-publicacao-cientifica-20261018"
  },
  {
    date: "11 a 17 de outubro de 2026",
    source: "Curadoria do Observatório UFG-IA",
    title: "Assinaturas invisíveis: até onde resistem as marcas d’água da IA?",
    summary: "Podcast, apresentação e vídeo sobre proveniência e limites das marcas d’água: detecção estatística não equivale a prova absoluta de autoria; reescrita e outras transformações podem degradar o sinal.",
    links: [
      { label: "Ouvir o podcast", href: "https://drive.google.com/file/d/1L1ChcDaz6ves1ddobAzVgPyBmYIgwi7x/view" },
      { label: "Ver LLM Watermark", href: "https://drive.google.com/file/d/1BwCAoazLO6euEso_W63046oPTuTFsIc9/view" },
      { label: "Vídeo Google DeepMind", href: "https://www.youtube.com/watch?v=HIUzrxQxTtw" },
    ],
    eventLabel: "watermarking-proveniencia-limites",
  },
  {
    date: "4 a 10 de outubro de 2026",
    source: "Curadoria do Observatório UFG-IA",
    title: "Da intuição ao J-Space: padrões, linguagem e reflexão",
    summary: "Duas leituras e um podcast aproximam reconhecimento implícito de padrões, seleção de representações e verificação deliberada, sem confundir analogia funcional com consciência.",
    links: [
      { label: "Intuition and AI", href: "https://semiengineering.com/intuition-and-ai/" },
      { label: "Estudo do J-Space", href: "https://transformer-circuits.pub/2026/workspace/index.html" },
      { label: "Ouvir o podcast", href: "https://drive.google.com/file/d/1ro42roPdwrfXNghWYzhM7n3R1RIiWYr0/view" },
    ],
    eventLabel: "intuicao-jspace-padroes-linguagem-reflexao",
  },
  {
    date: "27 de setembro a 3 de outubro de 2026",
    source: "Curadoria do Observatório UFG-IA",
    title: "IA na ciência: da ferramenta ao agente",
    summary: "Uma síntese crítica sobre a passagem da IA de ferramenta analítica a agente científico, articulando descoberta, manuscritos executáveis, criatividade, autoria e responsabilidade.",
    links: [
      { label: "Quinta era da ciência", href: "https://journals.plos.org/plosbiology/article?id=10.1371/journal.pbio.3003230" },
      { label: "Paper2Agent", href: "https://www.nature.com/articles/s41586-026-11044-y" },
      { label: "IA e relatividade", href: "https://www.nature.com/articles/d41586-026-02804-x" },
      { label: "Controvérsia na matemática", href: "https://www.science.org/content/article/how-ai-math-breakthrough-ignited-controversy" },
    ],
    eventLabel: "ia-na-ciencia-da-ferramenta-ao-agente",
  },
  {
    date: "19 a 26 de setembro de 2026",
    source: "Curadoria do Observatório UFG-IA",
    title: "IA entre o alarme e a evidência",
    summary: "Quatro leituras sobre segurança, consciência, escolhas sociais e cenários econômicos, separando alertas plausíveis de previsões e extrapolações.",
    links: [
      { label: "Dario Amodei", href: "https://darioamodei.com/post/we-must-pace-the-frontier" },
      { label: "Mustafa Suleyman", href: "https://mustafa-suleyman.ai/a-warning-about-model-welfare" },
      { label: "Pedro Novaes", href: "https://pnovaes.substack.com/p/sem-apocalipse-ou-redencao" },
      { label: "Cenários econômicos da Anthropic", href: "https://www.anthropic.com/institute/econ-scenarios" },
    ],
    eventLabel: "ia-entre-alarme-e-evidencia",
  },
  {
    date: "12 a 19 de setembro de 2026",
    source: "Observatório UFG-IA · Guia prático",
    title: "Como usar a IA fora do navegador",
    summary: "Um guia didático para começar a usar IA no terminal e explorar o potencial dos agentes.",
    href: "#panorama",
    eventLabel: "ia-fora-do-navegador",
  },
  {
    date: "5 a 11 de setembro de 2026",
    source: "MIT · Educação, aprendizagem e pesquisa",
    title: "IA na educação: mais do que regular ferramentas",
    summary: "Relatório do MIT sobre como redesenhar ensino, avaliação e formação docente para que a IA amplie, sem automatizar, a aprendizagem.",
    href: "https://drive.google.com/file/d/1aiDFYVOyyv43PWB9TKzP3xzX85iCVf4s/view?usp=drivesdk",
    eventLabel: "mit-ai-committee-report",
  },
  {
    date: "29 de agosto a 4 de setembro de 2026",
    source: "Bill Gates · Gates Notes",
    title: "A era turbulenta da IA chegou. As escolhas que fazemos agora são cruciais.",
    summary: "Bill Gates discute como a IA pode ampliar saúde, educação, agricultura e ciência, sem que isso dispense escolhas públicas urgentes sobre trabalho, desigualdade, segurança e infância.",
    links: [
      { label: "Ler o ensaio", href: "https://www.gatesnotes.com/a-turbulent-ai-era-and-critical-choices-to-make" },
      { label: "Ouvir o podcast", href: "https://drive.google.com/uc?export=download&id=1Ku_rnntTaz6fotiaAv3kCDRD8X1Mzo7Q" },
    ],
    eventLabel: "gates-turbulent-ai-era-critical-choices",
  },
  {
    date: "22 a 28 de agosto de 2026",
    source: "Entrevista exclusiva · Observatório UFG-IA",
    title: "IA, arte e design: repertório crítico em tempos de transformação",
    summary: "Entrevista com Marcilon Almeida sobre como a IA reconfigura processos criativos, sem substituir repertório, julgamento e expressão humanos.",
    href: "https://drive.google.com/file/d/1mHCzff-0WYGG146KlpidVwn9_oE-cvZU/view?usp=drivesdk",
    eventLabel: "entrevista-marcilon-almeida-ia-arte-design",
  },
  {
    date: "15 a 21 de agosto de 2026",
    source: "Laerte Ferreira · Ensaio",
    title: "A Geopolítica da IA e a Soberania Nacional",
    summary: "Ensaio sobre a disputa tecnológica em IA e seus efeitos sobre autonomia, infraestrutura e soberania nacional.",
    links: [
      { label: "Ler o ensaio", href: "https://drive.google.com/file/d/1phb__uTl7uxzr0gIdj5SBd_1rCqLtHFJ/view" },
      { label: "Ouvir o podcast", href: "https://drive.google.com/uc?export=download&id=1NfkckiNeegn9XtW3NxOsbOFn73MZ6GSq" },
    ],
    eventLabel: "geopolitica-ia-soberania-nacional",
  },
  {
    date: "7 a 14 de agosto de 2026",
    source: "Curso híbrido · UFG/IESA/CIAMB",
    title: "Entendendo e Usando IA Generativa para o Processamento e Análise de Dados de Observação da Terra",
    summary: "Curso sobre fundamentos da IA e aplicação prática de modelos ao processamento e à classificação de imagens de sensoriamento remoto.",
    href: "https://docs.google.com/forms/d/e/1FAIpQLScZuIGJyrRGRetn_nlsCNq-Hfih-ZmXBuv5fj82ebU60vs10w/viewform",
    eventLabel: "curso-ia-generativa-observacao-terra",
  },
  {
    date: "3 a 6 de agosto de 2026",
    source: "Folha de S.Paulo · Observatório de imprensa",
    title: "IA como notícia diária",
    summary: "Uma leitura curatorial da cobertura da Folha de S.Paulo sobre como a IA atravessa ciência, trabalho, cultura, regulação, território e meio ambiente.",
    href: "#ia-como-noticia-diaria",
    eventLabel: "daily-news",
  },
  {
    date: "24 de julho a 2 de agosto de 2026",
    source: "Open Weights Ledger · Carta aberta",
    title: "Open Weights and American AI Leadership",
    summary: "Carta aberta sobre modelos de pesos abertos, concorrência, segurança cibernética, autonomia tecnológica e liderança dos Estados Unidos em IA.",
    href: "https://openweights.gitlawb.com/",
    eventLabel: "open-weights-american-ai-leadership",
  },
  {
    date: "20 de julho de 2026",
    source: "The Batch · DeepLearning.AI",
    title: "Kimi K3 marca uma mudança no desenvolvimento de IA; Thinking Machines lança seu primeiro modelo de uso geral",
    summary: "Edição sobre lançamentos de modelos, agentes de IA no Android, Nemotron 3 Embed, NotebookLM e segurança.",
    href: "https://charonhub.deeplearning.ai/kimi-k3-marks-a-big-shift-in-ai-development/",
    eventLabel: "the-batch-kimi-k3-thinking-machines",
  },
  {
    date: "29 de maio de 2026",
    source: "The Batch · DeepLearning.AI",
    title: "Gemini fica mais caro, a regulação europeia desacelera e agentes passam a dirigir tráfego na web",
    summary: "Edição sobre preços de modelos, mudanças no AI Act e o crescimento do tráfego online conduzido por agentes.",
    href: "https://www.deeplearning.ai/the-batch/tag/may-29-2026",
    eventLabel: "the-batch-may-29-2026",
  },
];



export function App() {
  const [catalog, setCatalog] = useState<CatalogLoadResult | null>(null);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const { added, setAdded, query, setQuery, selectedKeyword, setSelectedKeyword, keywordLocale, type, setType, theme, setTheme, visible, setVisible, setShowAll, sort, setSort, view, setView, item, filtersOpen, setFiltersOpen, detailHref, openDetail, closeDetail } = useCatalogExperience("todos");
  const [showFeaturedHistory, setShowFeaturedHistory] = useState(false);
  const [page, setPage] = useState(pageFromHash);
  const [route, setRoute] = useState(window.location.hash);
  const newsSummary = useNewsSummary(page === "home");
  const focusSearch = useRef(false);
  usePageNavigation(route, (!item || route === "#item") && ((page !== "catalog" && page !== "home") || !!catalog || !!error), false, focusSearch);

  useEffect(() => {
    let active = true;

    const refresh = async () => {
      setRefreshing(true);
      try {
        const result = await loadCatalog(undefined, "pt", fallbackInitiatives);
        if (active) {
          setCatalog(result);
          setLastUpdated(new Date());
          setError("");
        }
      } catch (reason) {
        if (active) setError(reason instanceof Error ? reason.message : "Não foi possível carregar o catálogo.");
      } finally {
        if (active) setRefreshing(false);
      }
    };

    void refresh();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let trackedRoute = "";
    const syncPage = () => {
      // Conserva consulta e filtros sem uma parada extra no histórico dos aliases.
      const canonical = canonicalPortalHash(window.location.hash);
      if (canonical !== window.location.hash) {
        const url = new URL(window.location.href); url.hash = canonical;
        window.history.replaceState(window.history.state, "", url);
      }
      const nextPage = pageFromHash();
      setPage(nextPage); setRoute(canonical);
      const title = nextPage === "home" ? "Observatório UFG-IA | LAPIG/UFG" : pageTitles[nextPage] + " | Observatório UFG-IA";
      if (canonical !== "#item") document.title = title;
      const path = canonical || "#top";
      if (trackedRoute !== path) { trackPageView(path, title); trackedRoute = path; }
    };
    syncPage();
    for (const event of ["hashchange", "popstate", "observatorio:location"]) window.addEventListener(event, syncPage);
    return () => { for (const event of ["hashchange", "popstate", "observatorio:location"]) window.removeEventListener(event, syncPage); };
  }, []);

  const nonNewsArticles = useMemo(
    () => (catalog?.articles || []).filter((article) => article.type !== "noticia"),
    [catalog],
  );
  const articles = useMemo(
    () => nonNewsArticles.filter((article) => article.type !== "paper" || isPublicResearchPaper(article)),
    [nonNewsArticles],
  );
  const initiatives = catalog?.initiatives ?? fallbackInitiatives;
  const themes = useMemo(() => catalogThemeOptions(articles.filter((article) => type === "todos" || article.type === type).map((article) => article.type === "paper" ? paperResearchArea(article) || article.theme : article.theme)).map(topic => topic.id), [articles, type]);
  const keywordSelection = useKeywordSelection(articles, selectedKeyword, keywordLocale, "pt");
  const counts = useMemo(() => ({
    todos: articles.length,
    medium: articles.filter((article) => article.type === "medium").length,
    documento: articles.filter((article) => article.type === "documento").length,
    "link-video": articles.filter((article) => article.type === "link-video").length,
    audio: articles.filter((article) => article.type === "audio").length,
    noticia: articles.filter((article) => article.type === "noticia").length,
    paper: articles.filter((article) => article.type === "paper").length,
    apresentacao: articles.filter((article) => article.type === "apresentacao").length,
    entrevista: articles.filter((article) => article.type === "entrevista").length,
  }), [articles]);
  const radarWindow = radarDateWindow();

  const orderArticles = useMemo(() => (left: Article, right: Article) =>
    (sort === "published" ? catalogDate(right.publishedAt) - catalogDate(left.publishedAt) : catalogDate(right.includedAt) - catalogDate(left.includedAt)) || newestFirst(left, right), [sort]);

  const filtered = useMemo(() => {
    const matchesSearch = catalogSearchMatcher(query);
    return articles.filter((article) => {
      const matchesType = type === "todos" || article.type === type;
      const matchesTheme = theme === "todos" || readingTopic(article.type === "paper" ? paperResearchArea(article) || article.theme : article.theme).id === readingTopic(theme).id;
      const matchesKeyword = !selectedKeyword || keywordSelection.ids.has(article.id);
      return (!added || addedInWindow(article, radarWindow)) && matchesType && matchesTheme && matchesKeyword && matchesSearch(article);
    }).sort(orderArticles);
  }, [articles, query, selectedKeyword, keywordSelection.ids, theme, type, orderArticles, added, radarWindow.start, radarWindow.end]);

  const displayedArticles = filtered;

  const revealCatalog = () => {
    setSelectedKeyword(""); setAdded("");
    setVisible(6);
    setShowAll(true);
    window.location.hash = "acervo";
    trackEvent("search_from_hero", { event_category: "search", event_label: query.trim() || "all", position: page === "home" ? "hero" : "catalog" });
    window.requestAnimationFrame(() => smoothScrollIntoView(document.getElementById("catalogo")));
  };

  const resetFilters = () => {
    setQuery("");
    setSelectedKeyword(""); setAdded("");
    setType("todos");
    setTheme("todos");
    setVisible(6);
    setShowAll(true);
    trackEvent("clear_filters");
  };

  const selectKeyword = (keyword: string, period: "all" | "7d") => {
    setAdded(period === "7d" ? "7d" : "");
    setQuery("");
    setSelectedKeyword(keyword);
    setType("todos");
    setTheme("todos");
    setVisible(6);
    setShowAll(true);
    trackEvent("select_keyword", { event_category: "cloud", event_label: keyword });
    window.requestAnimationFrame(() => smoothScrollIntoView(document.getElementById("catalogo")));
  };

  const selectCategory = (category: ArticleType) => {
    setQuery("");
    setSelectedKeyword(""); setAdded("");
    setType(category);
    setView(defaultCatalogView(category));
    setTheme("todos");
    setVisible(6);
    setShowAll(true);
    trackEvent("select_category", { event_category: "filter", event_label: category });
    const destination = "catalogo";
    window.requestAnimationFrame(() => smoothScrollIntoView(document.getElementById(destination)));
  };

  return (
    <main id="top" className="site-shell pt-site-shell">
      <a className="skip-link" href="#page-content" onClick={skipToContent}>Ir para o conteúdo</a>
      <PortalNavigation route={route} onSearch={() => {
        focusSearch.current = true; setShowAll(true);
        if (page === "catalog" && !item) { document.getElementById("catalog-search-pt")?.focus(); focusSearch.current = false; }
      }} />

      <div id="page-content" tabIndex={-1}>
      {item ? <ArticleDetail articles={articles} article={articles.find((article) => article.id === item)} loading={!catalog && !error} onClose={closeDetail} /> : page === "ecosystem" ? <EcosystemPage initiatives={combineInitiatives(initiatives, ecosystemFeaturedInitiatives)} /> : page === "daily-news" ? <DailyNewsPage /> : page === "readings" ? <MediumReadingsPage articles={articles} loading={!catalog && !error} error={error} detailHref={detailHref} onOpen={openDetail} /> : page === "panorama" ? <PanoramaPage /> : page === "survey" ? <PoliticasIAPage /> : page === "survey-ia" ? <IAPropriaPage /> : page === "about" ? <AboutPage articles={articles} loaded={!!catalog} /> : page === "catalog" ? <div id="acervo" className="pt-acervo-page">
      <div className="pt-internal-heading">
        <p className="eyebrow">Materiais selecionados</p>
        <h1 id="acervo-title">Acervo</h1>
        <p>Busque por título, autor, tema ou palavra-chave e explore as sete coleções.</p>
        <form className="hero-search" role="search" onSubmit={event => { event.preventDefault(); revealCatalog(); }}>
          <Search size={20} aria-hidden="true" />
          <label className="sr-only" htmlFor="catalog-hero-search-pt">Buscar no acervo</label>
          <input id="catalog-hero-search-pt" value={query} onChange={event => { setQuery(event.target.value); setSelectedKeyword(""); setAdded(""); }} placeholder={catalog ? `Buscar entre ${articles.length.toLocaleString("pt-BR")} materiais` : "Buscar no acervo"} />
          <button type="submit">Buscar</button>
        </form>
      </div>
      <PortalCollections articles={articles} type={type} onSelect={selectCategory} onExplore={revealCatalog} loading={!catalog} />

      <section id="catalogo" className="search-panel" aria-label="Busca no acervo">
        <label className="search-field">
          <Search size={23} aria-hidden="true" />
          <span className="sr-only">Buscar no acervo</span>
          <input
            id="catalog-search-pt"
            value={query}
            onChange={(event) => { setQuery(event.target.value); setSelectedKeyword(""); setAdded(""); setVisible(6); setShowAll(true); }}
            placeholder="Busque por título, autor, resumo, tema ou palavra-chave"
          />
          {query && <button type="button" className="icon-button" onClick={() => { setQuery(""); setSelectedKeyword(""); setAdded(""); trackEvent("clear_search"); }} aria-label="Limpar busca"><X size={18} /></button>}
        </label>
        <button className="mobile-filter-toggle" aria-expanded={filtersOpen} aria-controls="catalog-filter-options" onClick={() => setFiltersOpen(!filtersOpen)}>Filtrar e ordenar <ChevronDown size={18} aria-hidden="true" /></button>
        <div id="catalog-filter-options" className={filtersOpen ? "filter-row is-open" : "filter-row"}>
          <div className="type-tabs" role="group" aria-label="Tipo de publicação">
            {catalogFilterTypes.map((key) => (
              <button
                type="button"
                key={key}
                className={type === key ? "active" : ""}
                onClick={() => { setType(key); setView(defaultCatalogView(key)); setTheme("todos"); setVisible(6); setShowAll(true); trackEvent("select_type_tab", { event_category: "filter", event_label: key }); }}
                aria-pressed={type === key}
              >
                {typeLabels[key]} {catalog && <span>{counts[key]}</span>}
              </button>
            ))}
          </div>
          <label className="select-filter">
            <span className="sr-only">Filtrar por tema</span>
            <select id="temas" value={readingTopic(theme).id} onChange={(event) => { setTheme(event.target.value); setVisible(6); setShowAll(true); trackEvent("select_theme", { event_category: "filter", event_label: event.target.value }); }}>
              <option value="todos">Todos os temas</option>
              {(type === "paper" ? paperResearchAreas : themes).map((item) => <option key={item} value={readingTopic(item).id}>{readingTopic(item).label}</option>)}
            </select>
            <ChevronDown size={17} aria-hidden="true" />
          </label>
        </div>
        <div className="catalog-toolbar">
        <label className="sort-control">Ordenar por <select value={sort} onChange={(event) => { setSort(event.target.value as "added" | "published"); setVisible(6); }}>
          <option value="added">Inclusão mais recente</option><option value="published">Publicação mais recente</option>
        </select></label>
        <div hidden={defaultCatalogView(type) !== "cards"} className="view-switch" role="group" aria-label="Visualização"><button aria-pressed={view === "cards"} onClick={() => setView("cards")}>Cartões</button><button aria-pressed={view === "list"} onClick={() => setView("list")}>Lista</button></div>
      </div>
      {(added || query || selectedKeyword || type !== "todos" || theme !== "todos") && <div className="active-filters" aria-label="Filtros ativos">{added && <button onClick={() => setAdded("")}>Adicionados nos últimos 7 dias ×</button>}
        {query && <button onClick={() => { setQuery(""); setSelectedKeyword(""); setAdded(""); }}>Busca: {query} ×</button>}{selectedKeyword && <button onClick={() => setSelectedKeyword("")}>Assunto: {keywordSelection.label} ×</button>}
        {type !== "todos" && <button onClick={() => { setType("todos"); setTheme("todos"); }}>{typeLabels[type]} ×</button>}
        {theme !== "todos" && <button onClick={() => setTheme("todos")}>{readingTopic(theme).label} ×</button>}
        <button onClick={resetFilters}>Limpar tudo</button>
      </div>}
      <div className={`sync-line ${catalog?.warning ? "has-warning" : ""}`} aria-live="polite">
          <span>
            {catalog?.source === "google-sheets" ? <CheckCircle2 size={15} /> : <Clock3 size={15} />}
            {catalog?.warning || (lastUpdated ? `Catálogo sincronizado às ${lastUpdated.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}` : "Carregando catálogo")}
          </span>
          <button type="button" onClick={() => { trackEvent("refresh_catalog"); window.location.reload(); }} title="Atualizar catálogo" aria-label="Atualizar catálogo">
            <RefreshCw size={15} className={refreshing ? "spinning" : ""} />
          </button>
        </div>
      </section>

      {error || keywordSelection.error ? (
        <section className="empty-state" role="alert">
          <FileText size={30} />
          <h2>Catálogo indisponível</h2>
          <p>{error || keywordSelection.error}</p>
          <button type="button" onClick={() => { trackEvent("retry_load"); window.location.reload(); }}>Tentar novamente</button>
        </section>
      ) : !catalog || keywordSelection.loading ? (
        <section className="loading-state" aria-live="polite">
          <LoaderCircle className="spinning" size={28} />
          <span>Carregando acervo…</span>
        </section>
      ) : (
        <>
          <section className="results-heading" aria-live="polite">
            <div>
              <p className="eyebrow">Acervo</p>
              <h2>{`${displayedArticles.length} ${displayedArticles.length === 1 ? "item encontrado" : "itens encontrados"}`}</h2>
            </div>
            {(query || type !== "todos" || theme !== "todos") && (
              <button type="button" className="clear-filters" onClick={resetFilters}><X size={16} /> Limpar filtros</button>
            )}
          </section>

          {displayedArticles.length ? (
            <div className={`article-grid view-${defaultCatalogView(type) === "cards" ? view : "list"}`}>
              {displayedArticles.slice(0, visible).map((article) => <CatalogCard key={article.id} article={article} layout={defaultCatalogView(type) === "cards" ? view : "list"} href={detailHref(article.id)} onOpen={openDetail} />)}
            </div>
          ) : (
            <section className="empty-state">
              <Search size={30} />
              <h2>Nenhum item encontrado</h2>
              <p>Tente outro termo ou remova os filtros.</p>
              <button type="button" onClick={() => { resetFilters(); trackEvent("view_all_empty"); }}>Ver todo o acervo</button>
            </section>
          )}

          {visible < displayedArticles.length && (
            <button type="button" className="load-more" onClick={() => { const first = displayedArticles[visible]; setVisible((value) => value + 6); requestAnimationFrame(() => { const link = document.getElementById(`summary-${first?.id}`); link?.focus({ preventScroll: true }); link?.closest("article")?.scrollIntoView({ block: "start", behavior: "instant" }); }); trackEvent("load_more", { event_category: "pagination" }); }}>Carregar mais itens</button>
          )}
        </>
      )}
      {articles.length > 0 && <TopicRadar articles={articles} selected={keywordSelection.label} onSelect={selectKeyword} />}

      </div> : <PortalHome articles={articles} initiatives={combineInitiatives(initiatives, ecosystemFeaturedInitiatives)} catalog={!!catalog} error={error} query={query} setQuery={setQuery} setSelectedKeyword={setSelectedKeyword} setAdded={setAdded} revealCatalog={revealCatalog} detailHref={detailHref} openDetail={openDetail} featuredHistory={featuredHistory} showFeaturedHistory={showFeaturedHistory} setShowFeaturedHistory={setShowFeaturedHistory} newsSummary={newsSummary} />}

      </div>
      <PortalFooter />
    </main>
  );
}
