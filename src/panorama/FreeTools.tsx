/* Aba "IAs gratuitas" do Panorama. Desde nov/2026 os dados moram no próprio
   Observatório (public/gratuitos/gratuitos.json), conferidos nas páginas
   oficiais, em duas partes: IA no navegador e IA instalada no computador.
   É a página que o curso "Do chat ao agente" usa (âncoras #free-navegador e
   #free-instalada continuam valendo).

   Dez/2026: a página mostra primeiro o que decide a escolha (para quê serve,
   a cota, se treina com as suas conversas e o porém). Os demais fatos e a
   legenda dos limites ficam recolhidos, a um clique. */
import { formatPublicDate } from "../dateLabels";
import { useEffect, useState } from "react";
import { AlertTriangle, AppWindow, CalendarDays, CalendarRange, ChevronDown, Clock3, HelpCircle, Laptop, ShieldAlert, ShieldCheck, ShieldQuestion, Sun, Wifi, type LucideIcon } from "lucide-react";
import { loadPanoramaConfig } from "../panoramaSource";
import { canonicalCompany, emptyPanoramaConfig, type PanoramaConfig } from "../panoramaData";
import { EditorialExternal, EditorialState, useEditorialData } from "./EditorialShared";
import { CompanyMark } from "./CompanyMark";
import { verificationAge } from "../panoramaRefinement";
import { loadFreeGuide, freeText, type Bilingual, type FreeGuideItem, type FreeLimitType, type FreeTraining } from "../freeGuide";

const LIMIT_ICONS: Record<FreeLimitType, LucideIcon> = {
  horas: Clock3, dia: Sun, semana: CalendarDays, mes: CalendarRange, rede: Wifi, aberto: HelpCircle,
};
const SECTION_ICONS: Record<string, LucideIcon> = { navegador: AppWindow, instalada: Laptop };
/* Rótulo curto do seletor no celular, onde o título inteiro quebraria em três linhas. */
const SECTION_SHORT: Record<string, { pt: string; en: string }> = { navegador: { pt: "No navegador", en: "In the browser" }, instalada: { pt: "Instaladas", en: "Installed" } };

/* Uso das conversas para treinar modelos: o que mais pesa para quem vai
   colocar documento de trabalho num chat grátis. O texto completo (com o
   caminho para desligar) fica nos detalhes. */
const TRAINING: Record<FreeTraining, { icon: LucideIcon; tone: "ok" | "warn" | "bad" | "neutral"; pt: string; en: string }> = {
  nao: { icon: ShieldCheck, tone: "ok", pt: "Não treina com suas conversas", en: "Does not train on your chats" },
  avaliacao: { icon: ShieldCheck, tone: "ok", pt: "Só treina com respostas que você avaliar", en: "Trains only on answers you rate" },
  padrao: { icon: ShieldAlert, tone: "warn", pt: "Treina por padrão · dá para desligar", en: "Trains by default · can be turned off" },
  sempre: { icon: ShieldAlert, tone: "bad", pt: "Treina · sem opção no app", en: "Trains · no in-app opt-out" },
  depende: { icon: ShieldQuestion, tone: "neutral", pt: "Depende do modelo escolhido", en: "Depends on the chosen model" },
  incerto: { icon: ShieldQuestion, tone: "neutral", pt: "Regra de treino não publicada", en: "Training rule not published" },
};

const FALLBACK_COLORS = ["#2f6f8f", "#7a4fa3", "#b5562f", "#2f7d5b", "#9a6a12", "#3d5aa8", "#a23e62", "#4b6b2a"];
function toolBrand(company: string, config: PanoramaConfig) {
  const name = canonicalCompany(company, config);
  const logoPath = config.logoPaths[config.logoMap[name]] || config.logoPaths[config.logoMap[company]] || "";
  const known = config.companyColors[name] || config.companyColors[company];
  const hash = [...company].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return { name: company, logoPath, color: known || FALLBACK_COLORS[hash % FALLBACK_COLORS.length] };
}

