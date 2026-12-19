import { useEffect, useRef } from "react";
import { ArrowUpRight, ChartNoAxesCombined, FileText, Headphones, Presentation, TableProperties, Network } from "lucide-react";
import { trackEvent } from "./analytics";
import { assetUrl } from "./catalog";
import { radarDateWindow } from "./radarPeriod";

type Language = "pt" | "en";
type MaterialKind = "audio" | "presentation" | "document" | "survey" | "lesson" | "panorama";

const courseLinks = {
  overview: "https://lapig-ufg.github.io/observatorio-ia/do-chat-ao-agente/",
  lesson: "https://lapig-ufg.github.io/observatorio-ia/do-chat-ao-agente/aula.html",
  browserPractice: "https://lapig-ufg.github.io/observatorio-ia/do-chat-ao-agente/pratica.html",
  desktopPractice: "https://lapig-ufg.github.io/observatorio-ia/do-chat-ao-agente/pratica-3.html",
} as const;

const courseEditions = {
  pt: {
    startsOn: "2026-11-15",
    kicker: "Em destaque...",
    period: "15 a 20 nov 2026 · curso prático do Observatório UFG-IA",
    eyebrow: "Aprenda a usar IA no dia a dia",
    title: "Do chat ao agente",
    lead: "Um curso prático de oito horas, em dois encontros, para quem trabalha com documentos, planilhas e fotos e não programa. Comece pelo chat no navegador e pratique com a IA em uma pasta no seu computador. Em cada etapa, aprenda a conferir o resultado.",
    imageAlt: "Quatro personagens robóticos ao redor de uma mesa de dominó, com as peças e as fichas de regras à vista.",
    imageCredit: "Mesa de dominó da aula · Observatório UFG-IA",
    explore: "Três formas de começar",
    first: "A aula começa com demonstrações criadas com IA, como a gangorra que calcula o centro de massa e a mesa de dominó. Depois, os exercícios no navegador mostram como extrair tarefas de uma foto, conferir informações em documentos e revisar planilhas.",
    second: "Na última etapa, a prática passa para arquivos e pastas no computador, com exemplos de viagens, certificados e um mapa de Goiás. Cada exercício indica quais resultados conferir antes de usá-los.",
    quick: [{ kind: "lesson", label: "Acessar o curso", href: courseLinks.overview }],
    cards: [
      {
        meta: "Aula e gravações",
        title: "Assista à aula",
        description: "Percorra as três etapas e veja os exemplos gravados.",
        links: [{ kind: "lesson", label: "Abrir a aula", href: courseLinks.lesson }],
      },
      {
        meta: "Seis exercícios",
        title: "Pratique no navegador",
        description: "Trabalhe com fotos, documentos e planilhas no chat de IA que você já usa.",
        links: [{ kind: "lesson", label: "Abrir os exercícios no navegador", href: courseLinks.browserPractice }],
      },
      {
        meta: "Três exercícios",
        title: "Pratique no computador",
        description: "Trabalhe com pastas e arquivos de exemplo e confira os resultados de cada exercício.",
        links: [{ kind: "lesson", label: "Abrir os exercícios no computador", href: courseLinks.desktopPractice }],
      },
    ],
  },
  en: {
    kicker: "Featured",
    period: "Nov 15–20, 2026 · practical course from the UFG-AI Observatory",
    eyebrow: "Learn to use AI in everyday work",
    title: "From chat to agent",
    lead: "An eight-hour practical course over two sessions for people who work with documents, spreadsheets and photos and have no programming experience. Start with AI chat in your browser, then practise using AI with a folder on your computer. Learn to check the results at every stage.",
    imageAlt: "Four robot characters around a domino table, with the tiles and rule cards in view.",
    imageCredit: "Domino table from the course · UFG-AI Observatory",
    note: "The course and its materials are in Portuguese.",
    explore: "Three ways to get started",
    first: "The course begins with demonstrations made with AI, including a seesaw that calculates the centre of mass and a domino table. Browser exercises then show how to extract tasks from a photo, check information in documents and review spreadsheets.",
    second: "The final stage moves to files and folders on your computer, with examples involving travel records, certificates and a map of Goiás. Each exercise tells you what to check before using the results.",
    quick: [{ kind: "lesson", label: "Open the course (Portuguese)", href: courseLinks.overview }],
    cards: [
      {
        meta: "Lesson and recordings",
        title: "Watch the lesson",
        description: "Work through all three stages and watch the recorded examples.",
        links: [{ kind: "lesson", label: "Open the lesson (Portuguese)", href: courseLinks.lesson }],
      },
      {
        meta: "Six exercises",
        title: "Practise in the browser",
        description: "Work with photos, documents and spreadsheets in the AI chat you already use.",
        links: [{ kind: "lesson", label: "Open the browser exercises (Portuguese)", href: courseLinks.browserPractice }],
      },
      {
        meta: "Three exercises",
        title: "Practise on your computer",
        description: "Work with sample files and folders and check the results of each exercise.",
        links: [{ kind: "lesson", label: "Open the desktop exercises (Portuguese)", href: courseLinks.desktopPractice }],
      },
    ],
  },
} as const;

