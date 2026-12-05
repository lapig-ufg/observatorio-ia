/* Lógica pura da régua do Panorama dentro do Observatório.

   Nada aqui importa em tempo de execução: os testes transpilam este arquivo
   sozinho (mesma técnica de tests/panorama-data.test.mjs), então os rótulos
   traduzidos chegam por parâmetro e o enriquecimento dos lançamentos (cor,
   país, ecossistema, logo) fica com o componente, que já usa as regras
   testadas de panoramaData.ts. O empilhamento de pílulas e a montagem das
   trilhas seguem `assets/render.js` e `assets/data.js` do Panorama: divergir
   daqui sem divergir de lá faz os dois sites desenharem a mesma régua de
   jeitos diferentes. */

export type TimelineEcosystem = "ECOSSISTEMA NORTE-AMERICANO" | "ECOSSISTEMA CHINÊS" | "OUTROS PAÍSES";

export type TimelineLevel = 1 | 2 | 3;

/* Tipo do lançamento (mesma lista do Panorama, `TIPOS` em data.js). A régua
   padrão mostra os marcos de todos os tipos e também as ferramentas. */
export type TimelineKind = "linguagem" | "imagem" | "video" | "audio" | "ferramenta" | "outros";

export const TIMELINE_KINDS: Array<{ id: TimelineKind; pt: string; en: string }> = [
  { id: "linguagem", pt: "Linguagem", en: "Language" },
  { id: "imagem", pt: "Imagem", en: "Image" },
  { id: "video", pt: "Vídeo", en: "Video" },
  { id: "audio", pt: "Áudio", en: "Audio" },
  { id: "ferramenta", pt: "Ferramentas", en: "Tools" },
  { id: "outros", pt: "Ciência e outros", en: "Science & other" },
];

export function kindLabel(kind: string, english: boolean) {
  const entry = TIMELINE_KINDS.find((candidate) => candidate.id === kind);
  return entry ? (english ? entry.en : entry.pt) : kind;
}

/* Item já enriquecido, pronto para desenhar: o componente monta a partir dos
   lançamentos da planilha (níveis 1 e 2) e do catálogo da Artificial Analysis
   (nível 3), usando as regras de identidade de panoramaData.ts. */
export type TimelineItem = {
  id: string;
  date: string;
  days: number;
  company: string;
  model: string;
  impact: string;
  reference: string;
  level: TimelineLevel;
  /* Ausente = linguagem (catálogo da AA, itens antigos). */
  kind?: TimelineKind;
  ecosystem: TimelineEcosystem;
  country: string;
  color: string;
  logoPath: string;
  /* Empresa com identidade em COMPANY_COLORS: ganha trilha própria. */
  known: boolean;
  untranslated?: boolean;
  /* Quando a planilha tocou na linha por último (`updatedAt`, em ms). É a data
     de "adição" que alimenta as Últimas adições — não a data do lançamento.
     Ausente ou 0 (catálogo da AA): cai para a data do lançamento. */
  updatedAt?: number;
};

export const ECOSYSTEM_ORDER: TimelineEcosystem[] = [
  "ECOSSISTEMA NORTE-AMERICANO",
  "ECOSSISTEMA CHINÊS",
  "OUTROS PAÍSES",
];

// ─── Geometria das pílulas (portada de assets/render.js) ───

/* A pílula compacta (níveis 2 e 3) perde logo, data e sombra: cabe ~40% mais
   por lane, que é a pressão do modo ampliado. A largura é estimada por
   caractere, com folga, para o colchete de lanes não encostar no vizinho. */
export type PillSpec = { h: number; r: number; iconR: number; textPad: number; charW: number; endPad: number; min: number; font: number };

export const PILL_MARCO: PillSpec = { h: 32, r: 2, iconR: 11, textPad: 32, charW: 8, endPad: 18, min: 128, font: 11.5 };
export const PILL_COMPACTA: PillSpec = { h: 20, r: 2, iconR: 4, textPad: 18, charW: 6.5, endPad: 12, min: 56, font: 10 };

export function pillSpec(level: TimelineLevel): PillSpec {
  return level === 1 ? PILL_MARCO : PILL_COMPACTA;
}

// ─── Selo de empresa: iniciais quando não há logo (regra de assets/render.js) ───

/* Duas empresas têm inicial dupla no original (espaço curto no círculo);
   as demais mostram só a primeira letra. */
export function companyInitials(company: string): string {
  if (company === "DeepSeek") return "DS";
  if (company === "OpenClaw") return "OC";
  return company.slice(0, 1);
}

/* Fonte da inicial dentro do círculo: menor quando são duas letras. */
export function initialsFontSize(initials: string): number {
  return initials.length > 1 ? 9 : 13;
}

