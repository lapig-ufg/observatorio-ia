import { useNewsSummary } from "./PressSummary";
import { formatPublicDate } from "./dateLabels";
import { PortalHome } from "./PortalHome";
import { smoothScrollIntoView } from "./scrollTo";
import { PortalFooter } from "./PortalFooter";
import { PortalNavigation } from "./PortalNavigation";
import { portalPage, combineInitiatives } from "./portalStructure";
import { EcosystemPage } from "./EcosystemPage";
import { AboutPageEnglish } from "./AboutPageEnglish";
import { skipToContent, usePageNavigation } from "./usePageNavigation";
import { catalogThemeOptions, readingTopic } from "./readingTopics";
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
import { DailyNewsPageEnglish } from "./DailyNewsPageEnglish";
import { PortalCollections } from "./PortalDiscovery";
import { TopicRadar } from "./TopicRadar";
import { addedInWindow, radarDateWindow } from "./radarPeriod";
import { defaultCatalogView } from "./discoverySelection";
import { catalogDate, newestFirst } from "./catalogOrdering";
import { catalogSearchMatcher } from "./catalogSearch";
import { useKeywordSelection } from "./useKeywordSelection";
import { isPublicResearchPaper, paperResearchArea, paperResearchAreas, type PaperResearchArea } from "./paperResearch";
import { ArticleDetail, CatalogCard, useCatalogExperience } from "./CatalogExperience";
import { MediumReadingsPage } from "./MediumReadingsPage";
import { PanoramaPage } from "./panorama/PanoramaPage";
import { PoliticasIAPage } from "./levantamentos/PoliticasIAPage";

const typeLabels: Record<"all" | ArticleType, string> = {
  all: "All",
  medium: "AI readings",
  documento: "General documents",
  "link-video": "Links and videos",
  audio: "Audio",
  noticia: "News",
  paper: "AI in scientific research",
  apresentacao: "Presentations",
  entrevista: "Interviews",
};



const categoryTypes: ArticleType[] = ["medium", "documento", "link-video", "audio", "entrevista", "paper", "apresentacao"];
const filterTypes: Array<"all" | ArticleType> = ["all", ...categoryTypes];
const paperAreaLabels: Record<PaperResearchArea, string> = {
  "Ciências da Vida e Saúde": "Life and Health Sciences",
  "Ciências Humanas, Sociais e Linguística": "Humanities, Social Sciences and Linguistics",
  "Engenharias e Agrárias": "Engineering and Agricultural Sciences",
  "Ciências Exatas e da Terra": "Exact and Earth Sciences",
  "Epistemologia e Metaciência": "Epistemology and Metascience",
  "Fundamentos de IA": "AI Foundations",
};

// O Panorama inglês mora no repositório do próprio Panorama, ao lado do
// português: a página nativa lê as mesmas fontes vivas nos dois idiomas.

const ecosystemFeaturedInitiativesEnglish: Initiative[] = [
  {
    id: "pos-graduacao-sistemas-agentes-inteligentes",
    acronym: "PÓS-AGENTES",
    name: "Lato Sensu Specialization — Graduate Program in Intelligent Systems and Agents",
    summary: "A UFG program focused on building systems with intelligent agents. Held online on Saturdays, it combines 11 courses and a final project.",
    areas: ["Intelligent agents", "AI systems", "Online program", "11 courses + final project"],
    url: "https://agentes.inf.ufg.br/index.html",
    sourceUrl: "https://agentes.inf.ufg.br/index.html",
    color: "azul",
    order: -1,
    actionLabel: "Explore the program",
    // O serviço de favicons retorna 404 para este curso; o ícone padrão já o representa.
    useFavicon: false,
  },
  {
    id: "curso-do-chat-ao-agente",
    acronym: "CHAT→AGENTE",
    name: "From chat to agent: AI working on your computer (in Portuguese)",
    summary: "A hands-on course by the UFG AI Observatory for people who already use AI chat and want it to work on their own files, safely and checking the result. Free tools only.",
    areas: ["Hands-on course", "AI agents", "Free tools", "No programming"],
    url: "https://lapig-ufg.github.io/observatorio-ia/do-chat-ao-agente/",
    sourceUrl: "https://lapig-ufg.github.io/observatorio-ia/do-chat-ao-agente/",
    color: "verde",
    order: -1,
    actionLabel: "Explore the course",
    useFavicon: false,
  },
];

