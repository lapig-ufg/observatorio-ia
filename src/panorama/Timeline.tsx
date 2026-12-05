import { formatPublicDate } from "../dateLabels";
import { ArrowUpRight, AudioLines, Bot, CalendarClock, CalendarDays, Check, ChevronDown, Clapperboard, CornerDownLeft, Download, Earth, FileDown, Filter, FlaskConical, Image as ImageIcon, Layers, LoaderCircle, Maximize2, MessageSquareText, Minus, Mountain, Plus, RefreshCw, Search, Wrench, X } from "lucide-react";
import { lazy, Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { trackEvent } from "../analytics";
import { CompanyMark } from "./CompanyMark";
import { PanoramaSkeleton } from "./EditorialShared";
import { RetroIcone } from "./RetroIcone";
import { Flag, FlagInSvg, countryFlag, ecosystemFlag } from "./Flag";
import {
  PANORAMA_EPOCH,
  PANORAMA_SITE,
  benchmarkScoresForLaunch,
  canonicalCompany,
  catalogWithoutCurated,
  companyColor,
  companyCountry,
  companyEcosystem,
  daysSinceEpoch,
  launchForModel,
  type PanoramaBenchmarks,
  type PanoramaCatalogModel,
  type PanoramaConfig,
  type PanoramaLaunch,
} from "../panoramaData";
import { loadPanoramaBenchmarks, loadPanoramaCatalog, loadPanoramaLaunches, type PanoramaLocale } from "../panoramaSource";
import {
  buildTimelineGroups,
  clampPxPerDay,
  companyInitials,
  defaultFilters,
  DEFAULT_DETAIL,
  ECOSYSTEM_ORDER,
  FRONTIER_LABS,
  frontierByYearCompanies,
  hiddenByScope,
  isFrontierItem,
  isFrontierLab,
  revealFilters,
  storyOf,
  storyView,
  TIMELINE_KINDS,
  TIMELINE_STORIES,
  type TimelineStoryId,
  facetOptions,
  filterTimelineItems,
  hasKindIcon,
  isoToday,
  KIND_ICON_W,
  periodRange,
  fitPxPerDay,
  groupedByMonth,
  initialsFontSize,
  latestAdditions,
  latestReleases,
  MIN_COMPANY_TRACK,
  pillSpec,
  popoverPlacement,
  stackPills,
  stripDiacritics,
  kindLabel,
  timelineCsv,
  trackHeight,
  ZOOM,
  type PlacedPill,
  type HiddenCompanies,
  type TimelineCsvLabels,
  type TimelineDetail,
  type TimelineEcosystem,
  type TimelineFilters,
  type TimelineGroup,
  type TimelineItem,
  type TimelineLevel,
  type TimelineMonthGroup,
  type TimelineTrack,
} from "../panoramaTimeline";
import { guideModelHref, parseRulerDeepLink } from "../panoramaGuide";
import { retrospectiveYear, type RetroLaunch } from "../panoramaRetrospective";

/* A Retrospectiva do ano vem num pedaço à parte (com o CSS dela): só baixa
   quando alguém aperta o botão ou chega pelo link `#panorama?retrospectiva`. */
const Retrospectiva = lazy(() => import("./retro/Retrospectiva"));
const RETRO_HASH = /^#panorama\?(?:.*&)?retrospectiva(?:[=&]|$)/;

/* A régua (linha do tempo) do Panorama, desenhada aqui dentro — sem iframe.

   Dados: `loadPanoramaLaunches` traz os níveis 1 (marcos) e 2 (secundários)
   da planilha viva; o catálogo da Artificial Analysis (nível 3) só é baixado
   quando o leitor liga a régua ampliada, para o primeiro paint não esperar
   por um arquivo que a maioria das visitas não usa (mesma regra do Panorama).

   Geometria portada de assets/render.js: pílulas empilhadas em lanes em torno
   do eixo da trilha, eixo de anos, linha de "hoje". A lógica pura mora em
   panoramaTimeline.ts, testada à parte.

   Rolagem (computador): quem rola na vertical é a PÁGINA — a régua ocupa a
   altura de que precisa, sem caixa com rolagem dentro de rolagem (o defeito
   do iframe que viemos aposentar). O contêiner próprio rola só na
   horizontal; o eixo de anos é um elemento sticky na página, logo abaixo do
   cabeçalho do site, com o scrollLeft sincronizado; e os rótulos das trilhas
   ficam numa coluna fixa à esquerda, grudada no contêiner. */

const PAD_L = 170;
const PAD_R = 200;
const HEADER_H = 48;
const GROUP_TITLE_H = 44;
const GROUP_GAP = 10;
const MIN_TRACK_H = 72;
/* Fileira "+ outras empresas" no fim de cada ecossistema (camada de fronteira). */
const HIDDEN_ROW_H = 40;
/* Camadas da régua (escopo, tipos, detalhe) ficam na SESSÃO, como no Panorama:
   quem volta outro dia encontra a régua no padrão. */
const LAYERS_KEY = "observatorio-panorama-camadas-v1";

const MONTHS_FULL_PT = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
const MONTHS_FULL_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/* Ecossistemas são seções editoriais: o mesmo verde do portal e fundo branco
   preservam a leitura sem transformar a região em uma faixa colorida. */
const GROUP_STYLE: Record<TimelineEcosystem, { bg: string; accent: string }> = {
  "ECOSSISTEMA NORTE-AMERICANO": { bg: "#fff", accent: "#1d6650" },
  "ECOSSISTEMA CHINÊS": { bg: "#fff", accent: "#1d6650" },
  "OUTROS PAÍSES": { bg: "#fff", accent: "#1d6650" },
};

type Texts = ReturnType<typeof texts>;

/* "2023 e 2024" / "2023 and 2024". */
function joinList(values: string[], english: boolean) {
  if (values.length < 2) return values.join("");
  return `${values.slice(0, -1).join(", ")} ${english ? "and" : "e"} ${values[values.length - 1]}`;
}

/* Quem entra na camada só em alguns anos: "Mistral (2023 e 2024)". */
function frontierByYearText(english: boolean) {
  return joinList(frontierByYearCompanies().map(({ company, years }) => `${company} (${joinList(years, english)})`), english);
}

function texts(english: boolean) {
  return {
    loading: english ? "Loading the timeline…" : "Carregando a linha do tempo…",
    error: english ? "The Panorama data could not be loaded." : "Não foi possível carregar os dados do Panorama.",
    retry: english ? "Try again" : "Tentar de novo",
    empty: english ? "No releases match the current filters." : "Nenhum lançamento corresponde aos filtros atuais.",
    searchLabel: english ? "Search by model, company or impact" : "Buscar por modelo, empresa ou impacto",
    searchPlaceholder: english ? "Find a model or company…" : "Buscar modelo ou empresa…",
    searchPlaceholderShort: english ? "Model or company…" : "Modelo ou empresa…",
    searchMatches: (count: number) => english ? `${count} on the timeline` : `${count} na régua`,
    storiesKicker: english ? "Pick a view" : "Escolha um recorte",
    allEcosystems: english ? "All" : "Todos",
    ecosystemLabel: english ? "Ecosystem" : "Ecossistema",
    companiesLabel: english ? "Companies" : "Empresas",
    searchCompanies: english ? "Search company" : "Buscar empresa",
    filterEcosystem: english ? "Filter by ecosystem" : "Filtrar por ecossistema",
    filterCompany: english ? "Filter by company" : "Filtrar por empresa",
    kindsLabel: english ? "Types" : "Tipos",
    periodLabel: english ? "Period" : "Período",
    showing: (shown: number, total: number) => english
      ? (shown === total ? `${total} releases` : `${shown} of ${total} releases`)
      : (shown === total ? `${total} lançamentos` : `${shown} de ${total} lançamentos`),
    filterKind: english ? "Filter by release type" : "Filtrar por tipo de lançamento",
    filters: english ? "Filters" : "Filtros",
    clearFilters: english ? "Clear all" : "Limpar tudo",
    removeFilter: (label: string) => english ? `Remove filter: ${label}` : `Remover filtro: ${label}`,
    viewResults: english ? "See results" : "Ver resultados",
    storiesLabel: english ? "Ways into the timeline" : "Recortes da régua",
    stories: {
      fronteira: english ? "The frontier" : "A fronteira",
      rivais: english ? "US × China" : "EUA × China",
      agentes: english ? "Agents and tools" : "Agentes e ferramentas",
      midia: english ? "Image, video and audio" : "Imagem, vídeo e áudio",
      recentes: english ? "Last 3 months" : "Últimos 3 meses",
      tudo: english ? "Everything" : "Tudo",
    } as Record<TimelineStoryId, string>,
    facetsLabel: english ? "Fine-tune the timeline" : "Ajustar a régua",
    companiesKicker: english ? "Companies" : "Empresas",
    kindsKicker: english ? "Types" : "Tipos",
    depthKicker: english ? "Detail" : "Detalhe",
    regionKicker: english ? "Region" : "Região",
    periodKicker: english ? "Period" : "Período",
    scopeFrontierShort: english ? "Frontier labs" : "De fronteira",
    scopeAllShort: english ? "All" : "Todas",
    kindsAllShort: english ? "All" : "Todos",
    kindsSome: (count: number) => english ? `${count} types` : `${count} tipos`,
    regionAll: english ? "All regions" : "Todas as regiões",
    regionAllShort: english ? "All" : "Todas",
    download: english ? "Download" : "Baixar",
    scopeLabel: english ? "Companies shown" : "Empresas na régua",
    scopeFrontier: english ? "Frontier labs" : "Laboratórios de fronteira",
    scopeAll: english ? "All companies" : "Todas as empresas",
    scopeChosen: (count: number) => english ? `${count} ${count === 1 ? "company" : "companies"}` : `${count} ${count === 1 ? "empresa" : "empresas"}`,
    /* Regra em panoramaTimeline.ts (FRONTIER_LABS e FRONTIER_BY_YEAR). */
    scopeFrontierHint: (() => {
      const byYear = frontierByYearText(english);
      return english
        ? `The ${FRONTIER_LABS.length} labs that came within 10 points of the leader on the ECI index (Epoch AI) in the last 24 months, with their whole history: ${FRONTIER_LABS.join(", ")}.${byYear ? ` Each year also includes any lab that came that close in that year: ${byYear}.` : ""}`
        : `Os ${FRONTIER_LABS.length} laboratórios que chegaram a até 10 pontos do líder no índice ECI (Epoch AI) nos últimos 24 meses, com toda a sua história: ${FRONTIER_LABS.join(", ")}.${byYear ? ` Em cada ano, entra também quem chegou tão perto naquele ano: ${byYear}.` : ""}`;
    })(),
    scopeAllHint: english ? "Every company on the timeline, in every country." : "Todas as empresas da régua, de todos os países.",
    scopePick: english ? "Or pick companies" : "Ou escolha empresas",
    kindsAll: english ? "All types" : "Todos os tipos",
    depthLabel: english ? "Level of detail" : "Nível de detalhe",
    /* Sem jargão da planilha: "marco", "secundário" e "catálogo AA" viraram o
       que o leitor vê na régua. */
    depth: {
      1: english ? "Major releases only" : "Só os grandes lançamentos",
      2: english ? "With minor versions" : "Com versões menores",
      3: english ? "With the full API catalog" : "Com o catálogo completo de APIs",
    } as Record<TimelineDetail, string>,
    depthShort: {
      1: english ? "Major only" : "Só os grandes",
      2: english ? "With minor versions" : "Com versões menores",
      3: english ? "With API catalog" : "Com catálogo de APIs",
    } as Record<TimelineDetail, string>,
    depthHint: {
      1: english ? "The releases that changed the field, chosen one by one by the curators." : "Os lançamentos que mudaram o setor, escolhidos um a um pela curadoria.",
      2: english ? "Adds smaller versions, price tiers and updates, also chosen by the curators. They show with a dotted outline." : "Acrescenta versões menores, níveis de preço e atualizações, também escolhidos pela curadoria. Aparecem com contorno pontilhado.",
      3: english ? "Also adds every text model offered by API that Artificial Analysis tracks, with no editorial selection." : "Acrescenta todos os modelos de texto oferecidos por API que a Artificial Analysis acompanha, sem seleção da curadoria.",
    } as Record<TimelineDetail, string>,
    hiddenRow: (companies: number, total: number) => english
      ? `+ ${companies} other ${companies === 1 ? "company" : "companies"} · ${total} ${total === 1 ? "release" : "releases"}`
      : `+ ${companies} ${companies === 1 ? "outra empresa" : "outras empresas"} · ${total} ${total === 1 ? "lançamento" : "lançamentos"}`,
    hiddenRowNames: (names: string[], more: number) => english
      ? `${names.join(", ")}${more ? ` and ${more} more` : ""} — show`
      : `${names.join(", ")}${more ? ` e mais ${more}` : ""} — mostrar`,
    hiddenRowLabel: english ? "Other companies" : "Outras empresas",
    searchGo: english ? "Go to release" : "Ir ao lançamento",
    searchHiddenTag: english ? "will turn on" : "liga",
    searchNoMatch: english ? "No release with this name." : "Nenhum lançamento com esse nome.",
    otherCompany: english ? "other companies" : "outras empresas",
    zoom: english ? "Zoom" : "Zoom",
    zoomIn: english ? "Zoom in" : "Aproximar",
    zoomOut: english ? "Zoom out" : "Afastar",
    zoomFit: english ? "Fit to width" : "Ajustar à largura",
    export: english ? "Export" : "Exportar",
    exportCsv: english ? "Export CSV" : "Exportar CSV",
    exportSvg: english ? "Export SVG" : "Exportar SVG",
    news: english ? "Latest releases" : "Últimos lançamentos",
    newsNewSr: english ? " — some are new" : " — alguns são novos",
    newBadge: english ? "recent release" : "lançamento recente",
    locateHint: english ? "Locate on the timeline" : "Localizar na régua",
    sourceLink: english ? "source ↗" : "fonte ↗",
    today: english ? "today" : "hoje",
    marcoZero: english ? "Start · Nov 30, 2022" : "Início · 30 nov. 2022",
    level: english ? "Curation level" : "Nível de curadoria",
    level1: english ? "Major release (curated milestone)" : "Grande lançamento (marco da curadoria)",
    level2: english ? "Minor version or update (curated)" : "Versão menor ou atualização (curada)",
    level3: english ? "Automatic catalog (Artificial Analysis)" : "Catálogo automático (Artificial Analysis)",
    legendCurated: english ? "major release" : "grande lançamento",
    legendDashed: english ? "minor version" : "versão menor",
    legendDashedCatalog: english ? "minor version or API catalog" : "versão menor ou catálogo de APIs",
    details: english ? "Release details" : "Detalhes do lançamento",
    close: english ? "Close" : "Fechar",
    source: english ? "Source" : "Fonte",
    benchmarks: english ? "Benchmark notes" : "Notas de benchmark",
    benchmarksLoading: english ? "Loading benchmark notes…" : "Carregando notas de benchmark…",
    rankOf: (rank: number, of: number) => english ? `${rank} of ${of}` : `${rank}º de ${of}`,
    portugueseDescription: english ? "(in Portuguese)" : "",
    releases: (count: number) => english ? (count === 1 ? "release" : "releases") : (count === 1 ? "lançamento" : "lançamentos"),
    summary: english ? "Timeline summary" : "Sumário da linha do tempo",
    catalogUnavailable: english
      ? "The Artificial Analysis catalog could not be downloaded; showing curated levels only."
      : "O catálogo da Artificial Analysis não pôde ser baixado; mostrando apenas os níveis curados.",
    provenance: english
      ? "Curation by LAPIG/UFG · data from the Panorama spreadsheet and Artificial Analysis"
      : "Curadoria LAPIG/UFG · dados da planilha do Panorama e da Artificial Analysis",
    benchmarksCollected: (date: string) => english ? `benchmarks collected on ${date}` : `benchmarks coletados em ${date}`,
    openOriginal: english ? "Open the original Panorama" : "Abrir o Panorama original",
    mobileIntro: english
      ? "Releases grouped by month, most recent first. Previous years are collapsed."
      : "Lançamentos agrupados por mês, mais recente primeiro. Os anos anteriores vêm recolhidos.",
    yearSummary: (year: string, count: number) => english ? `${year} · ${count} ${count === 1 ? "release" : "releases"}` : `${year} · ${count} ${count === 1 ? "lançamento" : "lançamentos"}`,
  };
}

function ecosystemLabel(ecosystem: TimelineEcosystem, english: boolean) {
  if (ecosystem === "ECOSSISTEMA NORTE-AMERICANO") return english ? "North American ecosystem" : "Ecossistema norte-americano";
  if (ecosystem === "ECOSSISTEMA CHINÊS") return english ? "Chinese ecosystem" : "Ecossistema chinês";
  return english ? "Other countries" : "Outros países";
}

/* Rótulo curto do controle segmentado de filtros: o espaço ali é apertado. */
function ecosystemShortLabel(ecosystem: TimelineEcosystem, english: boolean) {
  if (ecosystem === "ECOSSISTEMA NORTE-AMERICANO") return english ? "North American" : "Norte-Americano";
  if (ecosystem === "ECOSSISTEMA CHINÊS") return english ? "Chinese" : "Chinês";
  return english ? "Other" : "Outros";
}

function formatDay(iso: string, english: boolean) {
  return formatPublicDate(iso, english ? "en" : "pt");
}

function monthLabel(year: number, monthIndex: number, english: boolean) {
  return english ? `${MONTHS_FULL_EN[monthIndex]} ${year}` : `${MONTHS_FULL_PT[monthIndex]} de ${year}`;
}

function levelLabel(level: TimelineLevel, t: Texts) {
  return level === 1 ? t.level1 : level === 2 ? t.level2 : t.level3;
}

const STORY_ICONS: Record<TimelineStoryId, typeof Mountain> = {
  fronteira: Mountain, rivais: Earth, agentes: Bot, midia: Clapperboard, recentes: CalendarClock, tudo: Layers,
};

/* A frase de cada recorte: a pergunta respondida com os números do momento,
   contados no que está na régua (sem a busca digitada). Nada aqui é escrito à
   mão: se a planilha muda, a frase muda junto. */
function storyCaption(story: TimelineStoryId | "", view: TimelineItem[], english: boolean, todayIso: string): ReactNode {
  const n = (value: number) => <b>{value.toLocaleString(english ? "en-US" : "pt-BR")}</b>;
  const companies = new Set(view.map((item) => item.company)).size;
  const latestYear = view.reduce((top, item) => (item.date.slice(0, 4) > top ? item.date.slice(0, 4) : top), "");
  const inYear = (year: string) => view.filter((item) => item.date.startsWith(year));
  const count = (list: TimelineItem[], test: (item: TimelineItem) => boolean) => list.filter(test).length;
  const top = (() => {
    const tally = new Map<string, number>();
    for (const item of view) tally.set(item.company, (tally.get(item.company) || 0) + 1);
    return [...tally.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0];
  })();
  const topLine = top && companies > 1 ? (english ? <> Most releases: {top[0]} ({top[1]}).</> : <> Quem mais lançou: {top[0]} ({top[1]}).</>) : null;
  if (!view.length) return english ? "Nothing on the timeline with these settings." : "Nada na régua com esses ajustes.";
  switch (story) {
    case "fronteira": {
      const year = todayIso.slice(0, 4);
      const thisYear = inYear(year).length;
      const byYear = frontierByYearText(english);
      const extraCount = frontierByYearCompanies().length;
      return english
        ? <>The major language models from the {FRONTIER_LABS.length} labs that came close to the leader in the last 24 months, with their whole history{byYear ? <>, and from {byYear}, in the years {extraCount === 1 ? "it" : "they"} came close too</> : null}: {n(view.length)} since ChatGPT, {n(thisYear)} of them in {year}.</>
        : <>Os grandes modelos de linguagem dos {FRONTIER_LABS.length} laboratórios que chegaram perto do líder nos últimos 24 meses, com toda a sua história{byYear ? <>, e {extraCount === 1 ? "da" : "de"} {byYear}, quando também {extraCount === 1 ? "chegou" : "chegaram"} perto</> : null}: {n(view.length)} desde o ChatGPT, {n(thisYear)} deles em {year}.</>;
    }
    case "rivais": {
      const year = inYear(latestYear);
      const us = count(year, (item) => item.ecosystem === "ECOSSISTEMA NORTE-AMERICANO");
      const cn = count(year, (item) => item.ecosystem === "ECOSSISTEMA CHINÊS");
      const other = year.length - us - cn;
      return english
        ? <>The {n(view.length)} major language models from all {n(companies)} companies, by ecosystem. In {latestYear}: {n(us)} North American, {n(cn)} Chinese and {n(other)} from other countries.</>
        : <>Os {n(view.length)} grandes modelos de linguagem de todas as {n(companies)} empresas, por ecossistema. Em {latestYear}: {n(us)} norte-americanos, {n(cn)} chineses e {n(other)} de outros países.</>;
    }
    case "agentes":
      return english
        ? <>What puts the models to work: coding assistants, agents and apps. {n(view.length)} major releases from {n(companies)} companies.{topLine}</>
        : <>O que põe os modelos para trabalhar: assistentes de código, agentes e aplicativos. {n(view.length)} grandes lançamentos de {n(companies)} empresas.{topLine}</>;
    case "midia": {
      const img = count(view, (item) => item.kind === "imagem");
      const vid = count(view, (item) => item.kind === "video");
      const aud = count(view, (item) => item.kind === "audio");
      const cn = count(view, (item) => item.ecosystem === "ECOSSISTEMA CHINÊS");
      return english
        ? <>Image, video and audio models, for creating and for transcribing: {n(img)} for image, {n(vid)} for video and {n(aud)} for audio; {n(cn)} of them from Chinese companies.</>
        : <>Modelos de imagem, vídeo e áudio, para criar e para transcrever: {n(img)} de imagem, {n(vid)} de vídeo e {n(aud)} de áudio; {n(cn)} deles de empresas chinesas.</>;
    }
    case "recentes": {
      const range = periodRange("3m", todayIso);
      const since = range ? formatDay(range.start, english) : "";
      return english
        ? <>Everything released since {since}, minor versions included: {n(view.length)} releases from {n(companies)} companies.{topLine}</>
        : <>Tudo o que saiu desde {since}, com versões menores e atualizações: {n(view.length)} lançamentos de {n(companies)} empresas.{topLine}</>;
    }
    case "tudo": {
      const firstMinor = view.filter((item) => item.level === 2).reduce((min, item) => (!min || item.date < min ? item.date : min), "").slice(0, 4);
      const firstYear = view.reduce((min, item) => (!min || item.date < min ? item.date : min), "").slice(0, 4);
      const note = firstMinor && firstMinor > firstYear
        ? (english ? <> Before {firstMinor}, the curators recorded major releases only.</> : <> Antes de {firstMinor}, a curadoria registrou só os grandes lançamentos.</>)
        : null;
      return english
        ? <>All {n(view.length)} curated releases from {n(companies)} companies, minor versions and updates included.{note}</>
        : <>Todos os {n(view.length)} lançamentos curados, de {n(companies)} empresas, com versões menores e atualizações.{note}</>;
    }
    default:
      if (companies === 1) {
        return english
          ? <>Your own cut: {n(view.length)} {view.length === 1 ? "release" : "releases"}, all from {view[0].company}.</>
          : <>Recorte livre: {n(view.length)} {view.length === 1 ? "lançamento" : "lançamentos"}, {view.length === 1 ? "da" : "todos da"} empresa {view[0].company}.</>;
      }
      return english
        ? <>Your own cut: {n(view.length)} {view.length === 1 ? "release" : "releases"} from {n(companies)} {companies === 1 ? "company" : "companies"}.{topLine}</>
        : <>Recorte livre: {n(view.length)} {view.length === 1 ? "lançamento" : "lançamentos"} de {n(companies)} {companies === 1 ? "empresa" : "empresas"}.{topLine}</>;
  }
}

/* Lançamento da planilha → item pronto para desenhar. As regras de identidade
   (nome canônico, cor, país, ecossistema) são as de panoramaData.ts, testadas
   em tests/panorama-data.test.mjs. */
function launchToItem(launch: PanoramaLaunch, config: PanoramaConfig): TimelineItem {
  const company = canonicalCompany(launch.company, config);
  return {
    id: `${launch.date}|${launch.company}|${launch.model}`,
    date: launch.date,
    days: daysSinceEpoch(launch.date),
    company,
    model: launch.model,
    impact: launch.impact,
    reference: launch.reference,
    level: launch.level,
    kind: launch.kind,
    ecosystem: companyEcosystem(launch.company, config, launch.sheetGroup),
    country: companyCountry(company, config),
    color: companyColor(company, config),
    logoPath: config.logoPaths[config.logoMap[company]] || "",
    known: Boolean(config.companyColors[company]),
    untranslated: launch.untranslated,
    /* A data de "adição" da linha (quando a planilha a aprovou/atualizou),
       que alimenta as Últimas adições — não é a data do lançamento. */
    updatedAt: launch.updatedAt,
  };
}

function catalogToItem(model: PanoramaCatalogModel, config: PanoramaConfig): TimelineItem {
  const company = canonicalCompany(model.company, config);
  return {
    id: `catalogo|${model.date}|${model.company}|${model.model}`,
    date: model.date,
    days: daysSinceEpoch(model.date),
    company,
    model: model.model,
    impact: "",
    reference: "",
    level: 3,
    ecosystem: companyEcosystem(model.company, config),
    country: companyCountry(company, config),
    color: companyColor(company, config),
    logoPath: config.logoPaths[config.logoMap[company]] || "",
    known: Boolean(config.companyColors[company]),
  };
}

type SavedLayers = { scope: TimelineFilters["scope"]; kinds: string[]; depth: TimelineDetail; period: string };

/* Seis tipos marcados um a um são "todos": uma representação só ([]). */
function normalKinds(kinds: string[]) {
  return TIMELINE_KINDS.every((kind) => kinds.includes(kind.id)) ? [] : kinds;
}

/* Camadas guardadas na sessão; qualquer valor estranho volta ao padrão. */
function readLayers(): SavedLayers {
  const fallback: SavedLayers = { scope: defaultFilters().scope, kinds: defaultFilters().kinds || [], depth: DEFAULT_DETAIL, period: "" };
  try {
    const saved = JSON.parse(window.sessionStorage.getItem(LAYERS_KEY) || "null");
    if (!saved || typeof saved !== "object") return fallback;
    const kinds = Array.isArray(saved.kinds) ? saved.kinds.filter((kind: unknown) => TIMELINE_KINDS.some((entry) => entry.id === kind)) : fallback.kinds;
    return {
      scope: saved.scope === "todas" ? "todas" : "fronteira",
      kinds: normalKinds(kinds),
      depth: saved.depth === 2 || saved.depth === 3 ? saved.depth : 1,
      /* Sessões antigas não tinham período: vale "Tudo". */
      period: typeof saved.period === "string" && /^(?:3m|12m|\d{4})$/.test(saved.period) ? saved.period : "",
    };
  } catch {
    return fallback;
  }
}

function writeLayers(layers: SavedLayers) {
  try {
    window.sessionStorage.setItem(LAYERS_KEY, JSON.stringify(layers));
  } catch {
    /* sessionStorage bloqueado: as camadas valem só enquanto a página está aberta. */
  }
}

function downloadBlob(content: BlobPart, filename: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement("a");
  link.download = filename;
  link.href = url;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1_000);
}

