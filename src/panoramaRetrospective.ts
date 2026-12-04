/* Números da Retrospectiva do ano do Panorama, calculados dos dados vivos.

   Puro (sem import em tempo de execução), como panoramaTimeline.ts: o teste
   transpila só este arquivo. Quem chama já enriqueceu os itens (cor, logo,
   ecossistema) com as regras de panoramaData.ts.

   Duas fontes, que não se misturam numa mesma conta:
   - a régua curada (níveis 1 e 2 da planilha), que diz o que o Panorama
     registrou; o nível 2 (secundário) só passou a existir em 2026, então a
     comparação entre anos dessa fonte usa só os marcos (nível 1);
   - o catálogo da Artificial Analysis, com regra de entrada estável entre os
     anos, que é a base honesta para dizer se o ritmo de lançamentos cresceu. */

export type RetroEcosystem = "ECOSSISTEMA NORTE-AMERICANO" | "ECOSSISTEMA CHINÊS" | "OUTROS PAÍSES";

export type RetroLaunch = {
  id: string;
  date: string;
  company: string;
  model: string;
  impact: string;
  level: 1 | 2;
  kind: string;
  ecosystem: RetroEcosystem;
  country: string;
  color: string;
  logoPath: string;
};

export type RetroCatalogModel = {
  date: string;
  company: string;
  model: string;
  score: number | null;
  ecosystem: RetroEcosystem;
  color: string;
  logoPath: string;
  /* País cadastrado no Panorama; vazio = sem cadastro (cai em OUTROS PAÍSES). */
  country?: string;
};

/* O que a régua ampliada acrescenta no ano: os curados (níveis 1 e 2) mais o
   catálogo da AA que a curadoria não cobre. A régua padrão mostra só marcos e
   ferramentas. As três contagens são do mesmo ano e do mesmo corte. */
export type RetroAmpliada = {
  standard: number;
  curated: number;
  total: number;
  extras: number;
  companies: number;
  curatedCompanies: number;
  onlyAmpliada: Array<{ company: string; color: string; logoPath: string; country: string; count: number }>;
  extrasByEcosystem: Record<RetroEcosystem, number>;
};

export type RetroBuildOptions = {
  /* Catálogo da AA sem o que a curadoria já cobre (`catalogWithoutCurated`). */
  ampliadaExtras?: RetroCatalogModel[];
  year?: number;
};

/* Menção a agentes no texto de impacto dos marcos. Contagem por palavra, aproximada. */
export const AGENT_WORDS = /agent|agênt/i;

export type RetroCompany = {
  company: string;
  color: string;
  logoPath: string;
  ecosystem: RetroEcosystem;
  country: string;
  count: number;
  milestones: number;
  /* Contagem do ano anterior na régua (todos os níveis daquele ano). */
  previous: number;
  /* Primeiro e último lançamento do ano. */
  first: string;
  last: string;
};

export type RetroRecord = { date: string; company: string; model: string; score: number; color: string; logoPath: string };

export type RetroYearCount = {
  year: number;
  /* Marcos (nível 1) até o mesmo dia do ano (`cutoff`), para comparar anos inteiros com o ano corrente. */
  milestones: number;
  milestonesToDate: number;
  /* Todos os níveis curados (o nível 2 só existe a partir de 2026). */
  curated: number;
  catalog: number;
  catalogToDate: number;
};

export type RetroDay = { date: string; count: number; launches: RetroLaunch[] };

