/* As cenas da Retrospectiva. Cada uma recebe os números já calculados
   (panoramaRetrospective.ts) e escreve a própria frase a partir deles, para
   continuar verdadeira quando a planilha mudar. Regras de honestidade que
   valem para todas:
   - comparação entre anos pelo catálogo da AA (regra de entrada estável); o
     salto da régua aparece, mas com a curadoria nomeada;
   - "estreia" é o primeiro registro na régua, não a fundação da empresa;
   - o recorde usa a nota da versão atual do índice, com a ressalva escrita. */

import {
  ArrowRight, AudioLines, Clapperboard, Crown, Download, FlaskConical, Image as ImageIcon, LoaderCircle,
  MapPin, MessageSquareText, Pause, Play, Share2, Wrench,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { trackEvent } from "../../analytics";
import { assetUrl } from "../../catalog";
import type { PanoramaBenchmarks } from "../../panoramaData";
import { isoWeekday, type RetroEcosystem, type RetroLaunch, type Retrospective } from "../../panoramaRetrospective";
import { kindLabel } from "../../panoramaTimeline";
import { CompanyMark } from "../CompanyMark";
import { drawShareCard } from "./cartao";

export type SceneContext = {
  retro: Retrospective;
  english: boolean;
  reduced: boolean;
  benchmarks: PanoramaBenchmarks | null;
  hasCatalog: boolean;
  ready: boolean;
  onLocate: (launch: RetroLaunch) => void;
  onClose: () => void;
  onOpenAmpliada: (year: number) => void;
};

export type Scene = {
  id: string;
  title: string;
  tone: "deep" | "paper" | "night" | "ember" | "ink";
  render: () => ReactNode;
};

// ─── Utilidades ───

const MONTHS_PT = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
const MONTHS_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const MONTH_INITIALS_PT = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];
const MONTH_SHORT_PT = ["jan.", "fev.", "mar.", "abr.", "mai.", "jun.", "jul.", "ago.", "set.", "out.", "nov.", "dez."];
const MONTH_SHORT_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WEEKDAYS_PT = ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"];
const WEEKDAYS_EN = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const WEEKDAY_SHORT_PT = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
const WEEKDAY_SHORT_EN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const COUNTRY_EN: Record<string, string> = {
  "Estados Unidos": "United States", "Canadá": "Canada", China: "China", "Japão": "Japan", "França": "France",
  "Coreia do Sul": "South Korea", Israel: "Israel", "Índia": "India", "Emirados Árabes": "United Arab Emirates",
  "Suíça": "Switzerland", Espanha: "Spain", Alemanha: "Germany", "Reino Unido": "United Kingdom",
};

const tr = (english: boolean) => <T,>(pt: T, en: T): T => (english ? en : pt);
const monthName = (index: number, english: boolean) => (english ? MONTHS_EN : MONTHS_PT)[index];
const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
const number = (value: number, english: boolean) => value.toLocaleString(english ? "en-US" : "pt-BR");

export function shortDate(iso: string, english: boolean) {
  const month = Number(iso.slice(5, 7)) - 1;
  const day = Number(iso.slice(8, 10));
  return english ? `${MONTH_SHORT_EN[month]} ${day}` : `${day} ${MONTH_SHORT_PT[month]}`;
}
function longDate(iso: string, english: boolean) {
  const month = Number(iso.slice(5, 7)) - 1;
  const day = Number(iso.slice(8, 10));
  return english ? `${MONTHS_EN[month]} ${day}` : `${day} de ${MONTHS_PT[month]}`;
}
function cutoffNote(retro: Retrospective, english: boolean) {
  return retro.closed ? "" : (english ? `through ${longDate(retro.cutoff, true)}` : `até ${longDate(retro.cutoff, false)}`);
}
function dayOfYear(iso: string) {
  const [year, month, day] = iso.split("-").map(Number);
  return Math.round((Date.UTC(year, month - 1, day) - Date.UTC(year, 0, 1)) / 86_400_000);
}
const delay = (ms: number): CSSProperties => ({ ["--d" as string]: `${Math.round(ms)}ms` });