const ecosystemInitiativeTranslationsEnglish: Record<string, Pick<Initiative, "name" | "summary" | "areas">> = {
  "ceia-ufg": {
    name: "Center of Excellence in Artificial Intelligence",
    summary: "A UFG innovation hub that develops high-impact solutions using data and artificial intelligence. Founded in 2019, it connects academia, government and companies for research, development and technology transfer.",
    areas: ["Applied research", "Innovation", "Data and AI", "Partnerships"],
  },
  "ciap-ufg": {
    name: "Interinstitutional Collaboration Center for Artificial Intelligence Applied to Public Policy",
    summary: "An interinstitutional initiative dedicated to the responsible use of artificial intelligence to strengthen public policy. It brings together CEPASP/UFG, NEPP/Unicamp and ENCE/IBGE in the Research Network on AI for Public Policy Improvement.",
    areas: ["Public policy", "Knowledge management", "Data and AI", "Interinstitutional cooperation"],
  },
  "bacharelado-ia-inf-ufg": {
    name: "Bachelor's Degree in Artificial Intelligence",
    summary: "An undergraduate program at UFG's Institute of Informatics that prepares professionals to solve complex problems with artificial intelligence, including embedded and autonomous systems. The curriculum combines foundations in computing and mathematics, AI methods and innovation.",
    areas: ["Education", "Computing and mathematics", "Autonomous systems", "Innovation"],
  },
  "pasto-legal": {
    name: "Pasto Legal",
    summary: "An AI platform available through WhatsApp that monitors pasture health using satellite data and field knowledge. It provides real-time information for management decisions as a free, Brazilian open-science initiative.",
    areas: ["AI through WhatsApp", "Satellite data", "Pasture monitoring", "Open science"],
  },
  "cempa-cerrado": {
    name: "Center of Excellence for Environmental Studies, Monitoring and Forecasting in the Cerrado Biome",
    summary: "A UFG center dedicated to environmental studies, monitoring and forecasting for the Cerrado. Its PROPEC model uses machine learning and regional data to estimate rainfall probability and intensity every 30 minutes over a six-hour forecast horizon.",
    areas: ["Environmental monitoring", "Machine learning", "Rainfall forecasting", "Cerrado"],
  },
  "lamcad-ufg": {
    name: "Multiuser High-Performance Computing Laboratory",
    summary: "UFG's multiuser infrastructure for scientific computing, high-performance computing and cloud computing. It supports AI projects with advanced computing capacity, accelerating research in environmental forecasting, health and public policy.",
    areas: ["High-performance computing", "Cloud computing", "Artificial intelligence", "Scientific research"],
  },
  "cerise-ufg": {
    name: "Center of Excellence in Intelligent Wireless Networks and Advanced Services",
    summary: "A center at UFG's School of Electrical, Mechanical and Computer Engineering that combines artificial intelligence, telecommunications, sensing and digital twins to develop technologies with urban impact. It also works in computer vision, autonomous robotics and synthetic-data education.",
    areas: ["5G and beyond-5G networks", "AI and telecommunications", "Digital twins", "Robotics", "Synthetic data"],
  },
  "akcit-ufg": {
    name: "Embrapii Competence Center for Immersive Technologies Applied to Virtual Worlds",
    summary: "A UFG competence center focused on immersive technologies, artificial intelligence and virtual worlds. It conducts applied research and education in generative AI, computer vision, virtual and augmented reality, digital twins and the Internet of Things.",
    areas: ["Generative AI", "Immersive technologies", "Computer vision", "Digital twins", "IoT"],
  },
  "labmol-ufg": {
    name: "Drug Design and Molecular Modeling Laboratory",
    summary: "A laboratory at UFG's School of Pharmacy coordinated by Professor Carolina Horta Andrade. It uses artificial intelligence, machine learning and virtual compound screening to accelerate the discovery of drug candidates and reduce development time and cost.",
    areas: ["Medicinal chemistry", "Drug discovery", "Machine learning", "Virtual screening", "Molecular modeling"],
  },
};