export type Retrospective = {
  year: number;
  /* Último dia contado: hoje, ou 31/12 para um ano já encerrado. */
  cutoff: string;
  closed: boolean;
  launches: RetroLaunch[];
  milestones: RetroLaunch[];
  total: number;
  milestoneCount: number;
  secondaryCount: number;
  companies: RetroCompany[];
  companyCount: number;
  newcomers: RetroCompany[];
  /* Um lançamento a cada N dias (com uma casa). */
  everyDays: number;
  years: RetroYearCount[];
  months: number[];
  previousMonths: number[];
  weekdays: number[];
  busiestDay: RetroDay | null;
  busiestMonth: number;
  ecosystems: Record<RetroEcosystem, number>;
  catalogEcosystems: Record<RetroEcosystem, number>;
  previousCatalogEcosystems: Record<RetroEcosystem, number>;
  countries: Array<{ country: string; count: number }>;
  kinds: Array<{ kind: string; count: number }>;
  records: RetroRecord[];
  /* Quantas empresas seguraram o recorde em algum momento do ano. */
  recordCompanies: number;
  /* Empresa que mais cresceu na régua em relação ao ano anterior. */
  biggestRise: RetroCompany | null;
  /* Marcos por mês, no ano e no anterior: a comparação entre anos usa só o
     nível 1, porque o nível 2 (secundário) só passou a existir em 2026. */
  milestoneMonths: number[];
  previousMilestoneMonths: number[];
  busiestMilestoneMonth: number;
  /* Empresa que lançou em mais meses diferentes do ano. */
  steadiest: { company: string; color: string; logoPath: string; months: number } | null;
  /* Fração dos marcos de cada ano cujo texto de impacto fala em agentes. */
  agentShare: Array<{ year: number; count: number; total: number }>;
  nonLanguageCount: number;
  nonLanguageSecondary: number;
  /* Modelos do catálogo do ano sem país cadastrado (contados em "outros"). */
  catalogUnknownCountry: number;
  ampliada: RetroAmpliada | null;
  /* Fração dos lançamentos do ano que não são de linguagem. */
  nonLanguageShare: number;
  catalogCount: number;
  catalogPreviousToDate: number;
  /* Ranking do ano no catálogo da AA (famílias avaliadas por empresa). */
  catalogCompanies: Array<{ company: string; color: string; logoPath: string; count: number }>;
  /* Ecossistemas no catálogo da AA, ano a ano (o ano corrente até o corte). */
  catalogEcosystemsByYear: Array<{ year: number; counts: Record<RetroEcosystem, number> }>;
  highlights: RetroHighlight[];
};

const ECOSYSTEMS: RetroEcosystem[] = ["ECOSSISTEMA NORTE-AMERICANO", "ECOSSISTEMA CHINÊS", "OUTROS PAÍSES"];

function emptyEcosystems(): Record<RetroEcosystem, number> {
  return { "ECOSSISTEMA NORTE-AMERICANO": 0, "ECOSSISTEMA CHINÊS": 0, "OUTROS PAÍSES": 0 };
}

function countEcosystems(entries: Array<{ ecosystem: RetroEcosystem }>) {
  const result = emptyEcosystems();
  for (const entry of entries) if (ECOSYSTEMS.includes(entry.ecosystem)) result[entry.ecosystem] += 1;
  return result;
}

/* Dia da semana de uma data ISO, em UTC (0 = domingo), sem depender do fuso. */
export function isoWeekday(iso: string) {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay();
}

function dayOfYear(iso: string) {
  const [year, month, day] = iso.split("-").map(Number);
  return Math.round((Date.UTC(year, month - 1, day) - Date.UTC(year, 0, 1)) / 86_400_000) + 1;
}

/* A retrospectiva do ano corrente só faz sentido a partir de dezembro; antes
   disso, o botão mostra o ano anterior inteiro. Retorna o ano e o corte. */
export function retrospectiveYear(today: string): { year: number; cutoff: string; closed: boolean } {
  const year = Number(today.slice(0, 4));
  const month = Number(today.slice(5, 7));
  if (month >= 12) return { year, cutoff: today, closed: false };
  return { year: year - 1, cutoff: `${year - 1}-12-31`, closed: true };
}

/* Mesmo dia/mês num ano anterior (29/02 vira 28/02). */
function sameDayIn(year: number, cutoff: string) {
  const monthDay = cutoff.slice(5);
  return monthDay === "02-29" ? `${year}-02-28` : `${year}-${monthDay}`;
}

