/* Retrospectiva do ano do Panorama.

   Tela cheia por cima da linha do tempo, em telas, como os Stories: uma ideia
   por tela (telas.tsx), textos em textos.ts. A pessoa avança no próprio ritmo
   (sem avanço automático), por botão, seta do teclado, toque nas laterais ou
   deslizando. Com `prefers-reduced-motion`, cada tela abre já composta.

   Os números são os congelados em public/data/retro-2026-*.json (dados.ts).
   Roteiro e fontes: docs/retrospectiva-2026.md. Este arquivo é carregado sob
   demanda (React.lazy na Timeline), com o CSS junto. */

import { ChevronLeft, ChevronRight, LoaderCircle, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { trackEvent } from "../../analytics";
import type { PanoramaBenchmarks, PanoramaConfig, PanoramaLaunch } from "../../panoramaData";
import { retrospectiveYear, type RetroLaunch } from "../../panoramaRetrospective";
import { carregarRetro, type DadosRetro } from "./dados";
import { TELAS, termoAcabouDeFechar } from "./telas";
import { textos } from "./textos";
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
const INTERACTIVE = "button, a, input, select, textarea, label, summary, details, [data-retro-keep]";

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

export default function Retrospectiva({ english, config, today, onClose, onOpenAmpliada }: RetrospectivaProps) {
  const t = (pt: string, en: string) => (english ? en : pt);
  const tx = textos(english);
  const reduced = useReducedMotion();
  const year = retrospectiveYear(today).year;

  // ─── Dados congelados das telas ───
  const [dados, setDados] = useState<DadosRetro | null>(null);
  const [falhou, setFalhou] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    carregarRetro(controller.signal).then(setDados).catch(() => { if (!controller.signal.aborted) setFalhou(true); });
    return () => controller.abort();
  }, []);

  const scenes = TELAS;
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const current = scenes[Math.min(index, scenes.length - 1)];
  const last = index === scenes.length - 1;
  const titulo = (position: number) => scenes[position].titulo(tx);

  const go = (next: number, how: string) => {
    const target = Math.max(0, Math.min(scenes.length - 1, next));
    if (target === index) return;
    setDirection(target > index ? 1 : -1);
    setIndex(target);
    trackEvent(english ? "panorama_retro_scene_en" : "panorama_retro_scene", { event_category: "retrospective", event_label: `${scenes[target].id}:${how}` });
  };
  const goRef = useRef(go);
  goRef.current = go;

  // A tela nova começa do alto.
  const stageRef = useRef<HTMLElement>(null);
  useEffect(() => { stageRef.current?.scrollTo({ top: 0 }); }, [index]);

  // ─── Teclado, foco preso, página inerte por baixo ───
  const dialogRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") { event.preventDefault(); onClose(); return; }
      const field = (event.target as Element | null)?.closest?.("input, select, textarea");
      if (!field && (event.key === "ArrowRight" || event.key === "PageDown")) { event.preventDefault(); goRef.current(index + 1, "key"); }
      if (!field && (event.key === "ArrowLeft" || event.key === "PageUp")) { event.preventDefault(); goRef.current(index - 1, "key"); }
      if (!field && event.key === "Home") { event.preventDefault(); goRef.current(0, "key"); }
      if (!field && event.key === "End") { event.preventDefault(); goRef.current(scenes.length - 1, "key"); }
      if (event.key === "Tab" && dialogRef.current) {
        const items = [...dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((item) => item.offsetParent !== null);
        if (!items.length) return;
        const first = items[0], lastItem = items[items.length - 1];
        if (event.shiftKey && (document.activeElement === first || !dialogRef.current.contains(document.activeElement))) { event.preventDefault(); lastItem.focus(); }
        else if (!event.shiftKey && (document.activeElement === lastItem || !dialogRef.current.contains(document.activeElement))) { event.preventDefault(); first.focus(); }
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
    if (termoAcabouDeFechar()) return;
    if (window.getSelection()?.toString()) return;
    const box = event.currentTarget.getBoundingClientRect();
    go(index + (event.clientX - box.left < box.width * 0.3 ? -1 : 1), "tap");
  };

  const announce = `${t("Cena", "Scene")} ${index + 1} ${t("de", "of")} ${scenes.length}: ${titulo(index)}`;

  return createPortal(
    <div className="retro-host">
      <div
        ref={dialogRef}
        className={`retro${reduced ? " retro--still" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label={t(`Retrospectiva ${year} do Panorama da IA generativa`, `${year} in review: Global Generative AI Landscape`)}
      >
        <header className="retro-top">
          <nav className="retro-progress" aria-label={t("Cenas da retrospectiva", "Retrospective scenes")}>
            {scenes.map((scene, position) => (
              <button
                key={scene.id}
                type="button"
                className={`retro-seg${position < index ? " is-done" : position === index ? " is-current" : ""}`}
                aria-label={`${position + 1}. ${titulo(position)}`}
                aria-current={position === index ? "step" : undefined}
                onClick={() => go(position, "progress")}
              >
                <span />
              </button>
            ))}
          </nav>
          <div className="retro-top-row">
            <span className="retro-brand">{t("Panorama da IA generativa", "Generative AI Landscape")} · <strong>{t(`Retrospectiva ${year}`, `${year} in review`)}</strong></span>
            <button type="button" className="retro-close" onClick={onClose} aria-label={t("Fechar a retrospectiva", "Close the retrospective")}>
              <X size={20} aria-hidden="true" />
            </button>
          </div>
        </header>

        <p className="sr-only" aria-live="polite">{announce}</p>

        <main ref={stageRef} className="retro-stage" onPointerDown={onPointerDown} onPointerUp={onPointerUp}>
          {dados ? (
            <div key={current.id} className={`retro-tela retro-tela--${direction > 0 ? "fwd" : "back"}`}>
              {current.render({ d: dados, t: tx, en: english, config })}
            </div>
          ) : (
            <p className="retro-wait" role="status">
              {falhou ? t("Não foi possível carregar a retrospectiva. Tente de novo mais tarde.", "The retrospective could not be loaded. Please try again later.")
                : <><LoaderCircle size={22} className="spinning" aria-hidden="true" /><span className="sr-only">{t("Carregando…", "Loading…")}</span></>}
            </p>
          )}
        </main>

        {last && (
          <div className="retro-actions">
            <button type="button" className="retro-action retro-action--primaria" onClick={() => onOpenAmpliada(year)}>
              <span>{tx.fim.linhaDoTempo}</span>
            </button>
          </div>
        )}

        <footer className="retro-bottom">
          <button type="button" className="retro-nav" onClick={() => go(index - 1, "button")} disabled={index === 0} aria-label={t("Cena anterior", "Previous scene")}>
            <ChevronLeft size={20} aria-hidden="true" />
          </button>
          <span className="retro-count" aria-hidden="true">{index + 1} / {scenes.length}</span>
          {!last ? (
            <button type="button" className="retro-nav retro-nav--next" onClick={() => go(index + 1, "button")} data-retro-start={index === 0 ? "" : undefined}>
              <span>{index === 0 ? tx.capa.comecar : t("Próxima", "Next")}</span>
              <ChevronRight size={20} aria-hidden="true" />
            </button>
          ) : (
            <button type="button" className="retro-nav" onClick={() => go(0, "restart")}>
              <span>{tx.fim.rever}</span>
            </button>
          )}
        </footer>
      </div>
    </div>,
    document.body,
  );
}