/* Lançamento que não é modelo de linguagem leva um ícone do tipo no fim da
   pílula (imagem, vídeo, áudio, ferramenta, ciência): a largura reserva o espaço. */
export const KIND_ICON_W = 14;
export function hasKindIcon(item: TimelineItem) {
  return Boolean(item.kind && item.kind !== "linguagem");
}

export function estimatePillWidth(item: TimelineItem): number {
  const spec = pillSpec(item.level);
  const icon = hasKindIcon(item) ? KIND_ICON_W : 0;
  return Math.max(spec.min, Math.round(spec.textPad + item.model.length * spec.charW + spec.endPad + icon));
}

// ─── Empilhamento de pílulas em lanes (portado de computeTrackLayout) ───

export const LANE_STEP = 40;
const PILL_GAP = 10;
const PILL_H = PILL_MARCO.h;

export type PlacedPill = {
  item: TimelineItem;
  x: number;
  width: number;
  lane: number;
  /* Deslocamento em torno do eixo central da trilha: lanes ímpares para cima,
     pares para baixo (render.js faz igual, para o eixo continuar visível). */
  laneOffset: number;
};

/* Distribui as pílulas da trilha em lanes sem sobreposição: cada lane guarda
   onde a última pílula terminou e a próxima só reaproveita a lane se começa
   depois da folga. O antigo teto causava colisões nas empresas densas: uma
   faixa adicional custa altura, mas preserva todos os nomes legíveis. */
export function stackPills(items: TimelineItem[], pxPerDay: number, padLeft: number, _maxLanes?: number): PlacedPill[] {
  const sorted = [...items].sort((left, right) => left.days - right.days || left.model.localeCompare(right.model));
  const laneEnds: number[] = [];
  const placed: PlacedPill[] = [];
  for (const item of sorted) {
    const x = padLeft + Math.round(item.days * pxPerDay);
    const width = estimatePillWidth(item);
    let lane = laneEnds.findIndex((end) => end + PILL_GAP <= x);
    if (lane === -1) lane = laneEnds.length;
    laneEnds[lane] = x + width;
    const laneOffset = lane === 0 ? 0
      : lane % 2 === 1 ? -Math.ceil(lane / 2) * LANE_STEP
      : Math.ceil(lane / 2) * LANE_STEP;
    placed.push({ item, x, width, lane, laneOffset });
  }
  return placed;
}

export function trackHeight(placed: PlacedPill[], minTrackHeight: number): number {
  const maxLane = placed.reduce((top, pill) => Math.max(top, pill.lane), 0);
  const lanesUp = Math.ceil(maxLane / 2);
  // O eixo fica no centro; reservar ambos os lados evita que uma faixa ímpar
  // invada a empresa anterior (antes faltavam 20px no lado mais ocupado).
  return Math.max(minTrackHeight, PILL_H + 24 + 2 * lanesUp * LANE_STEP);
}

// ─── Montagem das trilhas por ecossistema / empresa / país ───

export type TimelineTrack = {
  key: string;
  kind: "company" | "country" | "other";
  label: string;
  items: TimelineItem[];
};

export type TimelineGroup = {
  ecosystem: TimelineEcosystem;
  tracks: TimelineTrack[];
};

export type TimelineGroupLabels = {
  /* Rótulo da trilha de cauda longa ("Outros" / "Other"). */
  other: string;
  /* Países chegam em português (CREATOR_COUNTRY do Panorama); a versão
     inglesa traduz por aqui. */
  countries?: Record<string, string>;
};

/* Régua ampliada: mínimo de modelos para uma empresa ganhar trilha própria
   (`MIN_MODELOS_TRACK` no Panorama). Na régua padrão o mínimo é 1 — toda
   empresa com identidade tem faixa. A ampliada preserva essas faixas e
   promove também empresas sem identidade visual com pelo menos 3 modelos. */
export const MIN_COMPANY_TRACK = 3;

export type TimelineGroupOptions = {
  minCompanyTrack?: number;
  population?: TimelineItem[];
};

function byCountThenName(left: [string, number], right: [string, number]) {
  return right[1] - left[1] || left[0].localeCompare(right[0]);
}

function counted(entries: Map<string, TimelineItem[]>) {
  return [...entries.entries()]
    .map(([name, list]) => [name, list.length] as [string, number])
    .sort(byCountThenName)
    .map(([name]) => name);
}

