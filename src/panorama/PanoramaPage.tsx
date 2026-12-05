import { useEffect, useState } from "react";
import { SectionNav } from "../SectionNav";
import { sectionNavigation, type SectionLink } from "../sectionNavigation";
import { trackEvent } from "../analytics";
import { PANORAMA_SITE, canonicalCompany } from "../panoramaData";
import { Timeline } from "./Timeline";
import { GuiaV6 } from "./guia/v6/GuiaV6";
import { FreeTools } from "./FreeTools";
import { loadPanoramaBenchmarks, loadPanoramaLaunches } from "../panoramaSource";
import { formatPublicDate } from "../dateLabels";
import { CalendarRange } from "lucide-react";
import { retrospectiveYear } from "../panoramaRetrospective";
import { isoToday } from "../panoramaTimeline";

/* Página do Panorama dentro do Observatório — a casca que as quatro abas
   compartilham. O iframe acabou: cada aba renderiza o próprio conteúdo, lendo
   os dados ao vivo do site do Panorama e da planilha dele.

   Rotas por hash: `#panorama` (régua) e as sub-rotas `#panorama/guia` e
   `#panorama/gratuitos`. A antiga `#panorama/como-usar` saiu em dez/2026 (o
   curso "Do chat ao agente" a substituiu) e redireciona para o curso. O App resolve qualquer hash
   que comece com `#panorama` como a página "panorama"; a sub-rota é lida aqui.
   Cada aba lê sua fonte viva, inclusive os textos e as cenas editoriais. */

type TabKey = "" | "guia" | "gratuitos";

const TABS: Array<{ key: TabKey; pt: string; en: string }> = [
  { key: "", pt: "Linha do tempo", en: "Timeline" },
  { key: "guia", pt: "Qual modelo usar", en: "Which model to use" },
  { key: "gratuitos", pt: "IAs gratuitas", en: "Free AI tools" },
];

const COURSE_URL = "https://lapig-ufg.github.io/observatorio-ia/do-chat-ao-agente/";
const OLD_USAGE_ROUTE = /^#panorama\/como-usar(?:[?/]|$)/;

/* Favorito antigo da aba "Como usar" (inclusive com ?secao=): a aba é escolhida
   como se o endereço já fosse a linha do tempo, e o aviso diz onde o conteúdo
   foi parar. A troca do endereço (sem entrada nova no histórico) acontece fora
   do render e avisa o roteador do portal, que também marca o menu. */
function readRoute() {
  const hash = window.location.hash;
  return OLD_USAGE_ROUTE.test(hash) ? { hash: "#panorama", moved: true } : { hash, moved: false };
}
function replaceMovedRoute() {
  const url = new URL(window.location.href);
  url.hash = "#panorama";
  window.history.replaceState(window.history.state, "", url);
  window.dispatchEvent(new Event("observatorio:location"));
}