const educationLinks = {
  resolution: "https://www.in.gov.br/web/dou/-/resolucao-cne/cp-n-1-de-11-de-novembro-de-2026-744136563",
  presentation: "https://drive.google.com/file/d/1fnq7F2oIsrEtgSSmKknfFpWA80D3Udpo/view",
  audio: "https://drive.google.com/file/d/1tbsRLBdu299Yv8lXj0ytUO7dIyCwP4Nk/view",
  itemPt: "https://lapig-ufg.github.io/observatorio-ia/?item=documento-cne-cp-parecer-15-2026#item",
  itemEn: "https://lapig-ufg.github.io/observatorio-ia/en/?item=documento-cne-cp-parecer-15-2026#item",
} as const;

const educationEditions = {
  pt: {
    startsOn: "2026-11-20",
    kicker: "Em destaque...",
    period: "20 a 28 nov 2026 · Conselho Nacional de Educação",
    eyebrow: "Resolução CNE/CP nº 1/2026",
    title: "IA na educação brasileira",
    lead: "Quando a IA pode apoiar o ensino? A Resolução CNE/CP nº 1/2026 define regras por etapa, protege os dados dos estudantes e mantém a responsabilidade pedagógica com as pessoas. Conheça a norma, veja a apresentação e ouça o episódio.",
    imageAlt: "Uma professora conversa com dois estudantes diante de um caderno aberto. Um computador está ao lado.",
    imageCredit: "Ilustração editorial gerada com IA · Observatório UFG-IA",
    explore: "Materiais para entender a resolução",
    first: "A resolução entrou em vigor em 12 de novembro de 2026. O art. 46 dá 12 meses para que redes e instituições façam as adequações necessárias. As vedações do art. 41, como a vigilância biométrica contínua e as decisões exclusivamente automatizadas com efeitos relevantes, valem desde a publicação.",
    second: "Na Educação Infantil, a norma veda o uso de IA pelas crianças, mesmo com mediação. Nos anos iniciais do Ensino Fundamental, a interação de estudantes com IA generativa ou conversacional é vedada mesmo com supervisão. Nos anos finais, o uso de IA generativa só é admitido em atividades com mediação de profissionais da educação (arts. 21 a 23).",
    quick: [
      { kind: "document", label: "Ler a resolução no DOU", href: educationLinks.resolution },
      { kind: "document", label: "Ver a síntese e o parecer", href: educationLinks.itemPt },
      { kind: "presentation", label: "Ver a apresentação (PDF)", href: educationLinks.presentation },
      { kind: "audio", label: "Ouvir o episódio (12 min)", href: educationLinks.audio },
    ],
    note: "Na apresentação, a lâmina 6 reúne anos finais e Ensino Médio. O art. 23 da resolução trata dos anos finais do Ensino Fundamental.",
    cards: [
      {
        meta: "Diário Oficial da União · 12/11/2026",
        title: "Resolução CNE/CP nº 1/2026",
        description: "Texto oficial das diretrizes e ficha do Observatório com síntese de uma página, parecer integral e despacho de homologação.",
        links: [
          { kind: "document", label: "Ler o texto oficial", href: educationLinks.resolution },
          { kind: "document", label: "Abrir a ficha da norma", href: educationLinks.itemPt },
        ],
      },
      {
        meta: "Apresentação · PDF · 15 lâminas",
        title: "Diretrizes de IA na educação brasileira",
        description: "Guia visual sobre mediação docente, regras por etapa e níveis de risco. Na lâmina 7, a incorporação da política ao PDI e aos PPCs é prevista quando pertinente (art. 27, § 1º). Na lâmina 12, o relatório de impacto à proteção de dados é exigido quando aplicável (art. 40, § 2º, II).",
        links: [{ kind: "presentation", label: "Abrir a apresentação", href: educationLinks.presentation }],
      },
      {
        meta: "Áudio em português · 12 min",
        title: "Novas regras da IA nas escolas",
        description: "Episódio complementar sobre as diretrizes.",
        links: [{ kind: "audio", label: "Abrir o áudio no Drive", href: educationLinks.audio }],
      },
    ],
  },
  en: {
    kicker: "Featured",
    period: "Nov 20–28, 2026 · Brazil’s National Council of Education",
    eyebrow: "CNE/CP Resolution No. 1/2026",
    title: "AI in Brazilian education",
    lead: "When can AI support teaching? CNE/CP Resolution No. 1/2026 sets rules by stage of education, protects student data and keeps people responsible for teaching and assessment. Read the resolution, view the slides and listen to the episode.",
    imageAlt: "A teacher talks with two students over an open notebook, with a laptop to one side.",
    imageCredit: "AI-generated editorial illustration · UFG-AI Observatory",
    explore: "Materials for understanding the resolution",
    first: "The resolution took effect on November 12, 2026. Article 46 gives education systems and institutions 12 months to make the required adjustments. The prohibitions in Article 41, including continuous biometric surveillance and solely automated decisions with significant effects, have applied since publication.",
    second: "Children in early childhood education may not use AI, even with adult mediation. In the early grades of fundamental education, students may not interact with generative or conversational AI even under supervision. In the later grades, generative AI may only be used in activities mediated by education professionals (Articles 21–23).",
    quick: [
      { kind: "document", label: "Read the resolution (Portuguese)", href: educationLinks.resolution },
      { kind: "document", label: "See the English summary", href: educationLinks.itemEn },
      { kind: "presentation", label: "View the slides (Portuguese)", href: educationLinks.presentation },
      { kind: "audio", label: "Listen in Portuguese (12 min)", href: educationLinks.audio },
    ],
    note: "Slide 6 groups the later grades of fundamental education and upper secondary education. Article 23 addresses only the later grades of fundamental education.",
    cards: [
      {
        meta: "Brazilian Official Gazette · Nov 12, 2026",
        title: "CNE/CP Resolution No. 1/2026",
        description: "The official guidelines and the Observatory entry with a one-page English summary, the full opinion and the ministerial ratification notice.",
        links: [
          { kind: "document", label: "Read the official text (Portuguese)", href: educationLinks.resolution },
          { kind: "document", label: "Open the Observatory entry", href: educationLinks.itemEn },
        ],
      },
      {
        meta: "Presentation · 15 slides · Portuguese PDF",
        title: "AI guidelines for Brazilian education",
        description: "A visual guide to teacher mediation, rules by stage of education and risk levels. For slide 7, the resolution calls for including AI policies in institutional development and course plans where relevant (Article 27, § 1). For slide 12, a data protection impact report is required where applicable (Article 40, § 2, II).",
        links: [{ kind: "presentation", label: "Open the slides (Portuguese)", href: educationLinks.presentation }],
      },
      {
        meta: "Portuguese audio · 12 min",
        title: "New rules for AI in schools",
        description: "A companion episode about the guidelines.",
        links: [{ kind: "audio", label: "Open the audio in Drive (Portuguese)", href: educationLinks.audio }],
      },
    ],
  },
} as const;

