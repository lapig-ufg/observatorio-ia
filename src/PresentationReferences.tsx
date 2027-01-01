import { useState } from "react";
import { ArrowRight, Pause, Play } from "lucide-react";
import type { Article } from "./catalog";
import { labs, references, type Lab } from "./interpretability";
import "./presentationReferences.css";

export function PresentationReferences({ articles, english }: { articles: Article[]; english: boolean }) {
  const [selected, select] = useState<Lab | null>(null);
  const [preview, highlight] = useState<Lab | null>(null);
  const [paused, pause] = useState(false);
  const active = preview ?? selected;
  const byId = new Map(articles.map(article => [article.id, article]));
  const visible = references.filter(ref => !selected || ref.lab === selected);
  const motionLabel = paused ? (english ? "Play animation" : "Animar") : (english ? "Pause animation" : "Pausar animação");

  return <section className="ref-atlas" aria-labelledby="references-title">
    <div className="ref-heading">
      <h2 id="references-title" tabIndex={-1}>{english ? "Presentation references" : "Referências da apresentação"}</h2>
      <button type="button" onClick={() => pause(!paused)}>
        {paused ? <Play size={15} aria-hidden /> : <Pause size={15} aria-hidden />} {motionLabel}
      </button>
    </div>
    <p>{english ? "Choose a research group to filter the list. Open a title to read the summary and access the original work." : "Escolha um grupo de pesquisa para filtrar a lista. Abra um título para ler o resumo e acessar o trabalho original."}</p>
    <div className="ref-map" data-paused={paused} role="group" aria-label={english ? "Filter by research group" : "Filtrar por grupo de pesquisa"}>
      <svg viewBox="0 0 720 280" preserveAspectRatio="none" aria-hidden="true">
        {labs.map((lab, i) => {
          const group = references.filter(ref => ref.lab === lab);
          const x = i % 2 ? 540 : 180;
          const y = i < 2 ? 42 : 238;
          return <g key={lab} className={`ref-lab-${i}`} opacity={active && active !== lab ? 0.22 : 1}>
            {group.map((ref, j) => {
              const spread = (j - (group.length - 1) / 2) * 36;
              const path = `M360 140 C${x + spread} 140 ${x + spread} ${y} ${x} ${y}`;
              return <g key={ref.id}>
                <path d={path} className="ref-branch" />
                <path d={path} className="ref-signal" pathLength="100" style={{ animationDelay: `-${i * 0.7 + j * 0.46}s` }} />
              </g>;
            })}
          </g>;
        })}
      </svg>
      <button className="ref-center" type="button" aria-pressed={!selected} onClick={() => select(null)}>
        {english ? "All" : "Todas"} <strong>{references.length}</strong>
      </button>
      {labs.map((lab, i) => <button type="button" key={lab} className={`ref-node ref-lab-${i}`}
        aria-pressed={selected === lab} onClick={() => select(lab === selected ? null : lab)}
        onMouseEnter={() => highlight(lab)} onMouseLeave={() => highlight(null)}
        onFocus={() => highlight(lab)} onBlur={() => highlight(null)}>
        {lab} <strong>{references.filter(ref => ref.lab === lab).length}</strong>
      </button>)}
    </div>
    <p className="ref-status" role="status">{english ? `Showing ${visible.length} of ${references.length} references` : `Exibindo ${visible.length} de ${references.length} referências`}{selected && ` · ${selected}`}</p>
    <ol className="ref-list">
      {visible.map(ref => {
        const article = byId.get(ref.id);
        const n = references.indexOf(ref) + 1;
        return <li key={ref.id} value={n} className={`ref-lab-${labs.indexOf(ref.lab)}`}>
          {article ? <a href={`?item=${ref.id}#item`} onMouseEnter={() => highlight(ref.lab)} onMouseLeave={() => highlight(null)}
            onFocus={() => highlight(ref.lab)} onBlur={() => highlight(null)}>
            <span className="ref-number">{String(n).padStart(2, "0")}</span>
            <span><small>{ref.lab} · {article.publishedAt.match(/\d{4}/)?.[0]} · {article.subtheme}</small>{article.title}</span>
            <ArrowRight size={19} aria-hidden />
          </a> : <span>{ref.lab} · {english ? "Item temporarily unavailable" : "Ficha temporariamente indisponível"}</span>}
        </li>;
      })}
    </ol>
  </section>;
}