/* Contador que sobe até o valor, sincronizado com a animação da cena. */
function useCountUp(target: number, reduced: boolean, duration = 1400, wait = 0) {
  const [value, setValue] = useState(reduced ? target : 0);
  useEffect(() => {
    if (reduced) { setValue(target); return; }
    let frame = 0;
    const start = performance.now() + wait;
    const step = (now: number) => {
      const progress = Math.min(1, Math.max(0, (now - start) / duration));
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(target * eased));
      if (progress < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target, reduced, duration, wait]);
  return value;
}

function Count({ value, reduced, duration, wait, english, suffix = "" }: { value: number; reduced: boolean; duration?: number; wait?: number; english: boolean; suffix?: string }) {
  const shown = useCountUp(value, reduced, duration, wait);
  return <><span aria-hidden="true">{number(shown, english)}{suffix}</span><span className="sr-only">{number(value, english)}{suffix}</span></>;
}

function Mark({ company, color, logoPath, size = 36 }: { company: string; color: string; logoPath: string; size?: number }) {
  return <CompanyMark company={company} color={color} logoPath={logoPath} size={size} className="retro-mark" />;
}

function Head({ kicker, title, children }: { kicker: string; title: ReactNode; children?: ReactNode }) {
  return (
    <div className="retro-head">
      <p className="retro-kicker retro-in" style={delay(0)}>{kicker}</p>
      <h2 className="retro-title retro-in" style={delay(120)}>{title}</h2>
      {children && <div className="retro-lede retro-in" style={delay(260)}>{children}</div>}
    </div>
  );
}

// ─── 1. Capa ───

function Cover({ ctx }: { ctx: SceneContext }) {
  const { retro, english, reduced, ready } = ctx;
  const t = tr(english);
  /* Um ponto por lançamento, empilhado na semana em que saiu: o ano vira uma
     linha de horizonte. Os pontos caem em ordem de data. */
  const { dots, width, height, months } = useMemo(() => {
    const stacks = new Map<number, number>();
    const step = 10;
    const placed = retro.launches.map((launch, order) => {
      const week = Math.min(52, Math.floor(dayOfYear(launch.date) / 7));
      const stack = stacks.get(week) || 0;
      stacks.set(week, stack + 1);
      return { launch, order, week, stack };
    });
    const tallest = Math.max(1, ...stacks.values());
    const h = tallest * step + 26;
    return {
      width: 53 * step,
      height: h,
      dots: placed.map((dot) => ({ ...dot, cx: dot.week * step + step / 2, cy: h - 22 - dot.stack * step - step / 2 })),
      months: Array.from({ length: 12 }, (_, month) => ({ month, x: (dayOfYear(`${retro.year}-${String(month + 1).padStart(2, "0")}-01`) / 7) * step })),
    };
  }, [retro]);
  const spread = 2200;
  return (
    <div className="retro-cover">
      <img className="retro-owl retro-in" style={delay(0)} src={assetUrl("brand/observatorio-coruja.svg")} alt="" width="64" height="56" />
      <p className="retro-kicker retro-in" style={delay(80)}>{t("Observatório UFG-IA apresenta", "UFG-AI Observatory presents")}</p>
      <h2 className="retro-cover-title">
        <span className="retro-in" style={delay(160)}>{t("Retrospectiva", "The year in AI")}</span>
        <strong className="retro-year">{retro.year}</strong>
      </h2>
      <svg className="retro-skyline" viewBox={`0 0 ${width} ${height}`} role="img" aria-label={t(`Cada ponto é um lançamento de ${retro.year}, empilhado na semana em que saiu.`, `Each dot is a ${retro.year} release, stacked on the week it came out.`)}>
        <line x1="0" x2={width} y1={height - 20} y2={height - 20} className="retro-axis" />
        {months.map(({ month, x }) => (
          <text key={month} x={x + 4} y={height - 6} className="retro-axis-label">{english ? MONTH_SHORT_EN[month].charAt(0) : MONTH_INITIALS_PT[month]}</text>
        ))}
        {dots.map((dot) => (
          <circle key={dot.launch.id} className="retro-drop" cx={dot.cx} cy={dot.cy} r={dot.launch.level === 1 ? 4.2 : 3.2} fill={dot.launch.color} style={delay(500 + (dot.order / Math.max(1, dots.length)) * spread)}>
            <title>{`${dot.launch.model} · ${dot.launch.company} · ${shortDate(dot.launch.date, english)}`}</title>
          </circle>
        ))}
      </svg>
      <p className="retro-cover-count">
        <strong><Count value={retro.total} reduced={reduced} duration={1200} wait={250} english={english} /></strong>
        <span>{t("lançamentos registrados pela curadoria do Observatório", "releases logged by the Observatory's curators")}{retro.closed ? "" : ` · ${cutoffNote(retro, english)}`}</span>
      </p>
      <ul className="retro-cover-facts retro-in" style={delay(1500)}>
        <li><strong>{retro.milestoneCount}</strong> {t("marcos", "milestones")}</li>
        <li><strong>{retro.secondaryCount}</strong> {t("secundários", "secondary")}</li>
        <li><strong>{retro.companyCount}</strong> {t("empresas", "companies")}</li>
        <li>{t("um a cada", "one every")} <strong>{number(retro.everyDays, english)}</strong> {t("dias", "days")}</li>
      </ul>
      {!ready && <p className="retro-loading" role="status"><LoaderCircle size={14} className="retro-spin" aria-hidden="true" /> {t("Juntando o catálogo da Artificial Analysis…", "Fetching the Artificial Analysis catalog…")}</p>}
    </div>
  );
}

// ─── 2. Anos ───

type BarDatum = { label: string; value: number; extra?: number; highlight?: boolean };

function Bars({ data, english, reduced, extraLabel, baseDelay = 300 }: {
  data: BarDatum[]; english: boolean; reduced: boolean; extraLabel?: string; baseDelay?: number;
}) {
  const max = Math.max(1, ...data.map((entry) => entry.value + (entry.extra || 0)));
  return (
    <div className="retro-bars" role="list">
      {data.map((entry, position) => {
        const total = entry.value + (entry.extra || 0);
        return (
          <div key={entry.label} className={`retro-bar-col${entry.highlight ? " is-hot" : ""}`} role="listitem" aria-label={`${entry.label}: ${number(total, english)}${entry.extra ? ` (${number(entry.value, english)} + ${number(entry.extra, english)} ${extraLabel || ""})` : ""}`}>
            <span className="retro-bar-value" aria-hidden="true"><Count value={total} reduced={reduced} duration={900} wait={baseDelay + position * 160} english={english} /></span>
            <div className="retro-bar-track" aria-hidden="true">
              <div className="retro-bar retro-grow-y" style={{ ...delay(baseDelay + position * 160), height: `${(total / max) * 100}%` }}>
                {entry.extra ? <div className="retro-bar-extra" style={{ height: `${(entry.extra / total) * 100}%` }} /> : null}
              </div>
            </div>
            <span className="retro-bar-label" aria-hidden="true">{entry.label}</span>
          </div>
        );
      })}
    </div>
  );
}

function YearsScene({ ctx }: { ctx: SceneContext }) {
  const { retro, english, reduced, hasCatalog } = ctx;
  const t = tr(english);
  const previous = retro.catalogPreviousToDate;
  const growth = previous ? Math.round((retro.catalogCount / previous - 1) * 100) : 0;
  const previousYear = retro.years.find((entry) => entry.year === retro.year - 1);
  const label = (year: number) => (year === retro.year && !retro.closed ? `${year}*` : String(year));
  const sameDay = retro.closed ? "" : t(` até ${shortDate(retro.cutoff, false)}`, ` by ${shortDate(retro.cutoff, true)}`);
  return (
    <div className="retro-split">
      <Head
        kicker={t("Comparado ao ano anterior", "Compared with last year")}
        title={hasCatalog
          ? (growth >= 0
            ? t(<>A Artificial Analysis avaliou <span className="retro-hot">{growth}% mais</span> modelos de {retro.year} do que de {retro.year - 1}.</>, <>Artificial Analysis evaluated <span className="retro-hot">{growth}% more</span> {retro.year} models than {retro.year - 1} ones.</>)
            : t(<>A Artificial Analysis avaliou {Math.abs(growth)}% menos modelos de {retro.year} do que de {retro.year - 1}.</>, <>Artificial Analysis evaluated {Math.abs(growth)}% fewer {retro.year} models than {retro.year - 1} ones.</>))
          : t(<>A curadoria registrou {retro.total} lançamentos em {retro.year}.</>, <>The curators logged {retro.total} releases in {retro.year}.</>)}
      >
        {hasCatalog && <p>{t(
          `São ${number(retro.catalogCount, english)} famílias de modelos contra ${number(previous, english)}, contadas até a mesma data. O catálogo da AA segue a mesma regra todo ano; por isso é ele que compara os anos.`,
          `That is ${number(retro.catalogCount, true)} model families against ${number(previous, true)}, counted to the same date. The AA catalog follows the same rule every year, which is why it is the yardstick.`)}</p>}
      </Head>
      <div className="retro-panels">
        {hasCatalog && (
          <figure className="retro-panel">
            <figcaption>{t("Catálogo da AA · famílias avaliadas até a mesma data", "AA catalog · families evaluated by the same date")}</figcaption>
            <Bars
              english={english}
              reduced={reduced}
              data={[
                { label: `${retro.year - 1}${sameDay}`, value: previous },
                { label: `${retro.year}${sameDay}`, value: retro.catalogCount, highlight: true },
              ]}
            />
            <p className="retro-note">{t("Anos inteiros:", "Full years:")} {retro.years.filter((entry) => entry.year < retro.year).map((entry) => `${entry.year}: ${number(entry.catalog, english)}`).join(" · ")}</p>
          </figure>
        )}
        <figure className="retro-panel">
          <figcaption>{t("Régua do Panorama · lançamentos curados", "Panorama timeline · curated releases")}</figcaption>
          <Bars
            english={english}
            reduced={reduced}
            baseDelay={hasCatalog ? 900 : 300}
            extraLabel={t("secundários", "secondary")}
            data={retro.years.map((entry) => ({
              label: label(entry.year),
              value: entry.year === retro.year ? retro.milestoneCount : entry.curated,
              extra: entry.year === retro.year ? retro.secondaryCount : undefined,
              highlight: entry.year === retro.year,
            }))}
          />
          <p className="retro-note">
            <span className="retro-swatch retro-swatch--hatch" aria-hidden="true" /> {t(
              `Em ${retro.year} a curadoria ficou mais ampla e ganhou o nível “secundário” (hachurado): o salto de ${previousYear?.curated ?? 0} para ${retro.total} mede o mercado e também o nosso olhar.`,
              `In ${retro.year} the curation widened and gained a “secondary” level (hatched): the jump from ${previousYear?.curated ?? 0} to ${retro.total} measures the market and our own coverage.`)}
          </p>
        </figure>
      </div>
      {!retro.closed && <p className="retro-foot">* {t(`${retro.year} ${cutoffNote(retro, english)}.`, `${retro.year} ${cutoffNote(retro, english)}.`)}</p>}
    </div>
  );
}

// ─── 3. Meses ───

function MonthsScene({ ctx }: { ctx: SceneContext }) {
  const { retro, english } = ctx;
  const t = tr(english);
  /* A comparação com o ano anterior usa só marcos dos dois lados: o nível
     secundário só existe desde 2026. Os secundários aparecem vazados no topo. */
  const marks = retro.milestoneMonths;
  const previousMax = Math.max(...retro.previousMilestoneMonths);
  const busiest = retro.busiestMilestoneMonth;
  const top = marks[busiest];
  const allBusiest = retro.busiestMonth;
  const firstHalf = retro.months.slice(0, 6).reduce((sum, value) => sum + value, 0);
  const secondHalf = retro.total - firstHalf;
  const columns = 2, gap = 11, monthW = columns * gap + 14;
  const rows = Math.max(Math.ceil(Math.max(...retro.months) / columns), Math.ceil(previousMax / columns), 1);
  const width = 12 * monthW, height = rows * gap + 46;
  const base = height - 26;
  const byMonth = Array.from({ length: 12 }, (_, month) => retro.launches
    .filter((launch) => Number(launch.date.slice(5, 7)) - 1 === month)
    .sort((a, b) => a.level - b.level || a.date.localeCompare(b.date)));
  const ghostY = base - (previousMax / columns) * gap;
  const monthLabel = (index: number) => (english ? MONTHS_EN[index] : capitalize(MONTHS_PT[index]));
  return (
    <div className="retro-split">
      <Head
        kicker={t("O ritmo do ano", "The pace of the year")}
        title={top > previousMax && previousMax > 0
          ? t(<>{monthLabel(busiest)} sozinho teve <span className="retro-hot">{top}</span> marcos. Em {retro.year - 1}, nenhum mês passou de {previousMax}.</>,
            <>{monthLabel(busiest)} alone had <span className="retro-hot">{top}</span> milestones. In {retro.year - 1}, no month went past {previousMax}.</>)
          : t(<>{monthLabel(busiest)} foi o mês com mais marcos: {top}.</>, <>{monthLabel(busiest)} had the most milestones: {top}.</>)}
      >
        <p>{t(`Foram ${firstHalf} lançamentos no primeiro semestre e ${secondHalf} no segundo.`, `${firstHalf} releases in the first half and ${secondHalf} in the second.`)}
          {allBusiest !== busiest && t(` Somando os secundários, ${monthName(allBusiest, false)} passa à frente, com ${retro.months[allBusiest]}.`, ` Adding secondary releases, ${monthName(allBusiest, true)} moves ahead, with ${retro.months[allBusiest]}.`)}</p>
      </Head>
      <div>
        <svg className="retro-months" viewBox={`0 0 ${width} ${height}`} role="img" aria-label={marks.map((value, month) => `${monthName(month, english)}: ${value} ${t("marcos", "milestones")}, ${retro.months[month]} ${t("no total", "in all")}`).join("; ")}>
          {previousMax > 0 && <line x1="0" x2={width} y1={ghostY} y2={ghostY} className="retro-ghost-line retro-in" style={delay(1600)} />}
          {byMonth.map((list, month) => {
            const x0 = month * monthW + 7;
            const hot = month === busiest;
            return (
              <g key={month}>
                {list.map((launch, k) => (
                  <circle
                    key={launch.id}
                    className={`retro-drop${launch.level === 2 ? " retro-hollow" : ""}`}
                    cx={x0 + (k % columns) * gap + gap / 2}
                    cy={base - Math.floor(k / columns) * gap - gap / 2}
                    r={launch.level === 2 ? 3.4 : 4.1}
                    fill={launch.level === 2 ? "none" : launch.color}
                    style={{ ...delay(200 + month * 85 + k * 22), ...(launch.level === 2 ? { stroke: launch.color, strokeWidth: 1.6 } : {}) }}
                  ><title>{`${launch.model} · ${launch.company} · ${shortDate(launch.date, english)}${launch.level === 2 ? ` · ${t("secundário", "secondary")}` : ""}`}</title></circle>
                ))}
                <text x={x0 + (columns * gap) / 2} y={base - Math.ceil(list.length / columns) * gap - 6} textAnchor="middle" className={`retro-month-value retro-in${hot ? " is-hot" : ""}`} style={delay(400 + month * 85 + list.length * 22)}>{marks[month]}</text>
                <text x={x0 + (columns * gap) / 2} y={height - 8} textAnchor="middle" className={`retro-axis-label${hot ? " is-hot" : ""}`}>{(english ? MONTH_SHORT_EN : MONTH_SHORT_PT)[month].replace(".", "")}{month === Number(retro.cutoff.slice(5, 7)) - 1 && !retro.closed ? "*" : ""}</text>
              </g>
            );
          })}
          <line x1="0" x2={width} y1={base + 1} y2={base + 1} className="retro-axis" />
        </svg>
        <ul className="retro-keys retro-in" style={delay(1700)}>
          <li><span className="retro-key-dot" aria-hidden="true" />{t("marco (o número conta só estes)", "milestone (the number counts these)")}</li>
          <li><span className="retro-key-dot is-hollow" aria-hidden="true" />{t("secundário", "secondary")}</li>
          {previousMax > 0 && <li className="is-hot"><span className="retro-key-dash" aria-hidden="true" />{t(`melhor mês de ${retro.year - 1}: ${previousMax} marcos`, `best month of ${retro.year - 1}: ${previousMax} milestones`)}</li>}
        </ul>
      </div>
      {!retro.closed && <p className="retro-foot">* {t(`${capitalize(monthName(Number(retro.cutoff.slice(5, 7)) - 1, false))} contado até o dia ${Number(retro.cutoff.slice(8, 10))}. Cada ponto é um lançamento, na cor da empresa.`, `${monthName(Number(retro.cutoff.slice(5, 7)) - 1, true)} counted through day ${Number(retro.cutoff.slice(8, 10))}. Each dot is a release, in the company's color.`)}</p>}
    </div>
  );
}

// ─── 4. Palpite: dia da semana, com o dia mais cheio ───

function weekdayPlural(day: number, english: boolean) {
  if (english) return `${WEEKDAYS_EN[day]}s`;
  const name = WEEKDAYS_PT[day];
  return name.includes("-feira") ? name.replace("-feira", "s-feiras") : `${name}s`;
}

function WeekScene({ ctx }: { ctx: SceneContext }) {
  const { retro, english, reduced } = ctx;
  const t = tr(english);
  const order = [1, 2, 3, 4, 5, 6, 0];
  const answer = retro.weekdays.reduce((best, value, day) => (value > retro.weekdays[best] ? day : best), 1);
  const options = [1, 2, 4, 5].includes(answer) ? [1, 2, 4, 5] : [1, 2, answer, 5].sort((a, b) => a - b);
  const [guess, setGuess] = useState<number | null>(null);
  const revealed = guess !== null;
  const max = Math.max(1, ...retro.weekdays);
  const weekend = retro.weekdays[0] + retro.weekdays[6];
  const names = english ? WEEKDAYS_EN : WEEKDAYS_PT;
  const day = retro.busiestDay && retro.busiestDay.count > 1 ? retro.busiestDay : null;
  const dayWeekday = day ? isoWeekday(day.date) : -1;
  const runner = order.filter((entry) => entry !== answer).reduce((best, entry) => (retro.weekdays[entry] > retro.weekdays[best] ? entry : best), order.find((entry) => entry !== answer)!);
  const without = day && dayWeekday === answer ? retro.weekdays[answer] - day.count : null;
  const secondary = day ? day.launches.filter((launch) => launch.level === 2).length : 0;
  const choose = (choice: number) => {
    setGuess(choice);
    trackEvent(english ? "panorama_retro_quiz_en" : "panorama_retro_quiz", { event_category: "retrospective", event_label: choice === answer ? "right" : choice === -1 ? "skip" : "wrong" });
  };
  return (
    <div className="retro-quiz">
      <Head kicker={t("Palpite rápido", "Quick guess")} title={t("Em que dia da semana as empresas mais lançam IA?", "On which weekday do companies ship the most AI?")} />
      {!revealed ? (
        <div className="retro-quiz-options retro-in" style={delay(380)}>
          {options.map((option) => (
            <button key={option} type="button" className="retro-quiz-option" onClick={() => choose(option)}>{capitalize(names[option])}</button>
          ))}
          <button type="button" className="retro-quiz-skip" onClick={() => choose(-1)}>{t("Mostrar a resposta", "Show the answer")}</button>
        </div>
      ) : (
        <div className="retro-quiz-result" aria-live="polite">
          <p className={`retro-verdict retro-pop${guess === answer ? " is-right" : ""}`}>
            <strong>{capitalize(names[answer])}, {retro.weekdays[answer]}</strong>
            <small>{guess === answer ? t("Na mosca!", "Spot on!") : guess === -1 ? "" : t(`Seu palpite: ${names[guess!]}`, `Your guess: ${names[guess!]}`)}</small>
          </p>
          <div className={`retro-week-result${day ? " has-day" : ""}`}>
            <div>
              <div className="retro-week" role="list">
                {order.map((entry, position) => (
                  <div key={entry} role="listitem" className={`retro-week-col${entry === answer ? " is-hot" : ""}${entry === guess && entry !== answer ? " is-guess" : ""}`} aria-label={`${names[entry]}: ${retro.weekdays[entry]}`}>
                    <span className="retro-bar-value" aria-hidden="true"><Count value={retro.weekdays[entry]} reduced={reduced} duration={700} wait={200 + position * 90} english={english} /></span>
                    <div className="retro-bar-track" aria-hidden="true"><div className="retro-bar retro-grow-y" style={{ ...delay(200 + position * 90), height: `${(retro.weekdays[entry] / max) * 100}%` }} /></div>
                    <span className="retro-bar-label" aria-hidden="true">{(english ? WEEKDAY_SHORT_EN : WEEKDAY_SHORT_PT)[entry]}</span>
                  </div>
                ))}
              </div>
              <p className="retro-note retro-in" style={delay(900)}>{t(`No fim de semana inteiro, só ${weekend}.`, `The whole weekend saw only ${weekend}.`)}</p>
            </div>
            {day && (
              <div className="retro-day-card retro-slide-in" style={delay(1000)}>
                <div className="retro-calendar retro-calendar--small" aria-hidden="true">
                  <span className="retro-calendar-month">{(english ? MONTHS_EN : MONTHS_PT)[Number(day.date.slice(5, 7)) - 1]}</span>
                  <strong>{Number(day.date.slice(8, 10))}</strong>
                  <span className="retro-calendar-weekday">{capitalize(names[dayWeekday])}</span>
                </div>
                <div>
                  <p className="retro-day-lead">
                    {t(<>O dia mais cheio do ano: <strong>{day.count} lançamentos</strong> em {longDate(day.date, false)}{secondary ? `, ${secondary} deles secundários` : ""}.</>,
                      <>The busiest day of the year: <strong>{day.count} releases</strong> on {longDate(day.date, true)}{secondary ? `, ${secondary} of them secondary` : ""}.</>)}
                    {without !== null && without === retro.weekdays[runner] && t(` Sem ele, ${weekdayPlural(answer, false)} e ${weekdayPlural(runner, false)} teriam empatado.`, ` Without it, ${weekdayPlural(answer, true)} and ${weekdayPlural(runner, true)} would have tied.`)}
                    {without !== null && without < retro.weekdays[runner] && t(` Sem ele, as ${weekdayPlural(runner, false)} ficariam na frente.`, ` Without it, ${weekdayPlural(runner, true)} would be ahead.`)}
                  </p>
                  <ol className="retro-agenda retro-agenda--compact">
                    {day.launches.slice(0, 8).map((launch, position) => (
                      <li key={launch.id} className="retro-slide-in" style={delay(1200 + position * 110)}>
                        <Mark company={launch.company} color={launch.color} logoPath={launch.logoPath} size={24} />
                        <span><strong>{launch.model}</strong><small>{launch.company}{launch.level === 2 ? ` · ${t("secundário", "secondary")}` : ""}</small></span>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── 5. Empresas ───

type RankRow = { company: string; color: string; logoPath: string; count: number };

function CompaniesScene({ ctx }: { ctx: SceneContext }) {
  const { retro, english, reduced, hasCatalog } = ctx;
  const t = tr(english);
  const [source, setSource] = useState<"regua" | "aa">("regua");
  const [grown, setGrown] = useState(reduced);
  useEffect(() => {
    if (reduced) return;
    const timer = window.setTimeout(() => setGrown(true), 450);
    return () => window.clearTimeout(timer);
  }, [reduced]);
  const regua: RankRow[] = retro.companies.slice(0, 8);
  const aa: RankRow[] = retro.catalogCompanies.slice(0, 8);
  const rows = source === "regua" ? regua : aa;
  const all = [...new Map([...regua, ...aa].map((row) => [row.company, row])).values()];
  const max = Math.max(1, ...rows.map((row) => row.count));
  const leader = rows[0];
  const tie = rows[1] && rows[1].count === leader?.count;
  const steady = retro.steadiest;
  const monthsSoFar = retro.closed ? 12 : Number(retro.cutoff.slice(5, 7));
  const switchTo = (next: "regua" | "aa") => {
    setSource(next);
    trackEvent(english ? "panorama_retro_source_en" : "panorama_retro_source", { event_category: "retrospective", event_label: next });
  };
  const rowH = 46;
  return (
    <div className="retro-split">
      <Head
        kicker={t("Quem mais lançou", "Who shipped the most")}
        title={leader ? (source === "regua"
          ? t(<>Na curadoria, {tie ? "empate no topo:" : "deu"} <span className="retro-hot">{tie ? `${leader.company} e ${rows[1].company}` : leader.company}</span>, com {leader.count} lançamentos.</>,
            <>In the curated timeline, {tie ? "a tie at the top:" : "the winner is"} <span className="retro-hot">{tie ? `${leader.company} and ${rows[1].company}` : leader.company}</span>, with {leader.count} releases.</>)
          : t(<>No catálogo da AA, quem lidera é <span className="retro-hot">{leader.company}</span>, com {leader.count} famílias.</>,
            <>In the AA catalog, <span className="retro-hot">{leader.company}</span> leads with {leader.count} families.</>)) : ""}
      >
        <p>{source === "regua"
          ? t(`${retro.companyCount} empresas tiveram lançamento registrado pela curadoria em ${retro.year}.`, `${retro.companyCount} companies had a release logged by the curators in ${retro.year}.`)
          : t("O catálogo conta as famílias de modelos que a Artificial Analysis avaliou, inclusive as menores.", "The catalog counts the model families Artificial Analysis evaluated, small ones included.")}</p>
      </Head>
      <div className="retro-rank-wrap">
        {hasCatalog && (
          <div className="retro-toggle retro-in" style={delay(200)} role="group" aria-label={t("Fonte do ranking", "Ranking source")}>
            <button type="button" aria-pressed={source === "regua"} onClick={() => switchTo("regua")}>{t("Lançamentos curados", "Curated releases")}</button>
            <button type="button" aria-pressed={source === "aa"} onClick={() => switchTo("aa")}>{t("Famílias no catálogo da AA", "Families in the AA catalog")}</button>
          </div>
        )}
        <ol className="retro-rank" style={{ height: rows.length * rowH }} aria-label={source === "regua" ? t("Ranking na curadoria", "Curated ranking") : t("Ranking no catálogo da AA", "AA catalog ranking")}>
          {all.map((row) => {
            const rank = rows.findIndex((entry) => entry.company === row.company);
            const visible = rank >= 0;
            const current = visible ? rows[rank] : row;
            return (
              <li
                key={row.company}
                className={`retro-rank-row${rank === 0 ? " is-first" : ""}${visible ? "" : " is-out"}`}
                style={{ transform: `translateY(${(visible ? rank : rows.length) * rowH}px)`, ...delay(300 + Math.max(0, rank) * 80) }}
                aria-hidden={!visible}
              >
                <span className="retro-rank-n">{visible ? rank + 1 : ""}</span>
                <Mark company={row.company} color={row.color} logoPath={row.logoPath} size={30} />
                <span className="retro-rank-name">{row.company}{rank === 0 && <Crown size={15} className="retro-crown" aria-label={t("primeiro lugar", "first place")} />}</span>
                <span className="retro-rank-bar"><span style={{ width: grown && visible ? `${(current.count / max) * 100}%` : "0%", background: rank === 0 ? undefined : row.color }} /></span>
                <span className="retro-rank-value">{visible ? current.count : ""}</span>
              </li>
            );
          })}
        </ol>
        {source === "regua" && steady && steady.months >= 6 && (
          <p className="retro-chip retro-in" style={delay(1300)}>
            <Mark company={steady.company} color={steady.color} logoPath={steady.logoPath} size={22} />
            <span>{t(<>Constância: <strong>{steady.company}</strong> lançou em {steady.months} dos {monthsSoFar} meses</>, <>Consistency: <strong>{steady.company}</strong> shipped in {steady.months} of {monthsSoFar} months</>)}</span>
          </p>
        )}
      </div>
    </div>
  );
}

// ─── 6. Geografia ───

const ECO_STYLE: Record<RetroEcosystem, { color: string; pt: string; en: string }> = {
  "ECOSSISTEMA NORTE-AMERICANO": { color: "#cbe6d9", pt: "EUA e Canadá", en: "US & Canada" },
  "ECOSSISTEMA CHINÊS": { color: "#f08a62", pt: "China", en: "China" },
  "OUTROS PAÍSES": { color: "#9cc0e6", pt: "Outros países", en: "Other countries" },
};
const ECO_KEYS: RetroEcosystem[] = ["ECOSSISTEMA NORTE-AMERICANO", "ECOSSISTEMA CHINÊS", "OUTROS PAÍSES"];
const ecoName = (key: RetroEcosystem, english: boolean) => (english ? ECO_STYLE[key].en : ECO_STYLE[key].pt);

function WorldScene({ ctx }: { ctx: SceneContext }) {
  const { retro, english, hasCatalog } = ctx;
  const t = tr(english);
  const series = retro.catalogEcosystemsByYear.slice(-3);
  const US: RetroEcosystem = "ECOSSISTEMA NORTE-AMERICANO", CN: RetroEcosystem = "ECOSSISTEMA CHINÊS";
  const first = series[0], last = series[series.length - 1];
  const gapThen = first ? first.counts[US] - first.counts[CN] : 0;
  const gapNow = last ? last.counts[US] - last.counts[CN] : 0;
  const width = 560, height = 250, padL = 50, padR = 150, padY = 26;
  const max = Math.max(1, ...series.flatMap((entry) => ECO_KEYS.map((key) => entry.counts[key])));
  const x = (position: number) => padL + (position * (width - padL - padR)) / Math.max(1, series.length - 1);
  const y = (value: number) => height - padY - (value / max) * (height - padY * 2);
  const total = retro.total || 1;
  const others = retro.countries.filter((entry) => !["Estados Unidos", "China", "Canadá"].includes(entry.country)).slice(0, 4);
  const country = (name: string) => (english ? COUNTRY_EN[name] || name : name);
  const narrowing = hasCatalog && series.length > 1 && gapNow < gapThen;
  /* Rótulos laterais afastados quando dois valores ficam a menos de 15 px. */
  const labelYs = series.map((entry) => {
    const sorted = ECO_KEYS.map((key) => ({ key, y: y(entry.counts[key]) })).sort((a, b) => a.y - b.y);
    for (let index = 1; index < sorted.length; index += 1) sorted[index].y = Math.max(sorted[index].y, sorted[index - 1].y + 15);
    return Object.fromEntries(sorted.map((item) => [item.key, item.y])) as Record<RetroEcosystem, number>;
  });
  const cutLabel = retro.closed ? "" : t(` até ${longDate(retro.cutoff, false)} de cada ano`, ` through ${longDate(retro.cutoff, true)} of each year`);
  return (
    <div className="retro-split">
      <Head
        kicker={t("De onde vieram", "Where they came from")}
        title={narrowing
          ? t(<>No catálogo da AA, a distância entre EUA e Canadá e a China caiu de {gapThen} para <span className="retro-hot">{gapNow}</span> famílias.</>,
            <>In the AA catalog, the gap between the US & Canada and China fell from {gapThen} to <span className="retro-hot">{gapNow}</span> families.</>)
          : t(<>{retro.ecosystems[US]} dos {retro.total} lançamentos curados vieram dos EUA e do Canadá.</>, <>{retro.ecosystems[US]} of the {retro.total} curated releases came from the US and Canada.</>)}
      >
        {narrowing && <p>{t(`Contagem${cutLabel}: EUA e Canadá foram de ${first.counts[US]} (${first.year}) para ${last.counts[US]}; a China, de ${first.counts[CN]} para ${last.counts[CN]}.`, `Counted${cutLabel}: the US & Canada went from ${first.counts[US]} (${first.year}) to ${last.counts[US]}; China, from ${first.counts[CN]} to ${last.counts[CN]}.`)}</p>}
      </Head>
      <div className="retro-world">
        {hasCatalog && series.length > 1 && (
          <figure className="retro-panel">
            <figcaption>{t(`Catálogo da AA · famílias por ecossistema${cutLabel}`, `AA catalog · families by ecosystem${cutLabel}`)}</figcaption>
            <svg className="retro-slope" viewBox={`0 0 ${width} ${height}`} role="img" aria-label={series.map((entry) => `${entry.year}: ${ECO_KEYS.map((key) => `${ecoName(key, english)} ${entry.counts[key]}`).join(", ")}`).join("; ")}>
              {series.map((entry, position) => (
                <g key={entry.year}>
                  <line x1={x(position)} x2={x(position)} y1={padY - 8} y2={height - padY + 4} className="retro-grid" />
                  <text x={x(position)} y={height - 4} textAnchor="middle" className="retro-axis-label">{entry.year}</text>
                </g>
              ))}
              {ECO_KEYS.map((key, line) => {
                const points = series.map((entry, position) => [x(position), y(entry.counts[key])] as const);
                const lastIndex = points.length - 1;
                return (
                  <g key={key} style={{ color: ECO_STYLE[key].color }}>
                    <path className="retro-draw" pathLength={1} style={delay(300 + line * 250)} d={points.map(([px, py], index) => `${index ? "L" : "M"}${px},${py}`).join(" ")} />
                    {points.map(([px, py], index) => (
                      <g key={index} className="retro-in" style={delay(300 + line * 250 + index * 380)}>
                        <circle cx={px} cy={py} r="5.5" fill="currentColor" />
                        {index === 0 && <text x={px - 10} y={labelYs[index][key] + 4} textAnchor="end" className="retro-slope-value" fill="currentColor">{series[index].counts[key]}</text>}
                        {index > 0 && index < lastIndex && <text x={px} y={py - 10} textAnchor="middle" className="retro-slope-value" fill="currentColor">{series[index].counts[key]}</text>}
                        {index === lastIndex && <text x={px + 10} y={labelYs[index][key] + 4} className="retro-slope-value" fill="currentColor">{series[index].counts[key]} <tspan className="retro-slope-name">{ecoName(key, english)}</tspan></text>}
                      </g>
                    ))}
                  </g>
                );
              })}
            </svg>
            {retro.catalogUnknownCountry > 0 && <p className="retro-note">{t(`“Outros países” inclui ${retro.catalogUnknownCountry} famílias de ${retro.year} de empresas ainda sem país cadastrado no Panorama.`, `“Other countries” includes ${retro.catalogUnknownCountry} ${retro.year} families from companies with no country on file yet.`)}</p>}
          </figure>
        )}
        <figure className="retro-panel">
          <figcaption>{t(`Lançamentos curados · ${retro.year}`, `Curated releases · ${retro.year}`)}</figcaption>
          <div className="retro-stack" role="list">
            {ECO_KEYS.map((key, position) => (
              <div key={key} role="listitem" className="retro-stack-seg retro-grow-x" style={{ ...delay(900 + position * 200), width: `${(retro.ecosystems[key] / total) * 100}%`, background: ECO_STYLE[key].color }} aria-label={`${ecoName(key, english)}: ${retro.ecosystems[key]}`}>
                {retro.ecosystems[key] / total > 0.09 && <span>{retro.ecosystems[key]}</span>}
              </div>
            ))}
          </div>
          <ul className="retro-legend">
            {ECO_KEYS.map((key) => <li key={key}><span style={{ background: ECO_STYLE[key].color }} />{ecoName(key, english)} · {retro.ecosystems[key]}</li>)}
          </ul>
          {others.length > 0 && <p className="retro-note"><MapPin size={13} aria-hidden="true" /> {t("Fora de EUA, Canadá e China:", "Beyond the US, Canada and China:")} {others.map((entry) => `${country(entry.country)} ${entry.count}`).join(" · ")}</p>}
        </figure>
      </div>
    </div>
  );
}

// ─── 7. Régua ampliada ───

function AmpliadaScene({ ctx }: { ctx: SceneContext }) {
  const { retro, english, onOpenAmpliada } = ctx;
  const t = tr(english);
  const a = retro.ampliada!;
  const secondaryOnly = a.curated - a.standard;
  /* Três círculos com área proporcional à contagem, apoiados na mesma base:
     o leitor vê a régua "abrir" de dentro para fora. */
  const size = 300;
  const rOf = (value: number) => Math.sqrt(value / a.total) * (size / 2 - 6);
  const rings = [
    { value: a.total, label: t("régua ampliada", "expanded timeline"), cls: "is-outer" },
    { value: a.curated, label: t("curadoria", "curated"), cls: "is-mid" },
    { value: a.standard, label: t("régua padrão", "standard timeline"), cls: "is-inner" },
  ];
  const shown = a.onlyAmpliada.slice(0, 14);
  const country = (name: string) => (english ? COUNTRY_EN[name] || name : name);
  const ecoTotal = Math.max(1, a.extras);
  return (
    <div className="retro-ampliada">
      <div className="retro-split">
        <Head
          kicker={t("O que a régua padrão não mostra", "What the standard timeline leaves out")}
          title={t(<><span className="retro-hot">{a.onlyAmpliada.length}</span> empresas só aparecem quando você liga a régua ampliada.</>, <><span className="retro-hot">{a.onlyAmpliada.length}</span> companies only show up when you turn on the expanded timeline.</>)}
        >
          <p>{t(
            `A régua padrão mostra ${a.standard} lançamentos de ${retro.year} (marcos e ferramentas). A ampliada soma os secundários da curadoria e o catálogo automático da Artificial Analysis: ${a.total} modelos de ${a.companies} empresas.`,
            `The standard timeline shows ${a.standard} releases from ${retro.year} (milestones and tools). The expanded one adds secondary curated releases and the automatic Artificial Analysis catalog: ${a.total} models from ${a.companies} companies.`)}</p>
        </Head>
        <div className="retro-ampliada-figure">
          <svg className="retro-rings" viewBox={`0 0 ${size} ${size}`} role="img" aria-label={rings.map((ring) => `${ring.label}: ${ring.value}`).join(", ")}>
            {rings.map((ring, position) => {
              const r = rOf(ring.value);
              return (
                <g key={ring.cls} className={`retro-ring ${ring.cls} retro-pop`} style={delay(300 + (2 - position) * 450)}>
                  <circle cx={size / 2} cy={size - 4 - r} r={r} />
                  <text x={size / 2} y={size - 4 - 2 * r + (position === 2 ? r : 30)} textAnchor="middle" className="retro-ring-value">{ring.value}</text>
                  <text x={size / 2} y={size - 4 - 2 * r + (position === 2 ? r + 18 : 48)} textAnchor="middle" className="retro-ring-label">{ring.label}</text>
                </g>
              );
            })}
          </svg>
          <div className="retro-ampliada-bars">
            <p className="retro-note">{t("Como se formam os", "How the")} {a.total}{t(":", " add up:")}</p>
            <div className="retro-stack retro-stack--thin" role="list">
              <div role="listitem" className="retro-stack-seg retro-grow-x is-standard" style={{ ...delay(1500), width: `${(a.standard / a.total) * 100}%` }} aria-label={`${t("régua padrão", "standard")}: ${a.standard}`}><span>{a.standard}</span></div>
              <div role="listitem" className="retro-stack-seg retro-grow-x is-secondary" style={{ ...delay(1650), width: `${(secondaryOnly / a.total) * 100}%` }} aria-label={`${t("outros curados", "other curated")}: ${secondaryOnly}`}><span>{secondaryOnly}</span></div>
              <div role="listitem" className="retro-stack-seg retro-grow-x is-catalog" style={{ ...delay(1800), width: `${(a.extras / a.total) * 100}%` }} aria-label={`${t("catálogo da AA", "AA catalog")}: ${a.extras}`}><span>{a.extras}</span></div>
            </div>
            <ul className="retro-legend">
              <li><span className="is-standard" />{t("padrão", "standard")}</li>
              <li><span className="is-secondary" />{t("outros curados (secundários)", "other curated (secondary)")}</li>
              <li><span className="is-catalog" />{t("catálogo da AA", "AA catalog")}</li>
            </ul>
            <p className="retro-note">{t(`Os ${a.extras} do catálogo: `, `The ${a.extras} from the catalog: `)}{ECO_KEYS.map((key) => `${ecoName(key, english)} ${a.extrasByEcosystem[key]}`).join(" · ")}{t(` (${Math.round((a.extrasByEcosystem["ECOSSISTEMA CHINÊS"] / ecoTotal) * 100)}% chineses)`, ` (${Math.round((a.extrasByEcosystem["ECOSSISTEMA CHINÊS"] / ecoTotal) * 100)}% Chinese)`)}</p>
          </div>
        </div>
      </div>
      <ul className="retro-only">
        {shown.map((entry, position) => (
          <li key={entry.company} className="retro-pop" style={delay(2000 + position * 70)}>
            <Mark company={entry.company} color={entry.color} logoPath={entry.logoPath} size={24} />
            <span><strong>{entry.company}</strong>{entry.country && <small>{country(entry.country)}</small>}</span>
          </li>
        ))}
        {a.onlyAmpliada.length > shown.length && <li className="retro-only-more retro-pop" style={delay(2000 + shown.length * 70)}>+{a.onlyAmpliada.length - shown.length}</li>}
      </ul>
      <button type="button" className="retro-cta retro-in" style={delay(2400)} onClick={() => onOpenAmpliada(retro.year)}>
        {t(`Explorar os ${a.total} na linha do tempo`, `Explore all ${a.total} on the timeline`)} <ArrowRight size={16} aria-hidden="true" />
      </button>
    </div>
  );
}

// ─── 8. Tipos ───

const KIND_ORDER = ["linguagem", "imagem", "audio", "video", "ferramenta", "outros"];
const KIND_STYLE: Record<string, { color: string; icon: typeof ImageIcon }> = {
  linguagem: { color: "#2e6b58", icon: MessageSquareText },
  imagem: { color: "#d56b47", icon: ImageIcon },
  audio: { color: "#1d3f5f", icon: AudioLines },
  video: { color: "#c9a227", icon: Clapperboard },
  ferramenta: { color: "#7aa893", icon: Wrench },
  outros: { color: "#8a6bb0", icon: FlaskConical },
};

function KindsScene({ ctx }: { ctx: SceneContext }) {
  const { retro, english } = ctx;
  const t = tr(english);
  const kindOf = (launch: RetroLaunch) => launch.kind || "linguagem";
  const cells = [...retro.launches].sort((a, b) => KIND_ORDER.indexOf(kindOf(a)) - KIND_ORDER.indexOf(kindOf(b)) || a.level - b.level || a.date.localeCompare(b.date));
  const ratio = retro.nonLanguageShare > 0 ? Math.max(2, Math.round(1 / retro.nonLanguageShare)) : 0;
  const spread = Math.min(1600, cells.length * 9);
  const kinds = [...retro.kinds].sort((a, b) => KIND_ORDER.indexOf(a.kind) - KIND_ORDER.indexOf(b.kind));
  return (
    <div className="retro-split">
      <Head
        kicker={t("Além do texto", "Beyond text")}
        title={ratio
          ? t(<>1 em cada <span className="retro-hot">{ratio}</span> lançamentos não foi um modelo de linguagem.</>, <>1 in every <span className="retro-hot">{ratio}</span> releases was not a language model.</>)
          : t(<>Todos os lançamentos foram de linguagem.</>, <>Every release was a language model.</>)}
      >
        {retro.nonLanguageCount > 0 && <p>{t(
          `Imagem, voz, vídeo, ciência e ferramentas somaram ${retro.nonLanguageCount}. Desses, ${retro.nonLanguageSecondary} entraram pelo nível secundário: é para isso que ele foi criado.`,
          `Image, voice, video, science and tools added up to ${retro.nonLanguageCount}. Of those, ${retro.nonLanguageSecondary} came in through the secondary level, which is what it was created for.`)}</p>}
      </Head>
      <div className="retro-kinds">
        <div className="retro-waffle" aria-hidden="true">
          {cells.map((launch, position) => (
            <span key={launch.id} className={`retro-pop${launch.level === 2 ? " is-secondary" : ""}${kindOf(launch) !== "linguagem" ? " is-other" : ""}`} title={`${launch.model} · ${kindLabel(kindOf(launch), english)}`} style={{ ...delay(300 + (position / cells.length) * spread), backgroundColor: KIND_STYLE[kindOf(launch)]?.color }} />
          ))}
        </div>
        <ul className="retro-kind-list">
          {kinds.map((entry, position) => {
            const style = KIND_STYLE[entry.kind] || KIND_STYLE.outros;
            const Icon = style.icon;
            return (
              <li key={entry.kind} className="retro-in" style={delay(500 + spread + position * 110)}>
                <span className="retro-kind-icon" style={{ background: style.color }}><Icon size={16} aria-hidden="true" /></span>
                <strong>{entry.count}</strong> {kindLabel(entry.kind, english).toLowerCase()}
              </li>
            );
          })}
        </ul>
        <p className="retro-note retro-in" style={delay(700 + spread)}><span className="retro-swatch retro-swatch--dot" aria-hidden="true" /> {t("quadrado com ponto = lançamento secundário", "square with a dot = secondary release")}</p>
      </div>
    </div>
  );
}

// ─── 9. Momentos ───

function MomentsScene({ ctx }: { ctx: SceneContext }) {
  const { retro, english } = ctx;
  const t = tr(english);
  const list = retro.highlights;
  /* Dois momentos a menos de ~9 dias um do outro: o segundo sobe um degrau. */
  const raised = list.map(() => false);
  list.forEach((entry, position) => {
    if (position && dayOfYear(entry.launch.date) - dayOfYear(list[position - 1].launch.date) < 9 && !raised[position - 1]) raised[position] = true;
  });
  const shares = retro.agentShare.filter((entry) => entry.total > 0);
  const current = shares.find((entry) => entry.year === retro.year);
  const pct = (entry: { count: number; total: number }) => Math.round((entry.count / entry.total) * 100);
  const earlier = shares.filter((entry) => entry.year < retro.year).reverse();
  const currentPct = current ? pct(current) : 0;
  const lead = currentPct >= 45 && currentPct <= 55 ? t("Metade", "Half") : `${currentPct}%`;
  return (
    <div className="retro-split retro-moments-wrap">
      <Head kicker={t("Pontos altos", "Highlights")} title={t(`Momentos que marcaram ${retro.year}`, `Moments that defined ${retro.year}`)}>
        {current && current.count > 0 && <p>{t(
          `${lead} dos marcos de ${retro.year} falam em agentes no texto da curadoria${earlier.length ? `; eram ${earlier.map((entry) => `${pct(entry)}% em ${entry.year}`).join(" e ")}` : ""}.`,
          `${lead} of ${retro.year}'s milestones mention agents in the curators' notes${earlier.length ? `, up from ${earlier.map((entry) => `${pct(entry)}% in ${entry.year}`).join(" and ")}` : ""}.`)}</p>}
      </Head>
      <div className="retro-moments-axis" aria-hidden="true">
        <span className="retro-moments-line retro-grow-x" style={delay(300)} />
        {Array.from({ length: 12 }, (_, month) => <span key={month} className="retro-moments-tick" style={{ left: `${(month / 12) * 100}%` }}>{(english ? MONTH_SHORT_EN : MONTH_SHORT_PT)[month].replace(".", "")}</span>)}
        {list.map((entry, position) => (
          <span key={entry.launch.id} className={`retro-moments-dot retro-pop${raised[position] ? " is-raised" : ""}`} style={{ left: `${(dayOfYear(entry.launch.date) / 365) * 100}%`, background: entry.launch.color, ...delay(500 + position * 160) }}>{position + 1}</span>
        ))}
      </div>
      <ol className="retro-moments">
        {list.map((entry, position) => (
          <li key={entry.launch.id} className="retro-rise" style={delay(600 + position * 160)}>
            <span className="retro-moment-n" style={{ background: entry.launch.color }}>{position + 1}</span>
            <Mark company={entry.launch.company} color={entry.launch.color} logoPath={entry.launch.logoPath} size={34} />
            <div>
              <small>{shortDate(entry.launch.date, english)} · {entry.launch.company}</small>
              <strong>{entry.launch.model}</strong>
              {(english ? entry.en : entry.pt) && <p>{english ? entry.en : entry.pt}</p>}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

// ─── 10. Recorde e preço (clímax) ───

function RecordScene({ ctx }: { ctx: SceneContext }) {
  const { retro, english, reduced, benchmarks } = ctx;
  const t = tr(english);
  const records = retro.records;
  const best = records[records.length - 1];
  const width = 640, height = 300, padL = 34, padR = 20, padT = 24, padB = 30;
  const top = Math.max(70, Math.ceil((best.score + 6) / 10) * 10);
  const x = (iso: string) => padL + (dayOfYear(iso) / 365) * (width - padL - padR);
  const y = (score: number) => height - padB - (score / top) * (height - padT - padB);
  const endX = x(retro.cutoff);
  let path = `M${x(records[0].date)},${y(records[0].score)}`;
  records.slice(1).forEach((record) => { path += ` H${x(record.date)} V${y(record.score)}`; });
  path += ` H${endX}`;
  const startX = x(records[0].date);
  const draw = 2600;
  const at = (iso: string) => 300 + ((x(iso) - startX) / Math.max(1, endX - startX)) * draw;
  const finish = at(best.date) + 300;
  /* Placar à esquerda do ponto quando o próximo recorde está colado nele. */
  const crowded = records.map((record, index) => index < records.length - 1 && x(records[index + 1].date) - x(record.date) < 34);
  /* Mesma nota, preço diferente: no top do índice com preço, o par de mesma
     nota (arredondada) com a maior diferença de preço. */
  const priced = (benchmarks?.benchmarks.find((bench) => bench.key === "artificial_analysis_intelligence_index")?.top || [])
    .filter((entry) => entry.pricePerMillion !== null && entry.pricePerMillion > 0 && (!entry.releaseDate || entry.releaseDate.startsWith(String(retro.year))));
  let pair: { cheap: typeof priced[number]; dear: typeof priced[number]; ratio: number } | null = null;
  for (let i = 0; i < priced.length; i += 1) {
    for (let j = i + 1; j < priced.length; j += 1) {
      if (Math.round(priced[i].score) !== Math.round(priced[j].score)) continue;
      const [cheap, dear] = priced[i].pricePerMillion! <= priced[j].pricePerMillion! ? [priced[i], priced[j]] : [priced[j], priced[i]];
      const ratio = dear.pricePerMillion! / cheap.pricePerMillion!;
      if (ratio < 1.5) continue;
      if (!pair || cheap.score > pair.cheap.score || (cheap.score === pair.cheap.score && ratio > pair.ratio)) pair = { cheap, dear, ratio };
    }
  }
  const ratioText = pair ? number(Math.round(pair.ratio * 10) / 10, english) : "";
  return (
    <div className="retro-record">
      <Head
        kicker={t("A corrida pelo topo", "The race to the top")}
        title={t(<>O recorde do índice foi batido <span className="retro-hot">{records.length - 1}</span> vezes, por {retro.recordCompanies} empresas.</>,
          <>The index record was broken <span className="retro-hot">{records.length - 1}</span> times, by {retro.recordCompanies} companies.</>)}
      >
        <p>{t(`Contando os modelos de ${retro.year} que a Artificial Analysis avaliou na versão atual do seu índice de inteligência. Cada logo é um novo recordista.`, `Counting the ${retro.year} models Artificial Analysis evaluated on the current version of its intelligence index. Each logo is a new record holder.`)}</p>
      </Head>
      <div className="retro-record-body">
        <svg className="retro-stairs" viewBox={`0 0 ${width} ${height}`} role="img" aria-label={records.map((record) => `${shortDate(record.date, english)}: ${record.model} (${record.company}), ${record.score}`).join("; ")}>
          {[0, 20, 40, 60].filter((value) => value <= top).map((value) => (
            <g key={value}>
              <line x1={padL} x2={width - padR} y1={y(value)} y2={y(value)} className="retro-grid" />
              <text x={padL - 8} y={y(value) + 4} textAnchor="end" className="retro-axis-label">{value}</text>
            </g>
          ))}
          {Array.from({ length: 12 }, (_, month) => {
            const iso = `${retro.year}-${String(month + 1).padStart(2, "0")}-01`;
            return <text key={month} x={x(iso) + 3} y={height - 8} className="retro-axis-label">{english ? MONTH_SHORT_EN[month].charAt(0) : MONTH_INITIALS_PT[month]}</text>;
          })}
          <path d={`${path} V${height - padB} H${startX} Z`} className="retro-stairs-fill retro-in" style={delay(draw)} />
          <path d={path} pathLength={1} className="retro-draw retro-stairs-line" style={{ ...delay(300), ["--len" as string]: `${draw}ms` }} />
          {records.map((record, index) => (
            <g key={`${record.date}-${record.model}`} className="retro-pop" style={delay(at(record.date))} transform={`translate(${x(record.date)}, ${y(record.score)})`}>
              <circle r={index === records.length - 1 ? 13 : 10} fill={record.color} className="retro-stairs-dot" />
              {record.logoPath && <g transform={`translate(${-(index === records.length - 1 ? 8 : 6)}, ${-(index === records.length - 1 ? 8 : 6)}) scale(${(index === records.length - 1 ? 16 : 12) / 24})`} fill="#fff" dangerouslySetInnerHTML={{ __html: record.logoPath }} />}
              <text x={crowded[index] ? -15 : 0} y={crowded[index] ? 5 : -17} textAnchor={crowded[index] ? "end" : "middle"} className={`retro-stairs-score${index === records.length - 1 ? " is-hot" : ""}`}>{record.score}</text>
              <title>{`${record.model} · ${record.company} · ${shortDate(record.date, english)} · ${record.score}`}</title>
            </g>
          ))}
        </svg>
        <div className="retro-champion">
          <div className="retro-champion-card retro-pop" style={delay(finish)}>
            {!reduced && <span className="retro-burst" aria-hidden="true">{Array.from({ length: 16 }, (_, k) => <i key={k} style={{ ["--a" as string]: `${k * 22.5}deg`, ["--c" as string]: ["#d56b47", "#cbe6d9", "#f2c14e", "#9cc0e6"][k % 4] }} />)}</span>}
            <Mark company={best.company} color={best.color} logoPath={best.logoPath} size={44} />
            <strong className="retro-champion-score"><Count value={best.score} reduced={reduced} duration={700} wait={finish} english={english} /></strong>
            <span>{best.model}</span>
            <small>{t(`maior nota · lançado em ${shortDate(best.date, false)}`, `highest score · released ${shortDate(best.date, true)}`)}</small>
          </div>
          {pair && (
            <div className="retro-price retro-in" style={delay(finish + 500)}>
              <p>{t(<>Mesma nota, <strong>{ratioText}× o preço</strong></>, <>Same score, <strong>{ratioText}× the price</strong></>)}</p>
              {[pair.cheap, pair.dear].map((entry, position) => (
                <div key={`${entry.model}-${entry.variant}`} className={`retro-price-row${position === 0 ? " is-cheap" : ""}`}>
                  <span className="retro-price-name">{entry.model} <b>{number(Math.round(entry.score), english)}</b></span>
                  <span className="retro-price-bar"><span className="retro-grow-x" style={{ ...delay(finish + 700 + position * 200), width: `${(entry.pricePerMillion! / pair!.dear.pricePerMillion!) * 100}%` }} /></span>
                  <small>US$ {number(entry.pricePerMillion!, english)}</small>
                </div>
              ))}
              <small className="retro-price-note">{t("Preço combinado por milhão de tokens, segundo a Artificial Analysis.", "Blended price per million tokens, per Artificial Analysis.")}</small>
            </div>
          )}
        </div>
      </div>
      <p className="retro-foot">{t("Intelligence Index da Artificial Analysis, na versão atual. A data é a do lançamento; modelos do início do ano quase não foram avaliados nesta versão.", "Artificial Analysis Intelligence Index, current version. Dates are release dates; models from early in the year were barely evaluated in this version.")}</p>
    </div>
  );
}

// ─── 11. Cartão para baixar ───

function CardScene({ ctx }: { ctx: SceneContext }) {
  const { retro, english, onLocate } = ctx;
  const t = tr(english);
  const best = retro.records[retro.records.length - 1];
  const defaultPick = (best && retro.launches.find((launch) => launch.company === best.company && launch.model === best.model)) || retro.highlights[retro.highlights.length - 1]?.launch || retro.milestones[retro.milestones.length - 1] || retro.launches[0];
  const [pickId, setPickId] = useState(defaultPick?.id || "");
  const pick = retro.launches.find((launch) => launch.id === pickId) || defaultPick;
  const [busy, setBusy] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const canShare = typeof navigator !== "undefined" && "canShare" in navigator;
  const monthMax = Math.max(1, ...retro.months);

  const save = async (mode: "download" | "share") => {
    if (!canvasRef.current || !pick) return;
    setBusy(true);
    try {
      const blob = await drawShareCard(canvasRef.current, { retro, pick, english, owl: assetUrl("brand/observatorio-coruja.svg") });
      const name = english ? `ai-${retro.year}-in-review.png` : `retrospectiva-ia-${retro.year}.png`;
      const file = new File([blob], name, { type: "image/png" });
      if (mode === "share" && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: t(`Retrospectiva ${retro.year} · Panorama da IA`, `${retro.year} in review · AI Landscape`) }).catch(() => undefined);
      } else {
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = name;
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 4_000);
      }
      trackEvent(english ? "panorama_retro_card_en" : "panorama_retro_card", { event_category: "retrospective", event_label: `${mode}:${pick.company}:${pick.model}` });
    } finally {
      setBusy(false);
    }
  };

  const byCompany = retro.companies.map((company) => ({ company: company.company, models: retro.launches.filter((launch) => launch.company === company.company) }));
  return (
    <div className="retro-card-scene">
      <div>
        <Head kicker={t("Para levar", "To take with you")} title={t(`Qual lançamento marcou o seu ${retro.year}?`, `Which release defined your ${retro.year}?`)}>
          <p>{t("Escolha um: ele vai para o alto do cartão, que você baixa como imagem.", "Pick one: it goes to the top of the card, which you can download as an image.")}</p>
        </Head>
        <label className="retro-select retro-in" style={delay(300)}>
          <span>{t("Meu lançamento do ano", "My release of the year")}</span>
          <select value={pick?.id} onChange={(event) => setPickId(event.target.value)}>
            {byCompany.map((group) => (
              <optgroup key={group.company} label={group.company}>
                {group.models.map((launch) => <option key={launch.id} value={launch.id}>{launch.model} · {shortDate(launch.date, english)}</option>)}
              </optgroup>
            ))}
          </select>
        </label>
        <div className="retro-actions retro-in" style={delay(450)}>
          <button type="button" className="retro-primary" onClick={() => save("download")} disabled={busy}>
            {busy ? <LoaderCircle size={16} className="retro-spin" aria-hidden="true" /> : <Download size={16} aria-hidden="true" />} {t("Baixar o cartão", "Download the card")}
          </button>
          {canShare && (
            <button type="button" onClick={() => save("share")} disabled={busy}><Share2 size={16} aria-hidden="true" /> {t("Compartilhar", "Share")}</button>
          )}
          {pick && <button type="button" onClick={() => onLocate(pick)}>{t("Ver na linha do tempo", "See it on the timeline")}</button>}
        </div>
      </div>
      <div className="retro-poster retro-flip" aria-label={t("Prévia do cartão", "Card preview")} role="img">
        <div className="retro-poster-top">
          <img src={assetUrl("brand/observatorio-coruja.svg")} alt="" className="retro-poster-owl" />
          <span>{t("Retrospectiva", "The year in AI")} <strong>{retro.year}</strong></span>
        </div>
        {pick && (
          <div className="retro-poster-pick" key={pick.id}>
            <small>{t("O lançamento que marcou meu ano", "The release that defined my year")}</small>
            <div>
              <Mark company={pick.company} color={pick.color} logoPath={pick.logoPath} size={40} />
              <strong>{pick.model}</strong>
            </div>
            <span>{pick.company} · {shortDate(pick.date, english)}</span>
          </div>
        )}
        <div className="retro-poster-months" aria-hidden="true">
          {retro.months.map((value, month) => <span key={month} className={month === (pick ? Number(pick.date.slice(5, 7)) - 1 : retro.busiestMonth) ? "is-hot" : ""} style={{ height: `${(value / monthMax) * 100}%` }} />)}
        </div>
        <dl>
          <div><dt>{t("lançamentos", "releases")}</dt><dd>{retro.total}</dd></div>
          <div><dt>{t("empresas", "companies")}</dt><dd>{retro.companyCount}</dd></div>
          {retro.ampliada && <div><dt>{t("na régua ampliada", "on the expanded timeline")}</dt><dd>{retro.ampliada.total}</dd></div>}
          {best && <div><dt>{t("maior nota do índice", "top index score")}</dt><dd>{best.score}</dd></div>}
        </dl>
        <p className="retro-poster-foot">{t("Observatório UFG-IA · Panorama da IA generativa", "UFG-AI Observatory · Generative AI Landscape")}</p>
      </div>
      <canvas ref={canvasRef} hidden />
    </div>
  );
}

// ─── 12. Créditos (opcionais, no fim) ───

function CreditsScene({ ctx }: { ctx: SceneContext }) {
  const { retro, english, reduced } = ctx;
  const t = tr(english);
  const [paused, setPaused] = useState(false);
  const groups = retro.companies.map((company) => ({ company, models: retro.launches.filter((launch) => launch.company === company.company) }));
  const lines = groups.reduce((sum, group) => sum + group.models.length + 2, 0);
  const duration = Math.max(24, Math.round(lines * 0.24));
  return (
    <div className="retro-credits-wrap">
      <Head kicker={t("Créditos finais", "End credits")} title={t(`O elenco de ${retro.year}: ${retro.total} lançamentos, ${retro.companyCount} empresas`, `The cast of ${retro.year}: ${retro.total} releases, ${retro.companyCount} companies`)} />
      <div className={`retro-credits${reduced ? " is-still" : ""}${paused ? " is-paused" : ""}`} data-retro-keep tabIndex={0} aria-label={t("Lista completa dos lançamentos do ano, por empresa", "Full list of the year's releases, by company")}>
        <div className="retro-credits-roll" style={{ ["--roll" as string]: `${duration}s` }}>
          {groups.map(({ company, models }) => (
            <section key={company.company}>
              <h3><span style={{ background: company.color }} />{company.company}</h3>
              <ul>{models.map((launch) => <li key={launch.id}>{launch.model}<small>{shortDate(launch.date, english)}</small></li>)}</ul>
            </section>
          ))}
          <p className="retro-credits-end">{t("Curadoria LAPIG/UFG · dados da planilha do Panorama e da Artificial Analysis", "Curated by LAPIG/UFG · data from the Panorama spreadsheet and Artificial Analysis")}</p>
        </div>
      </div>
      {!reduced && (
        <button type="button" className="retro-ghost-button" onClick={() => setPaused((value) => !value)}>
          {paused ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />} {paused ? t("Continuar", "Resume") : t("Pausar", "Pause")}
        </button>
      )}
    </div>
  );
}

// ─── Montagem ───

export function buildScenes(ctx: SceneContext): Scene[] {
  const t = tr(ctx.english);
  const { retro, hasCatalog, ready } = ctx;
  const waitingOrHas = hasCatalog || !ready;
  const scenes: Array<Scene | false> = [
    { id: "capa", title: t(`Retrospectiva ${retro.year}`, `${retro.year} in review`), tone: "deep", render: () => <Cover ctx={ctx} /> },
    { id: "anos", title: t("Comparado ao ano anterior", "Compared with last year"), tone: "paper", render: () => <YearsScene ctx={ctx} /> },
    { id: "meses", title: t("O ritmo do ano", "The pace of the year"), tone: "ink", render: () => <MonthsScene ctx={ctx} /> },
    retro.total > 6 && { id: "semana", title: t("Palpite: o dia da semana", "Guess: the weekday"), tone: "night", render: () => <WeekScene ctx={ctx} /> },
    { id: "empresas", title: t("Quem mais lançou", "Who shipped the most"), tone: "deep", render: () => <CompaniesScene ctx={ctx} /> },
    { id: "mundo", title: t("De onde vieram", "Where they came from"), tone: "night", render: () => <WorldScene ctx={ctx} /> },
    waitingOrHas && { id: "ampliada", title: t("A régua ampliada", "The expanded timeline"), tone: "ink", render: () => (retro.ampliada ? <AmpliadaScene ctx={ctx} /> : <Waiting english={ctx.english} />) },
    { id: "tipos", title: t("Além do texto", "Beyond text"), tone: "paper", render: () => <KindsScene ctx={ctx} /> },
    retro.highlights.length > 0 && { id: "momentos", title: t("Pontos altos", "Highlights"), tone: "deep", render: () => <MomentsScene ctx={ctx} /> },
    waitingOrHas && (retro.records.length > 1 || !ready) && { id: "recorde", title: t("A corrida pelo topo", "The race to the top"), tone: "ember", render: () => (retro.records.length > 1 ? <RecordScene ctx={ctx} /> : <Waiting english={ctx.english} />) },
    { id: "cartao", title: t("Seu cartão do ano", "Your card of the year"), tone: "paper", render: () => <CardScene ctx={ctx} /> },
    { id: "creditos", title: t("Créditos finais", "End credits"), tone: "deep", render: () => <CreditsScene ctx={ctx} /> },
  ];
  return scenes.filter(Boolean) as Scene[];
}

function Waiting({ english }: { english: boolean }) {
  return <p className="retro-loading retro-loading--center" role="status"><LoaderCircle size={18} className="retro-spin" aria-hidden="true" /> {english ? "Fetching the Artificial Analysis catalog…" : "Juntando o catálogo da Artificial Analysis…"}</p>;
}