export function buildRetrospective(
  allLaunches: RetroLaunch[],
  catalog: RetroCatalogModel[],
  today: string,
  options: RetroBuildOptions = {},
): Retrospective {
  const forcedYear = options.year;
  const period = forcedYear
    ? (forcedYear < Number(today.slice(0, 4)) ? { year: forcedYear, cutoff: `${forcedYear}-12-31`, closed: true } : { year: forcedYear, cutoff: today, closed: false })
    : retrospectiveYear(today);
  const { year, cutoff, closed } = period;
  const inYear = (date: string) => date.startsWith(`${year}-`) && date <= cutoff;
  const launches = allLaunches.filter((launch) => inYear(launch.date)).sort((a, b) => a.date.localeCompare(b.date) || a.company.localeCompare(b.company));
  const milestones = launches.filter((launch) => launch.level === 1);
  const previousYear = allLaunches.filter((launch) => launch.date.startsWith(`${year - 1}-`));

  // ─── Empresas ───
  const byCompany = new Map<string, RetroCompany>();
  for (const launch of launches) {
    const current = byCompany.get(launch.company) || {
      company: launch.company, color: launch.color, logoPath: launch.logoPath, ecosystem: launch.ecosystem, country: launch.country,
      count: 0, milestones: 0, previous: 0, first: launch.date, last: launch.date,
    };
    current.count += 1;
    if (launch.level === 1) current.milestones += 1;
    if (launch.date < current.first) current.first = launch.date;
    if (launch.date > current.last) current.last = launch.date;
    byCompany.set(launch.company, current);
  }
  for (const launch of previousYear) {
    const entry = byCompany.get(launch.company);
    if (entry) entry.previous += 1;
  }
  const companies = [...byCompany.values()].sort((a, b) => b.count - a.count || b.milestones - a.milestones || a.company.localeCompare(b.company));
  const earlier = new Set(allLaunches.filter((launch) => launch.date < `${year}-01-01`).map((launch) => launch.company));
  const newcomers = companies.filter((entry) => !earlier.has(entry.company)).sort((a, b) => a.first.localeCompare(b.first));

  // ─── Anos (para a comparação) ───
  const firstYear = Math.min(...allLaunches.map((launch) => Number(launch.date.slice(0, 4))).filter(Number.isFinite), year);
  const years: RetroYearCount[] = [];
  for (let y = Math.max(2023, firstYear); y <= year; y += 1) {
    const limit = y === year ? cutoff : sameDayIn(y, cutoff);
    const ofYear = allLaunches.filter((launch) => launch.date.startsWith(`${y}-`));
    const catalogOfYear = catalog.filter((model) => model.date.startsWith(`${y}-`));
    years.push({
      year: y,
      milestones: ofYear.filter((launch) => launch.level === 1 && (y < year || launch.date <= cutoff)).length,
      milestonesToDate: ofYear.filter((launch) => launch.level === 1 && launch.date <= limit).length,
      curated: ofYear.filter((launch) => y < year || launch.date <= cutoff).length,
      catalog: catalogOfYear.filter((model) => y < year || model.date <= cutoff).length,
      catalogToDate: catalogOfYear.filter((model) => model.date <= limit).length,
    });
  }

  // ─── Ritmo ───
  const months = Array.from({ length: 12 }, () => 0);
  const previousMonths = Array.from({ length: 12 }, () => 0);
  const weekdays = Array.from({ length: 7 }, () => 0);
  const byDay = new Map<string, RetroLaunch[]>();
  for (const launch of launches) {
    months[Number(launch.date.slice(5, 7)) - 1] += 1;
    weekdays[isoWeekday(launch.date)] += 1;
    byDay.set(launch.date, [...(byDay.get(launch.date) || []), launch]);
  }
  for (const launch of previousYear) previousMonths[Number(launch.date.slice(5, 7)) - 1] += 1;
  let busiestDay: RetroDay | null = null;
  for (const [date, list] of byDay) {
    if (!busiestDay || list.length > busiestDay.count || (list.length === busiestDay.count && date < busiestDay.date)) {
      busiestDay = { date, count: list.length, launches: [...list].sort((a, b) => a.level - b.level || a.company.localeCompare(b.company)) };
    }
  }
  const busiestMonth = months.reduce((best, value, index) => (value > months[best] ? index : best), 0);
  const milestoneMonths = Array.from({ length: 12 }, () => 0);
  const previousMilestoneMonths = Array.from({ length: 12 }, () => 0);
  for (const launch of milestones) milestoneMonths[Number(launch.date.slice(5, 7)) - 1] += 1;
  for (const launch of previousYear) if (launch.level === 1) previousMilestoneMonths[Number(launch.date.slice(5, 7)) - 1] += 1;
  const busiestMilestoneMonth = milestoneMonths.reduce((best, value, index) => (value > milestoneMonths[best] ? index : best), 0);
  const activeMonths = new Map<string, Set<string>>();
  for (const launch of launches) activeMonths.set(launch.company, (activeMonths.get(launch.company) || new Set()).add(launch.date.slice(5, 7)));
  const steadyEntry = companies
    .map((entry) => ({ company: entry.company, color: entry.color, logoPath: entry.logoPath, months: activeMonths.get(entry.company)?.size || 0, count: entry.count }))
    .sort((a, b) => b.months - a.months || b.count - a.count)[0];
  const steadiest = steadyEntry ? { company: steadyEntry.company, color: steadyEntry.color, logoPath: steadyEntry.logoPath, months: steadyEntry.months } : null;
  const elapsed = dayOfYear(cutoff);
  const everyDays = launches.length ? Math.round((elapsed / launches.length) * 10) / 10 : 0;

  // ─── Geografia e tipos ───
  const countryCount = new Map<string, number>();
  for (const launch of launches) if (launch.country) countryCount.set(launch.country, (countryCount.get(launch.country) || 0) + 1);
  const kindCount = new Map<string, number>();
  for (const launch of launches) kindCount.set(launch.kind || "linguagem", (kindCount.get(launch.kind || "linguagem") || 0) + 1);

  // ─── Catálogo da AA ───
  const catalogYear = catalog.filter((model) => inYear(model.date));

  // ─── Régua ampliada ───
  let ampliada: RetroAmpliada | null = null;
  if (options.ampliadaExtras) {
    const extras = options.ampliadaExtras.filter((model) => inYear(model.date));
    const curatedCompanies = new Set(launches.map((launch) => launch.company));
    const only = new Map<string, { company: string; color: string; logoPath: string; country: string; count: number }>();
    for (const model of extras) {
      if (curatedCompanies.has(model.company)) continue;
      const entry = only.get(model.company) || { company: model.company, color: model.color, logoPath: model.logoPath, country: model.country || "", count: 0 };
      entry.count += 1;
      only.set(model.company, entry);
    }
    ampliada = {
      standard: launches.filter((launch) => launch.level === 1 || launch.kind === "ferramenta").length,
      curated: launches.length,
      total: launches.length + extras.length,
      extras: extras.length,
      companies: curatedCompanies.size + only.size,
      curatedCompanies: curatedCompanies.size,
      onlyAmpliada: [...only.values()].sort((a, b) => b.count - a.count || a.company.localeCompare(b.company)),
      extrasByEcosystem: countEcosystems(extras),
    };
  }
  const catalogPrevious = catalog.filter((model) => model.date.startsWith(`${year - 1}-`));

  /* Escalada do recorde: só modelos do ano com nota no índice atual da AA.
     Cada degrau é um modelo que passou a maior nota vista até então no ano;
     no mesmo dia, só o de maior nota conta (família lançada junta). */
  const records: RetroRecord[] = [];
  for (const model of [...catalogYear].filter((entry) => entry.score !== null).sort((a, b) => a.date.localeCompare(b.date) || (b.score! - a.score!))) {
    const best = records.length ? records[records.length - 1].score : -Infinity;
    if (model.score! > best) records.push({ date: model.date, company: model.company, model: model.model, score: model.score!, color: model.color, logoPath: model.logoPath });
  }

  return {
    year,
    cutoff,
    closed,
    launches,
    milestones,
    total: launches.length,
    milestoneCount: milestones.length,
    secondaryCount: launches.length - milestones.length,
    companies,
    companyCount: companies.length,
    newcomers,
    everyDays,
    years,
    months,
    previousMonths,
    weekdays,
    busiestDay,
    busiestMonth,
    ecosystems: countEcosystems(launches),
    catalogEcosystems: countEcosystems(catalogYear),
    previousCatalogEcosystems: countEcosystems(catalogPrevious),
    countries: [...countryCount].map(([country, count]) => ({ country, count })).sort((a, b) => b.count - a.count || a.country.localeCompare(b.country)),
    kinds: [...kindCount].map(([kind, count]) => ({ kind, count })).sort((a, b) => b.count - a.count),
    records,
    recordCompanies: new Set(records.map((record) => record.company)).size,
    biggestRise: companies.filter((entry) => entry.previous > 0 && entry.count > entry.previous)
      .sort((a, b) => (b.count - b.previous) - (a.count - a.previous) || b.count - a.count)[0] || null,
    nonLanguageShare: launches.length ? launches.filter((launch) => (launch.kind || "linguagem") !== "linguagem").length / launches.length : 0,
    catalogCount: catalogYear.length,
    catalogPreviousToDate: catalogPrevious.filter((model) => model.date <= sameDayIn(year - 1, cutoff)).length,
    catalogCompanies: catalogRanking(catalogYear),
    /* Todos os anos cortados no mesmo dia do ano corrente, para a comparação
       não pôr um ano inteiro contra um ano parcial. */
    catalogEcosystemsByYear: years.map((entry) => ({
      year: entry.year,
      counts: countEcosystems(catalog.filter((model) => model.date.startsWith(`${entry.year}-`) && model.date <= (entry.year === year ? cutoff : sameDayIn(entry.year, cutoff)))),
    })),
    milestoneMonths,
    previousMilestoneMonths,
    busiestMilestoneMonth,
    steadiest,
    agentShare: years.filter((entry) => entry.year >= year - 2).map((entry) => {
      const marks = allLaunches.filter((launch) => launch.level === 1 && launch.date.startsWith(`${entry.year}-`) && (entry.year < year || launch.date <= cutoff));
      return { year: entry.year, count: marks.filter((launch) => AGENT_WORDS.test(launch.impact)).length, total: marks.length };
    }),
    nonLanguageCount: launches.filter((launch) => (launch.kind || "linguagem") !== "linguagem").length,
    nonLanguageSecondary: launches.filter((launch) => (launch.kind || "linguagem") !== "linguagem" && launch.level === 2).length,
    catalogUnknownCountry: catalogYear.filter((model) => model.ecosystem === "OUTROS PAÍSES" && !model.country).length,
    ampliada,
    highlights: yearHighlights(year, launches),
  };
}