export function PanoramaPage({ english = false }: { english?: boolean }) {
  const [initial] = useState(readRoute);
  const [route, setRoute] = useState(initial.hash);
  const [movedNotice, setMovedNotice] = useState(initial.moved);
  const sections = TABS.map(entry => ({ key: entry.key, href: `#panorama${entry.key ? `/${entry.key}` : ""}`, label: english ? entry.en : entry.pt }));
  const tab = sectionNavigation(sections, route).current!.key;
  const navigate = (section: SectionLink, position: "section-bar" | "pager") => trackEvent(english ? "panorama_tab_en" : "panorama_tab", {
    event_category: "navigation", event_label: section.key || "regua", position,
  });
  const [context, setContext] = useState<{ releases: number; companies: number; date: string } | null>(null);
  const [contextFailed, setContextFailed] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    setContext(null);
    setContextFailed(false);
    // A data é a da coleta publicada, nunca a data de visita ao portal.
    void Promise.all([loadPanoramaLaunches(english ? "en" : "pt", controller.signal), loadPanoramaBenchmarks(english ? "en" : "pt", controller.signal)])
      .then(([result, benchmarks]) => {
        if (!controller.signal.aborted) setContext({ releases: result.launches.length, companies: new Set(result.launches.map(item => canonicalCompany(item.company, result.config))).size, date: benchmarks.fetchedAt.slice(0, 10) });
      }).catch(() => { if (!controller.signal.aborted) setContextFailed(true); });
    return () => controller.abort();
  }, [english]);

  useEffect(() => {
    if (initial.moved) replaceMovedRoute();
    const onHashChange = () => {
      const next = readRoute();
      if (next.moved) replaceMovedRoute();
      setMovedNotice(next.moved);
      setRoute(next.hash);
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, [initial.moved]);

  /* Ao trocar de sub-página, o foco vai para o <h1> — a mesma convenção das
     páginas do App, para leitores de tela não continuarem na aba anterior. */
  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const heading = document.getElementById("panorama-title");
      if (heading) {
        heading.tabIndex = -1;
        heading.focus({ preventScroll: true });
        document.getElementById("page-content")?.scrollIntoView({ block: "start", behavior: "instant" });
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, [tab, english]);

  useEffect(() => {
    const label = TABS.find((entry) => entry.key === tab);
    // O App trata a página maior; depois dele, a sub-rota dá o título
    // específico, inclusive na entrada direta e na navegação pelo histórico.
    const frame = window.requestAnimationFrame(() => {
      document.title = `${english ? label?.en : label?.pt} | ${english ? "UFG-AI Observatory" : "Observatório UFG-IA"}`;
    });
    return () => window.cancelAnimationFrame(frame);
  }, [route, tab, english]);


  const introductions: Record<TabKey, string> = english ? {
    "": "Follow model releases since ChatGPT in November 2022, by company and ecosystem.",
    guia: "Each model's best result, what every effort level costs and takes, how the sources agree, and your own team.",
    gratuitos: "Free AI in the browser and installed on your computer: limits, catches and privacy, checked on the official pages.",
  } : {
    "": "Acompanhe os lançamentos desde o ChatGPT, em novembro de 2022, por empresa e ecossistema.",
    guia: "O melhor resultado de cada modelo, quanto custa e demora cada nível de esforço, o que dizem as outras fontes e a sua equipe.",
    gratuitos: "IA gratuita no navegador e instalada no seu computador: limites, poréns e privacidade, conferidos nas páginas oficiais.",
  };
  const openOriginalUrl = english ? `${PANORAMA_SITE}en/` : PANORAMA_SITE;

  return (
    <section id="panorama" className="panorama-page" aria-labelledby="panorama-title">
      <div className="panorama-intro panorama-masthead">
        <div className="panorama-heading">
          <h1 id="panorama-title">{english ? "Global Generative AI Landscape" : "Panorama da IA generativa"}</h1>
          {/* Retrospectiva do ano: perto do título (no computador), só na linha do
              tempo, que é quem abre a tela. No celular o botão fica na régua. */}
          {tab === "" && (
            <a
              className="panorama-retro-button panorama-retro-button--masthead"
              href="#panorama?retrospectiva"
              onClick={() => trackEvent(english ? "panorama_retro_open_en" : "panorama_retro_open", { event_category: "retrospective", event_label: "masthead" })}
            >
              <CalendarRange size={16} aria-hidden="true" />
              <span>{english ? `${retrospectiveYear(isoToday()).year} in review` : `Retrospectiva ${retrospectiveYear(isoToday()).year}`}</span>
            </a>
          )}
          <p className="panorama-context" aria-live="polite">{context ? (english
            ? `${context.releases} releases from ${context.companies} companies · data collected on ${formatPublicDate(context.date, "en")}`
            : `${context.releases} lançamentos de ${context.companies} empresas · dados de ${formatPublicDate(context.date)}`) : contextFailed ? (english ? "Collection context unavailable." : "Contexto da coleta indisponível.") : (english ? "Loading collection context…" : "Carregando o contexto da coleta…")}</p>
        </div>
      </div>

      <SectionNav sections={sections} route={route} label={english ? "Panorama sections" : "Seções do Panorama"} headingId="panorama-title" english={english} onNavigate={navigate} />
      {movedNotice && (
        <p className="panorama-moved-notice" role="status">
          <span>{english
            ? <>“Using AI beyond the browser” became the hands-on course <a href={COURSE_URL}>From chat to agent</a> (in Portuguese).</>
            : <>A aba “Como usar fora do navegador” virou o curso <a href={COURSE_URL}>Do chat ao agente</a>.</>}</span>
          <button type="button" onClick={() => setMovedNotice(false)} aria-label={english ? "Dismiss notice" : "Fechar aviso"}>×</button>
        </p>
      )}
      {/* Na linha do tempo, quem apresenta a régua é a frase do recorte, logo
          acima dela; um parágrafo a mais aqui só empurrava a régua para baixo. */}
      {tab !== "" && <p className="panorama-tab-intro">{introductions[tab]}</p>}

      {tab === "" ? <Timeline english={english} catalogTotal={context?.releases ?? 0} /> : tab === "guia" ? <GuiaV6 english={english} /> : <FreeTools english={english} referenceDate={context?.date} />}
      {tab === "guia" && <footer className="panorama-provenance panorama-page-source"><span>{english ? "Sources: Artificial Analysis, LMArena and Epoch AI · curation by LAPIG/UFG" : "Fontes: Artificial Analysis, LMArena e Epoch AI · curadoria LAPIG/UFG"}</span><a href={`${openOriginalUrl}guia.html`} target="_blank" rel="noreferrer">{english ? "Original Panorama" : "Panorama original"} ↗</a></footer>}
      <SectionNav sections={sections} route={route} label={english ? "Panorama sections" : "Seções do Panorama"} headingId="panorama-title" english={english} position="pager" onNavigate={navigate} />
    </section>
  );
}
