/* Retrospectiva do ano do Panorama.

   Tela cheia por cima da linha do tempo, em cenas, como os Stories. As cenas
   são as mesmas do vídeo para stories (src/retroVideo): cada uma toca a sua
   animação ao entrar e para no quadro final; a pessoa avança no próprio ritmo
   (sem avanço automático), por botão, seta do teclado, toque nas laterais ou
   deslizando. Com `prefers-reduced-motion`, cada cena abre já no quadro final.

   Os números são os congelados do vídeo (public/data/retro-2026-*.json), para o
   site e o vídeo dizerem a mesma coisa. Roteiro e fontes:
   docs/retrospectiva-2026.md. Este arquivo é carregado sob demanda (React.lazy
   na Timeline), com o CSS junto. */

import { ChevronLeft, ChevronRight, Download, LoaderCircle, X } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { trackEvent } from "../../analytics";
import type { PanoramaBenchmarks, PanoramaConfig, PanoramaLaunch } from "../../panoramaData";
import { retrospectiveYear, type RetroLaunch } from "../../panoramaRetrospective";
import { CENAS, type Dados, type Opcoes } from "../../retroVideo/cenas";
import { Quadro, SAIDA_MS, carregarDados } from "../../retroVideo/quadro";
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

/* Tamanho do quadro no site (o vídeo tem 1920 de altura; aqui saem as faixas do Instagram). */
const LARGURA = 1080;
const ALTURA = 1540;
const VIDEO = import.meta.env.BASE_URL + "retro/retrospectiva-2026.mp4";

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
const INTERACTIVE = "button, a, input, select, textarea, label, [data-retro-keep]";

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

export default function Retrospectiva({ english, today, onClose, onOpenAmpliada }: RetrospectivaProps) {
  const t = (pt: string, en: string) => (english ? en : pt);
  const reduced = useReducedMotion();
  const year = retrospectiveYear(today).year;
  const opcoes: Opcoes = { en: english, site: true };

  // ─── Dados congelados das cenas ───
  const [dados, setDados] = useState<Dados | null>(null);
  const [falhou, setFalhou] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    carregarDados(controller.signal).then(setDados).catch(() => { if (!controller.signal.aborted) setFalhou(true); });
    return () => controller.abort();
  }, []);

  const scenes = CENAS;
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const current = scenes[Math.min(index, scenes.length - 1)];
  const last = index === scenes.length - 1;
  const titulo = (position: number) => scenes[position].titulo[english ? 1 : 0];

  // ─── Relógio da cena: toca do zero ao quadro final e para ali ───
  // O tempo guardado diz de que cena é: ao trocar, a cena nova já desenha o instante zero, sem
  // passar um quadro pelo tempo da anterior.
  const fim = current.dur - SAIDA_MS - 1;
  const [relogio, setRelogio] = useState({ cena: index, t: 0 });
  const local = reduced ? fim : relogio.cena === index ? relogio.t : 0;
  useEffect(() => {
    if (reduced || !dados) return;
    let id = 0;
    const zero = performance.now();
    const tique = (agora: number) => {
      const decorrido = Math.min(fim, agora - zero);
      setRelogio({ cena: index, t: decorrido });
      if (decorrido < fim) id = requestAnimationFrame(tique);
    };
    id = requestAnimationFrame(tique);
    return () => cancelAnimationFrame(id);
  }, [index, reduced, dados, fim]);

  const go = (next: number, how: string) => {
    const target = Math.max(0, Math.min(scenes.length - 1, next));
    if (target === index) return;
    setDirection(target > index ? 1 : -1);
    setIndex(target);
    trackEvent(english ? "panorama_retro_scene_en" : "panorama_retro_scene", { event_category: "retrospective", event_label: `${scenes[target].id}:${how}` });
  };
  const goRef = useRef(go);
  goRef.current = go;

  // ─── O quadro de 1080 px encolhe para caber no palco ───
  const stageRef = useRef<HTMLElement>(null);
  const [escala, setEscala] = useState(0);
  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const medir = () => {
      const estilo = getComputedStyle(stage);
      const largura = stage.clientWidth - parseFloat(estilo.paddingLeft) - parseFloat(estilo.paddingRight);
      const altura = stage.clientHeight - parseFloat(estilo.paddingTop) - parseFloat(estilo.paddingBottom);
      setEscala(Math.max(0.1, Math.min(largura / LARGURA, altura / ALTURA)));
    };
    medir();
    const observer = new ResizeObserver(medir);
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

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
    if (window.getSelection()?.toString()) return;
    const box = event.currentTarget.getBoundingClientRect();
    go(index + (event.clientX - box.left < box.width * 0.3 ? -1 : 1), "tap");
  };

  const announce = `${t("Cena", "Scene")} ${index + 1} ${t("de", "of")} ${scenes.length}: ${titulo(index)}`;

  return createPortal(
    <div className="retro-host">
      <div
        ref={dialogRef}
        className={`retro retro--ink${reduced ? " retro--still" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label={t(`Retrospectiva ${year} do Panorama da IA generativa`, `${year} in review: Global Generative AI Landscape`)}
      >
        <div className="retro-sky" aria-hidden="true" />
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
                <span>{position === index && <i style={{ transform: `scaleX(${Math.min(1, local / fim)})` }} />}</span>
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
          {dados && escala > 0 ? (
            <div key={current.id} className={`retro-frame retro-frame--${direction > 0 ? "fwd" : "back"}`} style={{ width: LARGURA * escala, height: ALTURA * escala }}>
              <div className="retro-frame-inner" style={{ transform: `scale(${escala})` }}>
                <Quadro cena={current} local={local} dados={dados} o={opcoes} />
              </div>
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
            <a className="retro-action" href={VIDEO} download={`retrospectiva-ia-${year}.mp4`}
              onClick={() => trackEvent(english ? "panorama_retro_video_en" : "panorama_retro_video", { event_category: "retrospective", event_label: "download" })}>
              <Download size={18} aria-hidden="true" />
              <span>{t("Baixar o vídeo para stories", "Download the Stories video (in Portuguese)")}</span>
            </a>
            <button type="button" className="retro-action" onClick={() => onOpenAmpliada(year)}>
              <span>{t(`Explorar ${year} na linha do tempo`, `Explore ${year} on the timeline`)}</span>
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