function byCountryOrCompany(source: TimelineItem[], population: TimelineItem[], byCountry: boolean, minOwnTrack: number, labels: TimelineGroupLabels) {
  /* Conta antes de separar: na régua ampliada (minOwnTrack > 1), a decisão de
     trilha própria é da EMPRESA — ou todas as linhas dela entram, ou nenhuma.
     As empresas já nomeadas permanecem; a cauda nova com 1–2 modelos vai
     para "Outros". Contamos antes dos filtros, para a busca não desfazer
     uma promoção nem trocar a identidade da trilha.
     Em Outros Países o agrupamento é por país e o mínimo não se aplica
     (regra do Panorama: a faixa é do país, não da empresa). */
  const counts = new Map<string, number>();
  for (const item of population) {
    const key = byCountry ? item.country : item.company;
    if (key) counts.set(key, (counts.get(key) || 0) + 1);
  }
  const known = new Map<string, TimelineItem[]>();
  const rest: TimelineItem[] = [];
  for (const item of source) {
    const key = byCountry ? item.country : item.company;
    if (key && (byCountry || item.known || (minOwnTrack > 1 && (counts.get(key) || 0) >= minOwnTrack))) {
      const list = known.get(key) || [];
      list.push(item);
      known.set(key, list);
    } else rest.push(item);
  }
  const names = counted(known);
  if (!byCountry && minOwnTrack > 1) {
    const named = new Set(population.filter((item) => item.known).map((item) => item.company));
    const milestones = new Map<string, number>();
    for (const item of population) if (item.level === 1) milestones.set(item.company, (milestones.get(item.company) || 0) + 1);
    // As trilhas que o leitor já conhece vêm antes das promovidas, na ordem
    // dos marcos da régua padrão. O catálogo não reembaralha essas faixas.
    names.sort((a, b) => Number(named.has(b)) - Number(named.has(a))
      || (named.has(a) ? (milestones.get(b) || 0) - (milestones.get(a) || 0) : (counts.get(b) || 0) - (counts.get(a) || 0))
      || a.localeCompare(b));
  }
  const tracks: TimelineTrack[] = names
    .map((key) => ({
      key: `${byCountry ? "country" : "company"}:${key}`,
      kind: byCountry ? "country" : "company",
      label: byCountry ? (labels.countries?.[key] || key) : key,
      items: (known.get(key) || []).slice().sort((left, right) => left.days - right.days),
    }));
  if (rest.length) {
    tracks.push({ key: "other", kind: "other", label: labels.other, items: rest.slice().sort((left, right) => left.days - right.days) });
  }
  return tracks;
}

/* Três faixas (swimlanes), na ordem fixa dos ecossistemas. Nos ecossistemas
   norte-americano e chinês cada empresa com identidade ganha trilha própria
   e a ampliada promove as demais com >= minCompanyTrack modelos; a cauda longa
   cai no "Outros" do grupo; em Outros Países a trilha é por PAÍS, não por
   empresa — dois laboratórios coreanos dividem a faixa "Coreia do Sul"
   (a régua padrão do Panorama desenha assim). */
export function buildTimelineGroups(items: TimelineItem[], labels: TimelineGroupLabels, options: TimelineGroupOptions = {}): TimelineGroup[] {
  const minCompanyTrack = options.minCompanyTrack ?? 1;
  const groups: TimelineGroup[] = [];
  for (const ecosystem of ECOSYSTEM_ORDER) {
    const inGroup = items.filter((item) => item.ecosystem === ecosystem);
    if (!inGroup.length) continue;
    /* Sem país cadastrado não há trilha de país — o país não é chutado; a
       linha cai no "Outros" (mesma regra da régua do Panorama). */
    const population = (options.population || items).filter((item) => item.ecosystem === ecosystem);
    groups.push({ ecosystem, tracks: byCountryOrCompany(inGroup, population, ecosystem === "OUTROS PAÍSES", minCompanyTrack, labels) });
  }
  return groups;
}

// ─── Camadas: o que a régua mostra antes de qualquer recorte ───

/* Laboratórios de fronteira e sua história (regra de 05/12/2026, no
   `automation/revisao/METODO.md` do repositório do Panorama, seção 3b, com a
   tabela de evidência por laboratório e ano):
   - grupo recente: quem teve um modelo público a até 10 pontos do líder no
     índice ECI (Epoch AI), no dia da abertura ao público, nos 24 meses até o
     corte (04/12/2026). A camada mostra a história inteira deles. O 10º,
     ByteDance, fica a 11,8; a Microsoft, a 11,9 (Phi-4, com o o1 aberto em
     05/12/2024).
   - por ano: quem chegou a até 10 pontos do líder naquele ano civil entra na
     camada só naquele ano. Ano sem modelo medido não qualifica.
   A lista se recalcula com `automation/revisao/analise/camada.py`; mudar à mão
   exige refazer a conta lá, não escolher aqui. */