const featuredHistoryEnglish = [
  {
    "date": "Jan 3–9, 2027",
    "source": "Carlos Hiroshi Usirono · Estadão · UFG-AI Observatory analysis",
    "title": "Who gets the biggest productivity gains from AI?",
    "summary": "This edition compares Usirono’s account with five studies on productivity, experience and task expertise.",
    "links": [
      { "label": "Read the Estadão article (Portuguese)", "href": "https://www.estadao.com.br/opiniao/espaco-aberto/como-a-ia-devolveu-vantagem-aos-experientes/" },
      { "label": "See the English catalog entry", "href": "https://lapig-ufg.github.io/observatorio-ia/en/?item=documento-estadao-usirono-ia-experientes-20261221#item" }
    ],
    "eventLabel": "usirono-produtividade-20270103"
  },
  {
    "date": "Dec 27, 2026–Jan 2, 2027",
    "source": "Anthropic · UFG-AI Observatory curation",
    "title": "Claude, safety and independent research",
    "summary": "This edition examines Anthropic’s pretraining research safeguards and their implications for replication and independent scrutiny.",
    "links": [
      { "label": "Read the announcement", "href": "https://www.anthropic.com/news/expanding-safeguards-ai-research" },
      { "label": "Read Claude’s constitution", "href": "https://www.anthropic.com/constitution" },
      { "label": "Watch the AI:AM episode", "href": "https://www.youtube.com/watch?v=iPmKODJXwbY" },
      { "label": "See METR’s assessment", "href": "https://metr.org/blog/2026-11-05-anthropic-ai-rd-acceleration-assessment/" },
      { "label": "See the English catalog entry", "href": "https://lapig-ufg.github.io/observatorio-ia/en/?item=documento-anthropic-salvaguardas-pesquisa-ia-20261218#item" }
    ],
    "eventLabel": "anthropic-salvaguardas-20261227"
  },
  {
    "date": "Dec 20–26, 2026",
    "source": "Mário Barroso · The Nature Conservancy (TNC Brasil)",
    "title": "A field guide to using LLMs in analytical work",
    "summary": "The guide pairs conservation and spatial analysis examples with practices for checking responses, documenting use and protecting data. This edition connects those practices with CAPES Ordinance No. 494.",
    "links": [
      { "label": "Read Mário Barroso’s guide", "href": "https://barroso2501.github.io/guia-llm-conservacao/" },
      { "label": "Read CAPES Ordinance No. 494 (Portuguese PDF)", "href": "https://www.gov.br/capes/pt-br/centrais-de-conteudo/documentos/portaria-ia-capes.pdf/@@display-file/file" }
    ],
    "eventLabel": "guia-llms-20261220"
  },
  {
    "date": "Dec 6–19, 2026",
    "source": "Laerte Guimarães Ferreira · UFG-AI Observatory",
    "title": "AI in 2026: A Year in Review",
    "summary": "The essay follows how agents and open-weight models affected research, education, work and debates over security, sovereignty and infrastructure.",
    "links": [
      { "label": "Read the review (Portuguese PDF)", "href": "https://drive.google.com/file/d/1aoCpePe2_taST5z83PEbUaegnBjRTC5S/view" },
      { "label": "Explore the Panorama charts", "href": "https://lapig-ufg.github.io/observatorio-ia/en/#panorama?retrospectiva" },
      { "label": "View the slides (Portuguese PDF)", "href": "https://drive.google.com/file/d/1LOfr_rFcIDjp9yyQLBhRFiw5Ot1bC0FG/view" },
      { "label": "Listen in Portuguese (17 min)", "href": "https://drive.google.com/file/d/1zWtY4ZLJPxaRMn3SKddFDcq47EkMIM8O/view" }
    ],
    "eventLabel": "retrospectiva-ia-20261206"
  },
  {
    "date": "Nov 28–Dec 5, 2026",
    "source": "Brazil’s CNPq and National Council of Education · UFG-AI Observatory curation",
    "title": "AI in research and education",
    "summary": "The edition connects CNPq Ordinance No. 3,004/2026 with Brazil’s education guidelines through their emphasis on human responsibility. It includes the official texts, slides, an Eos opinion piece and a podcast.",
    "links": [
      { "label": "Read the ordinance in the Official Gazette (Portuguese PDF)", "href": "https://pesquisa.in.gov.br/imprensa/servlet/INPDFViewer?jornal=600&pagina=1&data=18/11/2026&captchafield=firstAccess" },
      { "label": "Open the ordinance in Drive (Portuguese PDF)", "href": "https://drive.google.com/file/d/1LWnSH0xonnHMDB1-XuGaspggNciwu1C4/view" },
      { "label": "View the slides (Portuguese PDF)", "href": "https://drive.google.com/file/d/1QIekZMgybBVzZkaYGpQY4ZdkIsSuw-ud/view" },
      { "label": "Read the resolution at MEC Normas (Portuguese)", "href": "https://mecnormas.mec.gov.br/pesquisa/detalhar/15979" },
      { "label": "See the Observatory’s English summary", "href": "https://lapig-ufg.github.io/observatorio-ia/en/?item=documento-cne-cp-parecer-15-2026#item" },
      { "label": "Read in Eos", "href": "https://eos.org/opinions/seven-ways-to-use-llms-in-the-earth-and-space-sciences/" },
      { "label": "Listen in Portuguese (24 min)", "href": "https://drive.google.com/file/d/1IFDhg_KEOEeP2UK0twbCASNxUgGT1Wik/view" }
    ],
    "eventLabel": "ia-pesquisa-ensino-cnpq-20261128"
  },
  {
    "date": "Nov 20–28, 2026",
    "source": "Brazil’s National Council of Education · UFG-AI Observatory curation",
    "title": "AI in Brazilian education",
    "summary": "CNE/CP Resolution No. 1/2026 sets rules by stage of education, protects student data and keeps people responsible for teaching and assessment. The edition brings together the official text, a summary, slides and a podcast.",
    "links": [
      { "label": "Read the resolution (Portuguese)", "href": "https://www.in.gov.br/web/dou/-/resolucao-cne/cp-n-1-de-11-de-novembro-de-2026-744136563" },
      { "label": "Read at MEC Normas (Portuguese)", "href": "https://mecnormas.mec.gov.br/pesquisa/detalhar/15979" },
      { "label": "See the English summary", "href": "https://lapig-ufg.github.io/observatorio-ia/en/?item=documento-cne-cp-parecer-15-2026#item" },
      { "label": "View the slides (Portuguese)", "href": "https://drive.google.com/file/d/1fnq7F2oIsrEtgSSmKknfFpWA80D3Udpo/view" },
      { "label": "Listen in Portuguese (12 min)", "href": "https://drive.google.com/file/d/1tbsRLBdu299Yv8lXj0ytUO7dIyCwP4Nk/view" }
    ],
    "eventLabel": "ia-educacao-brasileira-20261120"
  },
  {
    "date": "Nov 15–20, 2026",
    "source": "Practical course from the UFG-AI Observatory",
    "title": "From chat to agent",
    "summary": "An eight-hour course over two sessions on using AI with documents, spreadsheets and photos. Start with chat in a browser, then practise with files on your computer and check results at each stage.",
    "links": [
      { "label": "Open the course (Portuguese)", "href": "https://lapig-ufg.github.io/observatorio-ia/do-chat-ao-agente/" },
      { "label": "Open the lesson (Portuguese)", "href": "https://lapig-ufg.github.io/observatorio-ia/do-chat-ao-agente/aula.html" },
      { "label": "Practise in the browser (Portuguese)", "href": "https://lapig-ufg.github.io/observatorio-ia/do-chat-ao-agente/pratica.html" },
      { "label": "Practise on your computer (Portuguese)", "href": "https://lapig-ufg.github.io/observatorio-ia/do-chat-ao-agente/pratica-3.html" }
    ],
    "eventLabel": "do-chat-ao-agente-20261115"
  },
  {
    "date": "Nov 8–14, 2026",
    "source": "Nathan Benaich / Air Street Capital · UFG-AI Observatory curation",
    "title": "State of AI Report 2026",
    "summary": "An annual overview of AI research, industry, regulation, safety and predictions. The full report contains 244 slides, and the web explorer presents nine chapters. The companion podcast in Portuguese focuses on the physical infrastructure behind AI.",
    "links": [
      {
        "label": "Full report · 244 slides",
        "href": "https://www.stateof.ai/State-of-AI-Report-2026.pdf"
      },
      {
        "label": "Explore the 2026 report",
        "href": "https://www.stateof.ai/2026-explore/"
      },
      {
        "label": "O gargalo da IA é físico · Portuguese podcast",
        "href": "https://drive.google.com/file/d/1t6HZOeQTxRr_Jp6CIVfmQUJPDdZaiY-K/view"
      }
    ],
    "eventLabel": "state-of-ai-20261108"
  },
  {
    "date": "Nov 1–7, 2026",
    "source": "UFG-AI Observatory · interactive lesson and survey",
    "title": "From neuron to campus: understand, then decide",
    "summary": "A small, trainable neural network makes learning visible, from the forward pass to weight updates. The survey compares estimated on-campus AI operating costs with pay-per-use services.",
    "links": [
      {
        "label": "Explore the neural network (Portuguese)",
        "href": "https://lapig-ufg.github.io/observatorio-ia/por-dentro-da-ia/redes-neurais/"
      },
      {
        "label": "The cost of on-campus AI (Portuguese)",
        "href": "https://lapig-ufg.github.io/observatorio-ia/#levantamentos/ia-propria"
      }
    ],
    "eventLabel": "do-neuronio-ao-campus-20261101"
  },
  {
    "date": "Oct 25, 2026 – Oct 31, 2026",
    "source": "Leo XIV / Holy See · UFG-AI Observatory curation",
    "title": "Magnifica Humanitas: human dignity in the age of AI",
    "summary": "An encyclical on human dignity, ethical discernment, unequal access to AI and responsibility. The Holy See’s original text, a companion podcast and slides; the editorial engraving addresses the risk of widening inequality.",
    "links": [
      {
        "label": "Original encyclical (Portuguese PDF)",
        "href": "https://drive.google.com/file/d/185ViyhuZnuPq3rQPnsGMAGsxhpJH0-Ws/view"
      },
      {
        "label": "Official Portuguese text",
        "href": "https://www.vatican.va/content/leo-xiv/pt/encyclicals/documents/20260515-magnifica-humanitas.html"
      },
      {
        "label": "Official English text",
        "href": "https://www.vatican.va/content/leo-xiv/en/encyclicals/documents/20260515-magnifica-humanitas.html"
      },
      {
        "label": "Listen to podcast (Portuguese)",
        "href": "https://drive.google.com/file/d/1iHJIoj-6ywqf7uh8DGKd8M29nFEg2GFK/view"
      },
      {
        "label": "View presentation (Portuguese)",
        "href": "https://drive.google.com/file/d/1SnHeGl1MMMoj-K5EVSdMMyvf6NxRcEVt/view"
      }
    ],
    "eventLabel": "magnifica-humanitas-20261025"
  },
  {
    "date": "Oct 18, 2026 – Oct 24, 2026",
    "source": "UFG-AI Observatory · Curated feature",
    "title": "AI in scientific publishing: different rules, human responsibility",
    "summary": "A survey of 149 policy and guidance records, final dossier, podcast and presentation on authorship, disclosure, confidentiality and accountability. The presentation retains earlier indicators: consult the current survey and dossier to check figures.",
    "links": [
      {
        "label": "Explore the survey",
        "href": "#levantamentos/politicas-ia"
      },
      {
        "label": "Final dossier (Portuguese DOCX)",
        "href": "https://drive.google.com/file/d/180BdIVjxxTz5s9gLMt36JAg8AS98yikV/view"
      },
      {
        "label": "Listen to podcast (Portuguese)",
        "href": "https://drive.google.com/file/d/1WIHOYWwecUKKJScm4CiileJJz18qVNe9/view"
      },
      {
        "label": "View presentation (Portuguese PDF)",
        "href": "https://drive.google.com/file/d/1-db96LJfCQAyWV8c_frRAtkeulupacHg/view"
      }
    ],
    "eventLabel": "ai-policies-scientific-publishing-20261018"
  },
  {
    date: formatPublicDate("2026-10-11", "en") + " – " + formatPublicDate("2026-10-17", "en"),
    source: "UFG-AI Observatory · Curated feature",
    title: "Invisible signatures: how well do AI watermarks survive?",
    summary: "A podcast, presentation and video on provenance and watermark limitations: statistical detection is not absolute proof of authorship; rewriting and other transformations can degrade the signal.",
    links: [
      { label: "Listen to the podcast (in Portuguese)", href: "https://drive.google.com/file/d/1L1ChcDaz6ves1ddobAzVgPyBmYIgwi7x/view" },
      { label: "View LLM Watermark (in Portuguese)", href: "https://drive.google.com/file/d/1BwCAoazLO6euEso_W63046oPTuTFsIc9/view" },
      { label: "Google DeepMind video", href: "https://www.youtube.com/watch?v=HIUzrxQxTtw" },
    ],
    eventLabel: "watermarking-provenance-limitations",
  },
  {
    date: formatPublicDate("2026-10-04", "en") + " – " + formatPublicDate("2026-10-10", "en"),
    source: "UFG-AI Observatory · Curated dossier",
    title: "From intuition to J-Space: patterns, language and reflection",
    summary: "Two readings and a podcast connect implicit pattern recognition, selective representation and deliberate verification without mistaking a functional analogy for consciousness.",
    links: [
      { label: "Intuition and AI", href: "https://semiengineering.com/intuition-and-ai/" },
      { label: "J-Space study", href: "https://transformer-circuits.pub/2026/workspace/index.html" },
      { label: "Listen to the podcast (in Portuguese)", href: "https://drive.google.com/file/d/1ro42roPdwrfXNghWYzhM7n3R1RIiWYr0/view" },
    ],
    eventLabel: "intuition-jspace-patterns-language-reflection",
  },
  {
    date: formatPublicDate("2026-09-27", "en") + " – " + formatPublicDate("2026-10-03", "en"),
    source: "UFG-AI Observatory · Curated dossier",
    title: "AI in science: from tool to agent",
    summary: "A critical synthesis of the shift from analytical tool to scientific agent, connecting discovery, executable manuscripts, creativity, authorship and responsibility.",
    links: [
      { label: "The fifth age of science", href: "https://journals.plos.org/plosbiology/article?id=10.1371/journal.pbio.3003230" },
      { label: "Paper2Agent", href: "https://www.nature.com/articles/s41586-026-11044-y" },
      { label: "AI and relativity", href: "https://www.nature.com/articles/d41586-026-02804-x" },
      { label: "The mathematics controversy", href: "https://www.science.org/content/article/how-ai-math-breakthrough-ignited-controversy" },
    ],
    eventLabel: "ai-in-science-from-tool-to-agent",
  },
  {
    date: formatPublicDate("2026-09-19", "en") + " – " + formatPublicDate("2026-09-26", "en"),
    source: "UFG-AI Observatory · Curated dossier",
    title: "AI between alarm and evidence",
    summary: "Four readings on safety, consciousness, social choices and economic scenarios, distinguishing plausible warnings from forecasts and extrapolations.",
    links: [
      { label: "Dario Amodei", href: "https://darioamodei.com/post/we-must-pace-the-frontier" },
      { label: "Mustafa Suleyman", href: "https://mustafa-suleyman.ai/a-warning-about-model-welfare" },
      { label: "Pedro Novaes", href: "https://pnovaes.substack.com/p/sem-apocalipse-ou-redencao" },
      { label: "Anthropic economic scenarios", href: "https://www.anthropic.com/institute/econ-scenarios" },
    ],
    eventLabel: "ai-between-alarm-and-evidence",
  },
  {
    date: formatPublicDate("2026-09-12", "en") + " – " + formatPublicDate("2026-09-19", "en"),
    source: "UFG-AI Observatory · Practical guide",
    title: "Using AI beyond the browser",
    summary: "A step-by-step guide to using AI in the terminal and exploring what agents can do.",
    href: "#panorama",
    eventLabel: "ai-beyond-the-browser",
  },
  {
    date: formatPublicDate("2026-09-05", "en") + " – " + formatPublicDate("2026-09-11", "en"),
    source: "MIT · Education, learning and research",
    title: "AI in education: more than regulating tools",
    summary: "An MIT report on redesigning teaching, assessment and teacher education so AI can support learning without automating it.",
    href: "https://drive.google.com/file/d/1aiDFYVOyyv43PWB9TKzP3xzX85iCVf4s/view?usp=drivesdk",
    eventLabel: "mit-ai-committee-report",
  },
  {
    date: formatPublicDate("2026-08-29", "en") + " – " + formatPublicDate("2026-09-04", "en"),
    source: "Bill Gates · Gates Notes",
    title: "The turbulent age of AI is here. The choices we make now are crucial.",
    summary: "Bill Gates discusses how AI can advance health, education, agriculture and science while urgent public choices remain around work, inequality, safety and childhood.",
    links: [
      { label: "Read the essay", href: "https://www.gatesnotes.com/a-turbulent-ai-era-and-critical-choices-to-make" },
      { label: "Listen to the podcast (in Portuguese)", href: "https://drive.google.com/uc?export=download&id=1Ku_rnntTaz6fotiaAv3kCDRD8X1Mzo7Q" },
    ],
    eventLabel: "gates-turbulent-ai-era-critical-choices",
  },
  {
    date: formatPublicDate("2026-08-22", "en") + " – " + formatPublicDate("2026-08-28", "en"),
    source: "Exclusive interview · UFG-AI Observatory",
    title: "AI, art and design: critical repertoire in a time of transformation",
    summary: "An interview with Marcilon Almeida on how AI is reshaping creative processes without replacing human repertoire, judgment and expression.",
    href: "https://drive.google.com/file/d/1mHCzff-0WYGG146KlpidVwn9_oE-cvZU/view?usp=drivesdk",
    eventLabel: "entrevista-marcilon-almeida-ia-arte-design",
  },
  {
    date: formatPublicDate("2026-08-15", "en") + " – " + formatPublicDate("2026-08-21", "en"),
    source: "Laerte Ferreira · Essay",
    title: "The Geopolitics of AI and National Sovereignty",
    summary: "An essay on technological competition in AI and its consequences for autonomy, infrastructure and national sovereignty.",
    links: [
      { label: "Read the essay (in Portuguese)", href: "https://drive.google.com/file/d/1phb__uTl7uxzr0gIdj5SBd_1rCqLtHFJ/view" },
      { label: "Listen to the podcast (in Portuguese)", href: "https://drive.google.com/uc?export=download&id=1NfkckiNeegn9XtW3NxOsbOFn73MZ6GSq" },
    ],
    eventLabel: "geopolitica-ia-soberania-nacional",
  },
  {
    date: formatPublicDate("2026-08-07", "en") + " – " + formatPublicDate("2026-08-14", "en"),
    source: "Hybrid course · UFG/IESA/CIAMB",
    title: "Understanding and Using Generative AI for Earth Observation Data Processing and Analysis",
    summary: "A course on AI foundations and the practical application of models to remote-sensing image processing and classification.",
    href: "https://docs.google.com/forms/d/e/1FAIpQLScZuIGJyrRGRetn_nlsCNq-Hfih-ZmXBuv5fj82ebU60vs10w/viewform",
    eventLabel: "curso-ia-generativa-observacao-terra",
  },
  {
    date: formatPublicDate("2026-08-03", "en") + " – " + formatPublicDate("2026-08-06", "en"),
    source: "Folha de S.Paulo · Press observatory",
    title: "AI in the daily news",
    summary: "An editorial reading of Folha de S.Paulo’s coverage of AI across science, work, culture, regulation, territory and the environment.",
    href: "#daily-news",
    eventLabel: "daily-news",
  },
  {
    date: formatPublicDate("2026-07-24", "en") + " – " + formatPublicDate("2026-08-02", "en"),
    source: "Open Weights Ledger · Open letter",
    title: "Open Weights and American AI Leadership",
    summary: "An open letter on open-weight models, competition, cybersecurity, technological autonomy and United States leadership in AI.",
    href: "https://openweights.gitlawb.com/",
    eventLabel: "open-weights-american-ai-leadership",
  },
  {
    date: formatPublicDate("2026-07-20", "en"),
    source: "The Batch · DeepLearning.AI",
    title: "Kimi K3 marks a big shift in AI development; Thinking Machines launches its first general-purpose model",
    summary: "An issue covering model releases, AI agents on Android, Nemotron 3 Embed, NotebookLM and safety.",
    href: "https://charonhub.deeplearning.ai/kimi-k3-marks-a-big-shift-in-ai-development/",
    eventLabel: "the-batch-kimi-k3-thinking-machines",
  },
  {
    date: formatPublicDate("2026-05-29", "en"),
    source: "The Batch · DeepLearning.AI",
    title: "Gemini gets more expensive, European regulation slows down and agents start driving web traffic",
    summary: "An issue on model pricing, changes to the AI Act and the growth of online traffic driven by agents.",
    href: "https://www.deeplearning.ai/the-batch/tag/may-29-2026",
    eventLabel: "the-batch-may-29-2026",
  },
];