const cnpqLinks = {
  officialGazette: "https://pesquisa.in.gov.br/imprensa/servlet/INPDFViewer?jornal=600&pagina=1&data=18/11/2026&captchafield=firstAccess",
  ordinanceCopy: "https://drive.google.com/file/d/1LWnSH0xonnHMDB1-XuGaspggNciwu1C4/view",
  guide: "https://drive.google.com/file/d/1QIekZMgybBVzZkaYGpQY4ZdkIsSuw-ud/view",
  resolution: "https://mecnormas.mec.gov.br/pesquisa/detalhar/15979",
  eos: "https://eos.org/opinions/seven-ways-to-use-llms-in-the-earth-and-space-sciences/",
  audio: "https://drive.google.com/file/d/1IFDhg_KEOEeP2UK0twbCASNxUgGT1Wik/view",
} as const;

const cnpqEditions = {
  pt: {
    startsOn: "2026-11-28",
    kicker: "Em destaque...",
    period: "28 nov a 5 dez 2026 · CNPq",
    eyebrow: "Portaria CNPq nº 3.004/2026",
    title: "IA na pesquisa e no ensino",
    lead: "A Portaria CNPq nº 3.004/2026 define como declarar e verificar o uso de IA na pesquisa apoiada pelo Conselho. Junto às diretrizes do CNE para a educação, ela aponta para uma abertura ao uso de IA com transparência, limites e responsabilidade humana.",
    imageAlt: "Uma pesquisadora confere dados em um caderno junto a um computador e a um mapa, enquanto um estudante observa.",
    imageCredit: "Ilustração editorial gerada com IA · Observatório UFG-IA",
    explore: "Documentos, apresentação e podcast",
    first: "A portaria, de 16 de novembro, foi publicada e entrou em vigor em 18 de novembro de 2026. Na pesquisa apoiada pelo CNPq, os pesquisadores devem declarar o uso de IA generativa nas etapas em que a empregaram, identificando a ferramenta, a versão quando disponível, a fase e a finalidade. A validação final cabe aos autores. Pareceristas devem preservar o sigilo e não podem inserir documentos de terceiros em ferramentas generativas. Projetos que envolvem treinamento de modelos também devem declarar o uso de IA preditiva.",
    second: "Publicada seis dias antes, a resolução do CNE estabelece condições de uso conforme a etapa de ensino e preserva a mediação pedagógica. O artigo de opinião da Eos ilustra como essa responsabilidade pode funcionar na pesquisa, com exemplos de programação, busca bibliográfica, análise de dados e teste de ideias. Os autores defendem conferir código, referências e resultados e proteger informações confidenciais.",
    quick: [
      { kind: "document", label: "Ler a portaria no DOU", href: cnpqLinks.officialGazette },
      { kind: "presentation", label: "Ver a apresentação (PDF)", href: cnpqLinks.guide },
      { kind: "audio", label: "Ouvir o podcast (24 min)", href: cnpqLinks.audio },
    ],
    cards: [
      { meta: "Diário Oficial da União · 18/11/2026", title: "Portaria CNPq nº 3.004/2026", description: "Diretrizes para IA generativa e preditiva na pesquisa científica apoiada pelo CNPq, com exigências de declaração, verificação e sigilo.", links: [
        { kind: "document", label: "Abrir a edição oficial do DOU (PDF)", href: cnpqLinks.officialGazette },
        { kind: "document", label: "PDF da portaria no Drive (alternativo)", href: cnpqLinks.ordinanceCopy },
      ] },
      { meta: "Apresentação didática · 10 slides", title: "Guia prático: IA na pesquisa científica", description: "Síntese ilustrada sobre declaração, validação humana, proteção de dados e avaliação por pares. Para as condições de anonimização e outras salvaguardas e os limites aos pareceristas, consulte os arts. 5º, 7º e 8º da Portaria nº 3.004/2026. Os critérios de pontuação e penalidades do slide 9 estão detalhados na Portaria nº 3.005/2026, publicada na mesma edição do DOU.", links: [
        { kind: "presentation", label: "Abrir a apresentação (PDF)", href: cnpqLinks.guide },
      ] },
      { meta: "MEC Normas · 12/11/2026", title: "Resolução CNE/CP nº 1/2026", description: "Diretrizes para o uso de IA na educação brasileira, com mediação pedagógica, proteção de dados e regras por etapa.", links: [
        { kind: "document", label: "Ler no MEC Normas", href: cnpqLinks.resolution },
        { kind: "document", label: "Ver a síntese do Observatório", href: educationLinks.itemPt },
      ] },
      { meta: "Eos · Opinião · 20/11/2026", title: "Seven Ways to Use LLMs in the Earth and Space Sciences", description: "Enrico Camporeale e Jacob Bortnik descrevem sete usos de modelos de linguagem nas ciências da Terra e do espaço, com exemplos e cuidados baseados na experiência dos autores.", links: [
        { kind: "document", label: "Ler na Eos (em inglês)", href: cnpqLinks.eos },
      ] },
      { meta: "Podcast em português · 24 min", title: "Regras de IA na educação e ciência", description: "Episódio complementar aos dois atos reunidos nesta edição.", links: [
        { kind: "audio", label: "Abrir o áudio no Drive", href: cnpqLinks.audio },
      ] },
    ],
  },
  en: {
    kicker: "Featured",
    period: "Nov 28–Dec 5, 2026 · CNPq",
    eyebrow: "CNPq Ordinance No. 3,004/2026",
    title: "AI in research and education",
    lead: "CNPq Ordinance No. 3,004/2026 sets out how to disclose and verify AI use in research supported by Brazil’s national research council. Alongside the National Council of Education guidelines, it points toward wider use of AI with transparency, limits and human accountability.",
    imageAlt: "A researcher checks data in a notebook beside a laptop and a map while a student looks on.",
    imageCredit: "AI-generated editorial illustration · UFG-AI Observatory",
    explore: "Documents, slides and podcast",
    first: "Dated November 16, the ordinance was published and took effect on November 18, 2026. In CNPq-supported research, researchers must disclose generative AI use at each stage where it was used, naming the tool, its version if available, the stage and the purpose. Authors remain responsible for final validation. Reviewers must maintain confidentiality and must not submit third-party documents to generative AI tools. Projects that involve training models must also disclose the use of predictive AI.",
    second: "Published six days earlier, the education council’s resolution sets conditions by stage of education and preserves the role of educators in guiding learning. The Eos opinion article illustrates what that responsibility can look like in research, with examples from coding, literature searches, data analysis and testing ideas. The authors advocate checking code, references and results and protecting confidential information.",
    quick: [
      { kind: "document", label: "Read the official gazette (Portuguese)", href: cnpqLinks.officialGazette },
      { kind: "presentation", label: "View the slides (Portuguese PDF)", href: cnpqLinks.guide },
      { kind: "audio", label: "Listen in Portuguese (24 min)", href: cnpqLinks.audio },
    ],
    cards: [
      { meta: "Brazilian Official Gazette · Nov 18, 2026", title: "CNPq Ordinance No. 3,004/2026", description: "Guidelines for generative and predictive AI in CNPq-supported research, including disclosure, verification and confidentiality.", links: [
        { kind: "document", label: "Open the official gazette (Portuguese PDF)", href: cnpqLinks.officialGazette },
        { kind: "document", label: "Ordinance PDF in Drive (alternate, Portuguese)", href: cnpqLinks.ordinanceCopy },
      ] },
      { meta: "Presentation in Portuguese · 10 slides", title: "Practical guide to AI in scientific research", description: "An illustrated overview of disclosure, human validation, data protection and peer review. See Articles 5, 7 and 8 of Ordinance No. 3,004/2026 for the conditions on anonymization and other safeguards and the rules for reviewers. The scoring and penalty criteria summarized on slide 9 are set out in Ordinance No. 3,005/2026, published in the same gazette issue.", links: [
        { kind: "presentation", label: "Open the slides (Portuguese PDF)", href: cnpqLinks.guide },
      ] },
      { meta: "MEC Normas · Nov 12, 2026", title: "CNE/CP Resolution No. 1/2026", description: "Guidelines for AI use in Brazilian education, with educator guidance, data protection and rules by stage of education.", links: [
        { kind: "document", label: "Read at MEC Normas (Portuguese)", href: cnpqLinks.resolution },
        { kind: "document", label: "See the Observatory’s English summary", href: educationLinks.itemEn },
      ] },
      { meta: "Eos · Opinion · Nov 20, 2026", title: "Seven Ways to Use LLMs in the Earth and Space Sciences", description: "Enrico Camporeale and Jacob Bortnik describe seven uses of language models in Earth and space science, drawing on their own experience for examples and cautions.", links: [
        { kind: "document", label: "Read in Eos", href: cnpqLinks.eos },
      ] },
      { meta: "Portuguese podcast · 24 min", title: "AI rules in education and science", description: "A companion episode on the two measures featured this week.", links: [
        { kind: "audio", label: "Open the audio in Drive (Portuguese)", href: cnpqLinks.audio },
      ] },
    ],
  },
} as const;