export const FRONTIER_LABS = ["OpenAI", "Anthropic", "Google", "xAI", "Meta", "DeepSeek", "Alibaba", "Moonshot AI", "Zhipu AI"];
const FRONTIER = new Set(FRONTIER_LABS);
export const FRONTIER_BY_YEAR: Record<string, string[]> = { "2023": ["Mistral"], "2024": ["Mistral"] };

/* Empresa do grupo recente (o selo "fronteira" no menu de empresas). */
export function isFrontierLab(company: string) {
  return FRONTIER.has(company);
}

/* O lançamento entra na camada de fronteira: empresa do grupo recente ou
   empresa que chegou perto do líder no ano do lançamento. Filtro, contagens,
   busca e fileira de ocultos usam esta função. */
export function isFrontierItem(item: Pick<TimelineItem, "company" | "date">) {
  return FRONTIER.has(item.company) || Boolean(FRONTIER_BY_YEAR[item.date.slice(0, 4)]?.includes(item.company));
}

/* Quem entra por ano, fora do grupo recente: [{ company, years }]. */
export function frontierByYearCompanies(): Array<{ company: string; years: string[] }> {
  const byCompany = new Map<string, string[]>();
  for (const [year, companies] of Object.entries(FRONTIER_BY_YEAR)) for (const company of companies) byCompany.set(company, [...(byCompany.get(company) || []), year]);
  return [...byCompany.entries()].map(([company, years]) => ({ company, years: years.sort() }));
}

/* Quem aparece: os laboratórios de fronteira ou todas as empresas. Escolher
   empresas no menu vale mais do que este escopo (quem pede a Mistral quer ver
   a Mistral). */
export type TimelineScope = "fronteira" | "todas";

/* Quanto detalhe: 1 = só marcos; 2 = marcos e secundários (curadoria da
   planilha); 3 = tudo isso e o catálogo automático da Artificial Analysis. */
export type TimelineDetail = 1 | 2 | 3;

export const DEFAULT_SCOPE: TimelineScope = "fronteira";
export const DEFAULT_KINDS = ["linguagem"];
export const DEFAULT_DETAIL: TimelineDetail = 1;

// ─── Filtros ───

export type TimelineFilters = {
  ecosystem: string;
  /* Uma ou mais empresas: o menu do seletor tem caixas de seleção, então a
     escolha é um conjunto, não um valor único. */
  companies: string[];
  query: string;
  /* Tipos escolhidos; vazio = todos (mesma lógica das empresas). */
  kinds?: string[];
  /* Período por data de lançamento: "" (tudo), "12m" (últimos 12 meses) ou um ano ("2025"). */
  period?: string;
  /* Ausente = todas as empresas (compatível com quem monta filtros à mão). */
  scope?: TimelineScope;
};

/* A régua abre com a camada principal: modelos de linguagem dos laboratórios
   de fronteira, só marcos. O leitor liga o resto. */
export function defaultFilters(): TimelineFilters {
  return { ecosystem: "", companies: [], query: "", kinds: [...DEFAULT_KINDS], period: "", scope: DEFAULT_SCOPE };
}

/* A vista padrão é a camada principal sem recorte nenhum. */
export function isDefaultView(filters: TimelineFilters, detail: TimelineDetail) {
  const kinds = filters.kinds || [];
  return detail === DEFAULT_DETAIL
    && (filters.scope || "todas") === DEFAULT_SCOPE
    && kinds.length === DEFAULT_KINDS.length && DEFAULT_KINDS.every((kind) => kinds.includes(kind))
    && !filters.ecosystem && !filters.companies.length && !filters.query.trim() && !filters.period;
}

/* Recortes (dez/2026): pontos de partida prontos, cada um com uma pergunta e
   a frase que a responde com os números do momento. São só combinações das
   camadas de sempre (quem, tipos, detalhe, período); qualquer ajuste fino
   depois deles vira "recorte livre". A fronteira é a vista inicial. */
export type TimelineStoryId = "fronteira" | "rivais" | "agentes" | "midia" | "recentes" | "tudo";
export type TimelineStory = { id: TimelineStoryId; scope: TimelineScope; kinds: string[]; detail: TimelineDetail; period: string };

export const TIMELINE_STORIES: TimelineStory[] = [
  { id: "fronteira", scope: "fronteira", kinds: [...DEFAULT_KINDS], detail: 1, period: "" },
  { id: "rivais", scope: "todas", kinds: ["linguagem"], detail: 1, period: "" },
  { id: "agentes", scope: "todas", kinds: ["ferramenta"], detail: 1, period: "" },
  { id: "midia", scope: "todas", kinds: ["imagem", "video", "audio"], detail: 1, period: "" },
  { id: "recentes", scope: "todas", kinds: [], detail: 2, period: "3m" },
  { id: "tudo", scope: "todas", kinds: [], detail: 2, period: "" },
];