function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const media = window.matchMedia(query);
    const onChange = () => setMatches(media.matches);
    media.addEventListener("change", onChange);
    onChange();
    return () => media.removeEventListener("change", onChange);
  }, [query]);
  return matches;
}

/* Altura do cabeçalho fixo do site: o eixo de anos e o popover precisam
   começar abaixo dele, e a altura muda entre breakpoints — é medida, não
   chutada. */
function useStickyHeaderOffset() {
  const [offset, setOffset] = useState(0);
  useEffect(() => {
    const header = document.querySelector(".topbar");
    if (!(header instanceof HTMLElement)) return;
    const measure = () => setOffset(header.offsetHeight);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(header);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);
  return offset;
}

type LaunchData = Awaited<ReturnType<typeof loadPanoramaLaunches>>;

type TrackLayout = { track: TimelineTrack; placed: PlacedPill[]; height: number };
/* `hidden`: o que a camada de fronteira esconde neste ecossistema; vira a
   fileira "+ outras empresas" no fim do grupo (ou o grupo inteiro, quando
   nenhuma empresa de fronteira é de lá). */
type GroupLayout = { group: TimelineGroup; tracks: TrackLayout[]; height: number; hidden?: HiddenCompanies };

type DetailState = {
  item: TimelineItem;
  source: HTMLElement | SVGElement;
  rect: DOMRect;
};

export function Timeline({ english = false, catalogTotal = 0 }: { english?: boolean; catalogTotal?: number }) {
  const locale: PanoramaLocale = english ? "en" : "pt";
  const t = texts(english);
  const isDesktop = useMediaQuery("(min-width: 900px)");
  const headerOffset = useStickyHeaderOffset();
  const rootRef = useRef<HTMLDivElement>(null);
  const [moreOpen, setMoreOpen] = useState(false);
  const [hash, setHash] = useState(() => window.location.hash);
  useEffect(() => {
    const changed = () => setHash(window.location.hash);
    window.addEventListener("hashchange", changed);
    return () => window.removeEventListener("hashchange", changed);
  }, []);

  // ─── Dados da planilha (níveis 1 e 2) ───
  const [data, setData] = useState<LaunchData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    setLoading(true);
    setError("");
    loadPanoramaLaunches(locale, controller.signal)
      .then((result) => {
        if (active) setData(result);
      })
      .catch((reason: unknown) => {
        if (active && !(reason instanceof DOMException && reason.name === "AbortError")) {
          setError(reason instanceof Error ? reason.message : t.error);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
      controller.abort();
    };
  }, [locale, attempt, t.error]);

  // ─── Camadas: escopo de empresas e tipos ficam nos filtros; o nível de
  //     detalhe decide o que é carregado. O nível 2 sempre veio da planilha;
  //     o 3 (catálogo da AA) é baixado aqui, só quando o leitor pede. ───
  const [initialLayers] = useState(readLayers);
  const [depth, setDepth] = useState<TimelineDetail>(initialLayers.depth);
  /* "Ampliada" no sentido antigo: há secundários ou catálogo na vista. As
     trilhas promovidas, a legenda e a entrada animada dependem disso. */
  const expanded = depth >= 2;
  const [catalog, setCatalog] = useState<PanoramaCatalogModel[] | null>(null);
  const [catalogWarning, setCatalogWarning] = useState("");

  const chooseDepth = (value: TimelineDetail) => {
    setDepth(value);
    trackEvent(english ? "panorama_toggle_expanded_en" : "panorama_toggle_expanded", {
      event_category: "timeline",
      event_label: `depth:${value}`,
    });
  };

  useEffect(() => {
    if (depth < 3 || catalog || !data) return;
    const controller = new AbortController();
    let active = true;
    setCatalogWarning("");
    loadPanoramaCatalog(controller.signal)
      .then((models) => {
        if (active) setCatalog(models);
      })
      .catch(() => {
        /* Falhou o download? A ampliada mostra só os níveis 1 e 2 e avisa. */
        if (active) setCatalogWarning(t.catalogUnavailable);
      });
    return () => {
      active = false;
      controller.abort();
    };
  }, [depth, catalog, data, t.catalogUnavailable]);

  // ─── Benchmarks: notas do detalhe e data de coleta do rodapé ───
  /* Carregados em segundo plano depois que a régua pinta: o rodapé precisa da
     data de coleta e o detalhe reaproveita o mesmo arquivo, sem nova busca. */
  const [benchmarks, setBenchmarks] = useState<PanoramaBenchmarks | null>(null);
  const [benchmarksFailed, setBenchmarksFailed] = useState(false);

  useEffect(() => {
    if (!data) return;
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      setBenchmarksFailed(false);
      loadPanoramaBenchmarks(locale, controller.signal)
        .then((result) => setBenchmarks(result))
        .catch(() => {
          /* Sem benchmarks, o painel de detalhe só omite as notas; a régua
             continua de pé. */
          setBenchmarksFailed(true);
        });
    }, 1_200);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [data, locale]);

  // ─── Filtros ───
  /* A escolha de empresas é um conjunto (o seletor tem caixas de seleção);
     ecossistema continua sendo uma escolha única por vez. */
  const [filters, setFilters] = useState<TimelineFilters>(() => ({ ...defaultFilters(), scope: initialLayers.scope, kinds: initialLayers.kinds, period: initialLayers.period }));
  useEffect(() => writeLayers({ scope: filters.scope, kinds: filters.kinds || [], depth, period: filters.period || "" }), [filters.scope, filters.kinds, filters.period, depth]);
  /* "Hoje" único para período, facetas e novidades; volta a ser lido quando a
     aba fica visível de novo (quem deixa a página aberta de um dia para outro). */
  const [todayIso, setTodayIso] = useState(isoToday);
  useEffect(() => {
    const refresh = () => { if (!document.hidden) setTodayIso(isoToday()); };
    document.addEventListener("visibilitychange", refresh);
    return () => document.removeEventListener("visibilitychange", refresh);
  }, []);
  const setFilter = (patch: Partial<TimelineFilters>, label: string) => {
    setFilters((current) => ({ ...current, ...patch }));
    /* Menu, chip, folha do celular e "Limpar tudo" passam todos por aqui:
       mudar o período sempre reposiciona a régua do mesmo jeito. */
    if ("period" in patch) repositionForPeriod(patch.period || "");
    if (label) trackEvent(english ? "panorama_filter_en" : "panorama_filter", { event_category: "filter", event_label: label });
  };
  const toggleCompany = (name: string) => {
    setFilters((current) => ({
      ...current,
      companies: current.companies.includes(name)
        ? current.companies.filter((entry) => entry !== name)
        : [...current.companies, name],
    }));
    trackEvent(english ? "panorama_filter_en" : "panorama_filter", {
      event_category: "filter",
      event_label: `company:${name}`,
    });
  };
  /* Tipos são camadas: lista vazia = todos. Desligar o último tipo ligado não
     faz nada (a régua vazia não responde pergunta nenhuma); ligar todos volta
     à lista vazia. */
  const toggleKind = (name: string) => {
    setFilters((current) => {
      const all = TIMELINE_KINDS.map((kind) => kind.id as string);
      const on = current.kinds?.length ? current.kinds : all;
      const next = on.includes(name) ? on.filter((entry) => entry !== name) : [...on, name];
      if (!next.length) return current;
      return { ...current, kinds: next.length === all.length ? [] : next };
    });
    trackEvent(english ? "panorama_filter_en" : "panorama_filter", {
      event_category: "filter",
      event_label: `kind:${name}`,
    });
  };
  /* Aba de filtros do celular: os controles ocupavam a primeira tela inteira em
     375px. A busca fica visível; o resto mora numa folha inferior. */
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const filterButtonRef = useRef<HTMLButtonElement>(null);
  /* Recortes (busca, ecossistema, empresas, período) contam como filtros; as
     camadas (escopo, tipos, detalhe) têm o próprio controle e o "Voltar ao padrão". */
  const activeFilterCount = (filters.ecosystem ? 1 : 0) + filters.companies.length + (filters.period ? 1 : 0) + (filters.query.trim() ? 1 : 0);
  const hasActiveFilters = activeFilterCount > 0;
  const chooseScope = (scope: "fronteira" | "todas") => setFilter({ scope, companies: [] }, `scope:${scope}`);
  /* Recortes: um clique troca quem, tipos, detalhe e período de uma vez. A
     fronteira é também o "voltar ao início". */
  const story = storyOf(filters, depth);
  /* "Procurar em tudo" só aparece quando o clique amplia algo: com o catálogo
     de APIs ligado (detalhe 3), "Tudo" já está na tela mesmo sem ser
     reconhecido como recorte, e o botão ficava num ciclo sem efeito. */
  const canWiden = Boolean(filters.query.trim()) && storyOf(filters, Math.min(depth, 2) as TimelineDetail) !== "tudo";
  const chooseStory = (id: TimelineStoryId) => {
    const view = storyView(id);
    setFilters(view.filters);
    setDepth(view.detail);
    repositionForPeriod(view.filters.period || "");
    trackEvent(english ? "panorama_story_en" : "panorama_story", { event_category: "timeline", event_label: id });
  };

  // ─── Itens e trilhas ───
  const items = useMemo(() => {
    if (!data) return [] as TimelineItem[];
    /* A régua padrão mostra só os marcos, de todos os tipos (ferramentas
       inclusive); secundários, ferramentas também, ficam na ampliada. Mesma
       regra do Panorama desde 04/12/2026. */
    const visible = data.launches.filter((launch) => launch.level <= depth);
    const curatedItems = visible.map((launch) => launchToItem(launch, data.config));
    if (depth < 3 || !catalog) return curatedItems;
    const extra = catalogWithoutCurated(catalog, data.launches, data.config).map((model) => catalogToItem(model, data.config));
    return [...curatedItems, ...extra];
  }, [data, depth, catalog]);
  /* Tudo o que existe, em qualquer camada: a busca procura aqui e diz o que
     precisa ligar para mostrar o resultado. */
  const everything = useMemo(() => {
    if (!data) return [] as TimelineItem[];
    const curatedItems = data.launches.map((launch) => launchToItem(launch, data.config));
    if (!catalog) return curatedItems;
    return [...curatedItems, ...catalogWithoutCurated(catalog, data.launches, data.config).map((model) => catalogToItem(model, data.config))];
  }, [data, catalog]);
  /* O que a camada de fronteira esconde em cada ecossistema. */
  const hidden = useMemo(() => hiddenByScope(items, filters, todayIso), [items, filters, todayIso]);

  const filtered = useMemo(() => filterTimelineItems(items, filters, todayIso), [items, filters, todayIso]);
  /* A frase do recorte conta o recorte inteiro: a busca só procura dentro dele. */
  const storyItems = useMemo(() => (filters.query.trim() ? filterTimelineItems(items, { ...filters, query: "" }, todayIso) : filtered), [items, filters, filtered, todayIso]);
  /* A régua some quando a busca não acha nada; medição e arraste precisam
     religar no contêiner novo quando ela volta. */
  const rulerMounted = isDesktop && filtered.length > 0;
  /* Contagens cruzadas: cada menu conta dentro do recorte dos outros filtros. */
  const options = useMemo(() => facetOptions(items, filters, todayIso), [items, filters, todayIso]);
  const groups = useMemo(() => buildTimelineGroups(filtered, {
    other: english ? "Other" : "Outros",
    countries: english ? {
      "Estados Unidos": "United States",
      "Canadá": "Canada",
      "China": "China",
      "Japão": "Japan",
      "França": "France",
      "Coreia do Sul": "South Korea",
      "Israel": "Israel",
      "Índia": "India",
      "Emirados Árabes": "United Arab Emirates",
      "Suíça": "Switzerland",
      "Espanha": "Spain",
      "Alemanha": "Germany",
      "Reino Unido": "United Kingdom",
      "Suécia": "Sweden",
      "Tchéquia": "Czechia",
      "Áustria": "Austria",
      "Singapura": "Singapore",
    } : undefined,
    /* A ampliada preserva as empresas já nomeadas e promove a cauda com
       >= 3 modelos, inclusive sem identidade visual cadastrada. */
  }, { minCompanyTrack: expanded ? MIN_COMPANY_TRACK : 1, population: items }), [filtered, items, english, expanded]);

  /* Seleciona as linhas tocadas mais recentemente pela planilha e apresenta
     o mesmo conjunto por data de lançamento. O ponto usa a idade da adição.
     Os alvos precisam existir na população visível para poder localizá-los. */
  const additions = useMemo(() => latestReleases(filtered, 5, Date.now()), [filtered]);
  const newIds = useMemo(() => new Set(latestAdditions(filtered, filtered.length, Date.now()).filter((addition) => addition.isNew).map((addition) => addition.item.id)), [filtered]);
  const months = useMemo(() => groupedByMonth(filtered, (year, monthIndex) => monthLabel(year, monthIndex, english)), [filtered, english]);

  // ─── "Hoje" e o alcance do eixo ───
  /* Mesmo "hoje" da frase, do período e da lista do celular. */
  const today = useMemo(() => ({ iso: todayIso, days: daysSinceEpoch(todayIso) }), [todayIso]);
  const maxDays = useMemo(() => {
    /* +60 de folga à direita, como no Panorama: o último lançamento não pode
       encostar na margem, e o "hoje" também precisa caber no eixo. */
    const last = items.length ? items.reduce((top, item) => Math.max(top, item.days), 0) : 0;
    return Math.max(last, today.days) + 60;
  }, [items, today.days]);

  // ─── Zoom e largura do contêiner ───
  const scrollRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [containerWidth, setContainerWidth] = useState(0);
  const [pxPerDay, setPxPerDay] = useState(1.5);
  /* Enquanto a escala for automática, ela se recalcula quando os dados ou a
     janela mudam; qualquer ação de zoom do usuário assume o controle. */
  const [autoFit, setAutoFit] = useState(true);
  /* Escala de referência para o rótulo em porcentagem: "px/dia" é técnico
     demais para o público; o leitor pensa em "quanto mais largo que o
     encaixe". */
  const fitScale = useMemo(
    () => fitPxPerDay(containerWidth || 1_000, PAD_L, PAD_R, maxDays),
    [containerWidth, maxDays],
  );

  useEffect(() => {
    const area = scrollRef.current;
    if (!area) return;
    const observer = new ResizeObserver(() => setContainerWidth(area.clientWidth));
    observer.observe(area);
    setContainerWidth(area.clientWidth);
    return () => observer.disconnect();
  }, [rulerMounted, loading, error]);

  useEffect(() => {
    if (!autoFit || !isDesktop || !containerWidth) return;
    setPxPerDay(fitPxPerDay(containerWidth, PAD_L, PAD_R, maxDays));
  }, [autoFit, isDesktop, containerWidth, maxDays]);

  const zoomPercent = Math.round((pxPerDay / fitScale) * 100);
  const zoomBy = (direction: number) => {
    setAutoFit(false);
    setPxPerDay((current) => clampPxPerDay(current + direction * ZOOM.step));
    trackEvent(english ? "panorama_zoom_en" : "panorama_zoom", { event_category: "timeline", event_label: direction > 0 ? "in" : "out" });
  };
  /* Escolher um período aproxima a régua até o recorte caber na largura e
     rola até o começo dele; voltar a "Tudo" devolve o encaixe automático. */
  /* Cada pedido de rolagem tem um número e é consumido uma vez só, no render
     em que a escala nova já valeu (escolher de novo o mesmo período também
     rola, e um zoom depois não herda pedido antigo). */
  const [periodScroll, setPeriodScroll] = useState<{ start: string; seq: number } | null>(null);
  const consumedPeriodScroll = useRef(0);
  const repositionForPeriod = (id: string) => {
    if (!isDesktop) return;
    const range = periodRange(id, todayIso);
    if (!range || !containerWidth) {
      setAutoFit(true);
      setPeriodScroll((previous) => ({ start: "", seq: (previous?.seq || 0) + 1 }));
      return;
    }
    const span = Math.max(60, daysSinceEpoch(range.end) - daysSinceEpoch(range.start));
    setAutoFit(false);
    setPxPerDay(clampPxPerDay((containerWidth - PAD_L - PAD_R / 2) / span));
    setPeriodScroll((previous) => ({ start: range.start, seq: (previous?.seq || 0) + 1 }));
  };
  const selectPeriod = (id: string) => setFilter({ period: id }, `period:${id || "all"}`);
  useEffect(() => {
    if (!periodScroll || consumedPeriodScroll.current === periodScroll.seq) return;
    const { start } = periodScroll;
    const frame = window.requestAnimationFrame(() => {
      const area = scrollRef.current;
      if (!area) return;
      /* Consumido só quando a régua existe: sem ela, o pedido espera. */
      consumedPeriodScroll.current = periodScroll.seq;
      const left = start ? Math.max(0, Math.round(daysSinceEpoch(start) * pxPerDay) - 16) : 0;
      const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      area.scrollTo({ left, behavior: smooth ? "smooth" : "auto" });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [periodScroll, pxPerDay, rulerMounted]);
  /* Régua montada (ou remontada) com um período escolhido: sessão restaurada,
     busca que zerou e voltou, celular virando computador. O contêiner novo
     nasce no começo do eixo; reaplica zoom e rolagem uma vez por contêiner. */
  const placedArea = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const area = scrollRef.current;
    if (!rulerMounted || !area || !containerWidth || placedArea.current === area) return;
    placedArea.current = area;
    if (filters.period) repositionForPeriod(filters.period);
  }, [rulerMounted, containerWidth]);

  /* Entrada das pílulas: só na régua padrão (na ampliada são 600+ grupos
     SVG) e só quando o conjunto visível muda. */
  const [entering, setEntering] = useState(false);
  useEffect(() => {
    if (expanded || !filtered.length) {
      setEntering(false);
      return;
    }
    setEntering(true);
    const timer = window.setTimeout(() => setEntering(false), 900);
    return () => window.clearTimeout(timer);
  }, [filtered, expanded]);

  // ─── Retrospectiva do ano ───
  const [retroOpen, setRetroOpen] = useState(false);
  const retroYear = retrospectiveYear(todayIso).year;
  /* A retrospectiva vive no endereço (`#panorama?retrospectiva`): o botão do
     cabeçalho é um link, o do celular empurra o mesmo endereço, e o Voltar do
     navegador fecha a tela. Fechar pelo X troca o endereço sem nova entrada. */
  const openRetro = (how: string) => {
    trackEvent(english ? "panorama_retro_open_en" : "panorama_retro_open", { event_category: "retrospective", event_label: how });
    window.location.hash = "#panorama?retrospectiva";
  };
  const closeRetro = () => {
    setRetroOpen(false);
    if (RETRO_HASH.test(window.location.hash)) {
      const url = new URL(window.location.href);
      url.hash = "#panorama";
      window.history.replaceState(window.history.state, "", url);
      /* Avisa o cabeçalho (link de idioma), que não ouve replaceState. */
      window.dispatchEvent(new Event("observatorio:location"));
      /* O link direto não deve reprocessar este endereço (desfaria o "Ver na linha do tempo"). */
      handledLink.current = "#panorama";
      setHash("#panorama");
    }
  };
  useEffect(() => {
    if (data) setRetroOpen(RETRO_HASH.test(hash));
  }, [data, hash]);
  /* "Explorar os N na linha do tempo": liga a régua ampliada no ano da retrospectiva. */
  /* Os N da Retrospectiva são todos os lançamentos curados do ano: todas as
     empresas, todos os tipos, marcos e secundários. */
  const openAmpliadaFromRetro = (year: number) => {
    closeRetro();
    setFilters({ ...defaultFilters(), scope: "todas", kinds: [] });
    setDepth(2);
    setFilter({ period: String(year) }, `retro-ampliada:${year}`);
  };
  /* Mostra um lançamento: alarga as camadas só o necessário, limpa os recortes
     e localiza a pílula (rola, destaca e abre o detalhe). */
  const reveal = (item: TimelineItem) => {
    /* Localizar limpa o período: a escala volta ao encaixe (a rolagem até a
       pílula fica a cargo da localização). */
    if (filters.period) setAutoFit(true);
    const next = revealFilters(item, filters, depth);
    setFilters(next.filters);
    setDepth(next.detail);
    setPendingLink(item);
  };
  /* "Ver na linha do tempo" no cartão final: fecha a retrospectiva, limpa os
     filtros e localiza o lançamento como faz o link direto. */
  const locateFromRetro = (launch: RetroLaunch) => {
    closeRetro();
    if (!data) return;
    const target = data.launches.find((entry) => `${entry.date}|${entry.company}|${entry.model}` === launch.id);
    if (!target) return;
    reveal(launchToItem(target, data.config));
  };

  const zoomFit = () => {
    setAutoFit(true);
    trackEvent(english ? "panorama_zoom_en" : "panorama_zoom", { event_category: "timeline", event_label: "fit" });
  };

  // ─── Layout das trilhas (computador) ───
  const layout = useMemo(() => {
    /* Os três ecossistemas continuam na régua mesmo quando a camada de
       fronteira esvazia um deles (Outros Países): o grupo aparece só com a
       fileira que mostra as empresas escondidas. */
    const result: GroupLayout[] = [];
    for (const ecosystem of ECOSYSTEM_ORDER) {
      const group = groups.find((entry) => entry.ecosystem === ecosystem) || { ecosystem, tracks: [] };
      const hiddenHere = hidden[ecosystem];
      if (!group.tracks.length && !hiddenHere) continue;
      const tracks: TrackLayout[] = group.tracks.map((track) => {
        const placed = stackPills(track.items, pxPerDay, PAD_L);
        return { track, placed, height: trackHeight(placed, MIN_TRACK_H) };
      });
      result.push({
        group,
        tracks,
        hidden: hiddenHere,
        height: GROUP_TITLE_H + tracks.reduce((sum, entry) => sum + entry.height, 0) + (hiddenHere ? HIDDEN_ROW_H : 0) + 16,
      });
    }
    return result;
  }, [groups, hidden, pxPerDay]);

  const svgWidth = PAD_L + Math.ceil(maxDays * pxPerDay) + PAD_R;
  const svgHeight = HEADER_H + layout.reduce((sum, entry) => sum + entry.height + GROUP_GAP, 0) + 32;

  const yearTicks = useMemo(() => {
    const firstYear = Number(PANORAMA_EPOCH.slice(0, 4));
    const ticks: Array<{ year: number; days: number }> = [];
    const endYear = new Date(Date.UTC(firstYear, 0, 1) + maxDays * 86_400_000).getUTCFullYear() + 1;
    for (let year = firstYear; year <= endYear; year += 1) {
      const days = daysSinceEpoch(`${year}-01-01`);
      if (days >= 0 && days <= maxDays) ticks.push({ year, days });
    }
    return ticks;
  }, [maxDays]);

  const quarterTicks = useMemo(() => {
    const ticks: number[] = [];
    /* 1º de abril, julho e outubro de cada ano (antes: deslocamento somado a
       partir de 1º/01/2022, que caía em maio, agosto e novembro). */
    for (const { year } of yearTicks) {
      for (const month of ["04", "07", "10"]) {
        const days = daysSinceEpoch(`${year}-${month}-01`);
        if (days > 0 && days <= maxDays) ticks.push(days);
      }
    }
    return ticks;
  }, [yearTicks, maxDays]);

  // ─── Arrastar para rolar na horizontal (computador) ───
  useEffect(() => {
    const area = scrollRef.current;
    if (!area || !rulerMounted) return;
    let dragging = false;
    let startX = 0;
    let startLeft = 0;
    const onDown = (event: PointerEvent) => {
      if (event.button !== 0) return;
      if ((event.target as Element).closest("button, a, input, select, [role='button']")) return;
      dragging = true;
      startX = event.clientX;
      startLeft = area.scrollLeft;
      area.classList.add("panorama-scroll--dragging");
    };
    const onMove = (event: PointerEvent) => {
      if (!dragging) return;
      /* Só a horizontal: na vertical quem rola é a página. */
      area.scrollLeft = startLeft - (event.clientX - startX);
    };
    const onUp = () => {
      dragging = false;
      area.classList.remove("panorama-scroll--dragging");
    };
    area.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    return () => {
      area.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, [rulerMounted, loading, error]);

  // ─── Detalhe do lançamento ───
  const [detail, setDetail] = useState<DetailState | null>(null);
  const closeDetail = () => {
    const source = detail?.source;
    setDetail(null);
    /* Devolve o foco para a pílula/cartão que abriu o painel. */
    source?.focus();
  };
  const openDetail = (item: TimelineItem, source: HTMLElement | SVGElement) => {
    setDetail({ item, source, rect: source.getBoundingClientRect() });
    trackEvent(english ? "panorama_open_detail_en" : "panorama_open_detail", {
      event_category: "timeline",
      event_label: `${item.company}:${item.model}`,
    });
  };

  /* Item pendente de localização: vindo de um deep-link ou do bloco Últimas
     adições — os dois caminhos rolam até a pílula/cartão, dão o flash e abrem
     o detalhe (o `focusPill` do Panorama original faz o mesmo serviço). */
  const [pendingLink, setPendingLink] = useState<TimelineItem | null>(null);
  const [linkMissing, setLinkMissing] = useState(false);
  const handledLink = useRef<string | null>(null);
  useEffect(() => {
    if (!data || loading || handledLink.current === hash) return;
    // A navegação é consumida uma vez, depois do carregamento. Atualizações
    // dos dados não podem limpar um detalhe já aberto pelo mesmo endereço.
    handledLink.current = hash;
    const request = parseRulerDeepLink(hash);
    setDetail(null);
    setLinkMissing(false);
    setPendingLink(null);
    if (!request) return;
    const target = request.model ? launchForModel(request.model, request.company, data.launches, data.config, request.date) : null;
    const company = canonicalCompany(request.company, data.config);
    if (request.model && !target) setLinkMissing(true);
    if (target) {
      reveal(launchToItem(target, data.config));
    } else if (company) {
      /* Link só da empresa: a empresa escolhida passa por cima do escopo; se
         ela não tem nada nos tipos ou no nível atuais, abre todos os tipos e,
         se preciso, os secundários. */
      const own = data.launches.filter((launch) => canonicalCompany(launch.company, data.config) === company);
      const kinds = filters.kinds || [];
      const kindOk = (launch: PanoramaLaunch) => !kinds.length || kinds.includes(launch.kind || "linguagem");
      const keepKinds = own.some((launch) => launch.level <= depth && kindOk(launch));
      setFilters((current) => ({ ...current, ecosystem: "", query: "", period: "", companies: [company], kinds: keepKinds ? current.kinds : [] }));
      if (filters.period) repositionForPeriod("");
      if (!keepKinds && !own.some((launch) => launch.level <= depth)) setDepth(2);
    }
    if (target) trackEvent(english ? "panorama_deep_link_en" : "panorama_deep_link", { event_category: "timeline", event_label: target.model });
  }, [data, hash, loading, english]);

  useEffect(() => {
    if (!pendingLink || loading || error || !data) return;
    const item = filtered.find((entry) => entry.id === pendingLink.id) || pendingLink;
    let flashTimer = 0;
    // Espera a renderização dos filtros e abre o ano recolhido antes de
    // medir a âncora. O detalhe nasce junto da pílula/cartão real, inclusive
    // quando o deep-link foi aberto diretamente ou pelo histórico.
    const frame = window.requestAnimationFrame(() => {
      const source = [...(rootRef.current?.querySelectorAll<HTMLElement | SVGElement>("[data-panorama-launch]") || [])]
        .find((element) => element.dataset.panoramaLaunch === item.id);
      if (!source) return;
      const year = source.closest("details");
      if (year) year.open = true;
      // Rolagem suave até a pílula (instantânea para quem pediu menos
      // movimento); o detalhe só abre com a rolagem acomodada, para a âncora
      // ser medida no lugar certo.
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      source.scrollIntoView({ block: "center", inline: "center", behavior: reduced ? "instant" : "smooth" });
      flashTimer = window.setTimeout(() => {
        // Flash breve na pílula localizada (a animação em si respeita
        // prefers-reduced-motion no CSS) e o detalhe por cima.
        source.classList.add(isDesktop ? "panorama-pill--flash" : "panorama-card--flash");
        window.setTimeout(() => source.classList.remove(isDesktop ? "panorama-pill--flash" : "panorama-card--flash"), 1800);
        source.focus({ preventScroll: true });
        setDetail({ item, source, rect: source.getBoundingClientRect() });
        setPendingLink(null);
      }, reduced ? 60 : 500);
    });
    return () => { window.cancelAnimationFrame(frame); window.clearTimeout(flashTimer); };
  }, [pendingLink, filtered, data, isDesktop, english, loading, error]);

  /* Detalhe aberto de um lançamento que saiu da vista (camada desligada,
     recorte novo) fecharia ancorado no nada: fecha junto. */
  useEffect(() => {
    if (detail && !pendingLink && !filtered.some((entry) => entry.id === detail.item.id)) setDetail(null);
  }, [filtered, detail, pendingLink]);

  /* Clique em "Últimas adições": localiza o lançamento na régua. */
  const locateAddition = (item: TimelineItem) => {
    setPendingLink(item);
    trackEvent(english ? "panorama_locate_en" : "panorama_locate", {
      event_category: "timeline",
      event_label: `${item.company}:${item.model}`,
    });
  };

  // ─── Exportações ───
  const exportCsv = () => {
    const labels: TimelineCsvLabels = {
      headers: english
        ? ["Date", "Company", "Model", "Impact", "Reference", "Level"]
        : ["Data", "Empresa", "Modelo", "Impacto", "Referência", "Nível"],
      levels: english
        ? { 1: "milestone", 2: "secondary", 3: "catalog" }
        : { 1: "marco", 2: "secundário", 3: "catálogo" },
    };
    const stamp = new Date().toISOString().slice(0, 10);
    /* BOM UTF-8 para o Excel reconhecer acentos (mesma razão do Panorama). */
    downloadBlob(`\uFEFF${timelineCsv(filtered, labels)}`, `panorama-ufg-ia-${stamp}.csv`, "text/csv;charset=utf-8");
    trackEvent(english ? "panorama_export_en" : "panorama_export", { event_category: "download", event_label: "csv" });
  };
  const exportSvg = () => {
    const svg = svgRef.current;
    if (!svg) return;
    const clone = svg.cloneNode(true) as SVGSVGElement;
    /* Só da tela: a faixa de realce da trilha e a animação de entrada. */
    clone.querySelectorAll(".panorama-track-hover, .panorama-more-row").forEach((node) => node.remove());
    clone.classList.remove("is-entering");
    const style = document.createElementNS("http://www.w3.org/2000/svg", "style");
    style.textContent = "text { font-family: Inter, ui-sans-serif, system-ui, sans-serif; }";
    clone.insertBefore(style, clone.firstChild);
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n${new XMLSerializer().serializeToString(clone)}`;
    const stamp = new Date().toISOString().slice(0, 10);
    downloadBlob(xml, `panorama-ufg-ia-${stamp}.svg`, "image/svg+xml;charset=utf-8");
    trackEvent(english ? "panorama_export_en" : "panorama_export", { event_category: "download", event_label: "svg" });
  };

  if (loading) {
    return <PanoramaSkeleton variant="timeline" label={t.loading} />;
  }
  if (error) {
    return (
      <div className="panorama-state panorama-state--error" role="alert">
        <RefreshCw size={22} aria-hidden="true" />
        <p>{error}</p>
        <button type="button" onClick={() => setAttempt((value) => value + 1)}>{t.retry}</button>
      </div>
    );
  }
  if (!data) return null;

  const warnings = [...data.warnings, ...(catalogWarning && expanded ? [catalogWarning] : [])];

  return (
    <div className="panorama-timeline" ref={rootRef}>
      {linkMissing && <p className="panorama-warnings" role="status">{english ? "This release is no longer available on the timeline." : "Este lançamento não está mais disponível na régua."}</p>}
      {/* Explorar (dez/2026): primeiro os recortes, cada um uma pergunta que a
          régua responde, com a frase que diz o que se vê e quanto é; depois
          uma linha só de ajustes finos, cada botão dizendo o estado atual.
          Substitui a fileira "Mostrar", a barra de recortes e os dois
          parágrafos de explicação que vinham antes da régua. */}
      <section className={`panorama-explore${isDesktop ? "" : " panorama-explore--mobile"}`} aria-label={t.storiesLabel}>
        <StoryBar active={story} english={english} onChoose={chooseStory} />
        {/* A região de anúncio fica montada; só o conteúdo troca (e anima). */}
        <p className="panorama-story-caption" aria-live="polite"><span key={story || "livre"}>{storyCaption(story, storyItems, english, todayIso)}</span></p>
        {isDesktop ? (
          /* Linha de ferramentas: a busca abre a linha (ir direto a um modelo),
             depois os ajustes finos e, no fim, zoom e download. */
          <div className="panorama-facets" role="group" aria-label={t.facetsLabel}>
            <SearchBox
              query={filters.query}
              onChange={(value) => setFilters((current) => ({ ...current, query: value }))}
              pool={everything}
              depth={depth}
              filters={filters}
              english={english}
              matches={filtered.length}
              onPick={(item) => {
                reveal(item);
                trackEvent(english ? "panorama_search_go_en" : "panorama_search_go", { event_category: "timeline", event_label: `${item.company}:${item.model}` });
              }}
            />
            <span className="panorama-facets-sep" aria-hidden="true" />
            <ScopeMenu filters={filters} options={options} english={english} onScope={chooseScope} onToggleCompany={toggleCompany} />
            <KindMenu options={options.kinds} selected={filters.kinds || []} english={english} onToggle={toggleKind} onOnly={(kind) => setFilter({ kinds: [kind] }, `kind-only:${kind}`)} onAll={() => setFilter({ kinds: [] }, "kinds:all")} />
            <DepthMenu depth={depth} english={english} onSelect={chooseDepth} />
            <RegionMenu options={options.ecosystems} selected={filters.ecosystem} english={english} onSelect={(value) => setFilter({ ecosystem: value }, `ecosystem:${value || "all"}`)} />
            <PeriodMenu options={options.periods} selected={filters.period || ""} english={english} onSelect={selectPeriod} />
          </div>
        ) : (
          <div className="panorama-filters panorama-filters--mobile" aria-label={english ? "Timeline filters" : "Filtros da linha do tempo"}>
            <SearchBox
              query={filters.query}
              onChange={(value) => setFilters((current) => ({ ...current, query: value }))}
              pool={everything}
              depth={depth}
              filters={filters}
              english={english}
              matches={filtered.length}
              compact
              onPick={reveal}
            />
            <button
              ref={filterButtonRef}
              type="button"
              className="panorama-filter-toggle"
              aria-expanded={mobileFiltersOpen}
              onClick={() => {
                setMobileFiltersOpen(true);
                trackEvent(english ? "panorama_open_filters_en" : "panorama_open_filters", { event_category: "filter", event_label: "sheet" });
              }}
            >
              <Filter size={15} aria-hidden="true" /> {t.filters}{activeFilterCount ? ` (${activeFilterCount})` : ""}
            </button>
          </div>
        )}
      </section>
      {!isDesktop && <RetroButton year={retroYear} english={english} compact onOpen={() => openRetro("mobile")} />}

      {!isDesktop && hasActiveFilters && (
        <ActiveFilters
          filters={filters}
          english={english}
          t={t}
          onRemove={(patch, label) => setFilter(patch, label)}
        />
      )}
      {warnings.length > 0 && <p className="panorama-warnings">{warnings.join(" · ")}</p>}

      {/* Últimos lançamentos: os mais recentes pela data de lançamento. A
          bolinha marca o que é novidade de verdade: lançamento recente e linha
          que entrou na planilha há pouco — a curadoria histórica não volta
          como "novo". Clicar localiza na régua (rola até a pílula, dá o flash
          e abre o detalhe); "fonte" abre a referência sem disparar a busca. */}
      {isDesktop && additions.length > 0 && (
        <section className="panorama-news" aria-labelledby="panorama-news-title">
          <h2 className="panorama-news-title" id="panorama-news-title">
            <CalendarDays size={15} aria-hidden="true" /> {t.news}
            {additions.some((addition) => addition.isNew) && (
              <>
                <span className="panorama-news-dot" aria-hidden="true" />
                <span className="sr-only">{t.newsNewSr}</span>
              </>
            )}
          </h2>
          <ul className="panorama-news-items">
            {additions.map(({ item, isNew }) => (
              <li key={item.id} className="panorama-news-card">
                <button type="button" className="panorama-news-item" title={`${item.model} · ${item.company} · ${formatDay(item.date, english)}${item.impact ? ` — ${item.impact}` : ""}`} onClick={() => locateAddition(item)}>
                  <CompanyMark company={item.company} color={item.color} logoPath={item.logoPath} size={28} />
                  <span className="panorama-news-body">
                    <span className="panorama-news-model">
                      {item.model}
                    </span>
                    <span className="panorama-news-meta"><span className="panorama-news-company">{item.company}</span>·<time dateTime={item.date}>{formatDay(item.date, english)}</time>{isNew && <span className="panorama-new-dot" role="img" aria-label={t.newBadge} title={t.newBadge} />}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Ferramentas da própria régua (legenda, zoom, baixar) ficam junto
          dela, não no painel do que mostrar. */}
      {isDesktop && filtered.length > 0 && (
        <div className="panorama-ruler-tools">
          {expanded ? <p className="panorama-legend">
          <span className="panorama-legend-pill" aria-hidden="true" /> {t.legendCurated}
          <span className="panorama-legend-pill panorama-legend-pill--dashed" aria-hidden="true" /> {depth >= 3 ? t.legendDashedCatalog : t.legendDashed}
        </p> : <span />}
        <div className="panorama-facets-end">
          <div className="panorama-zoom" role="group" aria-label={t.zoom}>
            <button type="button" onClick={() => zoomBy(-1)} aria-label={t.zoomOut} title={t.zoomOut}><Minus size={15} aria-hidden="true" /></button>
            <span className="panorama-zoom-value" aria-hidden="true">{zoomPercent}%</span>
            <button type="button" onClick={() => zoomBy(1)} aria-label={t.zoomIn} title={t.zoomIn}><Plus size={15} aria-hidden="true" /></button>
            <button type="button" onClick={zoomFit} aria-label={t.zoomFit} title={t.zoomFit} disabled={autoFit}><Maximize2 size={14} aria-hidden="true" /></button>
          </div>
          <ToolbarPopover label={<><Download size={15} aria-hidden="true" />{t.download}</>} panelLabel={t.export} open={moreOpen} onOpenChange={setMoreOpen} className="panorama-download">
            <button type="button" role="menuitem" data-pop-item className="panorama-pop-option" onClick={() => { exportCsv(); setMoreOpen(false); }}><Download size={14} aria-hidden="true" /> {t.exportCsv}</button>
            <button type="button" role="menuitem" data-pop-item className="panorama-pop-option" onClick={() => { exportSvg(); setMoreOpen(false); }}><FileDown size={14} aria-hidden="true" /> {t.exportSvg}</button>
          </ToolbarPopover>
        </div>
        </div>
      )}
      {!isDesktop && expanded && (
        <p className="panorama-legend">
          <span className="panorama-legend-pill" aria-hidden="true" /> {t.legendCurated}
          <span className="panorama-legend-pill panorama-legend-pill--dashed" aria-hidden="true" /> {depth >= 3 ? t.legendDashedCatalog : t.legendDashed}
        </p>
      )}

      {filtered.length === 0 ? (
        <div className="panorama-state panorama-state--empty" role="status">
          <Search size={26} aria-hidden="true" />
          <p>{canWiden
            ? (english ? `Nothing matches “${filters.query.trim()}” in this view. Pick a result from the search list, or look across everything.` : `Nada com “${filters.query.trim()}” neste recorte. Escolha um resultado na lista da busca ou procure em tudo.`)
            : t.empty}</p>
          {/* A busca procura dentro do recorte; quando nada aparece, um clique
              leva a mesma busca para o recorte "Tudo". */}
          {canWiden && (
            <button type="button" onClick={() => {
              const view = storyView("tudo");
              setFilters({ ...view.filters, query: filters.query });
              /* Quem já ligou o catálogo de APIs continua com ele. */
              setDepth(Math.max(depth, view.detail) as TimelineDetail);
              repositionForPeriod("");
              trackEvent(english ? "panorama_story_en" : "panorama_story", { event_category: "timeline", event_label: "tudo:busca" });
            }}>{english ? "Search everything" : "Procurar em tudo"}</button>
          )}
        </div>
      ) : isDesktop ? (
        <DesktopRuler
          layout={layout}
          svgWidth={svgWidth}
          svgHeight={svgHeight}
          pxPerDay={pxPerDay}
          yearTicks={yearTicks}
          quarterTicks={quarterTicks}
          todayDays={today.days}
          headerOffset={headerOffset}
          texts={t}
          english={english}
          legend={expanded ? { curated: t.legendCurated, dashed: depth >= 3 ? t.legendDashedCatalog : t.legendDashed } : null}
          newIds={newIds}
          scrollRef={scrollRef}
          svgRef={svgRef}
          onOpen={openDetail}
          onShowHidden={() => chooseScope("todas")}
          entering={entering && !expanded}
        />
      ) : (
        <MobileList
          months={months}
          newIds={newIds}
          currentYear={today.iso.slice(0, 4)}
          hasActiveFilters={hasActiveFilters}
          english={english}
          t={t}
          onOpen={openDetail}
        />
      )}

      <footer className="panorama-provenance">
        <span>{t.provenance}{benchmarks ? ` · ${t.benchmarksCollected(formatDay(benchmarks.fetchedAt.slice(0, 10), english))}` : ""}</span>
        <a
          href={english ? `${PANORAMA_SITE}en/` : PANORAMA_SITE}
          target="_blank"
          rel="noreferrer"
          onClick={() => trackEvent(english ? "open_panorama_original_en" : "open_panorama_original", {
            event_category: "outbound",
            event_label: english ? "panorama-en" : "panorama",
          })}
        >
          {t.openOriginal} <ArrowUpRight size={13} aria-hidden="true" />
        </a>
      </footer>

      {detail && (isDesktop
        ? <DetailPopover detail={detail} benchmarks={benchmarks} benchmarksPending={!benchmarks && !benchmarksFailed} config={data.config} english={english} headerOffset={headerOffset} onClose={closeDetail} />
        : <DetailSheet detail={detail} benchmarks={benchmarks} benchmarksPending={!benchmarks && !benchmarksFailed} config={data.config} english={english} onClose={closeDetail} />)}

      {retroOpen && (
        <Suspense fallback={<div className="retro-boot" role="status"><LoaderCircle size={22} className="spinning" aria-hidden="true" /><span className="sr-only">{english ? "Opening the retrospective…" : "Abrindo a retrospectiva…"}</span></div>}>
          <Retrospectiva
            english={english}
            launches={data.launches}
            config={data.config}
            benchmarks={benchmarks}
            today={todayIso}
            onClose={closeRetro}
            onLocate={locateFromRetro}
            onOpenAmpliada={openAmpliadaFromRetro}
          />
        </Suspense>
      )}

      {!isDesktop && mobileFiltersOpen && (
        <FilterSheet
          options={options}
          filters={filters}
          english={english}
          onSelect={(patch, label) => setFilter(patch, label)}
          onToggleCompany={toggleCompany}
          onToggleKind={toggleKind}
          onSelectPeriod={selectPeriod}
          depth={depth}
          onDepth={chooseDepth}
          onScope={chooseScope}
          onClose={() => {
            setMobileFiltersOpen(false);
            filterButtonRef.current?.focus();
          }}
        />
      )}
    </div>
  );
}

/* ─── Retrospectiva: o botão ─── */

function RetroButton({ year, english, compact = false, onOpen }: { year: number; english: boolean; compact?: boolean; onOpen: () => void }) {
  return (
    <button type="button" className={`panorama-retro-button${compact ? " panorama-retro-button--compact" : ""}`} onClick={onOpen} aria-haspopup="dialog">
      <RetroIcone />
      <span>{english ? `${year} in review` : `Retrospectiva ${year}`}</span>
      {compact && <small>{english ? "The year in AI, scene by scene" : "O ano da IA, cena por cena"} <span aria-hidden="true">→</span></small>}
    </button>
  );
}

/* ─── Filtros ─── */

/* ─── Camadas ─── */

/* Escopo de empresas: dois atalhos (laboratórios de fronteira, todas) e, logo
   abaixo, a lista para escolher empresas uma a uma. Escolher empresas passa
   por cima do escopo; tocar num atalho limpa a escolha. A lista mostra todas
   as empresas, com as de fronteira marcadas, para o leitor chegar a qualquer
   uma sem antes trocar o escopo. */
function ScopeMenu({ filters, options, english, onScope, onToggleCompany }: {
  filters: TimelineFilters;
  options: ReturnType<typeof facetOptions>;
  english: boolean;
  onScope: (scope: "fronteira" | "todas") => void;
  onToggleCompany: (name: string) => void;
}) {
  const t = texts(english);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const needle = stripDiacritics(query.trim().toLowerCase());
  const chosen = filters.companies;
  const scope = filters.scope || "todas";
  const visible = needle
    ? options.companies.filter((option) => stripDiacritics(option.name.toLowerCase()).includes(needle))
    : options.companies;
  const label = chosen.length === 1 ? chosen[0] : chosen.length ? t.scopeChosen(chosen.length) : scope === "fronteira" ? t.scopeFrontierShort : t.scopeAllShort;
  const close = () => {
    setOpen(false);
    setQuery("");
  };
  const presets: Array<{ id: "fronteira" | "todas"; name: string; hint: string; count: number }> = [
    { id: "fronteira", name: t.scopeFrontier, hint: t.scopeFrontierHint, count: options.scopes.fronteira },
    { id: "todas", name: t.scopeAll, hint: t.scopeAllHint, count: options.scopes.todas },
  ];
  return (
    <ToolbarPopover
      open={open}
      onOpenChange={(next) => (next ? setOpen(true) : close())}
      label={<><span className="panorama-layer-kicker">{t.companiesKicker}</span>{label}</>}
      panelLabel={t.scopeLabel}
      className={`panorama-scope${chosen.length ? " is-filtering" : ""}${!chosen.length && scope === "todas" ? " is-neutral" : ""}`}
    >
      <ul className="panorama-pop-list panorama-scope-presets">
        {presets.map((preset) => {
          const checked = !chosen.length && scope === preset.id;
          return (
            <li key={preset.id}>
              <button
                type="button"
                role="menuitemradio"
                aria-checked={checked}
                data-pop-item
                className={`panorama-pop-option panorama-scope-preset${checked ? " is-checked" : ""}`}
                onClick={() => { onScope(preset.id); close(); }}
              >
                <span className="panorama-pop-radio" aria-hidden="true" />
                <span className="panorama-scope-text">
                  <strong>{preset.name}</strong>
                  <span>{preset.hint}</span>
                </span>
                <small>({preset.count})</small>
              </button>
            </li>
          );
        })}
      </ul>
      <p className="panorama-pop-heading">{t.scopePick}</p>
      <label className="panorama-pop-search">
        <Search size={14} aria-hidden="true" />
        <span className="sr-only">{t.searchCompanies}</span>
        <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t.searchCompanies} />
      </label>
      <ul className="panorama-pop-list">
        {visible.map((option) => {
          const checked = chosen.includes(option.name);
          return (
            <li key={option.name}>
              <button
                type="button"
                role="menuitemcheckbox"
                aria-checked={checked}
                data-pop-item
                className={`panorama-pop-option${checked ? " is-checked" : ""}`}
                onClick={() => onToggleCompany(option.name)}
              >
                <span className="panorama-pop-check" aria-hidden="true">{checked && <Check size={13} />}</span>
                <span>{option.name}</span>
                {isFrontierLab(option.name) && <span className="panorama-frontier-tag" title={t.scopeFrontierHint}>{english ? "frontier" : "fronteira"}</span>}
                <small>({option.count})</small>
              </button>
            </li>
          );
        })}
        {visible.length === 0 && <li className="panorama-pop-empty">{t.empty}</li>}
      </ul>
    </ToolbarPopover>
  );
}

const KIND_GLYPHS: Partial<Record<string, typeof ImageIcon>> = {
  imagem: ImageIcon, video: Clapperboard, audio: AudioLines, ferramenta: Wrench, outros: FlaskConical,
};
const KIND_CHIP_GLYPHS: Record<string, typeof ImageIcon> = { linguagem: MessageSquareText, ...KIND_GLYPHS } as Record<string, typeof ImageIcon>;

/* Recortes: seis portas de entrada, sempre à vista. O ativo fica cheio; um
   ajuste fino que não bate com nenhum deixa todos vazados (recorte livre). */
function StoryBar({ active, english, onChoose }: {
  active: TimelineStoryId | "";
  english: boolean;
  onChoose: (id: TimelineStoryId) => void;
}) {
  const t = texts(english);
  return (
    <div className="panorama-stories-row">
    <span className="panorama-explore-kicker" id="panorama-stories-kicker">{t.storiesKicker}</span>
    {/* Grupo de rádio: uma parada de Tab (o recorte escolhido, ou o primeiro
        no recorte livre); as setas escolhem o anterior e o próximo. */}
    <div className="panorama-stories" role="radiogroup" aria-labelledby="panorama-stories-kicker" onKeyDown={(event) => {
      const keys: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
      if (!(event.key in keys) && event.key !== "Home" && event.key !== "End") return;
      event.preventDefault();
      const group = event.currentTarget;
      const current = TIMELINE_STORIES.findIndex((story) => story.id === active);
      const last = TIMELINE_STORIES.length - 1;
      const next = event.key === "Home" ? 0 : event.key === "End" ? last
        : current < 0 ? (keys[event.key] > 0 ? 0 : last)
        : (current + keys[event.key] + TIMELINE_STORIES.length) % TIMELINE_STORIES.length;
      onChoose(TIMELINE_STORIES[next].id);
      window.requestAnimationFrame(() => group.querySelectorAll<HTMLButtonElement>("[role='radio']")[next]?.focus());
    }}>
      {TIMELINE_STORIES.map((story, index) => {
        const Icon = STORY_ICONS[story.id];
        const on = active === story.id;
        const tabStop = on || (!active && index === 0);
        return (
          <button
            key={story.id}
            type="button"
            role="radio"
            aria-checked={on}
            tabIndex={tabStop ? 0 : -1}
            className={`panorama-story${on ? " is-active" : ""}`}
            onClick={() => onChoose(story.id)}
          >
            <Icon size={15} aria-hidden="true" />
            <span>{t.stories[story.id]}</span>
          </button>
        );
      })}
    </div>
    </div>
  );
}

/* Tipos num menu com caixas de marcar: os recortes já apresentam os tipos;
   aqui o leitor combina à vontade. Cada linha diz quantos lançamentos o tipo
   tem dentro dos outros ajustes. */
function KindMenu({ options, selected, english, onToggle, onOnly, onAll }: {
  options: Array<{ name: string; count: number }>;
  selected: string[];
  english: boolean;
  onToggle: (name: string) => void;
  /* Com todos ligados, marcar um tipo é pedir só ele (ninguém espera que o
     clique desligue os outros cinco um a um). */
  onOnly: (name: string) => void;
  onAll: () => void;
}) {
  const t = texts(english);
  const [open, setOpen] = useState(false);
  const allOn = !selected.length;
  const label = allOn ? t.kindsAllShort : selected.length === 1 ? kindLabel(selected[0], english) : t.kindsSome(selected.length);
  return (
    <ToolbarPopover
      open={open}
      onOpenChange={setOpen}
      label={<><span className="panorama-layer-kicker">{t.kindsKicker}</span>{label}</>}
      panelLabel={t.kindsLabel}
      className={`panorama-kinds${allOn ? " is-neutral" : ""}`}
    >
      <ul className="panorama-pop-list">
        <li>
          <button type="button" role="menuitemcheckbox" aria-checked={allOn} data-pop-item className={`panorama-pop-option panorama-pop-option--all${allOn ? " is-checked" : ""}`} onClick={onAll}>
            <span className="panorama-pop-check" aria-hidden="true">{allOn && <Check size={13} />}</span>
            <span>{t.kindsAll}</span>
            <small>({options.reduce((sum, option) => sum + option.count, 0)})</small>
          </button>
        </li>
        {options.map((option) => {
          const on = !allOn && selected.includes(option.name);
          const Glyph = KIND_CHIP_GLYPHS[option.name];
          const onlyOne = on && selected.length === 1;
          return (
            <li key={option.name}>
              <button
                type="button"
                role="menuitemcheckbox"
                aria-checked={on}
                data-pop-item
                className={`panorama-pop-option${on ? " is-checked" : ""}`}
                onClick={() => (allOn ? onOnly(option.name) : onToggle(option.name))}
                aria-disabled={onlyOne || undefined}
                title={onlyOne ? (english ? "At least one type stays on" : "Pelo menos um tipo fica ligado") : undefined}
              >
                <span className="panorama-pop-check" aria-hidden="true">{on && <Check size={13} />}</span>
                {Glyph && <Glyph size={14} className="panorama-pop-glyph" aria-hidden="true" />}
                <span>{kindLabel(option.name, english)}</span>
                <small>({option.count})</small>
              </button>
            </li>
          );
        })}
      </ul>
    </ToolbarPopover>
  );
}

/* Nível de detalhe: três escolhas que se contêm, com a explicação de cada uma
   à vista no menu (e na folha do celular). */
function DepthOptions({ depth, english, onSelect, onDone, inMenu = true }: {
  depth: TimelineDetail;
  english: boolean;
  onSelect: (depth: TimelineDetail) => void;
  onDone?: () => void;
  /* Dentro de um menu (computador) ou como grupo de rádio (folha do celular). */
  inMenu?: boolean;
}) {
  const t = texts(english);
  return (
    <ul className="panorama-pop-list panorama-depth-list" role={inMenu ? undefined : "radiogroup"} aria-label={inMenu ? undefined : t.depthLabel}>
      {([1, 2, 3] as TimelineDetail[]).map((value) => {
        const checked = depth === value;
        return (
          <li key={value} role={inMenu ? undefined : "none"}>
            <button
              type="button"
              role={inMenu ? "menuitemradio" : "radio"}
              aria-checked={checked}
              data-pop-item
              className={`panorama-pop-option panorama-scope-preset${checked ? " is-checked" : ""}`}
              onClick={() => { onSelect(value); onDone?.(); }}
            >
              <span className="panorama-pop-radio" aria-hidden="true" />
              <span className="panorama-scope-text">
                <strong>{t.depth[value]}</strong>
                <span>{t.depthHint[value]}</span>
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

function DepthMenu({ depth, english, onSelect }: {
  depth: TimelineDetail;
  english: boolean;
  onSelect: (depth: TimelineDetail) => void;
}) {
  const t = texts(english);
  const [open, setOpen] = useState(false);
  return (
    <ToolbarPopover
      open={open}
      onOpenChange={setOpen}
      label={<><span className="panorama-layer-kicker">{t.depthKicker}</span>{t.depthShort[depth]}</>}
      panelLabel={t.depthLabel}
      className="panorama-depth-menu"
    >
      <DepthOptions depth={depth} english={english} onSelect={onSelect} onDone={() => setOpen(false)} />
    </ToolbarPopover>
  );
}

/* Região (ecossistema): uma por vez. A régua já vem dividida por região; o
   menu serve para olhar uma só. */
function RegionMenu({ options, selected, english, onSelect }: {
  options: Array<{ name: TimelineEcosystem; count: number }>;
  selected: string;
  english: boolean;
  onSelect: (value: string) => void;
}) {
  const t = texts(english);
  const [open, setOpen] = useState(false);
  const entries: Array<{ value: TimelineEcosystem | ""; label: string; count: number }> = [
    { value: "", label: t.regionAll, count: options.reduce((sum, option) => sum + option.count, 0) },
    ...options.map((option) => ({ value: option.name, label: ecosystemLabel(option.name, english), count: option.count })),
  ];
  return (
    <ToolbarPopover
      open={open}
      onOpenChange={setOpen}
      label={<><span className="panorama-layer-kicker">{t.regionKicker}</span>{selected ? <><Flag code={ecosystemFlag(selected as TimelineEcosystem)} width={16} />{ecosystemShortLabel(selected as TimelineEcosystem, english)}</> : t.regionAllShort}</>}
      panelLabel={t.filterEcosystem}
      className={selected ? "is-filtering" : "is-neutral"}
    >
      <ul className="panorama-pop-list">
        {entries.map((entry) => {
          const checked = selected === entry.value;
          return (
            <li key={entry.value || "all"}>
              <button
                type="button"
                role="menuitemradio"
                aria-checked={checked}
                data-pop-item
                className={`panorama-pop-option${checked ? " is-checked" : ""}`}
                onClick={() => { onSelect(entry.value); setOpen(false); }}
              >
                <span className="panorama-pop-radio" aria-hidden="true" />
                {entry.value && <Flag code={ecosystemFlag(entry.value)} width={16} />}
                <span>{entry.label}</span>
                <small>({entry.count})</small>
              </button>
            </li>
          );
        })}
      </ul>
    </ToolbarPopover>
  );
}

/* O que falta ligar para um resultado da busca aparecer (vazio = já aparece). */
function missingLayers(item: TimelineItem, filters: TimelineFilters, depth: TimelineDetail, english: boolean) {
  const t = texts(english);
  const reasons: string[] = [];
  const kinds = filters.kinds || [];
  const kind = item.kind || "linguagem";
  if (kinds.length && !kinds.includes(kind)) reasons.push(kindLabel(kind, english));
  if (filters.scope === "fronteira" && !filters.companies.length && !isFrontierItem(item)) reasons.push(t.otherCompany);
  if (item.level > depth) reasons.push(t.depthShort[item.level as TimelineDetail].replace(/^\+\s*/, ""));
  return reasons;
}

/* Busca com sugestões: digitar continua filtrando a régua, e a lista logo
   abaixo procura em TODAS as camadas. Escolher um resultado (clique ou Enter)
   liga só o que falta para ele aparecer, rola até a pílula e abre o detalhe.
   Combobox ARIA: setas percorrem, Enter escolhe, Esc fecha. */
function SearchBox({ query, onChange, pool, depth, filters, english, matches, compact = false, onPick }: {
  query: string;
  /* Celular: espaço curto, texto de exemplo curto. */
  compact?: boolean;
  /* Quantos lançamentos a busca deixa na régua (aparece só com texto digitado). */
  matches?: number;
  onChange: (value: string) => void;
  pool: TimelineItem[];
  depth: TimelineDetail;
  filters: TimelineFilters;
  english: boolean;
  onPick: (item: TimelineItem) => void;
}) {
  const t = texts(english);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const wrapRef = useRef<HTMLDivElement>(null);
  const needle = stripDiacritics(query.trim().toLowerCase());
  const results = useMemo(() => {
    if (needle.length < 2) return [] as TimelineItem[];
    const plain = (value: string) => stripDiacritics(value.toLowerCase());
    const score = (item: TimelineItem) => {
      const model = plain(item.model);
      if (model === needle) return 0;
      if (model.startsWith(needle)) return 1;
      if (model.includes(needle)) return 2;
      return 3;
    };
    return pool
      .filter((item) => plain(item.model).includes(needle) || plain(item.company).includes(needle))
      .sort((left, right) => score(left) - score(right) || left.level - right.level || right.date.localeCompare(left.date))
      .slice(0, 8);
  }, [pool, needle]);
  useEffect(() => setActive(0), [needle]);
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!wrapRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);
  const pick = (item: TimelineItem) => {
    setOpen(false);
    onPick(item);
  };
  const showList = open && needle.length >= 2;
  const listId = "panorama-search-results";
  return (
    <div className="panorama-searchbox" ref={wrapRef}>
      <label className="panorama-search">
        <Search size={17} aria-hidden="true" />
        <span className="sr-only">{t.searchLabel}</span>
        <input
          type="search"
          role="combobox"
          aria-expanded={showList}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={showList && results[active] ? `${listId}-${active}` : undefined}
          value={query}
          onChange={(event) => { onChange(event.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown" && results.length) { event.preventDefault(); setOpen(true); setActive((value) => (value + 1) % results.length); }
            else if (event.key === "ArrowUp" && results.length) { event.preventDefault(); setActive((value) => (value - 1 + results.length) % results.length); }
            else if (event.key === "Enter" && showList && results[active]) { event.preventDefault(); pick(results[active]); }
            else if (event.key === "Escape") setOpen(false);
          }}
          placeholder={compact ? t.searchPlaceholderShort : t.searchPlaceholder}
        />
        {query.trim() && matches !== undefined && <small className="panorama-search-matches" aria-live="polite">{t.searchMatches(matches)}</small>}
      </label>
      {showList && (
        <ul className="panorama-search-results" id={listId} role="listbox" aria-label={t.searchGo}>
          {results.map((item, index) => {
            const missing = missingLayers(item, filters, depth, english);
            return (
              <li
                key={item.id}
                id={`${listId}-${index}`}
                role="option"
                aria-selected={index === active}
                className={`panorama-search-result${index === active ? " is-active" : ""}`}
                onPointerDown={(event) => { event.preventDefault(); pick(item); }}
                onMouseEnter={() => setActive(index)}
              >
                <CompanyMark company={item.company} color={item.color} logoPath={item.logoPath} size={24} />
                <span className="panorama-search-result-body">
                  <strong>{item.model}</strong>
                  <span>{item.company} · <time dateTime={item.date}>{formatDay(item.date, english)}</time>{item.kind && item.kind !== "linguagem" ? ` · ${kindLabel(item.kind, english)}` : ""}</span>
                  {missing.length > 0 && <span className="panorama-search-result-tag">{t.searchHiddenTag}: {missing.join(" + ")}</span>}
                </span>
                {index === active && <CornerDownLeft size={14} className="panorama-search-result-enter" aria-hidden="true" />}
              </li>
            );
          })}
          {results.length === 0 && <li className="panorama-pop-empty" role="option" aria-selected="false" aria-disabled="true">{t.searchNoMatch}</li>}
        </ul>
      )}
    </div>
  );
}

/* Controle segmentado de ecossistema: uma escolha por vez, botões do mesmo
   tamanho colados como um controle só. "Todos" é o estado neutro. */
function EcosystemSegmented({ options, selected, english, onSelect, labelledBy }: {
  options: Array<{ name: TimelineEcosystem; count: number }>;
  selected: string;
  english: boolean;
  onSelect: (value: string) => void;
  labelledBy?: string;
}) {
  const t = texts(english);
  const entries: Array<{ value: TimelineEcosystem | ""; label: string }> = [
    { value: "", label: t.allEcosystems },
    ...options.map((option) => ({ value: option.name, label: ecosystemShortLabel(option.name, english) })),
  ];
  return (
    <div className="panorama-segmented" role="group" aria-label={t.filterEcosystem} aria-labelledby={labelledBy}>
      {entries.map((entry) => (
        <button
          type="button"
          key={entry.value || "all"}
          className={`panorama-segment${selected === entry.value ? " is-active" : ""}`}
          aria-pressed={selected === entry.value}
          onClick={() => onSelect(selected === entry.value ? "" : entry.value)}
        >
          {entry.value && <Flag code={ecosystemFlag(entry.value)} width={16} />}{entry.label}
        </button>
      ))}
    </div>
  );
}

/* Painel popover de botão da barra de ferramentas: abre e fecha com Esc
   (devolvendo o foco ao gatilho) e com clique fora; as setas navegam entre
   os itens marcados com `data-pop-item`. */
function ToolbarPopover({ label, panelLabel, open, onOpenChange, children, className = "", controls = false }: {
  label: ReactNode;
  panelLabel: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: ReactNode;
  className?: string;
  controls?: boolean;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onOpenChange(false);
        buttonRef.current?.focus();
      }
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!wrapRef.current?.contains(event.target as Node)) onOpenChange(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open, onOpenChange]);

  /* Foco: ao abrir, vai para a opção marcada (ou a primeira) se ainda estiver
     no gatilho — a busca do menu de empresas tem foco próprio e é mantida; ao
     fechar com o foco perdido (a opção escolhida sumiu), volta ao gatilho. */
  useEffect(() => {
    if (!open) return;
    const panel = panelRef.current;
    if (panel && (document.activeElement === buttonRef.current || document.activeElement === document.body)) {
      const target = panel.querySelector<HTMLElement>("input") || panel.querySelector<HTMLElement>("[aria-checked='true']") || panel.querySelector<HTMLElement>("button:not(:disabled)");
      target?.focus({ preventScroll: true });
    }
    return () => {
      if (!document.activeElement || document.activeElement === document.body) buttonRef.current?.focus({ preventScroll: true });
    };
  }, [open]);

  /* Setas ↑/↓ movem o foco entre os itens do painel (Space/Enter seguem o
     comportamento nativo do botão). */
  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    const items = [...(panelRef.current?.querySelectorAll<HTMLButtonElement>("button:not(:disabled)") || [])];
    if (!items.length) return;
    const index = items.indexOf(document.activeElement as HTMLButtonElement);
    const next = event.key === "ArrowDown" ? (index + 1) % items.length : (index - 1 + items.length) % items.length;
    items[next].focus();
  };

  return (
    <div
      className={`panorama-pop${className ? ` ${className}` : ""}`}
      ref={wrapRef}
      onBlur={(event) => {
        /* Tab para fora fecha o painel (sem puxar o foco de volta). */
        if (open && event.relatedTarget && !wrapRef.current?.contains(event.relatedTarget as Node)) onOpenChange(false);
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        className={`panorama-pop-trigger${open ? " is-open" : ""}`}
        aria-expanded={open}
        aria-haspopup={controls ? "dialog" : "menu"}
        onClick={() => onOpenChange(!open)}
      >
        {label} <ChevronDown size={15} aria-hidden="true" />
      </button>
      {open && (
        <div className="panorama-pop-panel" role={controls ? "dialog" : "menu"} aria-label={panelLabel} ref={panelRef} onKeyDown={onKeyDown}>
          {children}
        </div>
      )}
    </div>
  );
}

/* Período por data de lançamento: tudo, últimos 12 meses ou um ano. Ao
   escolher, a régua aproxima e rola até o começo do recorte. */
function periodLabel(id: string, english: boolean) {
  if (!id) return english ? "All time" : "Tudo";
  if (id === "3m") return english ? "Last 3 months" : "Últimos 3 meses";
  if (id === "12m") return english ? "Last 12 months" : "Últimos 12 meses";
  return id;
}

function PeriodMenu({ options, selected, english, onSelect }: {
  options: Array<{ id: string; count: number }>;
  selected: string;
  english: boolean;
  onSelect: (id: string) => void;
}) {
  const t = texts(english);
  const [open, setOpen] = useState(false);
  return (
    <div className="panorama-tool-group">
      <ToolbarPopover
        open={open}
        onOpenChange={setOpen}
        label={<><span className="panorama-layer-kicker">{t.periodKicker}</span>{periodLabel(selected, english)}</>}
        panelLabel={t.periodLabel}
        className={selected ? "is-filtering" : "is-neutral"}
      >
        <ul className="panorama-pop-list">
          {options.map((option) => {
            const checked = option.id === selected;
            return (
              <li key={option.id || "all"}>
                <button
                  type="button"
                  role="menuitemradio"
                  aria-checked={checked}
                  data-pop-item
                  className={`panorama-pop-option${checked ? " is-checked" : ""}`}
                  onClick={() => { onSelect(option.id); setOpen(false); }}
                >
                  <span className="panorama-pop-radio" aria-hidden="true" />
                  <span>{periodLabel(option.id, english)}</span>
                  <small>({option.count})</small>
                </button>
              </li>
            );
          })}
        </ul>
      </ToolbarPopover>
    </div>
  );
}

/* Chips removíveis dos filtros ativos: o leitor vê o que está filtrando e
   desfaz um critério por vez, sem reabrir menu nenhum. */
function ActiveFilters({ filters, english, t, onRemove }: {
  filters: TimelineFilters;
  english: boolean;
  t: Texts;
  onRemove: (patch: Partial<TimelineFilters>, label: string) => void;
}) {
  const chips: Array<{ label: string; remove: () => void }> = [];
  if (filters.query.trim()) {
    chips.push({
      label: `“${filters.query.trim()}”`,
      remove: () => onRemove({ query: "" }, "clear:query"),
    });
  }
  if (filters.ecosystem) {
    const label = ecosystemLabel(filters.ecosystem as TimelineEcosystem, english);
    chips.push({ label, remove: () => onRemove({ ecosystem: "" }, "clear:ecosystem") });
  }
  if (filters.period) {
    chips.push({ label: periodLabel(filters.period, english), remove: () => onRemove({ period: "" }, "clear:period") });
  }
  for (const name of filters.companies) {
    chips.push({ label: name, remove: () => onRemove({ companies: filters.companies.filter((entry) => entry !== name) }, `clear:company:${name}`) });
  }
  return (
    <div className="panorama-active-filters" aria-label={t.filters}>
      {chips.map((chip) => (
        <button
          type="button"
          key={chip.label}
          className="panorama-chip panorama-chip--removable"
          aria-label={t.removeFilter(chip.label)}
          onClick={chip.remove}
        >
          {chip.label} <X size={12} aria-hidden="true" />
        </button>
      ))}
      <button
        type="button"
        className="panorama-clear-filters"
        onClick={() => onRemove({ ecosystem: "", companies: [], query: "", period: "" }, "clear:all")}
      >
        <X size={14} aria-hidden="true" /> {t.clearFilters}
      </button>
    </div>
  );
}

/* Folha inferior de filtros do celular: as mesmas seções da barra do
   computador (ecossistema, empresas com busca, régua ampliada) e um botão
   "Ver resultados" que fecha. Fecha com Esc/X e devolve o foco ao botão. */
function FilterSheet({ options, filters, english, onSelect, onToggleCompany, onToggleKind, onSelectPeriod, depth, onDepth, onScope, onClose }: {
  options: ReturnType<typeof facetOptions>;
  filters: TimelineFilters;
  english: boolean;
  onSelect: (patch: Partial<TimelineFilters>, label: string) => void;
  onToggleCompany: (name: string) => void;
  onToggleKind: (name: string) => void;
  onSelectPeriod: (id: string) => void;
  depth: TimelineDetail;
  onDepth: (depth: TimelineDetail) => void;
  onScope: (scope: "fronteira" | "todas") => void;
  onClose: () => void;
}) {
  const t = texts(english);
  const [query, setQuery] = useState("");
  const needle = stripDiacritics(query.trim().toLowerCase());
  const visible = needle
    ? options.companies.filter((option) => stripDiacritics(option.name.toLowerCase()).includes(needle))
    : options.companies;
  const active = (filters.ecosystem ? 1 : 0) + filters.companies.length + (filters.period ? 1 : 0) + (filters.query.trim() ? 1 : 0);
  const kinds = filters.kinds || [];
  return (
    <Sheet label={t.filters} onClose={onClose}>
      <header className="panorama-sheet-header">
        <h2>{t.filters}{active ? ` (${active})` : ""}</h2>
        <button type="button" className="panorama-detail-close" onClick={onClose} aria-label={t.close} autoFocus>
          <X size={17} aria-hidden="true" />
        </button>
      </header>
      <div className="panorama-filters-sheet-body">
        {/* Primeiro as camadas (o que a régua mostra), depois os recortes. */}
        <section className="panorama-sheet-section">
          <span className="panorama-tool-label">{t.scopeLabel}</span>
          <div className="panorama-period-chips" role="radiogroup" aria-label={t.scopeLabel}>
            {(["fronteira", "todas"] as const).map((scope) => {
              const checked = !filters.companies.length && (filters.scope || "todas") === scope;
              return (
                <button key={scope} type="button" role="radio" aria-checked={checked}
                  className={`panorama-chip${checked ? " is-active" : ""}`} onClick={() => onScope(scope)}>
                  {scope === "fronteira" ? t.scopeFrontier : t.scopeAll} <small>({options.scopes[scope]})</small>
                </button>
              );
            })}
          </div>
          <p className="panorama-sheet-hint">{t.scopeFrontierHint}</p>
        </section>
        <section className="panorama-sheet-section">
          <span className="panorama-tool-label">{t.depthLabel}</span>
          <DepthOptions depth={depth} english={english} onSelect={onDepth} inMenu={false} />
        </section>
        <section className="panorama-sheet-section">
          <span className="panorama-tool-label">{t.regionKicker}</span>
          <EcosystemSegmented options={options.ecosystems} selected={filters.ecosystem} english={english} onSelect={(value) => onSelect({ ecosystem: value }, `ecosystem:${value || "all"}`)} />
        </section>
        <section className="panorama-sheet-section">
          <span className="panorama-tool-label">{t.periodLabel}</span>
          <div className="panorama-period-chips" role="group" aria-label={t.periodLabel}>
            {options.periods.map((option) => (
              <button key={option.id || "all"} type="button" aria-pressed={(filters.period || "") === option.id}
                className={`panorama-chip${(filters.period || "") === option.id ? " is-active" : ""}`} onClick={() => onSelectPeriod(option.id)}>
                {periodLabel(option.id, english)} <small>({option.count})</small>
              </button>
            ))}
          </div>
        </section>
        <section className="panorama-sheet-section">
          <span className="panorama-tool-label">{t.kindsLabel}</span>
          <ul className="panorama-check-list">
            {options.kinds.map((option) => (
              <li key={option.name}>
                <label>
                  <input
                    type="checkbox"
                    checked={!kinds.length || kinds.includes(option.name)}
                    onChange={() => onToggleKind(option.name)}
                  />
                  <span>{kindLabel(option.name, english)}</span>
                  <small>({option.count})</small>
                </label>
              </li>
            ))}
          </ul>
        </section>
        <section className="panorama-sheet-section">
          <span className="panorama-tool-label">{t.companiesLabel}</span>
          <label className="panorama-pop-search panorama-pop-search--sheet">
            <Search size={14} aria-hidden="true" />
            <span className="sr-only">{t.searchCompanies}</span>
            <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t.searchCompanies} />
          </label>
          {/* A cauda é longa (66 empresas na ampliada): a folha inteira rola,
              sem rolagem dentro de rolagem, e as mais frequentes vêm primeiro. */}
          <ul className="panorama-check-list">
            {visible.map((option) => (
              <li key={option.name}>
                <label>
                  <input
                    type="checkbox"
                    checked={filters.companies.includes(option.name)}
                    onChange={() => onToggleCompany(option.name)}
                  />
                  <span>{option.name}</span>
                  <small>({option.count})</small>
                </label>
              </li>
            ))}
            {visible.length === 0 && <li className="panorama-pop-empty">{t.empty}</li>}
          </ul>
        </section>
        {active > 0 && (
          <button type="button" className="panorama-clear-filters" onClick={() => { onSelect({ ecosystem: "", companies: [], query: "", period: "" }, "clear:all"); }}>
            <X size={14} aria-hidden="true" /> {t.clearFilters}
          </button>
        )}
        <button type="button" className="panorama-sheet-cta" onClick={onClose}>{t.viewResults}</button>
      </div>
    </Sheet>
  );
}

/* ─── Lista de celular: anos recolhíveis ─── */

type MobileListProps = {
  months: TimelineMonthGroup[];
  newIds: Set<string>;
  currentYear: string;
  hasActiveFilters: boolean;
  english: boolean;
  t: Texts;
  onOpen: (item: TimelineItem, source: HTMLElement | SVGElement) => void;
};

/* 168 cartões esticam a página em 16 mil pixels (153 mil na ampliada). O ano
   corrente abre; os anteriores vêm como <details> recolhidos com a contagem
   no resumo. Busca ou filtro ativo abre os anos que têm resultado — quem
   procura acha sem clicar em cada ano. A escolha manual do leitor é
   respeitada: onToggle só registra quando o estado difere do esperado. */
function MobileList({ months, newIds, currentYear, hasActiveFilters, english, t, onOpen }: MobileListProps) {
  const years = useMemo(() => {
    const list: Array<{ year: string; months: TimelineMonthGroup[]; count: number }> = [];
    for (const month of months) {
      const year = month.key.slice(0, 4);
      const last = list[list.length - 1];
      if (last?.year === year) last.months.push(month);
      else list.push({ year, months: [month], count: 0 });
    }
    for (const entry of list) entry.count = entry.months.reduce((sum, month) => sum + month.items.length, 0);
    return list;
  }, [months]);
  const [manualYears, setManualYears] = useState<Record<string, boolean>>({});

  return (
    <div className="panorama-months">
      <p className="panorama-months-intro">{t.mobileIntro}</p>
      {years.map(({ year, months: yearMonths, count }) => {
        const open = hasActiveFilters ? true : manualYears[year] ?? year === currentYear;
        return (
          <details
            key={year}
            className="panorama-year"
            open={open}
            onToggle={(event) => {
              if (event.currentTarget.open !== open) setManualYears((current) => ({ ...current, [year]: event.currentTarget.open }));
            }}
          >
            <summary>
              <CalendarDays size={15} aria-hidden="true" />
              <strong>{t.yearSummary(year, count)}</strong>
              <ChevronDown size={16} aria-hidden="true" />
            </summary>
            {yearMonths.map((month) => (
              <section className="panorama-month" key={month.key} aria-labelledby={`panorama-month-${month.key}`}>
                <h3 id={`panorama-month-${month.key}`}>{month.label}</h3>
                <ul>
                  {month.items.map((item) => (
                    <li key={item.id}>
                      <button type="button" className="panorama-card" data-panorama-launch={item.id} onClick={(event) => onOpen(item, event.currentTarget)}>
                        <CompanyMark company={item.company} color={item.color} logoPath={item.logoPath} size={item.level === 1 ? 34 : 24} className="panorama-card-logo" />
                        <span className="panorama-card-body">
                          <span className="panorama-card-model">
                            {item.model}
                            {item.level !== 1 && <em> · {item.level === 2 ? (english ? "minor version" : "versão menor") : (english ? "API catalog" : "catálogo de APIs")}</em>}
                          </span>
                          <span className="panorama-card-meta">{item.company} · <time dateTime={item.date}>{formatDay(item.date, english)}</time>{newIds.has(item.id) && <span className="panorama-new-dot" role="img" aria-label={t.newBadge} />} · <Flag code={countryFlag(item.country) || ecosystemFlag(item.ecosystem)} width={14} /> {ecosystemLabel(item.ecosystem, english)}</span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </details>
        );
      })}
    </div>
  );
}

/* ─── Régua de computador (SVG em swimlanes) ─── */

type RulerTexts = Pick<Texts, "today" | "marcoZero" | "summary" | "releases" | "hiddenRow" | "hiddenRowNames" | "hiddenRowLabel">;

type DesktopRulerProps = {
  layout: GroupLayout[];
  svgWidth: number;
  svgHeight: number;
  pxPerDay: number;
  yearTicks: Array<{ year: number; days: number }>;
  quarterTicks: number[];
  todayDays: number;
  headerOffset: number;
  texts: RulerTexts;
  english: boolean;
  legend: { curated: string; dashed: string } | null;
  /*Ids das linhas adicionadas há menos de 14 dias: ganham o ponto âmbar. */
  newIds: Set<string>;
  scrollRef: React.RefObject<HTMLDivElement | null>;
  svgRef: React.RefObject<SVGSVGElement | null>;
  onOpen: (item: TimelineItem, source: HTMLElement | SVGElement) => void;
  onShowHidden: () => void;
  entering?: boolean;
};

/* Selo de ano + marcador de hoje, desenhado duas vezes com as MESMAS
   coordenadas: no eixo fixo (o que o leitor vê ao rolar) e na faixa de
   cabeçalho do SVG principal (o que a exportação SVG leva). O eixo cobre a
   faixa do SVG em repouso (margin negativo), então em tela não há
   duplicação visível. */
function YearPills({ width, yearTicks, todayDays, pxPerDay, texts }: {
  width: number;
  yearTicks: Array<{ year: number; days: number }>;
  todayDays: number;
  pxPerDay: number;
  texts: RulerTexts;
}) {
  const todayX = PAD_L + Math.round(todayDays * pxPerDay);
  return (
    <>
      <text x={PAD_L - 12} y="33" textAnchor="end" fontSize="9.5" fontWeight="600" fill="#61706a">{texts.marcoZero}</text>
      {yearTicks.map((tick) => (
        <g key={tick.year} transform={`translate(${PAD_L + Math.round(tick.days * pxPerDay)}, 30)`}>
          <text textAnchor="middle" fontSize="13" fontWeight="700" fill="#17231f" letterSpacing="-0.3">{tick.year}</text>
        </g>
      ))}
      {todayDays >= 0 && (
        <g>
          <line x1={todayX} y1="6" x2={todayX} y2={HEADER_H} stroke="#1d6650" strokeWidth="1" strokeDasharray="2,4" opacity="0.55" />
          <circle cx={todayX} cy="12" r="3" fill="#1d6650" />
          <text x={todayX + 6} y="15" fontSize="10" fontWeight="700" fill="#1d6650">{texts.today}</text>
        </g>
      )}
      <line x1="0" y1={HEADER_H - 0.5} x2={width} y2={HEADER_H - 0.5} stroke="#17231f" strokeWidth="1" />
    </>
  );
}

function DesktopRuler({
  layout, svgWidth, svgHeight, pxPerDay, yearTicks, quarterTicks, todayDays,
  headerOffset, texts, english, legend, newIds, scrollRef, svgRef, onOpen, onShowHidden, entering = false,
}: DesktopRulerProps) {
  const axisRef = useRef<HTMLDivElement>(null);
  const xOf = (days: number) => PAD_L + Math.round(days * pxPerDay);
  const todayX = xOf(todayDays);

  /* O eixo de anos é um elemento próprio, sticky na PÁGINA (logo abaixo do
     cabeçalho fixo do site), com o scrollLeft espelhado no da régua: perder
     o eixo ao rolar é perder a legenda. A sincronização roda também depois
     de mudanças de zoom, quando o navegador recalcula os limites. */
  useEffect(() => {
    const area = scrollRef.current;
    const axis = axisRef.current;
    if (!area || !axis) return;
    const sync = () => {
      axis.scrollLeft = area.scrollLeft;
    };
    sync();
    area.addEventListener("scroll", sync, { passive: true });
    return () => area.removeEventListener("scroll", sync);
  }, [scrollRef, svgWidth, pxPerDay]);

  /* Um único percurso pelas faixas produz fundos, grade, rótulos e conteúdo
     com as mesmas coordenadas — percurso duplicado era convite para
     dessincronia. Os títulos de grupo moram na área rolável (como no
     Panorama); só os rótulos de trilha têm coluna fixa. */
  const { backgrounds, grid, labels, content }: {
    backgrounds: ReactNode[];
    grid: ReactNode[];
    labels: ReactNode[];
    content: ReactNode[];
  } = (() => {
    const backgrounds: ReactNode[] = [];
    const grid: ReactNode[] = [];
    const labels: ReactNode[] = [];
    const content: ReactNode[] = [];
    let groupTop = HEADER_H;

    for (const entry of layout) {
      const style = GROUP_STYLE[entry.group.ecosystem];
      backgrounds.push(<rect key={entry.group.ecosystem} x="0" y={groupTop} width={svgWidth} height={entry.height} fill={style.bg} opacity="0.75" />);

      content.push(
        <g key={`title:${entry.group.ecosystem}`}>
          <FlagInSvg code={ecosystemFlag(entry.group.ecosystem)} x={PAD_L + 20} y={groupTop + 13} w={21} />
          <text x={PAD_L + 49} y={groupTop + 25} fontSize="12" fontWeight="700" fill={style.accent}>{ecosystemLabel(entry.group.ecosystem, english)}</text>
          <line x1="0" y1={groupTop + GROUP_TITLE_H - 8} x2={svgWidth} y2={groupTop + GROUP_TITLE_H - 8} stroke={style.accent} strokeWidth="0.75" opacity="0.3" />
        </g>,
      );

      let trackTop = groupTop + GROUP_TITLE_H;
      entry.tracks.forEach((trackLayout) => {
        const axisY = trackTop + trackLayout.height / 2;
        const trackColor = trackLayout.placed[0]?.item.color || "#a5a297";
        const trackFlag = trackLayout.track.kind === "country" ? countryFlag(trackLayout.track.key.replace(/^country:/, "")) : null;
        labels.push(
          <div key={`label:${entry.group.ecosystem}:${trackLayout.track.key}`} className="panorama-label" style={{ top: trackTop + 22 }}>
            {trackFlag && <Flag code={trackFlag} width={15} />}<strong>{trackLayout.track.label}</strong>
            <span> ({trackLayout.track.items.length})</span>
          </div>,
        );
        content.push(
          <g key={`track:${entry.group.ecosystem}:${trackLayout.track.key}`} className="panorama-track">
            <rect className="panorama-track-hover" x="0" y={trackTop} width={svgWidth} height={trackLayout.height} fill="transparent" />
            <line x1="0" y1={trackTop + trackLayout.height} x2={svgWidth} y2={trackTop + trackLayout.height} stroke="#d7dfdb" strokeWidth="0.75" />
            <line className="panorama-track-axis" x1={PAD_L - 20} y1={axisY} x2={svgWidth - 20} y2={axisY} stroke={trackColor} opacity="0.25" strokeWidth="1.25" />
            {trackFlag && <FlagInSvg code={trackFlag} x={PAD_L - 150} y={trackTop + 17} w={15} />}
            <text x={PAD_L - 28} y={trackTop + 26} textAnchor="end" fontSize="12" fontWeight="700" fill="#17231f">
              {trackLayout.track.label}
              <tspan fontWeight="500" fill="#8a958f" fontSize="10"> ({trackLayout.track.items.length})</tspan>
            </text>
            {trackLayout.placed.map((placed) => (
              <PillGraphic key={placed.item.id} placed={placed} axisY={axisY} english={english} isNew={newIds.has(placed.item.id)} onOpen={onOpen} enterDelay={entering ? Math.round((placed.x / Math.max(1, svgWidth)) * 420) : undefined} />
            ))}
          </g>,
        );
        trackTop += trackLayout.height;
      });
      /* Fileira "+ outras empresas": a régua continua dizendo que o resto
         existe e quanto é, e um clique liga todas as empresas. Fica fora da
         exportação (é controle, não dado). */
      if (entry.hidden) {
        const { count, companies } = entry.hidden;
        const names = companies.slice(0, 4).map((company) => company.name);
        const rowLabel = `${texts.hiddenRow(companies.length, count)}: ${texts.hiddenRowNames(names, companies.length - names.length)}`;
        labels.push(
          <div key={`label:${entry.group.ecosystem}:hidden`} className="panorama-label panorama-label--hidden" style={{ top: trackTop + HIDDEN_ROW_H / 2 }}>
            {texts.hiddenRowLabel}
          </div>,
        );
        content.push(
          <g
            key={`hidden:${entry.group.ecosystem}`}
            className="panorama-more-row"
            role="button"
            tabIndex={0}
            aria-label={rowLabel}
            onClick={onShowHidden}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                onShowHidden();
              }
            }}
          >
            <rect className="panorama-more-row-bg" x="0" y={trackTop} width={svgWidth} height={HIDDEN_ROW_H} />
            <text x={PAD_L + 16} y={trackTop + HIDDEN_ROW_H / 2 + 4} fontSize="11.5">
              <tspan className="panorama-more-row-count" fontWeight="700">{texts.hiddenRow(companies.length, count)}</tspan>
              <tspan className="panorama-more-row-names" dx="8">{texts.hiddenRowNames(names, companies.length - names.length)}</tspan>
            </text>
          </g>,
        );
      }
      groupTop += entry.height + GROUP_GAP;
    }

    /* Legenda dentro do SVG, de propósito: quem exporta a figura leva a
       distinção curado × automático junto (regra da régua ampliada). */
    if (legend) {
      content.push(
        <g key="legend" fontSize="9.5" fill="#61706a">
          <rect x="20" y={svgHeight - 40} width="15" height="9" rx="4.5" fill="#fff" stroke="#17231f" strokeWidth="1" />
          <text x="41" y={svgHeight - 32.5} fontWeight="600">{legend.curated}</text>
          <rect x="20" y={svgHeight - 24} width="15" height="9" rx="4.5" fill="#fff" stroke="#17231f" strokeWidth="1" strokeDasharray="3,2.5" />
          <text x="41" y={svgHeight - 16.5}>{legend.dashed}</text>
        </g>,
      );
    }

    /* Grade e a faixa de anos do próprio SVG (cópia da do eixo, para a
       exportação sair completa). */
    grid.push(
      <g key="grid" aria-hidden="true">
        {/* Faixas alternadas por ano: o olho acha o ano sem ler o eixo. */}
        {yearTicks.map((tick, index) => index % 2 === 1 ? (
          <rect key={`band:${tick.year}`} x={xOf(tick.days)} y={HEADER_H} width={Math.max(0, (yearTicks[index + 1] ? xOf(yearTicks[index + 1].days) : svgWidth - PAD_R / 2) - xOf(tick.days))} height={Math.max(0, svgHeight - 30 - HEADER_H)} fill="#17231f" opacity="0.025" />
        ) : null)}
        {yearTicks.map((tick) => (
          <line key={tick.year} x1={xOf(tick.days)} y1={HEADER_H} x2={xOf(tick.days)} y2={svgHeight - 30} stroke="#d7dfdb" strokeWidth="1" />
        ))}
        {quarterTicks.map((days, index) => (
          <line key={index} x1={xOf(days)} y1={HEADER_H} x2={xOf(days)} y2={svgHeight - 30} stroke="#e6ebe7" strokeWidth="1" strokeDasharray="2,6" />
        ))}
        <line x1={todayX} y1="6" x2={todayX} y2={svgHeight - 30} stroke="#1d6650" strokeWidth="1.25" strokeDasharray="3,4" opacity="0.55" />
        <line x1={PAD_L} y1="6" x2={PAD_L} y2={svgHeight - 30} stroke="#10a37f" strokeWidth="1" strokeDasharray="2,5" opacity="0.5" />
      </g>,
    );
    grid.push(<YearPills key="pills" width={svgWidth} yearTicks={yearTicks} todayDays={todayDays} pxPerDay={pxPerDay} texts={texts} />);
    return { backgrounds, grid, labels, content };
  })();

  return (
    <div className="panorama-stage">
      {/* Sumário estrutural só para leitor de tela: os títulos de grupo são
          <text> no SVG, invisíveis para a árvore de acessibilidade. */}
      <div className="sr-only">
        <h2>{texts.summary}</h2>
        {layout.map((entry) => {
          const total = entry.tracks.reduce((sum, track) => sum + track.track.items.length, 0);
          return (
            <div key={entry.group.ecosystem}>
              <h3>{ecosystemLabel(entry.group.ecosystem, english)} — {total} {texts.releases(total)}</h3>
              <ul>
                {entry.tracks.map((track) => (
                  <li key={track.track.key}>{track.track.label}: {track.track.items.length} {texts.releases(track.track.items.length)}</li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
      <div className="panorama-axis" ref={axisRef} style={{ top: headerOffset }} aria-hidden="true">
        <svg width={svgWidth} height={HEADER_H} viewBox={`0 0 ${svgWidth} ${HEADER_H}`} focusable="false">
          <rect width="100%" height="100%" fill="#fff" />
          <YearPills width={svgWidth} yearTicks={yearTicks} todayDays={todayDays} pxPerDay={pxPerDay} texts={texts} />
        </svg>
      </div>
      {/* O contêiner rola só na horizontal; a régua estica a página na
          vertical. A coluna de rótulos gruda na esquerda (sticky left) com
          fundo opaco: os rótulos desenhados no SVG deslizam por trás dela. */}
      <div className="panorama-scroll" ref={scrollRef} tabIndex={-1}>
        <div className="panorama-labels" style={{ height: svgHeight, marginBottom: -svgHeight }} aria-hidden="true">
          {labels}
        </div>
        <svg
          ref={svgRef}
          className={`panorama-svg${entering ? " is-entering" : ""}`}
          width={svgWidth}
          height={svgHeight}
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          role="group"
          aria-label={english ? "Timeline of generative AI model releases" : "Linha do tempo dos lançamentos de modelos de IA generativa"}
        >
          <rect width="100%" height="100%" fill="#fff" />
          {backgrounds}
          {grid}
          {content}
        </svg>
      </div>
    </div>
  );
}

/* Pílula de computador: cheia (nível 1, com logo e data) ou compacta tracejada
   (níveis 2 e 3 — o tracejado é a marca visual de "não passou pela curadoria
   de marco", não decoração). O logo segue a proporção do render.js original:
   círculo r = iconR e logo em caixa de iconR * 1.1 (folga de 10% para o
   traço não encostar na borda). */
function PillGraphic({ placed, axisY, english, isNew, onOpen, enterDelay }: {
  placed: PlacedPill;
  axisY: number;
  english: boolean;
  isNew: boolean;
  onOpen: (item: TimelineItem, source: HTMLElement | SVGElement) => void;
  enterDelay?: number;
}) {
  const { item, x, width, lane, laneOffset } = placed;
  const spec = pillSpec(item.level);
  const isMarco = item.level === 1;
  const y = axisY - spec.h / 2 + laneOffset;
  const cy = y + spec.h / 2;
  const iconCx = x + spec.iconR + 2;
  const logoBox = spec.iconR * 1.1;
  const initials = companyInitials(item.company);
  const hitPad = isMarco ? 4 : 8;
  const levelSuffix = item.level === 2
    ? (english ? " (minor version)" : " (versão menor)")
    : item.level === 3 ? (english ? " (Artificial Analysis catalog)" : " (catálogo Artificial Analysis)") : "";
  const KindGlyph = hasKindIcon(item) ? KIND_GLYPHS[item.kind || ""] : undefined;
  const kindSuffix = hasKindIcon(item) ? ` · ${kindLabel(item.kind || "", english)}` : "";
  const ariaLabel = `${item.model} — ${item.company}, ${formatDay(item.date, english)}${kindSuffix}${levelSuffix}`;

  return (
    <g
      role="button"
      tabIndex={0}
      aria-label={ariaLabel}
      className={`panorama-pill${isMarco ? "" : " panorama-pill--compact"}`}
      style={enterDelay === undefined ? undefined : { ["--enter-delay" as string]: `${enterDelay}ms` }}
      data-panorama-launch={item.id}
      onClick={(event) => onOpen(item, event.currentTarget)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onOpen(item, event.currentTarget);
        }
      }}
    >
      {/* Área de toque invisível: pílula de 20px está abaixo do alvo mínimo. */}
      <rect x={x - 2} y={y - hitPad} width={width + 4} height={spec.h + hitPad * 2} fill="transparent" />
      <circle cx={iconCx} cy={axisY} r={isMarco ? 2.5 : 1.8} fill={item.color} opacity="0.55" />
      {lane !== 0 && (
        <line x1={iconCx} y1={axisY} x2={iconCx} y2={cy + (laneOffset > 0 ? -spec.h / 2 : spec.h / 2)} stroke={item.color} strokeWidth={isMarco ? 1.25 : 1} opacity={isMarco ? 0.4 : 0.28} strokeDasharray="2,2" />
      )}
      {isMarco ? (
        <>
          <rect x={x} y={y} width={width} height={spec.h} rx={spec.r} fill="#fff" />
          <rect className="panorama-pill-bg" x={x} y={y} width={width} height={spec.h} rx={spec.r} fill={item.color} opacity="0.09" stroke={item.color} strokeWidth="1.25" />
          <circle cx={iconCx} cy={cy} r={spec.iconR} fill={item.color} />
          {item.logoPath
            ? <g transform={`translate(${iconCx - logoBox / 2}, ${cy - logoBox / 2}) scale(${logoBox / 24})`} fill="#fff" dangerouslySetInnerHTML={{ __html: item.logoPath }} />
            : <text x={iconCx} y={cy + 1} textAnchor="middle" dominantBaseline="central" fontSize={initialsFontSize(initials)} fontWeight="800" fill="#fff">{initials}</text>}
          <text x={x + spec.textPad} y={y + 14} fontSize={spec.font} fontWeight="700" fill="#17231f">{item.model}</text>
          <text x={x + spec.textPad} y={y + 26} fontSize="9.5" fill="#61706a">{formatDay(item.date, english)}</text>
        </>
      ) : (
        <>
          <rect x={x} y={y} width={width} height={spec.h} rx={spec.r} fill="#fff" />
          <rect className="panorama-pill-bg" x={x} y={y} width={width} height={spec.h} rx={spec.r} fill={item.color} fillOpacity="0.06" stroke={item.color} strokeOpacity="0.55" strokeWidth="1" strokeDasharray="3,2.5" />
          <circle cx={iconCx} cy={cy} r={spec.iconR} fill={item.color} opacity="0.75" />
          <text x={x + spec.textPad} y={cy + 3.5} fontSize={spec.font} fontWeight="600" fill="#43403a">{item.model}</text>
        </>
      )}
      {KindGlyph && (
        <KindGlyph x={x + width - spec.endPad - KIND_ICON_W + 3} y={(isMarco ? y + 9 : cy) - 5.5} width={11} height={11} strokeWidth={2.2} color={item.color} className="panorama-pill-kind" aria-hidden="true" />
      )}
      {/* Pontinho âmbar: lançamento recente numa linha que a planilha recebeu
          há menos de 14 dias (`NOVIDADES_DOT_DAYS`) — o mesmo aviso dos
          Últimos lançamentos. */}
      {isNew && <circle cx={x + width - 9} cy={isMarco ? y + 23 : cy} r="3" fill="#d98324"><title>{english ? "Recent release" : "Lançamento recente"}</title></circle>}
    </g>
  );
}

/* ─── Detalhe do lançamento ─── */

/* Popover ancorado (computador) e folha inferior (celular) compartilham o
   mesmo conteúdo: data, empresa, país, impacto, fonte, nível de curadoria e,
   quando houver, as notas de benchmark da Artificial Analysis. */
function DetailContent({ item, benchmarks, benchmarksPending, config, english, onClose }: {
  item: TimelineItem;
  benchmarks: PanoramaBenchmarks | null;
  benchmarksPending: boolean;
  config: PanoramaConfig;
  english: boolean;
  onClose: () => void;
}) {
  const t = texts(english);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus({ preventScroll: true });
  }, []);

  const scores = useMemo(() => {
    if (!benchmarks) return [];
    /* O vínculo régua ↔ benchmark casa por empresa+modelo; o nível só existe
       para o desenho, e o tipo do lançamento curado é 1|2. */
    return benchmarkScoresForLaunch({
      date: item.date,
      company: item.company,
      model: item.model,
      impact: item.impact,
      reference: item.reference,
      level: item.level === 3 ? 2 : item.level,
      kind: item.kind || "linguagem",
      sheetGroup: "",
      addedAt: 0,
      updatedAt: 0,
    }, benchmarks, config);
  }, [item, benchmarks, config]);

  return (
    <article className="panorama-detail-body" aria-labelledby="panorama-detail-title">
      <header>
        <h2 id="panorama-detail-title">{item.model}</h2>
        <button ref={closeRef} type="button" className="panorama-detail-close" onClick={onClose} aria-label={t.close}>
          <X size={17} aria-hidden="true" />
        </button>
      </header>
      <p className="panorama-detail-meta">
        <CompanyMark company={item.company} color={item.color} logoPath={item.logoPath} size={22} />
        <strong>{item.company}</strong>
        <span> · {formatDay(item.date, english)}</span>
        {item.country && <span> · {countryFlag(item.country) && <Flag code={countryFlag(item.country)!} width={14} />} {item.country}</span>}
        <span> · {ecosystemLabel(item.ecosystem, english)}</span>
      </p>
      <dl>
        <div><dt>{t.level}</dt><dd>{levelLabel(item.level, t)}</dd></div>
        {item.impact && (
          <div>
            <dt>{english ? "Impact" : "Impacto"}</dt>
            <dd lang={item.untranslated && english ? "pt-BR" : undefined}>
              {item.impact}
              {item.untranslated && english && <small className="panorama-detail-untranslated"> — {t.portugueseDescription}</small>}
            </dd>
          </div>
        )}
        {item.reference && (
          <div><dt>{t.source}</dt><dd><a href={item.reference} target="_blank" rel="noreferrer">{item.reference}</a></dd></div>
        )}
      </dl>
      {benchmarks && scores.length > 0 && (
        <div className="panorama-detail-benchmarks">
          <h3>{t.benchmarks}</h3>
          <ul>
            {scores.map((score) => (
              <li key={`${score.benchmark}:${score.entry.model}`}>
                <span>{score.label}</span>
                <strong>{score.entry.score}</strong>
                <small> · {t.rankOf(score.rank, score.of)}</small>
              </li>
            ))}
          </ul>
          {[...new Set(scores.map((score) => score.entry.model))].map((model) => (
            <p key={model}><a href={guideModelHref(model)} onClick={() => trackEvent(english ? "panorama_open_guide_en" : "panorama_open_guide", { event_category: "guide", event_label: model })}>
              {english ? "Compare in the model guide" : "Comparar no guia de modelos"}: {model} ↗
            </a></p>
          ))}
        </div>
      )}
      {benchmarksPending && item.level <= 2 && (
        <p className="panorama-detail-loading"><LoaderCircle className="spinning" size={14} aria-hidden="true" /> {t.benchmarksLoading}</p>
      )}
    </article>
  );
}

function DetailPopover({ detail, benchmarks, benchmarksPending, config, english, headerOffset, onClose }: {
  detail: DetailState;
  benchmarks: PanoramaBenchmarks | null;
  benchmarksPending: boolean;
  config: PanoramaConfig;
  english: boolean;
  headerOffset: number;
  onClose: () => void;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const [anchor, setAnchor] = useState(detail.rect);

  useEffect(() => {
    const measure = () => setAnchor(detail.source.getBoundingClientRect());
    measure();
    // O catálogo pode aumentar trilhas acima da pílula depois da abertura.
    // Reancorar mantém o detalhe aberto e acompanha também zoom e rolagem.
    const observer = new ResizeObserver(measure);
    const stage = detail.source.closest(".panorama-stage");
    if (stage) observer.observe(stage);
    window.addEventListener("scroll", measure, true);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", measure, true);
      window.removeEventListener("resize", measure);
    };
  }, [detail.source]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    const onPointerDown = (event: PointerEvent) => {
      if (panelRef.current && !panelRef.current.contains(event.target as Node)) onClose();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [onClose]);

  /* Painel de ~344px: abaixo da pílula quando cabe, senão acima; nunca sob o
     cabeçalho fixo do site nem fora da janela. A altura acompanha o espaço
     que sobrou abaixo da posição escolhida. */
  const placement = popoverPlacement(anchor, window.innerWidth, window.innerHeight, headerOffset);

  return (
    <div
      ref={panelRef}
      className="panorama-detail panorama-detail--popover"
      style={placement}
      role="dialog"
      aria-label={texts(english).details}
    >
      <DetailContent item={detail.item} benchmarks={benchmarks} benchmarksPending={benchmarksPending} config={config} english={english} onClose={onClose} />
    </div>
  );
}

/* Folha inferior genérica do celular: fundo escurecido, fecha com Esc, X ou
   toque fora. O foco inicial e o retorno ficam a cargo de quem abre. */
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])';

function Sheet({ label, onClose, children }: { label: string; onClose: () => void; children: ReactNode }) {
  const sheet = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      // O foco circula dentro da folha: Tab no último volta ao primeiro, e vice-versa.
      if (event.key === "Tab" && sheet.current) {
        const items = [...sheet.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(item => item.offsetParent !== null);
        if (!items.length) return;
        const first = items[0], last = items[items.length - 1];
        if (event.shiftKey && (document.activeElement === first || !sheet.current.contains(document.activeElement))) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && (document.activeElement === last || !sheet.current.contains(document.activeElement))) { event.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);
  // Enquanto a folha está aberta, o resto da página fica inerte e sem rolagem; ao fechar, o foco volta ao disparador.
  useEffect(() => {
    const trigger = document.activeElement as HTMLElement | null;
    const inerted: Element[] = [];
    for (let node: Element | null = sheet.current?.parentElement ?? null; node && node !== document.body; node = node.parentElement) {
      for (const sibling of node.parentElement?.children ?? []) {
        if (sibling !== node && !sibling.hasAttribute("inert")) { sibling.setAttribute("inert", ""); inerted.push(sibling); }
      }
    }
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    sheet.current?.querySelector<HTMLElement>(FOCUSABLE)?.focus();
    return () => {
      inerted.forEach(element => element.removeAttribute("inert"));
      document.body.style.overflow = overflow;
      // No toque o botão nem sempre recebe foco; sem disparador válido, volta-se ao botão de filtros.
      requestAnimationFrame(() => {
        if (trigger && trigger !== document.body && trigger.isConnected) trigger.focus();
        else if (!document.activeElement || document.activeElement === document.body) document.querySelector<HTMLElement>(".panorama-filter-toggle")?.focus();
      });
    };
  }, []);

  return (
    <div className="panorama-sheet-backdrop" onClick={onClose}>
      <div
        ref={sheet}
        className="panorama-sheet"
        role="dialog"
        aria-modal="true"
        aria-label={label}
        onClick={(event) => event.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );
}

function DetailSheet({ detail, benchmarks, benchmarksPending, config, english, onClose }: {
  detail: DetailState;
  benchmarks: PanoramaBenchmarks | null;
  benchmarksPending: boolean;
  config: PanoramaConfig;
  english: boolean;
  onClose: () => void;
}) {
  return (
    <Sheet label={texts(english).details} onClose={onClose}>
      <DetailContent item={detail.item} benchmarks={benchmarks} benchmarksPending={benchmarksPending} config={config} english={english} onClose={onClose} />
    </Sheet>
  );
}