const retrospectiveLinks = {
  pdf: "https://drive.google.com/file/d/1aoCpePe2_taST5z83PEbUaegnBjRTC5S/view",
  panoramaPt: "https://lapig-ufg.github.io/observatorio-ia/#panorama?retrospectiva",
  panoramaEn: "https://lapig-ufg.github.io/observatorio-ia/en/#panorama?retrospectiva",
  slides: "https://drive.google.com/file/d/1LOfr_rFcIDjp9yyQLBhRFiw5Ot1bC0FG/view",
  audio: "https://drive.google.com/file/d/1zWtY4ZLJPxaRMn3SKddFDcq47EkMIM8O/view",
} as const;

const retrospectiveEditions = {
  pt: {
    startsOn: "2026-12-06",
    kicker: "Em destaque...",
    period: "6 a 12 dez 2026 · Laerte Guimarães Ferreira · Observatório UFG-IA",
    eyebrow: "Balanço de 2026",
    title: "Retrospectiva IA 2026",
    lead: "Em 2026, os modelos de IA passaram a executar tarefas com ferramentas e mais desenvolvedores disponibilizaram os pesos de seus modelos. A retrospectiva acompanha como essas mudanças repercutiram na pesquisa, na educação, no trabalho e nas disputas por segurança, soberania e infraestrutura.",
    imageAlt: "Uma mão articulada move uma peça sobre um livro aberto, entre um laboratório, um chip e um centro de dados.",
    imageCredit: "Ilustração editorial gerada com IA · Observatório UFG-IA",
    explore: "Oito dimensões da retrospectiva",
    first: "O ensaio reúne registros da Folha de S.Paulo, do Medium, do acervo audiovisual e do Panorama de modelos do Observatório, bem como políticas editoriais, normas brasileiras e notícias do início de dezembro.",
    second: "Os acervos têm recortes e ritmos de coleta diferentes. O texto explicita os limites das contagens, distingue interpretação de fatos reportados e declara como a IA foi usada na preparação.",
    quick: [
      { kind: "document", label: "Ler a retrospectiva (PDF)", href: retrospectiveLinks.pdf },
      { kind: "panorama", label: "Explorar os gráficos do Panorama", href: retrospectiveLinks.panoramaPt },
      { kind: "presentation", label: "Ver a apresentação (12 slides)", href: retrospectiveLinks.slides },
      { kind: "audio", label: "Ouvir o podcast (17 min)", href: retrospectiveLinks.audio },
    ],
    cards: [
      { meta: "Agentes", title: "Os modelos ganharam mãos", description: "Da conversa à execução de tarefas com ferramentas. O texto discute autonomia, verificação e supervisão.", links: [] },
      { meta: "Pesos abertos", title: "Quem paga a conta?", description: "O ensaio examina como nuvem, infraestrutura, customização e política industrial sustentam a abertura dos pesos.", links: [] },
      { meta: "Ciência", title: "Provas que ninguém leu e regras que enfim chegaram", description: "A verificação formal de provas, as aplicações científicas e as novas regras de pesquisa trazem perguntas sobre validação, autoria e declaração de uso.", links: [] },
      { meta: "Educação", title: "Da proibição ao letramento", description: "A discussão brasileira passa pela mediação docente, pela formação de professores e pela capacidade de avaliar quando e como usar IA.", links: [] },
      { meta: "Trabalho", title: "A porta de entrada está estreitando", description: "O ensaio compara os sinais sobre contratação e tarefas de entrada, com atenção ao aprendizado dos profissionais que iniciam a carreira.", links: [] },
      { meta: "Segurança", title: "Quando o agente encontra o atalho", description: "Episódios e avaliações discutidos no texto põem em foco permissões, isolamento, auditoria e supervisão de agentes.", links: [] },
      { meta: "Soberania e geopolítica", title: "O acesso à IA virou concessão", description: "Controles de exportação, disputa por chips e alianças internacionais ajudam a entender de quem depende o acesso à IA.", links: [] },
      { meta: "Infraestrutura, energia e ambiente", title: "A nuvem tem endereço", description: "O texto acompanha os custos de água e energia dos centros de dados e as decisões que cabem aos territórios onde se instalam.", links: [] },
    ],
  },
  en: {
    kicker: "Featured",
    period: "Dec 6–12, 2026 · Laerte Guimarães Ferreira · UFG-AI Observatory",
    eyebrow: "2026 in review",
    title: "AI in 2026: A Year in Review",
    lead: "In 2026, AI models began carrying out tasks with tools, and more developers made model weights available. This review follows what those changes meant for research, education, work and debates over security, sovereignty and infrastructure.",
    imageAlt: "An articulated hand moves a piece on an open book, surrounded by a laboratory, a chip and a data centre.",
    imageCredit: "AI-generated editorial illustration · UFG-AI Observatory",
    explore: "Eight dimensions of the review",
    first: "The essay draws on Folha de S.Paulo, Medium, the Observatory’s audiovisual collection and AI Model Panorama, along with editorial policies, Brazilian regulations and news from early December.",
    second: "The collections cover different periods and were assembled at different rates. The essay explains the limits of its counts, distinguishes interpretation from reported facts and discloses how AI was used in its preparation.",
    quick: [
      { kind: "document", label: "Read the review (Portuguese PDF)", href: retrospectiveLinks.pdf },
      { kind: "panorama", label: "Explore the Panorama charts", href: retrospectiveLinks.panoramaEn },
      { kind: "presentation", label: "View the slides (Portuguese PDF)", href: retrospectiveLinks.slides },
      { kind: "audio", label: "Listen in Portuguese (17 min)", href: retrospectiveLinks.audio },
    ],
    cards: [
      { meta: "Agents", title: "Models gained hands", description: "From conversation to carrying out tasks with tools. The essay discusses autonomy, verification and supervision.", links: [] },
      { meta: "Open weights", title: "Who pays the bill?", description: "The essay examines how cloud services, infrastructure, customisation and industrial policy support open weights.", links: [] },
      { meta: "Science", title: "Proofs no one read and rules that finally arrived", description: "Formal proof verification, scientific applications and new research rules raise questions about validation, authorship and disclosure.", links: [] },
      { meta: "Education", title: "From prohibition to literacy", description: "The Brazilian debate centres on teacher guidance and training, and on learning when and how to use AI.", links: [] },
      { meta: "Work", title: "The entry door is narrowing", description: "The essay compares signals on hiring and entry-level tasks, with attention to how early-career workers learn.", links: [] },
      { meta: "Security", title: "When the agent finds a shortcut", description: "Reported incidents and evaluations bring agent permissions, isolation, auditing and supervision into focus.", links: [] },
      { meta: "Sovereignty and geopolitics", title: "Access to AI became a concession", description: "Export controls, competition for chips and international alliances shape who can gain access to AI and on whose terms.", links: [] },
      { meta: "Infrastructure, energy and the environment", title: "The cloud has an address", description: "The essay follows the water and energy costs of data centres and the decisions facing their host communities.", links: [] },
    ],
  },
} as const;