/* Filtros e detalhe de um recorte: limpa empresas, região e busca. */
export function storyView(id: TimelineStoryId): { filters: TimelineFilters; detail: TimelineDetail } {
  const story = TIMELINE_STORIES.find((entry) => entry.id === id) || TIMELINE_STORIES[0];
  return {
    filters: { ecosystem: "", companies: [], query: "", kinds: [...story.kinds], period: story.period, scope: story.scope },
    detail: story.detail,
  };
}

/* Qual recorte está na tela ("" = recorte livre). A busca digitada não tira
   o leitor do recorte: ela só procura dentro dele. */
export function storyOf(filters: TimelineFilters, detail: TimelineDetail): TimelineStoryId | "" {
  if (filters.ecosystem || filters.companies.length) return "";
  const kinds = filters.kinds || [];
  const sameKinds = (wanted: string[]) => {
    const all = TIMELINE_KINDS.length;
    const on = kinds.length && kinds.length < all ? kinds : [];
    const want = wanted.length && wanted.length < all ? wanted : [];
    return on.length === want.length && want.every((kind) => on.includes(kind));
  };
  const story = TIMELINE_STORIES.find((entry) => entry.detail === detail
    && entry.scope === (filters.scope || "todas")
    && entry.period === (filters.period || "")
    && sameKinds(entry.kinds));
  return story ? story.id : "";
}

/* Menor alargamento das camadas que faz um item aparecer (busca, link direto,
   Retrospectiva): liga o tipo dele, troca para todas as empresas se ele não é
   de um laboratório de fronteira e sobe o detalhe até o nível dele. Os
   recortes (busca, ecossistema, empresas, período) são limpos, como sempre
   foram ao localizar um lançamento. */
export function revealFilters(target: TimelineItem, filters: TimelineFilters, detail: TimelineDetail): { filters: TimelineFilters; detail: TimelineDetail } {
  const kind = target.kind || "linguagem";
  const kinds = filters.kinds || [];
  return {
    filters: {
      ecosystem: "",
      companies: [],
      query: "",
      period: "",
      kinds: kinds.length && !kinds.includes(kind)
        ? (TIMELINE_KINDS.every((entry) => entry.id === kind || kinds.includes(entry.id)) ? [] : [...kinds, kind])
        : kinds,
      scope: filters.scope === "fronteira" && !isFrontierItem(target) ? "todas" : filters.scope,
    },
    detail: Math.max(detail, target.level) as TimelineDetail,
  };
}

