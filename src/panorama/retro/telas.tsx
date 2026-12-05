/* Telas da Retrospectiva 2026 no site. Uma ideia por tela: rótulo, título que
   diz a conclusão, uma frase de contexto, um gráfico simples e a fonte no pé.
   A entrada de cada elemento é CSS (retro.css, classe `rt-in` com atraso `--i`);
   com `prefers-reduced-motion`, tudo aparece já no lugar. */

import { Download, Lock } from "lucide-react";
import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { companyColor, type PanoramaConfig } from "../../panoramaData";
import { CompanyMark } from "../CompanyMark";
import { empresaDe, fracao, nomeDe, noAnoDe, type DadosRetro, type Modelo, type Versao } from "./dados";
import type { Textos } from "./textos";

export type Ctx = { d: DadosRetro; t: Textos; en: boolean; config: PanoramaConfig };
export type Tela = { id: string; titulo: (t: Textos) => string; render: (c: Ctx) => ReactNode };

type Vars = CSSProperties & Record<`--${string}`, string | number>;
const atraso = (i: number): Vars => ({ "--i": i });
const umaCasa = (n: number, en: boolean) => n.toLocaleString(en ? "en-US" : "pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const MESES = { pt: ["jan.", "fev.", "mar.", "abr.", "mai.", "jun.", "jul.", "ago.", "set.", "out.", "nov.", "dez."], en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] };
const dataCurta = (iso: string, en: boolean) => `${Number(iso.slice(8, 10))} ${MESES[en ? "en" : "pt"][Number(iso.slice(5, 7)) - 1]}`;
const PRODUTO: Record<string, string> = { OpenAI: "ChatGPT", Anthropic: "Claude", Google: "Gemini" };
const juntar = (nomes: string[], en: boolean) => nomes.length < 2 ? nomes.join("") : `${nomes.slice(0, -1).join(", ")} ${en ? "and" : "e"} ${nomes.at(-1)}`;

function Marca({ empresa, config, size = 22 }: { empresa: string; config: PanoramaConfig; size?: number }) {
  const logo = config.logoPaths[config.logoMap[empresa]] || "";
  return <CompanyMark company={empresa} color={companyColor(empresa, config)} logoPath={logo} size={size} className="rt-marca" />;
}

function Cabeca({ tx }: { tx: { rotulo: string; titulo: string; apoio?: string } }) {
  return (
    <header className="rt-cabeca">
      <p className="rt-rotulo rt-in" style={atraso(0)}>{tx.rotulo}</p>
      <h2 className="rt-titulo rt-in" style={atraso(1)}>{tx.titulo}</h2>
      {tx.apoio && <p className="rt-apoio rt-in" style={atraso(2)}>{tx.apoio}</p>}
    </header>
  );
}

/* Fonte e ressalvas: inteiras no computador; no celular, recolhidas num toque. */
function Nota({ texto, t, i }: { texto: string; t: Textos; i: number }) {
  return (
    <>
      <p className="rt-nota rt-nota--larga rt-in" style={atraso(i)}>{texto}</p>
      <details className="rt-nota rt-nota--estreita rt-in" style={atraso(i)}>
        <summary>{t.comum.fonte}</summary>
        <p>{texto}</p>
      </details>
    </>
  );
}

function Moldura({ classe, tx, t, children }: { classe: string; tx: { rotulo: string; titulo: string; apoio?: string; nota: string }; t: Textos; children: ReactNode }) {
  return (
    <article className={`rt-tela rt-tela--${classe}`}>
      <Cabeca tx={tx} />
      <div className="rt-corpo">{children}</div>
      <Nota texto={tx.nota} t={t} i={9} />
    </article>
  );
}

/* Eixo dos meses, de 1º de janeiro ao corte. */
function Meses({ d, en }: { d: DadosRetro; en: boolean }) {
  const fim = Number(d.corte.slice(5, 7));
  return (
    <div className="rt-meses" aria-hidden="true">
      {MESES[en ? "en" : "pt"].slice(0, fim).map((mes, i) => (
        <span key={mes} style={{ left: `${fracao(`2026-${String(i + 1).padStart(2, "0")}-01`, d.inicio, d.corte) * 100}%` }}>{mes}</span>
      ))}
    </div>
  );
}

/* ─── "Pontos": o que são, num toque ───
   A palavra fica sublinhada com um "?" ao lado. Passar o mouse, focar ou tocar
   abre uma explicação curta com três referências numa régua (GPT-4, o melhor de
   janeiro, o melhor de hoje). Assim a explicação está em toda tela que usa a
   nota, sem repetir o parágrafo em cada uma. */
let fechouEm = 0;
/* Toque fora para fechar a explicação não deve também avançar a cena. */
export const termoAcabouDeFechar = () => Date.now() - fechouEm < 700;

export function TermoPontos({ t, rotulo }: { t: Textos; rotulo?: string }) {
  const [pos, setPos] = useState<{ x: number; y: number; acima: boolean; largura: number } | null>(null);
  const botao = useRef<HTMLButtonElement>(null);
  const caixa = useRef<HTMLDivElement>(null);
  const fixo = useRef(false);
  const id = useId();
  const abrir = () => {
    const r = botao.current!.getBoundingClientRect();
    const largura = Math.min(320, window.innerWidth - 24);
    const x = Math.max(12, Math.min(r.left + r.width / 2 - largura / 2, window.innerWidth - largura - 12));
    const acima = r.bottom + 230 > window.innerHeight && r.top > 230;
    setPos({ x, y: acima ? window.innerHeight - r.top + 8 : r.bottom + 8, acima, largura });
  };
  const fechar = () => { fixo.current = false; setPos(null); };
  useEffect(() => {
    if (!pos) return;
    const fora = (e: PointerEvent) => {
      const alvo = e.target as Node;
      if (botao.current?.contains(alvo) || caixa.current?.contains(alvo)) return;
      fechouEm = Date.now();
      fechar();
    };
    const tecla = (e: KeyboardEvent) => { if (e.key === "Escape") { e.stopPropagation(); fechar(); botao.current?.focus(); } };
    const sair = () => fechar();
    const palco = botao.current?.closest(".retro-stage");
    window.addEventListener("pointerdown", fora, true);
    window.addEventListener("keydown", tecla, true);
    window.addEventListener("resize", sair);
    palco?.addEventListener("scroll", sair, { passive: true });
    return () => {
      window.removeEventListener("pointerdown", fora, true);
      window.removeEventListener("keydown", tecla, true);
      window.removeEventListener("resize", sair);
      palco?.removeEventListener("scroll", sair);
    };
  }, [pos]);
  const [a, b] = [115, 180];
  const onde = (v: number) => `${((v - a) / (b - a)) * 100}%`;
  const alvo = botao.current?.closest(".retro") ?? null;
  return (
    <span className="rt-termo-casca">
      <button ref={botao} type="button" className="rt-termo" aria-expanded={!!pos} aria-controls={pos ? id : undefined}
        onClick={() => { if (pos && fixo.current) fechar(); else { fixo.current = true; abrir(); } }}
        onMouseEnter={(e) => { if (!pos && e.nativeEvent instanceof MouseEvent) abrir(); }}
        onMouseLeave={() => { if (!fixo.current) setPos(null); }}
        onFocus={() => { if (!pos) abrir(); }}
        onBlur={(e) => { if (!caixa.current?.contains(e.relatedTarget as Node)) fechar(); }}>
        <span>{rotulo ?? t.comum.pontos}</span><i aria-hidden="true">?</i>
      </button>
      {pos && alvo && createPortal(
        <div ref={caixa} id={id} role="tooltip" data-retro-keep="" className={`rt-termo-pop${pos.acima ? " is-acima" : ""}`}
          style={{ left: pos.x, width: pos.largura, ...(pos.acima ? { bottom: pos.y } : { top: pos.y }) }}>
          <p>{t.comum.pontosExplica}</p>
          <div className="rt-termo-regua" aria-hidden="true">
            <span className="rt-termo-linha" />
            {t.comum.pontosRefs.map(([v, nome], i) => (
              <span key={v} className={`rt-termo-ref rt-termo-ref--${i}`} style={{ left: onde(v) }}><b>{v}</b><small>{nome}</small></span>
            ))}
          </div>
        </div>,
        alvo,
      )}
    </span>
  );
}

/* ─── Pontos com margem de erro, numa régua comum ─── */

type LinhaPonto = { chave: string; nome: string; sub: string; m: Modelo; empresa: string };

function Pontos({ linhas, eixo, passo, referencia, ctx, inicio = 3 }: {
  linhas: LinhaPonto[]; eixo: [number, number]; passo: number; referencia?: Modelo & { rotulo: string }; ctx: Ctx; inicio?: number;
}) {
  const [a, b] = eixo;
  const pos = (v: number) => `${((v - a) / (b - a)) * 100}%`;
  const marcas: number[] = [];
  for (let v = Math.ceil(a / passo) * passo; v <= b; v += passo) marcas.push(v);
  return (
    <div className="rt-pontos">
      {linhas.map((l, i) => (
        <div key={l.chave} className="rt-pl rt-in" style={atraso(inicio + i)}>
          <div className="rt-pl-nome">
            <Marca empresa={l.empresa} config={ctx.config} size={20} />
            <span><b>{l.nome}</b><small>{l.sub}</small></span>
          </div>
          <div className="rt-pl-trilho" style={{ color: companyColor(l.empresa, ctx.config) }}>
            {referencia && <i className="rt-ref" style={{ left: pos(referencia.lo), width: `calc(${pos(referencia.hi)} - ${pos(referencia.lo)})` }} />}
            <span className="rt-pl-faixa" style={{ left: pos(l.m.lo), width: `calc(${pos(l.m.hi)} - ${pos(l.m.lo)})` }} />
            <span className="rt-pl-ponto" style={{ left: pos(l.m.eci) }} title={`${l.m.nome}: ${umaCasa(l.m.eci, ctx.en)} (${umaCasa(l.m.lo, ctx.en)}–${umaCasa(l.m.hi, ctx.en)})`} />
          </div>
          <b className="rt-pl-valor">{umaCasa(l.m.eci, ctx.en)}</b>
        </div>
      ))}
      <div className="rt-pl rt-pl--eixo" aria-hidden="true">
        <div />
        <div className="rt-pl-trilho">
          {marcas.map((v) => <span key={v} style={{ left: pos(v) }}>{v}</span>)}
          {referencia && <em className="rt-ref-rotulo" style={{ left: pos((referencia.lo + referencia.hi) / 2) }}>{referencia.rotulo}</em>}
        </div>
        <div className="rt-pl-unidade"><TermoPontos t={ctx.t} /></div>
      </div>
      <p className="rt-pl-legenda rt-in" style={atraso(inicio + linhas.length)} aria-hidden="true">
        <span><i className="rt-pl-amostra-ponto" /> {ctx.t.comum.nota}</span>
        <span><i className="rt-pl-amostra-faixa" /> {ctx.t.comum.margem}</span>
        {referencia && <span><i className="rt-pl-amostra-ref" /> {ctx.t.comum.faixaDe(referencia.rotulo)}</span>}
      </p>
    </div>
  );
}

/* ─── 1. Capa ─── */

/* Os lançamentos do ano na régua do Panorama, uma bolinha cada, empilhados por
   semana (América do Norte embaixo, depois China e outros países), na cor da empresa. */
const ORDEM_ECO = { na: 0, cn: 1, out: 2 };
/* Empresa sem cor própria no Panorama: cinza claro, para as cores das marcas aparecerem. */
const corDaBola = (empresa: string, config: PanoramaConfig) => {
  const cor = companyColor(empresa, config);
  return cor.toLowerCase() === "#6b6860" ? "#c9cfcb" : cor;
};
function Bolas({ d, config, en }: { d: DadosRetro; config: PanoramaConfig; en: boolean }) {
  const semanas = new Map<number, DadosRetro["regua2026"]>();
  for (const p of d.regua2026) {
    const s = Math.floor((Date.parse(p.d) - Date.parse(d.inicio)) / 6048e5);
    semanas.set(s, [...(semanas.get(s) || []), p]);
  }
  const total = Math.ceil((Date.parse(d.corte) - Date.parse(d.inicio)) / 6048e5);
  const alta = Math.max(...[...semanas.values()].map((l) => l.length));
  const W = 700, passo = W / total, r = Math.min(passo * 0.36, 5), dy = r * 2.3;
  const H = alta * dy + 4;
  return (
    <svg className="rt-bolas" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
      {[...semanas.entries()].flatMap(([s, lista]) =>
        [...lista].sort((a, b) => ORDEM_ECO[a.e] - ORDEM_ECO[b.e] || a.d.localeCompare(b.d)).map((p, k) => (
          <circle key={`${s}-${k}`} cx={passo * (s + 0.5)} cy={H - 2 - r - k * dy} r={r} fill={corDaBola(p.c, config)}
            style={{ "--d": `${0.4 + (s / total) * 1.8 + k * 0.012}s` } as Vars}><title>{`${p.c}, ${dataCurta(p.d, en)}`}</title></circle>
        )))}
    </svg>
  );
}

const capa: Tela = {
  id: "capa",
  titulo: (t) => t.capa.titulo,
  render: ({ d, t, en, config }) => (
    <article className="rt-tela rt-tela--capa">
      <p className="rt-rotulo rt-in" style={atraso(0)}>{t.capa.rotulo}</p>
      <h2 className="rt-capa-titulo rt-in" style={atraso(1)}>{t.capa.titulo}</h2>
      <p className="rt-apoio rt-in" style={atraso(2)}>{t.capa.apoio}</p>
      <Bolas d={d} config={config} en={en} />
      <p className="rt-legenda rt-in" style={atraso(3)}>{t.capa.bolas(d.regua2026.length)}</p>
      <Nota texto={t.capa.nota} t={t} i={4} />
    </article>
  ),
};

/* ─── 2. O ritmo: versões novas dos 9 laboratórios, 2025 × 2026 ───
   Uma bolinha por versão nova, no dia em que saiu e na altura do total do ano
   até ali: as duas escadas mostram o ritmo, e as retas tracejadas dão a régua
   ("1 por semana", "1 a cada 2 semanas"). 2025 vai no calendário de 2026. */

function Acumulado({ ctx }: { ctx: Ctx }) {
  const { d, t, en } = ctx;
  const estreito = useEstreito();
  const [W, H, L, R, T, B] = estreito ? [360, 212, 26, 58, 8, 22] : [680, 236, 30, 74, 12, 26];
  const semanas = (Date.parse(d.corte) - Date.parse(d.inicio)) / 6048e5;
  const topo = 50;
  const x = (data: string) => L + fracao(data, d.inicio, d.corte) * (W - L - R);
  const y = (n: number) => T + (1 - n / topo) * (H - T - B);
  const r = estreito ? 2.6 : 3.1;
  const anos = [[2025, d.versoes.ano2025], [2026, d.versoes.ano2026]] as const;
  const guia = (porSemana: number) => ({ x1: x(d.inicio), y1: y(0), x2: x(d.corte), y2: y(semanas * porSemana) });
  const angulo = (porSemana: number) => { const g = guia(porSemana); return (Math.atan2(g.y2 - g.y1, g.x2 - g.x1) * 180) / Math.PI; };
  const rotuloGuia = (porSemana: number, f: number, texto: string, abaixo: boolean) => {
    const g = guia(porSemana);
    const px = g.x1 + (g.x2 - g.x1) * f, py = g.y1 + (g.y2 - g.y1) * f;
    return <text className="rt-ac-guia-rotulo" transform={`translate(${px} ${py}) rotate(${angulo(porSemana)})`} y={abaixo ? 13 : -6}>{texto}</text>;
  };
  const marcas = estreito ? [0, 25, 50] : [0, 10, 20, 30, 40, 50];
  const cadaMes = estreito ? 3 : 2;
  return (
    <svg className="rt-ac" viewBox={`0 0 ${W} ${H}`} role="img"
      aria-label={anos.map(([ano, v]) => `${ano}: ${v.length} ${t.ritmo.versoes}`).join("; ")}>
      {marcas.map((n) => (
        <g key={n} className="rt-ac-grade"><line x1={L} x2={x(d.corte)} y1={y(n)} y2={y(n)} /><text x={L - 6} y={y(n) + 4}>{n}</text></g>
      ))}
      {MESES[en ? "en" : "pt"].map((m, i) => i % cadaMes === 0 && (
        <text key={m} className="rt-ac-mes" x={x(`2026-${String(i + 1).padStart(2, "0")}-01`)} y={H - 6}>{m}</text>
      ))}
      <line className="rt-ac-guia" {...guia(1)} />
      <line className="rt-ac-guia" {...guia(0.5)} />
      {rotuloGuia(1, estreito ? 0.2 : 0.17, t.ritmo.porSemana, false)}
      {rotuloGuia(0.5, estreito ? 0.62 : 0.66, t.ritmo.porDuas, true)}
      {anos.map(([ano, versoes], k) => {
        const lista = [...versoes].sort((p, q) => p.d.localeCompare(q.d));
        const ultimo = lista.at(-1)!;
        return (
          <g key={ano} className={`rt-ac-ano rt-ac-ano--${ano}`}>
            {lista.map((v, i) => {
              const data = noAnoDe(v.d, 2026);
              const f = fracao(data, d.inicio, d.corte);
              return (
                <circle key={v.m + v.d} cx={x(data)} cy={y(i + 1)} r={r} style={{ "--d": `${0.5 + k * 1.5 + f * 1.4}s` } as Vars}>
                  <title>{`${v.m} (${v.c}), ${dataCurta(v.d, en)} ${v.d.slice(0, 4)}`}</title>
                </circle>
              );
            })}
            <text className="rt-ac-total" x={x(noAnoDe(ultimo.d, 2026)) + 9} y={y(lista.length) + 6} style={{ "--d": `${0.5 + k * 1.5 + 1.5}s` } as Vars}>
              <tspan className="rt-ac-total-n">{lista.length}</tspan><tspan dx="4">{ano}</tspan>
            </text>
          </g>
        );
      })}
    </svg>
  );
}

const ritmo: Tela = {
  id: "ritmo",
  titulo: (t) => t.ritmo.titulo,
  render: (ctx) => (
    <Moldura classe="ritmo" tx={ctx.t.ritmo} t={ctx.t}>
      <div className="rt-ritmo">
        <p className="rt-ac-legenda rt-in" style={atraso(3)}>
          <span className="rt-ac-chave rt-ac-chave--2026"><i aria-hidden="true" /><b>2026</b> <strong>{ctx.d.versoes.ano2026.length}</strong> {ctx.t.ritmo.versoes}</span>
          <span className="rt-ac-chave rt-ac-chave--2025"><i aria-hidden="true" /><b>2025</b> <strong>{ctx.d.versoes.ano2025.length}</strong> {ctx.t.ritmo.versoes}</span>
          <small className="rt-ac-explica">{ctx.t.ritmo.bolinha}</small>
        </p>
        <div className="rt-in" style={atraso(4)}><Acumulado ctx={ctx} /></div>
        <div className="rt-passos rt-in" style={atraso(6)}>
          <p className="rt-subtitulo">{ctx.t.ritmo.passos}</p>
          <p className="rt-passos-nums">
            <span><b>2025</b> <strong>{umaCasa(3.9, ctx.en)}</strong></span>
            <span aria-hidden="true">→</span>
            <span><b>2026</b> <strong>{umaCasa(2.9, ctx.en)}</strong></span>
          </p>
          <p className="rt-obs">{ctx.t.ritmo.passosDesc} <TermoPontos t={ctx.t} />.</p>
        </div>
      </div>
    </Moldura>
  ),
};

/* ─── Agentes das principais empresas ─── */

const agentes: Tela = {
  id: "agentes",
  titulo: (t) => t.agentes.titulo,
  render: ({ t, en, config }) => (
    <Moldura classe="agentes" tx={t.agentes} t={t}>
      <ol className="rt-ag">
        {t.agentes.lista.map((a, i) => (
          <li key={a.nome} className="rt-ag-linha rt-in" style={atraso(3 + i * 0.6)}>
            <span className="rt-ag-mes">{MESES[en ? "en" : "pt"][a.mes - 1]}</span>
            <Marca empresa={a.empresa} config={config} size={22} />
            <span className="rt-ag-texto"><b>{a.nome}</b> <span className="rt-ag-emp">{a.empresa}</span><small>{a.desc}</small></span>
          </li>
        ))}
      </ol>
    </Moldura>
  ),
};

/* ─── 3. Quem teve o melhor modelo ─── */

const lideranca: Tela = {
  id: "lideranca",
  titulo: (t) => t.lideranca.titulo,
  render: (ctx) => {
    const { d, t, en, config } = ctx;
    return (
      <Moldura classe="lideranca" tx={t.lideranca} t={t}>
        <div className="rt-lid">
          <p className="rt-subtitulo rt-in" style={atraso(3)}>{t.lideranca.barra}</p>
          <div className="rt-lid-barra rt-in" style={atraso(4)} role="list">
            {d.lideranca.map((p, i) => {
              const ini = fracao(p.de, d.inicio, d.corte), fim = fracao(p.ate, d.inicio, d.corte);
              const empresa = empresaDe(p.org);
              return (
                <div key={i} role="listitem" className="rt-lid-trecho" style={{ width: `${(fim - ini) * 100}%`, background: companyColor(empresa, config), "--d": `${0.6 + ini * 1.2}s` } as Vars}
                  title={`${empresa}: ${juntar(p.modelos, en)} (${dataCurta(p.de, en)} – ${dataCurta(p.ate, en)})`}
                  aria-label={`${empresa}, ${dataCurta(p.de, en)} – ${dataCurta(p.ate, en)}: ${juntar(p.modelos, en)}`}>
                  {fim - ini > 0.1 && <Marca empresa={empresa} config={config} size={24} />}
                </div>
              );
            })}
          </div>
          <Meses d={d} en={en} />
          <p className="rt-lid-legenda" aria-hidden="true">
            {[...new Set(d.lideranca.map((p) => empresaDe(p.org)))].map((e) => <span key={e}><i style={{ background: companyColor(e, config) }} /> {e}{PRODUTO[e] ? ` (${PRODUTO[e]})` : ""}</span>)}
          </p>
          <p className="rt-obs rt-in" style={atraso(5)}>{t.lideranca.subida(Math.round(d.fronteira.jan.eci), Math.round(d.fronteira.hoje.eci))}</p>
          <p className="rt-subtitulo rt-in" style={atraso(6)}>{t.lideranca.hoje}</p>
          <Pontos ctx={ctx} eixo={[166, 178]} passo={4} inicio={6}
            linhas={d.frenteHoje.map((m) => ({ chave: m.nome, nome: m.nome, sub: m.empresa, m, empresa: m.empresa }))} />
        </div>
      </Moldura>
    );
  },
};

/* ─── 4. Com que modelo cada empresa começou e termina ─── */

const empresas: Tela = {
  id: "empresas",
  titulo: (t) => t.empresas.titulo,
  render: (ctx) => {
    const { d, t, en, config } = ctx;
    const [a, b] = [128, 176];
    const pos = (v: number) => ((v - a) / (b - a)) * 100;
    const nome = (m: Modelo) => (
      <span className="rt-hb-modelo">{nomeDe(m.nome)}{m.aberto && <em className="rt-hb-pilula">{t.empresas.abertoCurto}</em>}</span>
    );
    return (
      <Moldura classe="empresas" tx={t.empresas} t={t}>
        <div className="rt-hb-legenda rt-in" style={atraso(3)} aria-hidden="true">
          <span><i className="rt-hb-ini" /> {t.empresas.inicio}</span>
          <span><i className="rt-hb-fim" /> {t.empresas.hoje}</span>
          <span><em className="rt-hb-pilula">{t.empresas.abertoCurto}</em> {t.empresas.abertoDesc}</span>
        </div>
        <p className="rt-hb-cab rt-in" style={atraso(3)} aria-hidden="true"><span>{t.empresas.ganho}</span></p>
        <ol className="rt-hb">
          {d.labs.map((l, i) => {
            const cor = companyColor(l.empresa, config);
            return (
              <li key={l.empresa} className="rt-hb-linha rt-in" style={{ ...atraso(4 + i * 0.5), color: cor }}
                aria-label={`${l.empresa}: ${nomeDe(l.abriu.nome)} ${umaCasa(l.abriu.eci, en)} → ${nomeDe(l.fecha.nome)} ${umaCasa(l.fecha.eci, en)} ${t.empresas.pontos}`}>
                <div className="rt-hb-emp">
                  <Marca empresa={l.empresa} config={config} size={20} />
                  <b>{l.empresa}</b>
                </div>
                <span className="rt-hb-ganho">+{umaCasa(l.ganho, en)}</span>
                <div className="rt-hb-trilho" aria-hidden="true">
                  <span className="rt-hb-liga" style={{ left: `${pos(l.abriu.eci)}%`, width: `${pos(l.fecha.eci) - pos(l.abriu.eci)}%`, "--d": `${0.7 + i * 0.06}s` } as Vars} />
                  <span className="rt-hb-ini" style={{ left: `${pos(l.abriu.eci)}%` }} title={`${l.abriu.nome}: ${umaCasa(l.abriu.eci, en)}`} />
                  <span className="rt-hb-fim" style={{ left: `${pos(l.fecha.eci)}%`, "--d": `${0.9 + i * 0.06}s` } as Vars} title={`${l.fecha.nome}: ${umaCasa(l.fecha.eci, en)}`} />
                </div>
                <p className="rt-hb-nomes">{nome(l.abriu)} <span aria-hidden="true">→</span> {nome(l.fecha)}
                  {l.semNota && <span className="rt-hb-semnota"> · {t.empresas.semNota(l.semNota.nome)}<span className="rt-hb-semnota-data"> {t.empresas.lancadoEm(dataCurta(l.semNota.data, en))}</span></span>}</p>
              </li>
            );
          })}
        </ol>
        <div className="rt-hb-linha rt-hb-linha--eixo" aria-hidden="true">
          <div className="rt-hb-trilho">{[130, 140, 150, 160, 170].map((v) => <span key={v} style={{ left: `${pos(v)}%` }}>{v}</span>)}</div>
          <span className="rt-hb-unidade"><TermoPontos t={t} /></span>
        </div>
      </Moldura>
    );
  },
};

/* ─── 5. Provas difíceis ─── */

const provas: Tela = {
  id: "provas",
  titulo: (t) => t.provas.titulo,
  render: ({ d, t, en }) => (
    <Moldura classe="provas" tx={t.provas} t={t}>
      <div className="rt-provas">
        {d.testes.filter((x) => t.provas.testes[x.chave]).map((x, i) => {
          const tx = t.provas.testes[x.chave];
          return (
            <div key={x.chave} className="rt-prova rt-in" style={atraso(3 + i * 2)}>
              <p className="rt-prova-nome"><b>{tx.nome}</b><span>{tx.desc}</span></p>
              {([["jan", x.jan, t.provas.jan], ["agora", x.hoje, t.provas.agora]] as const).map(([chave, r, rotulo], k) => (
                <div key={chave} className={`rt-prova-fila rt-prova-fila--${chave}`}>
                  <span className="rt-prova-quando">{rotulo}</span>
                  <span className="rt-prova-trilho" role="img" aria-label={`${tx.nome}, ${rotulo}: ${umaCasa(r.nota, en)}%`}>
                    <span className="rt-prova-cheio" style={{ width: `${r.nota}%`, "--d": `${0.5 + i * 0.5 + k * 0.45}s` } as Vars} />
                  </span>
                  <b className="rt-prova-valor">{Math.round(r.nota)}%</b>
                </div>
              ))}
              <p className="rt-prova-modelos">{t.provas.jan}: {juntar(x.jan.modelos, en)} · {t.provas.agora}: {juntar(x.hoje.modelos, en)}</p>
            </div>
          );
        })}
      </div>
    </Moldura>
  ),
};

/* ─── 6. Trabalho real: 100 quadradinhos ─── */

const trabalho: Tela = {
  id: "trabalho",
  titulo: (t) => t.trabalho.titulo,
  render: ({ d, t }) => {
    const rli = d.testes.find((x) => x.chave === "rli")!;
    const jan = Math.round(rli.jan.nota), agora = Math.round(rli.hoje.nota);
    return (
      <Moldura classe="trabalho" tx={t.trabalho} t={t}>
        <div className="rt-grade" role="img" aria-label={`${jan} ${t.trabalho.jan}; +${agora - jan} ${t.trabalho.agora(agora)}; ${100 - agora} ${t.trabalho.nao}`}>
          {Array.from({ length: 100 }, (_, i) => (
            <span key={i} className={i < jan ? "is-jan" : i < agora ? "is-agora" : ""}
              style={{ "--d": `${i < jan ? 0.5 + i * 0.08 : i < agora ? 1.2 + (i - jan) * 0.035 : 0.3}s` } as Vars} />
          ))}
        </div>
        <ul className="rt-grade-legenda rt-in" style={atraso(6)}>
          <li><i className="is-jan" /> <b>{jan}</b> {t.trabalho.jan}</li>
          <li><i className="is-agora" /> <b>+{agora - jan}</b> {t.trabalho.agora(agora)}</li>
          <li><i /> <b>{100 - agora}</b> {t.trabalho.nao}</li>
        </ul>
      </Moldura>
    );
  },
};

/* ─── 7. O modelo barato ─── */

const barato: Tela = {
  id: "barato",
  titulo: (t) => t.barato.titulo,
  render: (ctx) => {
    const { d, t } = ctx;
    const e = d.economico;
    return (
      <Moldura classe="barato" tx={t.barato} t={t}>
        <Pontos ctx={ctx} eixo={[138, 166]} passo={5} referencia={{ ...e.melhorJan, rotulo: e.melhorJan.nome }}
          linhas={[
            { chave: "hj", nome: e.haikuJan.nome, sub: t.barato.haikuJan, m: e.haikuJan, empresa: "Anthropic" },
            { chave: "mj", nome: e.melhorJan.nome, sub: t.barato.melhorJan, m: e.melhorJan, empresa: "OpenAI" },
            { chave: "hh", nome: e.haikuHoje.nome, sub: t.barato.haikuHoje, m: e.haikuHoje, empresa: "Anthropic" },
          ]} />
      </Moldura>
    );
  },
};

/* ─── 8. Aberto e pequeno ─── */

const aberto: Tela = {
  id: "aberto",
  titulo: (t) => t.aberto.titulo,
  render: (ctx) => {
    const { d, t, en } = ctx;
    const p = d.abertoPequeno;
    return (
      <Moldura classe="aberto" tx={t.aberto} t={t}>
        <div className="rt-tipos">
          <div className="rt-tipo rt-in" style={atraso(2)}><Lock size={20} aria-hidden="true" /><p><b>{t.aberto.fechado}</b> {t.aberto.fechadoDesc}</p></div>
          <div className="rt-tipo rt-tipo--aberto rt-in" style={atraso(3)}><Download size={20} aria-hidden="true" /><p><b>{t.aberto.abertoT}</b> {t.aberto.abertoDesc}</p></div>
        </div>
        <Pontos ctx={ctx} eixo={[146, 158]} passo={4} inicio={4} referencia={{ ...p.opus45, rotulo: p.opus45.nome }}
          linhas={[
            { chave: "o", nome: p.opus45.nome, sub: `Anthropic · ${t.aberto.fechado.toLowerCase()}`, m: p.opus45, empresa: "Anthropic" },
            { chave: "q", nome: p.qwen38_27b.nome, sub: `Alibaba · ${t.aberto.abertoT.toLowerCase()}`, m: p.qwen38_27b, empresa: "Alibaba" },
            { chave: "i", nome: p.inkling2mini.nome, sub: `Thinking Machines · ${t.aberto.abertoT.toLowerCase()}`, m: p.inkling2mini, empresa: "Thinking Machines" },
          ]} />
      </Moldura>
    );
  },
};

/* ─── 9. O tamanho ───
   Duas medidas lado a lado para cada modelo: capacidade (a nota, num trecho da
   régua de pontos) e tamanho (barra proporcional aos parâmetros). */

const tamanho: Tela = {
  id: "tamanho",
  titulo: (t) => t.tamanho.titulo,
  render: ({ d, t, en }) => {
    const p = d.abertoPequeno;
    const maior = p.melhorAbertoJan.bilhoes!;
    const [a, b] = [140, 160];
    const onde = (v: number) => `${((v - a) / (b - a)) * 100}%`;
    const linhas = [[p.melhorAbertoJan, t.tamanho.jan], [p.qwen38_27b, t.tamanho.hoje], [p.inkling2mini, t.tamanho.hoje2]] as const;
    return (
      <Moldura classe="tamanho" tx={t.tamanho} t={t}>
        <div className="rt-tam">
          <div className="rt-tam-cab rt-in" style={atraso(3)}>
            <span />
            <span><b>{t.tamanho.capacidade}</b> · <TermoPontos t={t} />, {t.tamanho.capacidadeDesc}</span>
            <span><b>{t.tamanho.tamanho}</b> · {t.tamanho.tamanhoDesc}</span>
          </div>
          {linhas.map(([m, quando], i) => (
            <div key={m.nome} className={`rt-tam-linha rt-tam-linha--${i ? "hoje" : "jan"} rt-in`} style={atraso(4 + i)}>
              <p className="rt-tam-nome"><b>{m.nome}</b><span>{quando}</span></p>
              <div className="rt-tam-med rt-tam-med--cap" role="img" aria-label={`${t.tamanho.capacidade}: ${umaCasa(m.eci, en)} ${t.tamanho.pontos}`}>
                <small className="rt-tam-rot" aria-hidden="true">{t.tamanho.capacidade}</small>
                <span className="rt-tam-escala" aria-hidden="true">
                  <i className="rt-tam-ponto" style={{ left: onde(m.eci), "--d": `${0.6 + i * 0.35}s` } as Vars} />
                </span>
                <b className="rt-tam-valor">{umaCasa(m.eci, en)} <small>{t.tamanho.pontos}</small></b>
              </div>
              <div className="rt-tam-med rt-tam-med--tam" role="img" aria-label={`${t.tamanho.tamanho}: ${t.tamanho.bilhoes(m.bilhoes!)} ${t.tamanho.tamanhoDesc}`}>
                <small className="rt-tam-rot" aria-hidden="true">{t.tamanho.tamanho}</small>
                <span className="rt-tam-fila" aria-hidden="true">
                  <span className="rt-tam-barra" style={{ width: `${(m.bilhoes! / maior) * 100}%`, "--d": `${0.8 + i * 0.35}s` } as Vars} />
                </span>
                <b className="rt-tam-valor">{t.tamanho.bilhoes(m.bilhoes!)}</b>
              </div>
            </div>
          ))}
          <div className="rt-tam-linha rt-tam-linha--eixo" aria-hidden="true">
            <span />
            <span className="rt-tam-eixo">{[140, 150, 160].map((v) => <span key={v} style={{ left: onde(v) }}>{v}</span>)}</span>
            <span />
          </div>
        </div>
      </Moldura>
    );
  },
};

/* ─── 10. A distância entre abertos e fechados ─── */

/* Em tela estreita o gráfico usa outra caixa (letra legível no celular). */
function useEstreito() {
  const [estreito, setEstreito] = useState(() => window.matchMedia("(max-width: 560px)").matches);
  useEffect(() => {
    const q = window.matchMedia("(max-width: 560px)");
    const mudou = () => setEstreito(q.matches);
    q.addEventListener("change", mudou);
    return () => q.removeEventListener("change", mudou);
  }, []);
  return estreito;
}

function GraficoDistancia({ d, t, en }: { d: DadosRetro; t: Textos; en: boolean }) {
  const estreito = useEstreito();
  const [W, H, L, R, T, B] = estreito ? [360, 300, 30, 84, 14, 26] : [640, 330, 34, 108, 16, 28];
  const [y0, y1] = [142, 176];
  const x = (data: string) => L + fracao(data, d.inicio, d.corte) * (W - L - R);
  const y = (v: number) => T + (1 - (v - y0) / (y1 - y0)) * (H - T - B);
  const degraus = (rs: Modelo[]) => {
    let caminho = `M ${x(rs[0].data)} ${y(rs[0].eci)}`;
    for (const r of rs.slice(1)) caminho += ` H ${x(r.data)} V ${y(r.eci)}`;
    return caminho + ` H ${x(d.corte)}`;
  };
  const f = d.curvas.fechado, a = d.curvas.aberto;
  const xf = x(d.corte);
  const linhas = estreito ? [145, 155, 165, 175] : [145, 150, 155, 160, 165, 170, 175];
  const cadaMes = estreito ? 3 : 2;
  return (
    <svg className={`rt-dist rt-in${estreito ? " rt-dist--estreito" : ""}`} style={atraso(3)} viewBox={`0 0 ${W} ${H}`} role="img"
      aria-label={`${t.distancia.fechado}: ${umaCasa(f[0].eci, en)} → ${umaCasa(f.at(-1)!.eci, en)}. ${t.distancia.aberto}: ${umaCasa(a[0].eci, en)} → ${umaCasa(a.at(-1)!.eci, en)}.`}>
      {linhas.map((v) => (
        <g key={v} className="rt-dist-grade"><line x1={L} x2={xf} y1={y(v)} y2={y(v)} /><text x={L - 6} y={y(v) + 4}>{v}</text></g>
      ))}
      {MESES[en ? "en" : "pt"].map((m, i) => i % cadaMes === 0 && (
        <text key={m} className="rt-dist-mes" x={x(`2026-${String(i + 1).padStart(2, "0")}-01`)} y={H - 8}>{m}</text>
      ))}
      <text className="rt-dist-unidade" x={L - 6} y={T - 4}>{t.comum.pontos}</text>
      <path className="rt-dist-f" d={degraus(f)} pathLength={1} />
      <path className="rt-dist-a" d={degraus(a)} pathLength={1} />
      {f.map((r) => <circle key={r.nome} className="rt-dist-pf" cx={x(r.data)} cy={y(r.eci)} r={4}><title>{`${r.nome} (${empresaDe(r.org)}), ${umaCasa(r.eci, en)}`}</title></circle>)}
      {a.map((r) => <circle key={r.nome} className="rt-dist-pa" cx={x(r.data)} cy={y(r.eci)} r={4}><title>{`${r.nome} (${empresaDe(r.org)}), ${umaCasa(r.eci, en)}`}</title></circle>)}
      {/* O nível do melhor aberto de hoje, puxado até onde o melhor fechado já o tinha passado */}
      {(() => {
        const nivel = a.at(-1)!;
        const passou = f.find((r) => r.eci > nivel.eci)!;
        const xa = x(passou.data), yn = y(nivel.eci);
        return (
          <g className="rt-dist-abril">
            <line x1={xa} x2={x(nivel.data)} y1={yn} y2={yn} />
            <circle cx={xa} cy={yn} r={3.5} />
            {/* No celular o rótulo cruzaria a linha do aberto; o texto de apoio já diz o mesmo. */}
            {!estreito && <text x={xa + 6} y={yn + 15}><tspan>{t.distancia.abril[0]}</tspan><tspan x={xa + 6} dy="13">{t.distancia.abril[1]}</tspan></text>}
          </g>
        );
      })()}
      {/* Distância em janeiro e hoje */}
      <g className="rt-dist-chave rt-dist-chave--jan">
        <path d={`M ${L + 18} ${y(f[0].eci) + 6} h -6 V ${y(a[0].eci) - 6} h 6`} />
        <text x={L + 24} y={y(f[0].eci) + 20}><tspan className="rt-dist-num">{t.distancia.dist(Math.round(d.abertos.distanciaJan))}</tspan><tspan x={L + 24} dy="15">{t.distancia.jan}</tspan></text>
      </g>
      <g className="rt-dist-chave rt-dist-chave--hoje">
        <path d={`M ${xf + 8} ${y(f.at(-1)!.eci)} h 6 V ${y(a.at(-1)!.eci)} h -6`} />
        <text x={xf + 20} y={(y(f.at(-1)!.eci) + y(a.at(-1)!.eci)) / 2}><tspan className="rt-dist-num">{t.distancia.dist(Math.round(d.abertos.distanciaHoje))}</tspan><tspan x={xf + 20} dy="15">{t.distancia.hoje}</tspan></text>
      </g>
    </svg>
  );
}

const distancia: Tela = {
  id: "distancia",
  titulo: (t) => t.distancia.titulo,
  render: ({ d, t, en }) => (
    <Moldura classe="distancia" tx={t.distancia} t={t}>
      <p className="rt-dist-legenda rt-in" style={atraso(3)} aria-hidden="true">
        <span><i className="rt-dist-chip rt-dist-chip--f" /> {t.distancia.fechado}</span>
        <span><i className="rt-dist-chip rt-dist-chip--a" /> {t.distancia.aberto}</span>
        <span className="rt-dist-termo"><TermoPontos t={t} rotulo={t.comum.oQueSao} /></span>
      </p>
      <GraficoDistancia d={d} t={t} en={en} />
    </Moldura>
  ),
};

/* ─── 11. Em resumo ───
   Quatro cartões, cada um com o número, a frase e uma miniatura do gráfico da
   cena de onde ele vem (ritmo, agentes, trabalho real, tamanho). */

function Mini({ i, d }: { i: number; d: DadosRetro }) {
  if (i === 0) {
    const [a, b] = [d.versoes.ano2025.length, d.versoes.ano2026.length];
    return (
      <span className="rt-mini rt-mini--barras" aria-hidden="true">
        <span><small>2025</small><i style={{ width: `${(a / b) * 100}%`, "--d": ".5s" } as Vars} /></span>
        <span><small>2026</small><i className="is-hot" style={{ "--d": ".7s" } as Vars} /></span>
      </span>
    );
  }
  if (i === 1) return <span className="rt-mini rt-mini--bolas" aria-hidden="true">{Array.from({ length: 9 }, (_, k) => <i key={k} className={k < 7 ? "is-hot" : ""} style={{ "--d": `${0.7 + k * 0.05}s` } as Vars} />)}</span>;
  if (i === 2) {
    const rli = d.testes.find((x) => x.chave === "rli");
    const jan = Math.round(rli?.jan.nota ?? 4), agora = Math.round(rli?.hoje.nota ?? 41);
    return <span className="rt-mini rt-mini--grade" aria-hidden="true">{Array.from({ length: 100 }, (_, k) => <i key={k} className={k < jan ? "is-jan" : k < agora ? "is-hot" : ""} />)}</span>;
  }
  const p = d.abertoPequeno;
  const lado = Math.sqrt(p.qwen38_27b.bilhoes! / p.melhorAbertoJan.bilhoes!);
  return (
    <span className="rt-mini rt-mini--areas" aria-hidden="true">
      <i />
      <i className="is-hot" style={{ width: `${lado * 100}%` }} />
    </span>
  );
}

const fim: Tela = {
  id: "fim",
  titulo: (t) => t.fim.titulo,
  render: ({ d, t }) => (
    <article className="rt-tela rt-tela--fim">
      <p className="rt-rotulo rt-in" style={atraso(0)}>{t.fim.rotulo}</p>
      <h2 className="rt-titulo rt-in" style={atraso(1)}>{t.fim.titulo}</h2>
      <ul className="rt-resumo">
        {t.fim.linhas.map(([n, texto], i) => (
          <li key={i} className="rt-resumo-cartao rt-in" style={atraso(2 + i * 0.7)}>
            <b className="rt-resumo-num">{n}</b>
            <Mini i={i} d={d} />
            <span className="rt-resumo-texto">{texto}</span>
          </li>
        ))}
      </ul>
      <Nota texto={t.fim.nota} t={t} i={6} />
    </article>
  ),
};

export const TELAS: Tela[] = [capa, ritmo, agentes, lideranca, empresas, aberto, tamanho, distancia, barato, provas, trabalho, fim];