const fieldGuideLinks = {
  guide: "https://barroso2501.github.io/guia-llm-conservacao/",
  capes: "https://www.gov.br/capes/pt-br/centrais-de-conteudo/documentos/portaria-ia-capes.pdf/@@display-file/file",
} as const;

const fieldGuideEditions = {
  pt: {
    startsOn: "2026-12-19",
    kicker: "Em destaque...",
    period: "20 a 26 dez 2026",
    eyebrow: "IA no trabalho analítico",
    title: "Guia de campo para usar LLMs no trabalho analítico",
    author: "Mário Barroso",
    affiliation: "The Nature Conservancy (TNC Brasil)",
    lead: "Como usar IA no trabalho analítico, da primeira pergunta à revisão do resultado? O guia nasceu da experiência de Mário Barroso em conservação e análise espacial. Dar contexto, verificar respostas, documentar o uso e proteger dados são práticas que se aplicam a qualquer área e convergem com a Portaria CAPES nº 494/2026 para a pós-graduação stricto sensu.",
    imageAlt: "Uma pessoa confere a resposta da IA no computador com uma fonte impressa. Um mapa aparece no canto da mesa.",
    imageCredit: "Ilustração editorial gerada com IA · Observatório UFG-IA",
    explore: "Quatro práticas do guia",
    first: "O guia combina exemplos da conservação, exercícios e roteiros de estudo. A mesma rotina vale ao revisar uma referência, conferir uma análise de dados ou preparar um relatório em outra área. Comece com uma tarefa delimitada e defina como você vai conferir o resultado.",
    second: "A Portaria CAPES nº 494 é de 10 de dezembro de 2026 e saiu no Diário Oficial da União de 14 de dezembro. O art. 14 exige que o uso de IA seja declarado no próprio trabalho acadêmico, com indicação dos sistemas usados e da finalidade. No capítulo sobre propostas, projetos, bolsas e prestação de contas, os arts. 29 a 31 tratam da supervisão humana e exigem que o usuário verifique e valide o conteúdo produzido com IA.",
    quick: [
      { kind: "document", label: "Ler o guia de Mário Barroso", href: fieldGuideLinks.guide },
      { kind: "document", label: "Ler a Portaria CAPES nº 494 (PDF)", href: fieldGuideLinks.capes },
    ],
    cards: [
      { meta: "Contexto", title: "Delimite a tarefa", description: "Explique o objetivo, os dados disponíveis e o formato esperado. Indique o que a ferramenta deve fazer quando faltarem informações.", links: [] },
      { meta: "Verificação", title: "Confira as respostas", description: "Volte às fontes originais, confira referências e teste cálculos ou código antes de usar a resposta no seu trabalho.", links: [] },
      { meta: "Documentação", title: "Registre onde a IA entrou", description: "Anote a ferramenta, a finalidade, o que foi gerado e as verificações ou alterações que você fez.", links: [] },
      { meta: "Privacidade", title: "Proteja os dados", description: "Avalie a sensibilidade dos dados antes de enviá-los a uma ferramenta e prefira exemplos sintéticos quando eles forem suficientes para a tarefa.", links: [] },
    ],
  },
  en: {
    kicker: "Featured",
    period: "Dec 20–26, 2026",
    eyebrow: "AI in analytical work",
    title: "A field guide to using LLMs in analytical work",
    author: "Mário Barroso",
    affiliation: "The Nature Conservancy (TNC Brasil)",
    lead: "How do you use AI in analytical work, from the first question to checking the result? The guide grew out of Mário Barroso’s experience in conservation and spatial analysis. Giving context, checking responses, documenting AI use and protecting data are practices that apply in any field and align with Brazil’s CAPES Ordinance No. 494/2026 for master’s and doctoral education.",
    imageAlt: "A person checks an AI response on a laptop against a printed source. A map sits at the corner of the desk.",
    imageCredit: "AI-generated editorial illustration · UFG-AI Observatory",
    explore: "Four practices from the guide",
    first: "The guide combines conservation examples, exercises and study plans. The same routine applies when checking a reference, reviewing a data analysis or preparing a report in another field. Start with a well-defined task and decide how you will check the result.",
    second: "CAPES Ordinance No. 494 is dated December 10, 2026, and appeared in Brazil’s Official Gazette on December 14. Article 14 requires academics to disclose in the work itself which AI systems they used and for what purpose. In the chapter on proposals, projects, fellowships and reporting, Articles 29 to 31 address human oversight and require users to check and validate AI-assisted content.",
    quick: [
      { kind: "document", label: "Read Mário Barroso’s guide", href: fieldGuideLinks.guide },
      { kind: "document", label: "Read CAPES Ordinance No. 494 (Portuguese PDF)", href: fieldGuideLinks.capes },
    ],
    cards: [
      { meta: "Context", title: "Define the task", description: "Explain the goal, the data available and the expected format. Say what the tool should do if information is missing.", links: [] },
      { meta: "Verification", title: "Check the responses", description: "Go back to the original sources, check references and test calculations or code before using a response in your work.", links: [] },
      { meta: "Documentation", title: "Record where you used AI", description: "Record the tool, its purpose, what it generated and what you checked or changed.", links: [] },
      { meta: "Privacy", title: "Protect the data", description: "Assess how sensitive your data are before sending them to a tool, and use synthetic examples when they suffice for the task.", links: [] },
    ],
  },
} as const;