export function isoToday(now = new Date()) {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

/* Início e fim (inclusivos, ISO) de um período; null = sem recorte. */
export function periodRange(period: string | undefined, today: string): { start: string; end: string } | null {
  if (!period) return null;
  /* "3m", "12m": volta N meses a partir de hoje, no mesmo dia do mês. */
  const months = /^(\d{1,2})m$/.exec(period);
  if (months) {
    const [year, month, day] = today.split("-").map(Number);
    /* Mesmo dia, N meses antes; sem esse dia no mês de destino (31/05 → fev.),
       vale o último dia dele, para nenhum dia do intervalo ficar de fora. */
    const first = new Date(Date.UTC(year, month - 1 - Number(months[1]), 1));
    const lastDay = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
    first.setUTCDate(Math.min(day, lastDay));
    return { start: first.toISOString().slice(0, 10), end: today };
  }
  if (/^\d{4}$/.test(period)) return { start: `${period}-01-01`, end: `${period}-12-31` };
  return null;
}

function inPeriod(item: TimelineItem, period: string | undefined, today: string) {
  const range = periodRange(period, today);
  return !range || (item.date >= range.start && item.date <= range.end);
}

export function stripDiacritics(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

/* Busca sem depender de acento ou caixa — "minimax" tem que achar
   "MiniMax-Text-01". Procura no modelo e na empresa e, a partir de 3
   letras, também no texto de impacto ("raciocínio", "pesos abertos"). */
function matchesQuery(item: TimelineItem, needle: string) {
  if (!needle) return true;
  const plain = (value: string) => stripDiacritics(value.toLowerCase());
  return plain(item.model).includes(needle) || plain(item.company).includes(needle)
    || (needle.length >= 3 && plain(item.impact || "").includes(needle));
}

type FilterKey = "ecosystem" | "companies" | "kinds" | "period" | "query" | "scope";

/* Empresas escolhidas no menu passam por cima do escopo. */
function inScope(item: TimelineItem, filters: TimelineFilters) {
  return filters.scope !== "fronteira" || filters.companies.length > 0 || isFrontierItem(item);
}

function passes(item: TimelineItem, filters: TimelineFilters, needle: string, today: string, skipKeys?: FilterKey | FilterKey[]) {
  const skips = new Set(Array.isArray(skipKeys) ? skipKeys : skipKeys ? [skipKeys] : []);
  const skip = { has: (key: FilterKey) => skips.has(key) };
  return (skip.has("scope") || inScope(item, filters))
    && (skip.has("ecosystem") || !filters.ecosystem || item.ecosystem === filters.ecosystem)
    && (skip.has("companies") || !filters.companies.length || filters.companies.includes(item.company))
    && (skip.has("kinds") || !filters.kinds?.length || filters.kinds.includes(item.kind || "linguagem"))
    && (skip.has("period") || inPeriod(item, filters.period, today))
    && (skip.has("query") || matchesQuery(item, needle));
}

export function filterTimelineItems(items: TimelineItem[], filters: TimelineFilters, today = isoToday()): TimelineItem[] {
  const needle = stripDiacritics(filters.query.trim().toLowerCase());
  return items.filter((item) => passes(item, filters, needle, today));
}

/* Contagens de cada menu com os OUTROS filtros aplicados (faceta cruzada):
   com "Chinês" marcado, o menu de empresas diz quantos lançamentos cada
   empresa tem dentro do recorte, não no total. */
export function facetOptions(items: TimelineItem[], filters: TimelineFilters, today = isoToday()) {
  const needle = stripDiacritics(filters.query.trim().toLowerCase());
  const subset = (skip: FilterKey | FilterKey[]) => items.filter((item) => passes(item, filters, needle, today, skip));
  const byEcosystem = filterOptions(subset("ecosystem")).ecosystems;
  /* O menu de empresas lista todas, mesmo com a camada de fronteira ligada:
     é por ele que o leitor chega a uma empresa de fora do grupo. */
  const companies = filterOptions(subset(["companies", "scope"])).companies
    .filter((option) => option.count > 0 || filters.companies.includes(option.name));
  for (const name of filters.companies) if (!companies.some((option) => option.name === name)) companies.push({ name, count: 0 });
  const kinds = filterOptions(subset("kinds")).kinds;
  const forPeriod = subset("period");
  /* Todo ano com algum lançamento na camada vira opção (a régua começa no
     ChatGPT, em 30/11/2022); o ano escolhido continua no menu mesmo se a
     camada nova não tiver nada nele, para o leitor ver e desfazer o filtro. */
  const yearSet = new Set(items.map((item) => item.date.slice(0, 4)).filter((year) => /^\d{4}$/.test(year)));
  if (filters.period && /^\d{4}$/.test(filters.period)) yearSet.add(filters.period);
  const years = [...yearSet].sort().reverse();
  const periods = ["", "3m", "12m", ...years].map((id) => ({
    id,
    count: id ? forPeriod.filter((item) => inPeriod(item, id, today)).length : forPeriod.length,
  }));
  /* Quantos lançamentos cada escopo mostraria com os demais filtros. */
  /* Os atalhos limpam a escolha de empresas: contam sem ela. */
  const forScope = subset(["scope", "companies"]);
  const scopes = {
    fronteira: forScope.filter((item) => isFrontierItem(item)).length,
    todas: forScope.length,
  };
  return { ecosystems: byEcosystem, companies, kinds, periods, scopes };
}

export type HiddenCompanies = { count: number; companies: Array<{ name: string; count: number }> };

/* O que a camada de fronteira esconde em cada ecossistema, com os demais
   filtros valendo: alimenta a fileira "+ outras empresas" no fim de cada
   grupo, para a régua continuar mostrando que o resto existe. Vazio quando
   o escopo já é "todas" ou quando há empresas escolhidas.

   Só entram empresas que NÃO estão na régua neste recorte. Uma empresa com
   história na camada (a Mistral em 2023 e 2024) pode ter lançamentos fora
   dela (2025–2026); esses lançamentos continuam existindo, mas a empresa já
   está desenhada, então não volta na fileira "outras empresas". */
export function hiddenByScope(items: TimelineItem[], filters: TimelineFilters, today = isoToday()): Partial<Record<TimelineEcosystem, HiddenCompanies>> {
  if (filters.scope !== "fronteira" || filters.companies.length) return {};
  const needle = stripDiacritics(filters.query.trim().toLowerCase());
  const result: Partial<Record<TimelineEcosystem, HiddenCompanies>> = {};
  for (const ecosystem of ECOSYSTEM_ORDER) {
    const inView = items.filter((item) => item.ecosystem === ecosystem && passes(item, filters, needle, today, "scope"));
    const visibleCompanies = new Set(inView.filter((item) => isFrontierItem(item)).map((item) => item.company));
    const hidden = inView.filter((item) => !isFrontierItem(item) && !visibleCompanies.has(item.company));
    if (!hidden.length) continue;
    result[ecosystem] = { count: hidden.length, companies: filterOptions(hidden).companies };
  }
  return result;
}

export function filterOptions(items: TimelineItem[]) {
  const ecosystems = new Map<string, number>();
  const companies = new Map<string, number>();
  const kinds = new Map<string, number>();
  for (const item of items) {
    kinds.set(item.kind || "linguagem", (kinds.get(item.kind || "linguagem") || 0) + 1);
    ecosystems.set(item.ecosystem, (ecosystems.get(item.ecosystem) || 0) + 1);
    companies.set(item.company, (companies.get(item.company) || 0) + 1);
  }
  const companiesByCount = [...companies.entries()].sort(byCountThenName).map(([name, count]) => ({ name, count }));
  return {
    ecosystems: ECOSYSTEM_ORDER.map((name) => ({ name, count: ecosystems.get(name) || 0 })),
    companies: companiesByCount,
    kinds: TIMELINE_KINDS.map((kind) => ({ name: kind.id as string, count: kinds.get(kind.id) || 0 })),
  };
}

// ─── Agrupamento por mês (visão de celular) ───

export type TimelineMonthGroup = {
  key: string;
  label: string;
  items: TimelineItem[];
};

/* Lista vertical do celular: meses mais recentes primeiro, lançamentos do mês
   também do mais recente para o mais antigo. */
export function groupedByMonth(items: TimelineItem[], monthLabel: (year: number, monthIndex: number) => string): TimelineMonthGroup[] {
  const byMonth = new Map<string, TimelineItem[]>();
  for (const item of items) {
    const key = item.date.slice(0, 7);
    if (!/^\d{4}-\d{2}$/.test(key)) continue;
    const list = byMonth.get(key) || [];
    list.push(item);
    byMonth.set(key, list);
  }
  return [...byMonth.entries()]
    .sort((left, right) => right[0].localeCompare(left[0]))
    .map(([key, list]) => ({
      key,
      label: monthLabel(Number(key.slice(0, 4)), Number(key.slice(5, 7)) - 1),
      items: list.slice().sort((left, right) => right.days - left.days || left.model.localeCompare(right.model)),
    }));
}

// ─── Últimas adições (bloco de novidades) ───

/* Idade máxima (em dias) para o ponto âmbar de "novo" (`NOVIDADES_DOT_DAYS`
   no Panorama). */
export const NOVIDADES_DOT_DAYS = 14;
const DAY_MS = 86_400_000;

/* A bolinha "novo" exige duas coisas: a linha entrou na planilha há pouco E o
   lançamento também é recente. Sem a segunda condição, a curadoria histórica
   de 2022–2024 marcaria modelos antigos como novidade só por ter chegado
   agora. Compara dias de calendário (UTC), não milissegundos, para o corte de
   14 dias ser inclusivo. */
export function isNewRelease(item: TimelineItem, nowMs: number) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(item.date)) return false;
  const today = isoToday(new Date(nowMs));
  const age = Math.round((Date.parse(`${today}T00:00:00Z`) - Date.parse(`${item.date}T00:00:00Z`)) / DAY_MS);
  return age >= 0 && age <= NOVIDADES_DOT_DAYS;
}

