import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { trackEvent } from "../analytics";
import { safeEditorialUrl } from "../panoramaEditorial";
import type { PanoramaLocale } from "../panoramaSource";

export function useEditorialData<T>(loader: (locale: PanoramaLocale, signal?: AbortSignal) => Promise<T>, english: boolean) {
  const [state, setState] = useState<{ data: T | null; loading: boolean; error: boolean }>({ data: null, loading: true, error: false });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    setState({ data: null, loading: true, error: false });
    loader(english ? "en" : "pt", controller.signal).then(data => {
      if (active) setState({ data, loading: false, error: false });
    }).catch(() => { if (active) setState({ data: null, loading: false, error: true }); });
    return () => { active = false; controller.abort(); };
  }, [loader, english, attempt]);
  return { ...state, retry: () => setAttempt(a => a + 1) };
}

/* Esqueleto de carregamento (dez/2026): no lugar do "Carregando…" solto, a
   forma do que vai chegar — trilhas e pílulas na linha do tempo, cartões nas
   abas editoriais. O texto continua lá para o leitor de tela. */
export function PanoramaSkeleton({ variant, label }: { variant: "timeline" | "cards"; label: string }) {
  return <div className={`panorama-skeleton panorama-skeleton--${variant}`} role="status" aria-live="polite">
    <span className="sr-only">{label}</span>
    <div className="panorama-skeleton-bar" aria-hidden="true">
      <i style={{ width: "min(240px, 40%)" }} /><i style={{ width: 150 }} /><i style={{ width: 110 }} />
    </div>
    {variant === "timeline"
      ? <div className="panorama-skeleton-tracks" aria-hidden="true">
        {[[6, 18, 12], [22, 14, 30, 10], [4, 26, 16], [12, 20, 24], [30, 12, 18]].map((row, r) => (
          <div key={r} style={{ "--row": r } as CSSProperties}>
            <b />
            {row.map((gap, p) => <i key={p} style={{ marginLeft: `${gap}%` }} />)}
          </div>
        ))}
      </div>
      : <div className="panorama-skeleton-cards" aria-hidden="true">
        {Array.from({ length: 6 }, (_, i) => <div key={i} style={{ "--row": i } as CSSProperties}><b /><i /><i /><i style={{ width: "60%" }} /></div>)}
      </div>}
  </div>;
}

export function EditorialState({ loading, error, retry, english }: { loading: boolean; error: boolean; retry: () => void; english: boolean }) {
  if (loading) return <PanoramaSkeleton variant="cards" label={english ? "Loading the Panorama content…" : "Carregando o conteúdo do Panorama…"} />;
  return <div className={`panorama-state${error ? " panorama-state--error" : ""}`} role={error ? "alert" : "status"}>
    <p>{english ? "The Panorama content could not be loaded." : "Não foi possível carregar o conteúdo do Panorama."}</p>
    {error && <button type="button" onClick={retry}>{english ? "Try again" : "Tentar de novo"}</button>}
  </div>;
}

export function EditorialExternal({ href, children, english, label = "editorial" }: { href: string; children: ReactNode; english: boolean; label?: string }) {
  const url = safeEditorialUrl(href);
  return url ? <a href={url} target="_blank" rel="noreferrer" onClick={() => trackEvent(english ? "panorama_editorial_outbound_en" : "panorama_editorial_outbound", { event_category: "outbound", event_label: label })}>{children} ↗</a> : <>{children}</>;
}