function translatedInitiatives(initiatives: Initiative[]) {
  return combineInitiatives(initiatives.map(initiative => ({ ...initiative, ...ecosystemInitiativeTranslationsEnglish[initiative.id], actionLabel: "Explore initiative (in Portuguese)" })), ecosystemFeaturedInitiativesEnglish);
}

const englishPageFromHash = () => portalPage(window.location.hash, true);

export function AppEnglish() {
  const [route, setRoute] = useState(window.location.hash);
  const [page, setPage] = useState(englishPageFromHash);
  const [catalog, setCatalog] = useState<CatalogLoadResult | null>(null);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const { added, setAdded, query, setQuery, selectedKeyword, setSelectedKeyword, keywordLocale, type, setType, theme, setTheme, visible, setVisible, setShowAll, sort, setSort, view, setView, item, filtersOpen, setFiltersOpen, detailHref, openDetail, closeDetail } = useCatalogExperience("all");
  const [showFeaturedHistory, setShowFeaturedHistory] = useState(false);
  const newsSummary = useNewsSummary(page === "home");
  const focusSearch = useRef(false);
  usePageNavigation(route, (!item || route === "#item") && ((page !== "catalog" && page !== "home") || !!catalog || !!error), true, focusSearch);

  useEffect(() => {
    let active = true;
    const refresh = async () => {
      setRefreshing(true);
      try {
        const result = await loadCatalog(undefined, "en", fallbackInitiatives);
        if (active) { setCatalog(result); setLastUpdated(new Date()); setError(""); }
      } catch (reason) {
        if (active) setError(reason instanceof Error ? reason.message : "The catalog could not be loaded.");
      } finally { if (active) setRefreshing(false); }
    };
    void refresh();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let trackedRoute = "";
    const syncPage = () => {
      const next = englishPageFromHash();
      setRoute(window.location.hash);
      setPage(next);

      const route = next === "panorama" ? "/en/#panorama" : next === "ecosystem" ? "/en/#ufg-ecosystem" : next === "daily-news" ? "/en/#daily-news" : next === "readings" ? "/en/#ai-readings" : "/en/";
      const pageTitle = next === "catalog" ? "Collection" : next === "about" ? "About" : next === "panorama" ? "Global Generative AI Landscape" : next === "survey" ? "AI policies in scholarly publishing" : next === "ecosystem" ? "UFG AI Ecosystem" : next === "daily-news" ? "AI in the daily news" : next === "readings" ? "AI Readings" : "UFG-AI Observatory";
      const title = `${pageTitle} | LAPIG/UFG`;
      if (window.location.hash !== "#item") document.title = title;
      const current = window.location.hash || "#top";
      if (trackedRoute !== current) { trackPageView(route, title); trackedRoute = current; }
    };
    syncPage();
    for (const event of ["hashchange", "popstate", "observatorio:location"]) window.addEventListener(event, syncPage);
    return () => { for (const event of ["hashchange", "popstate", "observatorio:location"]) window.removeEventListener(event, syncPage); };
  }, []);

  const articles = useMemo(() => (catalog?.articles || [])
    .filter((article) => article.type !== "noticia")
    .filter((article) => article.type !== "paper" || isPublicResearchPaper(article)), [catalog]);
  const counts = useMemo(() => Object.fromEntries(["all", ...categoryTypes].map((key) => [key, key === "all" ? articles.length : articles.filter((article) => article.type === key).length])) as Record<"all" | ArticleType, number>, [articles]);
  const nonPaperThemes = useMemo(() => catalogThemeOptions(articles.filter((article) => type === "all" || article.type === type).map((article) => article.type === "paper" ? paperResearchArea(article) || article.theme : article.theme), true).map(topic => topic.id), [articles, type]);
  const availableThemes = type === "paper" ? [...paperResearchAreas] : nonPaperThemes;
  const keywordSelection = useKeywordSelection(articles, selectedKeyword, keywordLocale, "en");
  const radarWindow = radarDateWindow();

  const orderArticles = useMemo(() => (left: Article, right: Article) =>
    (sort === "published" ? catalogDate(right.publishedAt) - catalogDate(left.publishedAt) : catalogDate(right.includedAt) - catalogDate(left.includedAt)) || newestFirst(left, right), [sort]);

  const filtered = useMemo(() => {
    const matchesSearch = catalogSearchMatcher(query);
    return articles.filter((article) => {
      const matchesType = type === "all" || article.type === type;
      const matchesTheme = theme === "all" || (article.type === "paper" ? readingTopic(paperResearchArea(article) || article.theme).id === readingTopic(theme).id : readingTopic(article.theme).id === readingTopic(theme).id);
      const matchesKeyword = !selectedKeyword || keywordSelection.ids.has(article.id);
      return (!added || addedInWindow(article, radarWindow)) && matchesType && matchesTheme && matchesKeyword && matchesSearch(article);
    }).sort(orderArticles);
  }, [articles, query, selectedKeyword, keywordSelection.ids, theme, type, orderArticles, added, radarWindow.start, radarWindow.end]);

  const displayed = filtered;

  const revealCatalog = () => {
    setSelectedKeyword(""); setAdded("");
    setVisible(6);
    setShowAll(true);
    window.location.hash = "catalog";
    trackEvent("search_from_hero_en", { event_category: "search", event_label: query.trim() || "all" });
    window.requestAnimationFrame(() => smoothScrollIntoView(document.getElementById("catalog-search")));
  };

  const selectCategory = (category: ArticleType) => {
    setQuery(""); setSelectedKeyword(""); setAdded(""); setType(category); setTheme("all"); setView(defaultCatalogView(category)); setVisible(6); setShowAll(true);
    window.requestAnimationFrame(() => smoothScrollIntoView(document.getElementById("catalog-search")));
  };
  const reset = () => { setQuery(""); setSelectedKeyword(""); setAdded(""); setType("all"); setTheme("all"); setVisible(6); setShowAll(true); };

  return <main id="top" className="site-shell pt-site-shell">
    <a className="skip-link" href="#page-content" onClick={skipToContent}>Skip to content</a>
    <PortalNavigation english route={route} onSearch={() => {
      focusSearch.current = true; setShowAll(true);
      if (page === "catalog" && !item) { document.getElementById("catalog-search-en")?.focus(); focusSearch.current = false; }
    }} />

    <div id="page-content" tabIndex={-1}>
    {item ? <ArticleDetail articles={articles} article={articles.find((article) => article.id === item)} loading={!catalog && !error} english onClose={closeDetail} /> : page === "about" ? <AboutPageEnglish articles={articles} loaded={!!catalog} /> : page === "panorama" ? <PanoramaPage english /> : page === "survey" ? <PoliticasIAPage english /> : page === "ecosystem" ? <EcosystemPage initiatives={translatedInitiatives(catalog?.initiatives ?? fallbackInitiatives)} english /> : page === "daily-news" ? <DailyNewsPageEnglish /> : page === "readings" ? <MediumReadingsPage articles={articles} loading={!catalog && !error} error={error} english detailHref={detailHref} onOpen={openDetail} /> : page === "home" ? <PortalHome english articles={articles} initiatives={translatedInitiatives(catalog?.initiatives ?? fallbackInitiatives)} catalog={!!catalog} error={error} query={query} setQuery={setQuery} setSelectedKeyword={setSelectedKeyword} setAdded={setAdded} revealCatalog={revealCatalog} detailHref={detailHref} openDetail={openDetail} featuredHistory={featuredHistoryEnglish} showFeaturedHistory={showFeaturedHistory} setShowFeaturedHistory={setShowFeaturedHistory} newsSummary={newsSummary} /> : <div id="catalog" className="pt-acervo-page">
    <div className="pt-internal-heading"><p className="eyebrow">Selected materials</p><h1 id="acervo-title">Collection</h1><p>Search by title, author, topic or keyword and explore the seven collections.</p><form className="hero-search" role="search" onSubmit={event => { event.preventDefault(); revealCatalog(); }}><Search size={20} aria-hidden="true" /><label className="sr-only" htmlFor="catalog-hero-search-en">Search the collection</label><input id="catalog-hero-search-en" value={query} onChange={event => { setQuery(event.target.value); setSelectedKeyword(""); setAdded(""); }} placeholder={catalog ? `Search ${articles.length.toLocaleString("en-US")} items` : "Search the collection"} /><button type="submit">Search</button></form></div>
    <PortalCollections articles={articles} type={type} onSelect={selectCategory} onExplore={revealCatalog} english loading={!catalog} />

    <section id="catalog-search" className="search-panel" aria-label="Search the collection">
      <label className="search-field"><Search size={23} /><span className="sr-only">Search the collection</span><input id="catalog-search-en" value={query} onChange={(event) => { setQuery(event.target.value); setSelectedKeyword(""); setAdded(""); setVisible(6); setShowAll(true); }} placeholder="Search by title, author, summary, topic or keyword" />{query && <button type="button" className="icon-button" onClick={() => { setQuery(""); setSelectedKeyword(""); setAdded(""); }} aria-label="Clear search"><X size={18} /></button>}</label>
      <button className="mobile-filter-toggle" aria-expanded={filtersOpen} aria-controls="catalog-filter-options" onClick={() => setFiltersOpen(!filtersOpen)}>Filter and sort <ChevronDown size={18} aria-hidden="true" /></button>
      <div id="catalog-filter-options" className={filtersOpen ? "filter-row is-open" : "filter-row"}><div className="type-tabs" role="group" aria-label="Publication type">{filterTypes.map((key) => <button type="button" key={key} className={type === key ? "active" : ""} onClick={() => { setType(key); setView(defaultCatalogView(key)); setTheme("all"); setVisible(6); setShowAll(true); }}>{typeLabels[key]} {catalog && <span>{counts[key]}</span>}</button>)}</div><label className="select-filter"><span className="sr-only">Filter by topic</span><select value={readingTopic(theme).id} onChange={(event) => { setTheme(event.target.value); setVisible(6); setShowAll(true); }}><option value="all">All topics</option>{availableThemes.map((item) => <option key={item} value={readingTopic(item).id}>{paperAreaLabels[item as PaperResearchArea] || readingTopic(item, true).label}</option>)}</select><ChevronDown size={17} /></label></div>
      <div className="catalog-toolbar"><label className="sort-control">Order by <select value={sort} onChange={(event) => { setSort(event.target.value as "added" | "published"); setVisible(6); }}><option value="added">Most recently added</option><option value="published">Most recently published</option></select></label><div hidden={defaultCatalogView(type) !== "cards"} className="view-switch" role="group" aria-label="Display"><button aria-pressed={view === "cards"} onClick={() => setView("cards")}>Cards</button><button aria-pressed={view === "list"} onClick={() => setView("list")}>List</button></div></div>
      {(added || query || selectedKeyword || type !== "all" || theme !== "all") && <div className="active-filters" aria-label="Active filters">{added && <button onClick={() => setAdded("")}>Added in the last 7 days ×</button>}{query && <button onClick={() => { setQuery(""); setSelectedKeyword(""); setAdded(""); }}>Search: {query} ×</button>}{selectedKeyword && <button onClick={() => setSelectedKeyword("")}>Topic: {keywordSelection.label} ×</button>}{type !== "all" && <button onClick={() => { setType("all"); setTheme("all"); }}>{typeLabels[type]} ×</button>}{theme !== "all" && <button onClick={() => setTheme("all")}>{type === "paper" ? paperAreaLabels[theme as PaperResearchArea] || readingTopic(theme, true).label : readingTopic(theme, true).label} ×</button>}<button onClick={reset}>Clear all</button></div>}
      <div className={`sync-line ${catalog?.warning ? "has-warning" : ""}`} aria-live="polite"><span>{catalog?.source === "google-sheets" ? <CheckCircle2 size={15} /> : <Clock3 size={15} />}{catalog?.warning || (lastUpdated ? `Catalog synchronized at ${lastUpdated.toLocaleTimeString("en", { hour: "2-digit", minute: "2-digit" })}` : "Loading catalog")}</span><button type="button" onClick={() => window.location.reload()} title="Refresh catalog" aria-label="Refresh catalog"><RefreshCw size={15} className={refreshing ? "spinning" : ""} /></button></div>
    </section>

    {error || keywordSelection.error ? <section className="empty-state" role="alert"><FileText size={30} /><h2>Catalog unavailable</h2><p>{error || keywordSelection.error}</p><button type="button" onClick={() => window.location.reload()}>Try again</button></section> : !catalog || keywordSelection.loading ? <section className="loading-state" aria-live="polite"><LoaderCircle className="spinning" size={28} /><span>Loading collection…</span></section> : <><section className="results-heading" aria-live="polite"><div><p className="eyebrow">Collection</p><h2>{`${displayed.length} ${displayed.length === 1 ? "item found" : "items found"}`}</h2></div>{(query || type !== "all" || theme !== "all") && <button type="button" className="clear-filters" onClick={reset}><X size={16} /> Clear filters</button>}</section>{displayed.length ? <div className={`article-grid view-${defaultCatalogView(type) === "cards" ? view : "list"}`}>{displayed.slice(0, visible).map((article) => <CatalogCard key={article.id} article={article} english layout={defaultCatalogView(type) === "cards" ? view : "list"} href={detailHref(article.id)} onOpen={openDetail} />)}</div> : <section className="empty-state"><Search size={30} /><h2>No items found</h2><p>Try another term or remove the filters.</p><button type="button" onClick={reset}>View full collection</button></section>}{visible < displayed.length && <button type="button" className="load-more" onClick={() => { const first = displayed[visible]; setVisible(value => value + 6); requestAnimationFrame(() => { const link = document.getElementById(`summary-${first?.id}`); link?.focus({ preventScroll: true }); link?.closest("article")?.scrollIntoView({ block: "start", behavior: "instant" }); }); }}>Load more items</button>}</>}
    {articles.length > 0 && <TopicRadar articles={articles} selected={keywordSelection.label} english onSelect={(label, period) => { setAdded(period === "7d" ? "7d" : ""); setQuery(""); setSelectedKeyword(label); setType("all"); setTheme("all"); setVisible(6); setShowAll(true); requestAnimationFrame(() => smoothScrollIntoView(document.getElementById("catalog-search"))); }} />}

</div>}
    </div>

    <PortalFooter english />
  </main>;
}