export type TimelineAddition = {
  item: TimelineItem;
  /* Momento efetivo da adição: `updatedAt` da planilha, caindo para a data do
     lançamento quando a linha nunca foi tocada pela aprovação/automação. */
  addedMs: number;
  /* Linha recente na planilha E lançamento recente (ver `isNewRelease`). */
  isNew: boolean;
};

/* "Últimas adições" são as linhas que a planilha recebeu/aprovou mais
   recentemente (`updatedAt`), NÃO os lançamentos de data mais recente — uma
   retificação de 2024 pode ter entrado ontem. A bolinha "novo", porém, só
   aparece quando o lançamento também é recente: a curadoria histórica não
   volta como novidade. Sem `updatedAt` (catálogo, linha antiga), vale a data
   do lançamento. */
export function latestAdditions(items: TimelineItem[], count: number, nowMs: number): TimelineAddition[] {
  const addedMs = (item: TimelineItem) => {
    if (item.updatedAt && item.updatedAt > 0) return item.updatedAt;
    const parsed = Date.parse(`${item.date}T00:00:00Z`);
    return Number.isNaN(parsed) ? 0 : parsed;
  };
  return items
    .map((item) => ({ item, addedMs: addedMs(item) }))
    .filter((addition) => addition.addedMs > 0)
    .sort((left, right) => right.addedMs - left.addedMs || left.item.id.localeCompare(right.item.id))
    .slice(0, count)
    .map((addition) => ({
      ...addition,
      isNew: nowMs - addition.addedMs <= NOVIDADES_DOT_DAYS * DAY_MS && isNewRelease(addition.item, nowMs),
    }))
    // Seleciona por adição primeiro; só a apresentação usa o lançamento.
    .sort((left, right) => right.item.date.localeCompare(left.item.date) || left.item.id.localeCompare(right.item.id));
}

