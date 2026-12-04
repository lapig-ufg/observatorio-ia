// Curvas do vídeo. Tudo depende só do tempo da cena (ms): nada de CSS animation, transition ou
// SMIL, que não obedecem ao relógio da gravação.
import type { CSSProperties } from "react";

export const limitar = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
/** Progresso linear de 0 a 1 entre `inicio` e `inicio + dur`. */
export const prog = (t: number, inicio: number, dur: number) => limitar((t - inicio) / dur);
export const saida = (p: number) => 1 - Math.pow(1 - p, 3);
export const suave = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
/** A opacidade sobe mais depressa que o movimento termina: o texto fica legível antes de assentar. */
const opac = (p: number) => saida(limitar(p * 1.5));

/** Entrada com subida curta (ou deslize lateral com `dx`). */
export function entra(t: number, inicio: number, { dur = 650, dy = 28, dx = 0 } = {}): CSSProperties {
  const p = prog(t, inicio, dur);
  const m = 1 - saida(p);
  return { opacity: opac(p), transform: `translate3d(${dx * m}px, ${dy * m}px, 0)` };
}

/** Só opacidade. */
export const surge = (t: number, inicio: number, dur = 500): CSSProperties => ({ opacity: opac(prog(t, inicio, dur)) });

/** Número com uma casa: vírgula em português, ponto em inglês. */
export const numero = (v: number, en = false, casas = 1) => (en ? v.toFixed(casas) : v.toFixed(casas).replace(".", ","));
