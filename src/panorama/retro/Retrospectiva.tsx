/* Retrospectiva do ano do Panorama ("Wrapped" da IA generativa).

   Tela cheia por cima da linha do tempo, em cenas, como os Stories: a pessoa
   avança no próprio ritmo (sem avanço automático), por botão, seta do teclado,
   toque nas laterais ou deslizando. Cada cena monta de novo ao entrar, então
   as animações recomeçam; com `prefers-reduced-motion`, todas abrem já na
   composição final.

   Os números saem de panoramaRetrospective.ts, calculados a cada abertura dos
   dados vivos (planilha + catálogo da AA). Este arquivo é carregado sob
   demanda (React.lazy na Timeline), com o CSS junto. */

import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { trackEvent } from "../../analytics";
import {
  canonicalCompany,
  catalogWithoutCurated,
  companyColor,
  companyCountry,
  companyEcosystem,
  type PanoramaBenchmarks,
  type PanoramaCatalogModel,
  type PanoramaConfig,
  type PanoramaLaunch,
} from "../../panoramaData";
import { loadPanoramaCatalog } from "../../panoramaSource";
import { buildRetrospective, type RetroCatalogModel, type RetroLaunch } from "../../panoramaRetrospective";
import { buildScenes, type SceneContext } from "./cenas";
import "./retro.css";

export type RetrospectivaProps = {
  english: boolean;
  launches: PanoramaLaunch[];
  config: PanoramaConfig;
  benchmarks: PanoramaBenchmarks | null;
  today: string;
  onClose: () => void;
  onLocate: (launch: RetroLaunch) => void;
  /* "Explorar na linha do tempo": liga a régua ampliada no ano da retrospectiva. */
  onOpenAmpliada: (year: number) => void;
};

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
const INTERACTIVE = "button, a, input, select, textarea, label, [data-retro-keep]";

function logoOf(company: string, config: PanoramaConfig) {
  return config.logoPaths[config.logoMap[company]] || "";
}

export function useReducedMotion() {
  const [reduced, setReduced] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const changed = () => setReduced(query.matches);
    query.addEventListener("change", changed);
    return () => query.removeEventListener("change", changed);
  }, []);
  return reduced;
}