function catalogRanking(models: RetroCatalogModel[]) {
  const map = new Map<string, { company: string; color: string; logoPath: string; count: number }>();
  for (const model of models) {
    const entry = map.get(model.company) || { company: model.company, color: model.color, logoPath: model.logoPath, count: 0 };
    entry.count += 1;
    map.set(model.company, entry);
  }
  return [...map.values()].sort((a, b) => b.count - a.count || a.company.localeCompare(b.company));
}

// ─── Pontos altos (editorial) ───

/* Frases curtas escritas à mão para os momentos do ano. Cada uma só aparece
   se o lançamento ainda estiver na planilha (mesma empresa, mesmo modelo):
   se a curadoria tirar ou renomear a linha, a frase some junto. Ano sem lista
   cai nos marcos das empresas que mais lançaram, um por trimestre. */
export type RetroHighlightNote = { company: string; model: string; pt: string; en: string };
export type RetroHighlight = { launch: RetroLaunch; pt: string; en: string };

export const RETRO_HIGHLIGHTS: Record<number, RetroHighlightNote[]> = {
  2026: [
    { company: "Anthropic", model: "Claude Opus 4.6", pt: "No mesmo dia do GPT-5.3-Codex: a corrida dos agentes de programação abre o ano", en: "Same day as GPT-5.3-Codex: the race for coding agents opens the year" },
    { company: "Meta", model: "Muse Spark", pt: "Estreia do Meta Superintelligence Labs", en: "Meta Superintelligence Labs makes its debut" },
    { company: "Thinking Machines", model: "Inkling", pt: "Primeiro modelo do laboratório de Mira Murati", en: "First model from Mira Murati's lab" },
    { company: "Moonshot AI", model: "Kimi K3", pt: "Pesos abertos na casa dos trilhões de parâmetros", en: "Open weights at trillion-parameter scale" },
    { company: "OpenAI", model: "GPT-6 Astra", pt: "Primeiro modelo da OpenAI no nível “crítico” em cibersegurança", en: "OpenAI's first model rated “critical” for cybersecurity" },
    { company: "OpenAI", model: "Dots", pt: "Agentes sempre ligados, com computador próprio na nuvem", en: "Always-on agents with their own cloud computer" },
  ],
};

function nameKey(value: string) {
  return value.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");
}

export function yearHighlights(year: number, launches: RetroLaunch[]): RetroHighlight[] {
  const notes = RETRO_HIGHLIGHTS[year];
  if (notes?.length) {
    return notes.flatMap((note) => {
      const launch = launches.find((entry) => nameKey(entry.company) === nameKey(note.company) && nameKey(entry.model) === nameKey(note.model));
      return launch ? [{ launch, pt: note.pt, en: note.en }] : [];
    }).sort((a, b) => a.launch.date.localeCompare(b.launch.date));
  }
  const milestones = launches.filter((launch) => launch.level === 1);
  const counts = new Map<string, number>();
  for (const launch of launches) counts.set(launch.company, (counts.get(launch.company) || 0) + 1);
  return [0, 1, 2, 3].flatMap((quarter) => {
    const ofQuarter = milestones.filter((launch) => Math.floor((Number(launch.date.slice(5, 7)) - 1) / 3) === quarter);
    const pick = [...ofQuarter].sort((a, b) => (counts.get(b.company) || 0) - (counts.get(a.company) || 0) || a.date.localeCompare(b.date))[0];
    return pick ? [{ launch: pick, pt: "", en: "" }] : [];
  });
}