/* "Últimos lançamentos": os mais recentes pela DATA DE LANÇAMENTO. Um
   lançamento antigo cadastrado hoje não entra aqui só por ter chegado agora;
   a bolinha "novo" exige as duas coisas: linha recente na planilha e
   lançamento recente. */
export function latestReleases(items: TimelineItem[], count: number, nowMs: number): TimelineAddition[] {
  const addedMs = (item: TimelineItem) => item.updatedAt && item.updatedAt > 0 ? item.updatedAt : Date.parse(`${item.date}T00:00:00Z`) || 0;
  // Dia local, o mesmo de "Últimos 12 meses": às 22h em Brasília um
  // lançamento de amanhã não pode aparecer como já lançado.
  const today = isoToday(new Date(nowMs));
  return items
    .filter((item) => /^\d{4}-\d{2}-\d{2}$/.test(item.date) && item.date <= today)
    .sort((left, right) => right.date.localeCompare(left.date) || left.id.localeCompare(right.id))
    .slice(0, count)
    .map((item) => ({
      item,
      addedMs: addedMs(item),
      isNew: nowMs - addedMs(item) <= NOVIDADES_DOT_DAYS * DAY_MS && isNewRelease(item, nowMs),
    }));
}

// ─── Zoom ───

export const ZOOM = { min: 0.4, max: 4, step: 0.2 };

export function clampPxPerDay(value: number) {
  return Math.min(ZOOM.max, Math.max(ZOOM.min, Math.round(value * 100) / 100));
}

/* Escala de encaixe: a régua inteira cabendo na largura do contêiner. É o
   padrão (o Panorama descobriu que abrir ancorado à esquerda escondia o fim,
   que é justamente a parte densa). */
export function fitPxPerDay(containerWidth: number, padLeft: number, padRight: number, maxDays: number) {
  const usable = containerWidth - padLeft - padRight;
  if (maxDays <= 0) return ZOOM.min;
  if (usable <= 0) return ZOOM.min;
  return clampPxPerDay(usable / maxDays);
}

// ─── CSV ───

export type TimelineCsvLabels = {
  /* Cabeçalho das seis colunas na ordem: data, empresa, modelo, impacto, fonte, nível. */
  headers: string[];
  levels: Record<TimelineLevel, string>;
};

export function csvEscape(value: unknown) {
  const text = String(value == null ? "" : value);
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/* `nível` viaja com o CSV: quem baixar consegue separar marco curado de censo
   automático sem voltar ao site (mesma regra do export do Panorama). */
export function timelineCsv(items: TimelineItem[], labels: TimelineCsvLabels): string {
  const rows = [...items]
    .sort((left, right) => left.date.localeCompare(right.date) || left.company.localeCompare(right.company))
    .map((item) => [
      item.date,
      item.company,
      item.model,
      item.impact,
      item.reference,
      labels.levels[item.level],
    ].map(csvEscape).join(","));
  return [labels.headers.map(csvEscape).join(","), ...rows].join("\r\n");
}
/* Um detalhe continua visível se a chegada do catálogo mover sua âncora.
   A posição usa o retângulo atual, sem fechar o painel durante a rolagem. */
export function popoverPlacement(anchor: { left: number; top: number; bottom: number; width: number }, viewportWidth: number, viewportHeight: number, headerOffset: number) {
  const width = Math.min(344, viewportWidth - 20);
  const minTop = headerOffset + 10;
  const maxTop = Math.max(minTop, viewportHeight - 170);
  const below = anchor.bottom + 10;
  const preferred = below + 360 > viewportHeight - 10 ? anchor.top - 370 : below;
  const top = Math.min(maxTop, Math.max(minTop, preferred));
  return { width, left: Math.max(10, Math.min(anchor.left + anchor.width / 2 - width / 2, viewportWidth - width - 10)), top, maxHeight: Math.max(160, viewportHeight - top - 10) };
}