export function FreeTools({ english = false, referenceDate }: { english?: boolean; referenceDate?: string }) {
  const { data, loading, error, retry } = useEditorialData(loadFreeGuide, english);
  const [config, setConfig] = useState<PanoramaConfig>(emptyPanoramaConfig);
  const [active, setActive] = useState("navegador");
  useEffect(() => {
    let alive = true;
    void loadPanoramaConfig().then((result) => { if (alive) setConfig(result.config); });
    return () => { alive = false; };
  }, []);

  /* Marca no seletor a parte que está na tela (as duas continuam montadas,
     para o leitor comparar e as âncoras do curso funcionarem): vale a última
     seção cujo topo já passou de uma linha a 35% da altura da janela. */
  useEffect(() => {
    if (!data) return;
    // Duas medidas por rolagem: barato o bastante para dispensar throttle.
    const update = () => {
      const line = window.innerHeight * 0.35;
      let current = data.sections[0]?.id || "navegador";
      for (const section of data.sections) {
        const element = document.getElementById(`free-${section.id}`);
        if (element && element.getBoundingClientRect().top <= line) current = section.id;
      }
      setActive(current);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [data]);

  if (loading || error || !data) return <EditorialState loading={loading} error={error} retry={retry} english={english} />;
  const t = (value: Bilingual | undefined) => freeText(value, english);
  const lang = english ? "en" : "pt";
  const age = referenceDate ? verificationAge(data.checked, referenceDate) : null;
  const jump = (id: string) => {
    setActive(id);
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById(`free-${id}`)?.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" });
  };

  const card = (item: FreeGuideItem, index: number) => {
    const brand = toolBrand(item.company, config);
    const Icon = LIMIT_ICONS[item.limitType];
    const type = data.limitTypes.find(l => l.id === item.limitType);
    const training = item.training ? TRAINING[item.training] : null;
    const TrainingIcon = training?.icon;
    const facts: [string, string | undefined][] = [
      [english ? "Files" : "Arquivos", t(item.files)],
      [english ? "Creates" : "Entrega", t(item.creates)],
      [english ? "Systems" : "Sistemas", t(item.systems)],
      [english ? "Account" : "Conta", t(item.account)],
      [english ? "Your chats" : "Suas conversas", t(item.privacy)],
    ];
    return <li key={item.id} className="free2-card" style={{ ["--brand" as string]: brand.color, ["--i" as string]: Math.min(index, 8) }}>
      <header>
        <CompanyMark company={brand.name} color={brand.color} logoPath={brand.logoPath} size={36} />
        <div className="free2-name"><h3>{item.name}</h3><small>{item.company}</small></div>
        <EditorialExternal href={item.url} english={english} label={`free:${item.id}`}><span className="free2-open">{english ? "Open" : "Abrir"}<span className="sr-only"> {item.name}</span></span></EditorialExternal>
      </header>
      <p className="free2-best">{t(item.bestFor)}</p>
      <div className={`free2-quota free2-quota--${item.limitType}`}>
        <span className="free2-type" title={type ? t(type.text) : undefined}><Icon size={13} aria-hidden="true" />{type ? t(type.label) : item.limitType}</span>
        <p><strong>{t(item.model)}</strong> {t(item.quota)}</p>
      </div>
      {training && TrainingIcon && <p className={`free2-training free2-training--${training.tone}`}><TrainingIcon size={14} aria-hidden="true" />{english ? training.en : training.pt}</p>}
      <p className="free2-catch"><AlertTriangle size={14} aria-hidden="true" /><span><b>{english ? "The catch: " : "O porém: "}</b>{t(item.catch)}</span></p>
      <details className="free2-more">
        <summary>{english ? "Details" : "Detalhes"}<ChevronDown size={14} aria-hidden="true" /></summary>
        <dl className="free2-facts">{facts.filter(([, v]) => v).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      </details>
      <footer>
        <span>{english ? "Checked" : "Conferido em"} <time dateTime={item.checked}>{formatPublicDate(item.checked, lang)}</time></span>
        <EditorialExternal href={item.source} english={english} label={`free-source:${item.id}`}>{english ? "Official source" : "Fonte oficial"}</EditorialExternal>
      </footer>
    </li>;
  };

  return <div className="panorama-free free2">
    <div className="free2-top">
      <p className="free2-context">
        {english ? `${data.items.length} tools, checked on the official pages on ` : `${data.items.length} ferramentas, conferidas nas páginas oficiais em `}
        <time dateTime={data.checked}>{formatPublicDate(data.checked, lang)}</time>.
        {age !== null && age > 30 && <strong> {english ? `That was ${age} days ago; free quotas change often.` : `Faz ${age} dias; cotas grátis mudam com frequência.`}</strong>}
      </p>
      <nav className="free2-jump" aria-label={english ? "Sections" : "Partes da página"}>
        {data.sections.map(s => {
          const Icon = SECTION_ICONS[s.id] || AppWindow;
          const n = data.items.filter(i => i.section === s.id).length;
          return <button key={s.id} type="button" aria-current={active === s.id ? "true" : undefined} onClick={() => jump(s.id)}>
            <Icon size={16} aria-hidden="true" />
            <span className="free2-jump-long">{t(s.title)}</span>
            {SECTION_SHORT[s.id] && <span className="free2-jump-short" aria-hidden="true">{english ? SECTION_SHORT[s.id].en : SECTION_SHORT[s.id].pt}</span>}
            <small>{n}</small>
          </button>;
        })}
      </nav>
      <details className="free2-legend">
        <summary>{english ? "How to read the limit badges" : "Como ler os selos de limite"}<ChevronDown size={14} aria-hidden="true" /></summary>
        <div className="free2-legend-body">
          <p>{t(data.limitsIntro)}</p>
          <ul>{data.limitTypes.filter(l => data.items.some(i => i.limitType === l.id)).map(l => {
            const Icon = LIMIT_ICONS[l.id];
            return <li key={l.id} className={`free2-quota--${l.id}`}><span className="free2-type"><Icon size={13} aria-hidden="true" />{t(l.label)}</span><p>{t(l.text)}</p></li>;
          })}</ul>
        </div>
      </details>
    </div>

    {data.sections.map(s => {
      const Icon = SECTION_ICONS[s.id] || AppWindow;
      return <section key={s.id} id={`free-${s.id}`} className={`free2-section free2-section--${s.id}`} aria-labelledby={`free2-${s.id}-title`}>
        <header className="free2-section-head">
          <span className="free2-section-icon"><Icon size={20} aria-hidden="true" /></span>
          <div><h2 id={`free2-${s.id}-title`}>{t(s.title)}</h2><p>{t(s.text)}</p></div>
        </header>
        <ul className="free2-grid">{data.items.filter(i => i.section === s.id).map(card)}</ul>
        {s.leftOut && <details className="free2-left-out">
          <summary>{english ? `Left out, and why (${s.leftOut.length})` : `Ficaram de fora, e por quê (${s.leftOut.length})`}<ChevronDown size={14} aria-hidden="true" /></summary>
          <ul>{s.leftOut.map((l, i) => <li key={i}><b>{l.name}</b>{t(l.why)}</li>)}</ul>
        </details>}
      </section>;
    })}

    <footer className="panorama-provenance"><span>{english ? "Curation by LAPIG/UFG · each card links to the official page it was checked against" : "Curadoria LAPIG/UFG · cada cartão leva à página oficial em que foi conferido"}</span></footer>
  </div>;
}