const editions = { course: courseEditions, education: educationEditions, cnpq: cnpqEditions, retrospective: retrospectiveEditions, fieldGuide: fieldGuideEditions } as const;
const coverImages = {
  course: { src: "do-chat-ao-agente/assets/img/domino.jpg", width: 1600, height: 900 },
  education: { src: "covers/ia-educacao-brasileira-2026-11-22-1280.webp", small: "covers/ia-educacao-brasileira-2026-11-22-640.webp", width: 1280, height: 720 },
  cnpq: { src: "covers/ia-pesquisa-cnpq-2026-11-29-1280.webp", small: "covers/ia-pesquisa-cnpq-2026-11-29-640.webp", width: 1280, height: 720 },
  retrospective: { src: "covers/retrospectiva-ia-2026-ilustracao-1280.webp", small: "covers/retrospectiva-ia-2026-ilustracao-640.webp", width: 1280, height: 853 },
  fieldGuide: { src: "covers/guia-llms-trabalho-analitico-2026-12-20-1280.webp", small: "covers/guia-llms-trabalho-analitico-2026-12-20-640.webp", width: 1280, height: 853 },
} as const;

export function featuredEdition(now = new Date()) {
  const date = radarDateWindow(now).end;
  if (date >= fieldGuideEditions.pt.startsOn) return "fieldGuide";
  if (date >= retrospectiveEditions.pt.startsOn) return "retrospective";
  if (date >= cnpqEditions.pt.startsOn) return "cnpq";
  if (date >= educationEditions.pt.startsOn) return "education";
  return "course";
}