export default function Retrospectiva({ english, launches, config, benchmarks, today, onClose, onLocate, onOpenAmpliada }: RetrospectivaProps) {
  const t = (pt: string, en: string) => (english ? en : pt);
  const reduced = useReducedMotion();

  // ─── Catálogo da AA: baixado só quando a retrospectiva abre ───
  const [catalog, setCatalog] = useState<PanoramaCatalogModel[] | null>(null);
  const [catalogFailed, setCatalogFailed] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    loadPanoramaCatalog(controller.signal)
      .then((models) => setCatalog(models))
      .catch(() => { if (!controller.signal.aborted) setCatalogFailed(true); });
    return () => controller.abort();
  }, []);
  const ready = Boolean(catalog) || catalogFailed;

  const retro = useMemo(() => {
    const retroLaunches: RetroLaunch[] = launches.map((launch) => {
      const company = canonicalCompany(launch.company, config);
      return {
        id: `${launch.date}|${launch.company}|${launch.model}`,
        date: launch.date,
        company,
        model: launch.model,
        impact: launch.impact,
        level: launch.level,
        kind: launch.kind,
        ecosystem: companyEcosystem(launch.company, config, launch.sheetGroup),
        country: companyCountry(company, config),
        color: companyColor(company, config),
        logoPath: logoOf(company, config),
      };
    });
    const toRetro = (model: PanoramaCatalogModel): RetroCatalogModel => ({
      date: model.date,
      company: model.company,
      model: model.model,
      score: model.score,
      ecosystem: companyEcosystem(model.company, config),
      color: companyColor(model.company, config),
      logoPath: logoOf(model.company, config),
      country: companyCountry(model.company, config),
    });
    const retroCatalog = (catalog || []).map(toRetro);
    const extras = catalog ? catalogWithoutCurated(catalog, launches, config).map(toRetro) : undefined;
    return buildRetrospective(retroLaunches, retroCatalog, today, { ampliadaExtras: extras });
  }, [launches, config, catalog, today]);

  const context: SceneContext = { retro, english, reduced, benchmarks, hasCatalog: Boolean(catalog?.length), ready, onLocate, onClose, onOpenAmpliada };
  const scenes = useMemo(() => buildScenes(context), [retro, english, reduced, benchmarks, catalog, ready]); // eslint-disable-line react-hooks/exhaustive-deps
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const current = scenes[Math.min(index, scenes.length - 1)];

  const go = (next: number, how: string) => {
    const target = Math.max(0, Math.min(scenes.length - 1, next));
    if (target === index) return;
    setDirection(target > index ? 1 : -1);
    setIndex(target);
    trackEvent(english ? "panorama_retro_scene_en" : "panorama_retro_scene", { event_category: "retrospective", event_label: `${scenes[target].id}:${how}` });
  };
  const goRef = useRef(go);
  goRef.current = go;
  /* Cada cena abre do topo: o palco rola por dentro e guardaria a posição da anterior. */
  const stageRef = useRef<HTMLElement>(null);
  useEffect(() => { stageRef.current?.scrollTo({ top: 0 }); }, [index]);

  // ─── Teclado, foco preso, página inerte por baixo ───
  const dialogRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") { event.preventDefault(); onClose(); return; }
      const field = (event.target as Element | null)?.closest("input, select, textarea");
      if (!field && (event.key === "ArrowRight" || event.key === "PageDown")) { event.preventDefault(); goRef.current(index + 1, "key"); }
      if (!field && (event.key === "ArrowLeft" || event.key === "PageUp")) { event.preventDefault(); goRef.current(index - 1, "key"); }
      if (!field && event.key === "Home") { event.preventDefault(); goRef.current(0, "key"); }
      if (!field && event.key === "End") { event.preventDefault(); goRef.current(scenes.length - 1, "key"); }
      if (event.key === "Tab" && dialogRef.current) {
        const items = [...dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((item) => item.offsetParent !== null);
        if (!items.length) return;
        const first = items[0], last = items[items.length - 1];
        if (event.shiftKey && (document.activeElement === first || !dialogRef.current.contains(document.activeElement))) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && (document.activeElement === last || !dialogRef.current.contains(document.activeElement))) { event.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [index, scenes.length, onClose]);

  useEffect(() => {
    const trigger = document.activeElement as HTMLElement | null;
    const host = dialogRef.current?.parentElement;
    const inerted: Element[] = [];
    for (const child of document.body.children) {
      if (child !== host && !child.hasAttribute("inert") && child.tagName !== "SCRIPT") { child.setAttribute("inert", ""); inerted.push(child); }
    }
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialogRef.current?.querySelector<HTMLElement>("[data-retro-start]")?.focus();
    return () => {
      inerted.forEach((element) => element.removeAttribute("inert"));
      document.body.style.overflow = overflow;
      requestAnimationFrame(() => { if (trigger && trigger.isConnected) trigger.focus(); });
    };
  }, []);

  // ─── Toque: laterais avançam/voltam; deslizar troca de cena ───
  const pointer = useRef<{ x: number; y: number; time: number } | null>(null);
  const onPointerDown = (event: React.PointerEvent) => {
    if (event.button !== 0) return;
    pointer.current = { x: event.clientX, y: event.clientY, time: Date.now() };
  };
  const onPointerUp = (event: React.PointerEvent) => {
    const start = pointer.current;
    pointer.current = null;
    if (!start) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.4) { go(index + (dx < 0 ? 1 : -1), "swipe"); return; }
    if (Math.abs(dx) > 8 || Math.abs(dy) > 8 || Date.now() - start.time > 450) return;
    if ((event.target as Element).closest(INTERACTIVE)) return;
    if (window.getSelection()?.toString()) return;
    const box = event.currentTarget.getBoundingClientRect();
    go(index + (event.clientX - box.left < box.width * 0.3 ? -1 : 1), "tap");
  };

  const announce = `${t("Cena", "Scene")} ${index + 1} ${t("de", "of")} ${scenes.length}: ${current.title}`;

  return createPortal(
    <div className="retro-host">
      <div
        ref={dialogRef}
        className={`retro retro--${current.tone}${reduced ? " retro--still" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label={t(`Retrospectiva ${retro.year} do Panorama da IA generativa`, `${retro.year} in review: Global Generative AI Landscape`)}
      >
        <div className="retro-sky" aria-hidden="true" />
        <header className="retro-top">
          <nav className="retro-progress" aria-label={t("Cenas da retrospectiva", "Retrospective scenes")}>
            {scenes.map((scene, position) => (
              <button
                key={scene.id}
                type="button"
                className={`retro-seg${position < index ? " is-done" : position === index ? " is-current" : ""}`}
                aria-label={`${position + 1}. ${scene.title}`}
                aria-current={position === index ? "step" : undefined}
                onClick={() => go(position, "progress")}
              >
                <span />
              </button>
            ))}
          </nav>
          <div className="retro-top-row">
            <span className="retro-brand">{t("Panorama da IA generativa", "Generative AI Landscape")} · <strong>{t(`Retrospectiva ${retro.year}`, `${retro.year} in review`)}</strong></span>
            <button type="button" className="retro-close" onClick={onClose} aria-label={t("Fechar a retrospectiva", "Close the retrospective")}>
              <X size={20} aria-hidden="true" />
            </button>
          </div>
        </header>

        <p className="sr-only" aria-live="polite">{announce}</p>

        <main ref={stageRef} className="retro-stage" onPointerDown={onPointerDown} onPointerUp={onPointerUp}>
          <SceneFrame key={current.id} direction={direction}>{current.render()}</SceneFrame>
        </main>

        <footer className="retro-bottom">
          <button type="button" className="retro-nav" onClick={() => go(index - 1, "button")} disabled={index === 0} aria-label={t("Cena anterior", "Previous scene")}>
            <ChevronLeft size={20} aria-hidden="true" />
          </button>
          <span className="retro-count" aria-hidden="true">{index + 1} / {scenes.length}</span>
          {index < scenes.length - 1 ? (
            <button type="button" className="retro-nav retro-nav--next" onClick={() => go(index + 1, "button")} data-retro-start={index === 0 ? "" : undefined}>
              <span>{index === 0 ? t("Começar", "Start") : t("Próxima", "Next")}</span>
              <ChevronRight size={20} aria-hidden="true" />
            </button>
          ) : (
            <button type="button" className="retro-nav retro-nav--next" onClick={() => go(0, "restart")}>
              <span>{t("Rever do início", "Watch again")}</span>
            </button>
          )}
        </footer>
      </div>
    </div>,
    document.body,
  );
}

function SceneFrame({ direction, children }: { direction: 1 | -1; children: ReactNode }) {
  return <div className={`retro-scene retro-scene--${direction > 0 ? "fwd" : "back"}`}>{children}</div>;
}