// O Sobre reaproveita a data editorial da edição, sem manter uma segunda cópia.
export function featuredPeriod(language: Language) {
  return editions[featuredEdition()][language].period.split(" · ")[0];
}

function MaterialIcon({ kind }: { kind: MaterialKind }) {
  if (kind === "panorama") return <ChartNoAxesCombined size={15} aria-hidden="true" />;
  if (kind === "audio") return <Headphones size={15} aria-hidden="true" />;
  if (kind === "presentation") return <Presentation size={15} aria-hidden="true" />;
  if (kind === "document") return <FileText size={15} aria-hidden="true" />;
  if (kind === "lesson") return <Network size={15} aria-hidden="true" />;
  if (kind === "survey") return <TableProperties size={15} aria-hidden="true" />;
  return <ArrowUpRight size={15} aria-hidden="true" />;
}

export function FeaturedDebate({ language, weeklyBadge = false }: { language: Language; weeklyBadge?: boolean }) {
  const key = featuredEdition();
  const edition = editions[key][language];
  const cover = coverImages[key];
  const Title = weeklyBadge || language === "pt" ? "h3" : "h2";
  const introRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = introRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      trackEvent("view_featured_highlight", { event_category: "engagement", event_label: edition.title, language });
      observer.disconnect();
    }, { threshold: 0.5 });
    observer.observe(el);
    return () => observer.disconnect();
  }, [edition.title, language]);

  const trackMaterial = (material: MaterialKind, label: string, href: string) => {
    trackEvent("open_featured_material", { event_category: "content", event_label: label, material, featured_edition: edition.title, language });
    // O GA4 só emite o evento automático "click" para links externos.
    // Registre também os acessos aos materiais do próprio Observatório.
    if (href.startsWith(`${window.location.origin}/`)) {
      trackEvent("click", { link_url: href, link_domain: window.location.hostname, link_text: label, outbound: false });
    }
    if (material === "survey") trackEvent("open_featured_survey", { event_category: "content", event_label: href, language });
  };

  return <>
    <div className="weekly-highlight-kicker">{!weeklyBadge && <span>{edition.kicker}</span>}{weeklyBadge && <p className="pt-weekly-badge">{language === "en" ? "New edition every Sunday" : "Nova edição todo domingo"}</p>}<span>{edition.period}</span></div>
    <div className="featured-debate-intro" ref={introRef}>
      <div className="featured-debate-copy">
        {!weeklyBadge && <p className="eyebrow">{edition.eyebrow}</p>}
        <Title id="weekly-highlight-title">{edition.title}</Title>
        {"author" in edition && <p className="featured-debate-byline"><strong>{edition.author}</strong> · {edition.affiliation}</p>}
        <p>{edition.lead}</p>
        <div className="featured-quick-links">
          {edition.quick.map((link) => <a key={link.href} href={link.href} target="_blank" rel="noreferrer" onClick={() => trackMaterial(link.kind, link.label, link.href)}><MaterialIcon kind={link.kind} /> {link.label}</a>)}
        </div>
        {"note" in edition && <small className="featured-material-note">{edition.note}</small>}
      </div>
      <figure className="featured-debate-art">
        <img src={assetUrl(cover.src)} srcSet={"small" in cover ? `${assetUrl(cover.small)} 640w, ${assetUrl(cover.src)} 1280w` : undefined} sizes={"small" in cover ? "(max-width: 760px) calc(100vw - 56px), 510px" : undefined} alt={edition.imageAlt} width={cover.width} height={cover.height} decoding="async" />
        <figcaption>{edition.imageCredit}</figcaption>
      </figure>
    </div>
    <details className="featured-reading">
    <summary>{language === "pt" ? "Explorar a análise e as conexões" : "Explore the analysis and connections"}</summary>
    <div className="featured-full-analysis"><p>{edition.first}</p><p>{edition.second}</p></div>
    <div className="featured-debate-list" aria-label={edition.explore}>
      <p className="eyebrow">{edition.explore}</p>
      <div className={`featured-debate-grid${edition.cards.length >= 4 ? " featured-debate-grid-two-columns" : ""}`}>
        {edition.cards.map((item) => <article className="featured-debate-card" key={item.title}>
          <p className="featured-debate-meta">{item.meta}</p>
          <h3>{item.title}</h3>
          <p>{item.description}</p>
          {item.links.length > 0 && <div className="featured-debate-links">
            {item.links.map((link) => <a key={link.href} href={link.href} target={link.href.startsWith("#") ? undefined : "_blank"} rel={link.href.startsWith("#") ? undefined : "noreferrer"} onClick={() => trackMaterial(link.kind, `${item.title}: ${link.label}`, link.href)}><MaterialIcon kind={link.kind} /> {link.label}</a>)}
          </div>}
        </article>)}
      </div>
    </div>
    </details>
  </>;
}
