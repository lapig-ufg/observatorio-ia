// Cenas do vídeo da Retrospectiva 2026 (1080×1920). Cada cena é uma função pura do tempo (ms).
// Roteiro e fontes: docs/retrospectiva-2026.md. Números do ECI: public/data/retro-2026-eci.json.
import type { ReactNode } from "react";
import { Lock, LockOpen } from "lucide-react";
import { LOGOS } from "./logos";
import { entra, numero, prog, saida, suave, surge } from "./tempo";

export type Ponto = { nome: string; eci: number; lo: number; hi: number; data: string };
export type Escada = { empresa: string; abriu: Ponto; fecha: Ponto; ganho: number; degraus: Ponto[] };
export type Recorde = Ponto & { org: string };
export type Dados = {
  corte: string; escadas: Escada[]; cena4: { opus45: Ponto; qwen38_27b: Ponto };
  fronteira: { ganho: number };
  curvas: { fechado: Recorde[]; aberto: Recorde[] };
  abertos: { distanciaJan: number; distanciaHoje: number };
  lancamentos: { ano2025: number; ano2026: number; contadoEm: string };
};

/** `en`: textos em inglês (site em inglês). `site`: a cena aparece na Retrospectiva do site, não no vídeo. */
export type Opcoes = { en: boolean; site: boolean };
export type Cena = { id: number; dur: number; titulo: [string, string]; render: (t: number, d: Dados, o: Opcoes) => ReactNode };

/** Escolhe o texto do idioma. */
const L = (o: Opcoes, pt: ReactNode, en: ReactNode) => (o.en ? en : pt);
const LS = (o: Opcoes, pt: string, en: string) => (o.en ? en : pt);
/** Data curta ("4 dez. 2026" / "Dec 4, 2026") a partir de AAAA-MM-DD. */
function dataCurta(iso: string, o: Opcoes) {
  const data = new Date(iso + "T12:00:00Z");
  return data.toLocaleDateString(o.en ? "en-US" : "pt-BR", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).replace(" de ", " ").replace(" de ", " ");
}

export const COR: Record<string, string> = {
  Anthropic: "#D97757",
  Google: "#4285F4",
  OpenAI: "#10a37f",
  // O roxo da Qwen (#6336E7) some no fundo escuro; este é o mesmo tom, mais claro.
  Qwen: "#9a7cff",
};
const LOGO_DE: Record<string, string> = { Anthropic: "Anthropic", Google: "Google", OpenAI: "OpenAI", Qwen: "Qwen" };

function Logo({ empresa, tam }: { empresa: string; tam: number }) {
  return (
    <span className="rv-logo" style={{ width: tam, height: tam, background: COR[empresa] }}>
      <svg viewBox="0 0 24 24" width={tam * 0.56} height={tam * 0.56} fill="#fff" dangerouslySetInnerHTML={{ __html: LOGOS[LOGO_DE[empresa]] }} />
    </span>
  );
}

function Cabeca({ t, kicker, titulo }: { t: number; kicker: string; titulo: ReactNode }) {
  return (
    <header className="rv-head">
      <p className="rv-kicker" style={entra(t, 0, { dy: 18 })}>{kicker}</p>
      <h1 className="rv-title" style={entra(t, 120, { dur: 750 })}>{titulo}</h1>
    </header>
  );
}

/** O que são os pontos, em letra legível: sem isto, os números só fazem sentido para quem lê as fontes. */
function Explica({ t, o, curta }: { t: number; o: Opcoes; curta?: boolean }) {
  return (
    <p className="rv-explica" style={entra(t, 450, { dy: 14 })}>
      {curta
        ? L(o, <><strong>Pontos</strong>: a mesma nota de capacidade da Epoch AI (o GPT-4, de 2023, tem 122).</>,
            <><strong>Points</strong>: the same Epoch AI capability score (GPT-4, from 2023, scores 122).</>)
        : L(o, <><strong>Pontos</strong> são a nota de capacidade da Epoch AI, que junta dezenas de testes numa escala só.
            Para comparar: o GPT-4, de 2023, tem 122.</>,
            <><strong>Points</strong> are Epoch AI's capability score, which combines dozens of tests on a single scale.
            For reference: GPT-4, from 2023, scores 122.</>)}
    </p>
  );
}

/* ─── Cena 3: quanto avançou o melhor modelo de cada empresa ─── */

const INICIO = Date.UTC(2026, 0, 1);
const FIM = Date.UTC(2026, 11, 4);
const ESC = { x0: 0, w: 880, h: 76, min: 150, max: 174 };
const fracaoAno = (iso: string) => Math.max(0, (Date.parse(iso + "T00:00:00Z") - INICIO) / (FIM - INICIO));
const xData = (iso: string) => ESC.x0 + ESC.w * fracaoAno(iso);
const yEci = (v: number) => ESC.h * (1 - (v - ESC.min) / (ESC.max - ESC.min));

/** Pontos da escada: horizontal até a data do recorde, sobe, segue até 4 de dezembro. */
function pontosEscada(degraus: Ponto[], fx: (iso: string) => number, fy: (v: number) => number, xIni: number, xFim: number) {
  const pts: Array<[number, number]> = [[xIni, fy(degraus[0].eci)]];
  const cantos: Array<[number, number]> = [];
  for (const d of degraus.slice(1)) {
    const x = fx(d.data);
    pts.push([x, pts.at(-1)![1]], [x, fy(d.eci)]);
    cantos.push([x, fy(d.eci)]);
  }
  pts.push([xFim, pts.at(-1)![1]]);
  return { pts, cantos };
}

/** Ponto a uma fração `p` do comprimento da linha, e o comprimento até cada vértice. */
function andar(pts: Array<[number, number]>, p: number) {
  const acum = [0];
  for (let i = 1; i < pts.length; i++) acum.push(acum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const total = acum.at(-1)!;
  const alvo = total * p;
  let i = 1;
  while (i < pts.length - 1 && acum[i] < alvo) i++;
  const seg = acum[i] - acum[i - 1] || 1;
  const f = Math.min(1, (alvo - acum[i - 1]) / seg);
  const ponta: [number, number] = [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f];
  return { total, acum, ponta };
}

function Painel({ t, o, e, inicio }: { t: number; o: Opcoes; e: Escada; inicio: number }) {
  const num = (v: number) => numero(v, o.en);
  const DESENHO = 1300;
  const comeca = inicio + 350;
  const termina = comeca + DESENHO;
  const p = suave(prog(t, comeca, DESENHO));
  const { pts, cantos } = pontosEscada(e.degraus, xData, yEci, ESC.x0, ESC.x0 + ESC.w);
  const { total, acum, ponta } = andar(pts, p);
  const caminho = "M" + pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(" L");
  // Comprimento até cada canto (o vértice de cima de cada degrau), para acender o ponto quando a linha passa.
  const ateCanto = cantos.map((_, k) => acum[2 * (k + 1)]);
  const cor = COR[e.empresa];
  return (
    <section className="rv-panel" style={entra(t, inicio, { dy: 24 })}>
      <div className="rv-panel-head">
        <Logo empresa={e.empresa} tam={54} />
        <strong className="rv-panel-name">{e.empresa}</strong>
        <span className="rv-gain" style={entra(t, termina - 100, { dy: 14, dur: 600 })}>
          +{num(e.ganho)} <small>{LS(o, "pontos no ano", "points this year")}</small>
        </span>
      </div>
      <svg className="rv-stairs" viewBox={`-8 -10 ${ESC.w + 16} ${ESC.h + 20}`} width={ESC.w + 16} height={ESC.h + 20}>
        <line x1={0} x2={ESC.w} y1={ESC.h} y2={ESC.h} className="rv-base" />
        <path d={caminho} stroke={cor} strokeWidth={6} fill="none" strokeLinejoin="round" strokeLinecap="round"
          strokeDasharray={total} strokeDashoffset={total * (1 - p)} />
        {cantos.map(([x, y], k) => {
          const aceso = saida(prog(total * p, ateCanto[k] - 4, 40));
          return <circle key={k} cx={x} cy={y} r={6.5 * aceso} fill={cor} stroke="#06211a" strokeWidth={2.5} />;
        })}
        <circle cx={pts[0][0]} cy={pts[0][1]} r={9} fill={cor} stroke="#06211a" strokeWidth={3} style={surge(t, comeca - 150, 300)} />
        {p > 0 && p < 1 && <circle cx={ponta[0]} cy={ponta[1]} r={11} fill="#fff" stroke={cor} strokeWidth={4} />}
        <circle cx={ESC.x0 + ESC.w} cy={pts.at(-1)![1]} r={11} fill={cor} stroke="#fff" strokeWidth={3.5} style={surge(t, termina - 60, 260)} />
      </svg>
      <div className="rv-panel-names">
        <span style={surge(t, comeca - 150, 400)}>{e.abriu.nome} · {num(e.abriu.eci)}</span>
        <strong style={entra(t, termina - 100, { dy: 0, dx: 18, dur: 600 })}>{e.fecha.nome} · {num(e.fecha.eci)}</strong>
      </div>
    </section>
  );
}

export const cena3: Cena = {
  id: 3,
  dur: 8000,
  titulo: ["Quanto subiu cada empresa", "How far each company rose"],
  render: (t, d, o) => {
    const ordem = ["Anthropic", "Google", "OpenAI"].map((n) => d.escadas.find((e) => e.empresa === n)!);
    return (
      <>
        <Cabeca t={t} kicker={LS(o, "1º de janeiro → 4 de dezembro", "January 1 → December 4")}
          titulo={L(o, <>A Anthropic subiu mais, mas as três fecham na mesma faixa</>, <>Anthropic gained the most, but all three end in the same range</>)} />
        <Explica t={t} o={o} curta />
        <div className="rv-axis" style={surge(t, 700, 500)}>
          <span>{LS(o, "melhor em 1º jan.", "best on Jan 1")}</span>
          <span>{LS(o, "melhor em 4 dez.", "best on Dec 4")}</span>
        </div>
        {ordem.map((e, i) => (
          <Painel key={e.empresa} t={t} o={o} e={e} inicio={800 + i * 1800} />
        ))}
        <p className="rv-foot" style={surge(t, 700, 500)}>
          {LS(o, "Dados: Epoch AI (ECI), CC BY, até 4 dez. 2026. Cada degrau é um novo recorde da empresa no ano.",
            "Data: Epoch AI (ECI), CC BY, through Dec 4, 2026. Each step is a new record for the company this year.")}
        </p>
      </>
    );
  },
};

/* ─── Cena 2: o melhor modelo e o melhor aberto ao longo do ano (a cena 5 antiga entrou aqui) ─── */

const G = { w: 936, h: 760, x0: 12, x1: 924, yTop: 96, yBot: 700, min: 144, max: 176 };
const gx = (iso: string) => G.x0 + (G.x1 - G.x0) * fracaoAno(iso);
const gy = (v: number) => G.yBot - ((v - G.min) / (G.max - G.min)) * (G.yBot - G.yTop);
const COR_FECHADO = "#f4f7f5";

const corOrg = (org: string) => (org.startsWith("Google") ? COR.Google : COR[org] || COR_FECHADO);

/** Uma curva de recordes; `p` de 0 a 1 é quanto dela está desenhado. */
function Curva({ degraus, p, cor, corPonto }: { degraus: Recorde[]; p: number; cor: string; corPonto: (r: Recorde) => string }) {
  const { pts, cantos } = pontosEscada(degraus, gx, gy, G.x0, G.x1);
  const { total, acum, ponta } = andar(pts, p);
  const caminho = "M" + pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(" L");
  return (
    <g>
      <path d={caminho} stroke={cor} strokeWidth={6} fill="none" strokeLinejoin="round" strokeLinecap="round"
        strokeDasharray={total} strokeDashoffset={total * (1 - p)} />
      {cantos.map(([x, y], k) => {
        const aceso = saida(prog(total * p, acum[2 * (k + 1)] - 4, 40));
        return <circle key={k} cx={x} cy={y} r={8 * aceso} fill={corPonto(degraus[k + 1])} stroke="#06211a" strokeWidth={3} />;
      })}
      {p > 0 && <circle cx={pts[0][0]} cy={pts[0][1]} r={10} fill={corPonto(degraus[0])} stroke="#06211a" strokeWidth={3} />}
      {p > 0 && p < 1 && <circle cx={ponta[0]} cy={ponta[1]} r={12} fill="#fff" stroke={cor} strokeWidth={4} />}
      {p >= 1 && <circle cx={G.x1} cy={pts.at(-1)![1]} r={12} fill={corPonto(degraus.at(-1)!)} stroke="#fff" strokeWidth={3.5} />}
    </g>
  );
}

/** Colchete vertical entre duas alturas, crescendo a partir do meio. */
function Colchete({ x, y1, y2, p }: { x: number; y1: number; y2: number; p: number }) {
  const meio = (y1 + y2) / 2, meia = ((y2 - y1) / 2) * p;
  return (
    <g stroke={COR_FECHADO} strokeWidth={3} strokeLinecap="round" opacity={p > 0 ? 1 : 0}>
      <line x1={x} x2={x} y1={meio - meia} y2={meio + meia} strokeDasharray="2 9" />
      <line x1={x - 14 * p} x2={x + 14 * p} y1={meio - meia} y2={meio - meia} />
      <line x1={x - 14 * p} x2={x + 14 * p} y1={meio + meia} y2={meio + meia} />
    </g>
  );
}

const rotulo = (r: Ponto, o: Opcoes) => `${r.nome} · ${numero(r.eci, o.en)}`;

export const cena2: Cena = {
  id: 2,
  dur: 9500,
  titulo: ["Fechados × abertos", "Closed × open"],
  render: (t, d, o) => {
    const num = (v: number) => numero(v, o.en);
    const { fechado, aberto } = d.curvas;
    const pF = suave(prog(t, 1100, 2000));
    const pA = suave(prog(t, 3200, 1600));
    const fimF = fechado.at(-1)!, fimA = aberto.at(-1)!;
    // Os nomes do começo saem antes de os colchetes entrarem no mesmo lugar.
    const nomesInicio = 1 - prog(t, 5000, 400);
    const xE = G.x0 + 56, xD = G.x1 - 30;
    // Rótulos dos colchetes no meio do vão livre entre as linhas (não entre as pontas), para não cruzar degraus.
    const cE = gy((fechado[0].eci + aberto[1].eci) / 2);
    // À direita, o rótulo fica um ponto abaixo do meio: acima dele há o degrau de julho do fechado.
    const cD = gy((fechado.at(-2)!.eci + fimA.eci) / 2 - 1);
    return (
      <>
        <Cabeca t={t} kicker={LS(o, "Fechados × abertos", "Closed × open")}
          titulo={L(o, <>Modelos abertos subiram junto, mas seguem {Math.round(d.abertos.distanciaHoje)} pontos atrás</>,
            <>Open models rose too, but remain {Math.round(d.abertos.distanciaHoje)} points behind</>)} />
        <Explica t={t} o={o} />
        <div className="rv-legend" style={surge(t, 900, 500)}>
          <span>{LS(o, "1º jan.", "Jan 1")}</span>
          <span className="rv-legend-key"><i style={{ background: COR_FECHADO }} />{LS(o, "Melhor fechado", "Best closed")}</span>
          <span className="rv-legend-key"><i style={{ background: COR.Qwen }} />{LS(o, "Melhor aberto", "Best open")}</span>
          <span>{LS(o, "4 dez.", "Dec 4")}</span>
        </div>
        <svg className="rv-chart" viewBox={`0 0 ${G.w} ${G.h}`} width={G.w} height={G.h}>
          {[150, 160, 170].map((v) => <line key={v} x1={G.x0} x2={G.x1} y1={gy(v)} y2={gy(v)} className="rv-base" style={surge(t, 900, 500)} />)}
          <Curva degraus={aberto} p={pA} cor={COR.Qwen} corPonto={() => COR.Qwen} />
          <Curva degraus={fechado} p={pF} cor={COR_FECHADO} corPonto={(r) => corOrg(r.org)} />
          <text x={G.x0} y={gy(fechado[0].eci) + 46} className="rv-svg-label" style={{ opacity: Number(surge(t, 950, 400).opacity) * nomesInicio }}>{rotulo(fechado[0], o)}</text>
          <text x={G.x1} y={gy(fimF.eci) - 28} textAnchor="end" className="rv-svg-label is-strong" style={entra(t, 3000, { dy: 10, dur: 600 })}>{rotulo(fimF, o)}</text>
          <text x={G.x0} y={gy(aberto[0].eci) + 46} className="rv-svg-label is-open" style={{ opacity: Number(surge(t, 3050, 400).opacity) * nomesInicio }}>{rotulo(aberto[0], o)}</text>
          <text x={G.x1} y={gy(fimA.eci) + 92} textAnchor="end" className="rv-svg-label is-strong is-open" style={entra(t, 4700, { dy: -10, dur: 600 })}>{rotulo(fimA, o)}</text>
          <Colchete x={xE} y1={gy(fechado[0].eci) + 16} y2={gy(aberto[0].eci) - 16} p={saida(prog(t, 5400, 600))} />
          <g style={entra(t, 5800, { dy: 0, dx: -16, dur: 550 })}>
            <text x={xE + 30} y={cE - 34} className="rv-svg-label">{LS(o, "distância em janeiro", "gap in January")}</text>
            <text x={xE + 30} y={cE + 12} className="rv-gap">{Math.round(d.abertos.distanciaJan)} {LS(o, "pontos", "points")}</text>
          </g>
          <Colchete x={xD} y1={gy(fimF.eci) + 16} y2={gy(fimA.eci) - 16} p={saida(prog(t, 6500, 600))} />
          <g style={entra(t, 6900, { dy: 0, dx: 16, dur: 550 })}>
            <text x={xD - 30} y={cD + 4} textAnchor="end" className="rv-gap">{Math.round(d.abertos.distanciaHoje)}</text>
            <text x={xD - 30} y={cD + 40} textAnchor="end" className="rv-svg-label">{LS(o, "pontos em dezembro", "points in December")}</text>
          </g>
        </svg>
        <p className="rv-foot" style={surge(t, 900, 500)}>
          {o.en
            ? `Data: Epoch AI (ECI), CC BY, through Dec 4, 2026. Each dot on the line is a new record, in the company's color. Exact gap: ${num(d.abertos.distanciaJan)} and ${num(d.abertos.distanciaHoje)}.`
            : `Dados: Epoch AI (ECI), CC BY, até 4 dez. 2026. Cada ponto da linha é um novo recorde, na cor da empresa. Distância exata: ${num(d.abertos.distanciaJan)} e ${num(d.abertos.distanciaHoje)}.`}
        </p>
      </>
    );
  },
};

/* ─── Cena 4: o melhor Claude do início do ano já tem um rival aberto ─── */

function Barra({ t, inicio, nome, valor, cor }: { t: number; inicio: number; nome: string; valor: number; cor: string }) {
  const p = saida(prog(t, inicio, 1000));
  return (
    <div className="rv-bar">
      <span className="rv-bar-name">{nome}</span>
      <span className="rv-bar-track">
        <span className="rv-bar-fill" style={{ background: cor, transform: `scaleX(${(valor / 100) * p})` }} />
      </span>
      <strong className="rv-bar-value" style={surge(t, inicio + 750, 350)}>{valor}%</strong>
    </div>
  );
}

export const cena4: Cena = {
  id: 4,
  dur: 8500,
  titulo: ["Um rival aberto", "An open rival"],
  render: (t, _d, o) => (
    <>
      <Cabeca t={t} kicker={LS(o, "Modelos abertos", "Open models")}
        titulo={L(o, <>O melhor Claude do início do ano já tem um rival aberto</>, <>The best Claude from early this year now has an open rival</>)} />
      <div className="rv-vs">
        <div className="rv-card" style={entra(t, 800, { dy: 0, dx: -44, dur: 700 })}>
          <div className="rv-card-top"><Logo empresa="Anthropic" tam={58} /><small>Anthropic<br />{LS(o, "lançado em nov. 2025", "released Nov 2025")}</small></div>
          <strong>Claude Opus 4.5</strong>
          <p className="rv-card-line"><Lock size={34} strokeWidth={2} aria-hidden /><span>{LS(o, "Fechado: só se usa pela nuvem", "Closed: cloud access only")}</span></p>
        </div>
        <div className="rv-card rv-card--b" style={entra(t, 1450, { dy: 0, dx: 44, dur: 700 })}>
          <div className="rv-card-top"><Logo empresa="Qwen" tam={58} /><small>Alibaba<br />{LS(o, "lançado em 4 dez. 2026", "released Dec 4, 2026")}</small></div>
          <strong>Qwen4-35B</strong>
          <p className="rv-card-line"><LockOpen size={34} strokeWidth={2} aria-hidden /><span>{LS(o, "Aberto: pode baixar e rodar fora da nuvem", "Open: can be downloaded and run outside the cloud")}</span></p>
        </div>
        <span className="rv-approx" style={entra(t, 2150, { dy: 0, dur: 500 })}>×</span>
      </div>
      <section className="rv-evid" style={entra(t, 2900, { dy: 22 })}>
        <p className="rv-evid-title">{LS(o, "Acertos num teste com imagens e gráficos", "Correct answers on a test with images and charts")}</p>
        <p className="rv-evid-sub">{LS(o, "MMMU-Pro, o único teste já feito com os dois", "MMMU-Pro, the only test run on both")}</p>
        <Barra t={t} inicio={3300} nome="Opus 4.5" valor={74} cor={COR.Anthropic} />
        <Barra t={t} inicio={3300} nome="Qwen4-35B" valor={76} cor={COR.Qwen} />
      </section>
      <p className="rv-foot" style={surge(t, 700, 500)}>
        {LS(o, "Fonte: Artificial Analysis (MMMU-Pro), até 4 dez. 2026. No índice geral da Epoch AI, o antecessor do Qwen4 já estava na faixa do Opus 4.5.",
          "Source: Artificial Analysis (MMMU-Pro), through Dec 4, 2026. On Epoch AI's overall index, Qwen4's predecessor was already in Opus 4.5's range.")}
      </p>
    </>
  ),
};

/* ─── Cena 1: capa ─── */

export const cena1: Cena = {
  id: 1,
  dur: 3000,
  titulo: ["Capa", "Cover"],
  render: (t, d, o) => {
    const { fechado } = d.curvas;
    return (
      <div className="rv-capa">
        <svg className="rv-capa-linha" viewBox={`0 0 ${G.w} ${G.h}`} width={G.w} height={G.h} aria-hidden>
          <Curva degraus={fechado} p={suave(prog(t, 400, 2200))} cor="rgba(244, 247, 245, .3)" corPonto={() => "rgba(244, 247, 245, .45)"} />
        </svg>
        <h1 className="rv-capa-titulo" style={entra(t, 150, { dur: 800, dy: 36 })}>{LS(o, "Quanto a IA avançou em 2026?", "How far did AI advance in 2026?")}</h1>
        <p className="rv-capa-sub" style={entra(t, 800, { dur: 700 })}>{LS(o, "O que os dados mostram, de janeiro a 4 de dezembro", "What the data show, from January to December 4")}</p>
      </div>
    );
  },
};

/* ─── Cena 5: na prática, numa prova de especialistas ─── */

function Coluna({ t, o, inicio, valor, nome, quando, cor }: { t: number; o: Opcoes; inicio: number; valor: number; nome: string; quando: string; cor: string }) {
  const num = (v: number) => numero(v, o.en);
  const p = saida(prog(t, inicio, 1100));
  return (
    <div className="rv-col">
      <strong className="rv-col-valor" style={surge(t, inicio + 850, 400)}>{num(valor)}%</strong>
      <span className="rv-col-trilho"><span className="rv-col-barra" style={{ background: cor, transform: `scaleY(${(valor / 100) * p})` }} /></span>
      <span className="rv-col-nome" style={surge(t, inicio - 200, 400)}>{nome}</span>
      <small style={surge(t, inicio - 200, 400)}>{quando}</small>
    </div>
  );
}

export const cena5: Cena = {
  id: 5,
  dur: 7500,
  titulo: ["Uma prova de especialistas", "An expert-level exam"],
  render: (t, _d, o) => (
    <>
      <Cabeca t={t} kicker={LS(o, "Um teste concreto", "A concrete test")}
        titulo={L(o, <>Prova de especialistas: o Claude foi de 40% a 74% de acertos</>, <>Expert-level exam: Claude went from 40% to 74% correct</>)} />
      <p className="rv-explica" style={entra(t, 450, { dy: 14 })}>
        {L(o, <><strong>Humanity's Last Exam</strong>: 2.158 perguntas sem imagens, de matemática, ciências e humanidades, criadas e
        revisadas por especialistas.</>, <><strong>Humanity's Last Exam</strong>: 2,158 questions without images, in math, science and the
        humanities, written and reviewed by experts.</>)}
      </p>
      <div className="rv-cols" style={surge(t, 1000, 500)}>
        <Coluna t={t} o={o} inicio={1500} valor={39.9} nome="Claude Opus 4.6" quando={LS(o, "fevereiro", "February")} cor="rgba(244, 247, 245, .42)" />
        <Coluna t={t} o={o} inicio={2900} valor={74.3} nome="Claude Fable 5.2" quando={LS(o, "novembro", "November")} cor={COR.Anthropic} />
      </div>
      <p className="rv-foot" style={surge(t, 700, 500)}>
        {LS(o, "Fonte: Artificial Analysis, até 4 dez. 2026. Uma tentativa por pergunta, versão Max dos dois modelos. A prova completa tem 2.500 perguntas; as que usam imagem ficam de fora.",
          "Source: Artificial Analysis, through Dec 4, 2026. One attempt per question, Max version of both models. The full exam has 2,500 questions; those with images are left out.")}
      </p>
    </>
  ),
};

/* ─── Cena 6: o ano dos agentes ─── */

// Da linha do tempo do Panorama (aba Lancamentos, 04/12/2026): agentes lançados em 2026 pelas grandes
// empresas, com a data do primeiro acesso público. A contagem não serve de manchete: a régua tem 18
// ferramentas em 2025 e 17 em 2026. O que mudou foi quem lançou.
const AGENTES = [
  { mes: "jan.", month: "Jan", nome: "Claude Cowork", empresa: "Anthropic", cor: COR.Anthropic },
  { mes: "fev.", month: "Feb", nome: "Codex app", empresa: "OpenAI", cor: COR.OpenAI },
  { mes: "mai.", month: "May", nome: "Grok Build", empresa: "xAI", cor: "#d7dde0" },
  { mes: "mai.", month: "May", nome: "Antigravity 2.0", empresa: "Google", cor: COR.Google },
  { mes: "ago.", month: "Aug", nome: "Muse Code", empresa: "Meta", cor: "#3d8bff" },
  { mes: "ago.", month: "Aug", nome: "DeepSeek Harness", empresa: "DeepSeek", cor: "#7d93ff" },
  { mes: "set.", month: "Sep", nome: "Dots", empresa: "OpenAI", cor: COR.OpenAI },
];

export const cena6: Cena = {
  id: 6,
  dur: 8500,
  titulo: ["O ano dos agentes", "The year of agents"],
  render: (t, _d, o) => (
    <>
      <Cabeca t={t} kicker={LS(o, "O ano dos agentes", "The year of agents")}
        titulo={L(o, <>Seis grandes empresas lançaram sete agentes em 2026</>, <>Six major companies launched seven agents in 2026</>)} />
      <p className="rv-explica" style={entra(t, 450, { dy: 14 })}>
        {L(o, <><strong>Agentes</strong> são IAs que executam tarefas em vez de só responder: mexem em arquivos, rodam programas, usam o navegador.</>,
          <><strong>Agents</strong> are AIs that carry out tasks instead of just answering: they edit files, run programs, use the browser.</>)}
      </p>
      <p className="rv-agentes-cap" style={surge(t, 1100, 500)}>{LS(o, "Mês em que o público pôde começar a usar", "Month the public could start using it")}</p>
      <ol className="rv-agentes">
        <span className="rv-agentes-linha" style={{ transform: `scaleY(${suave(prog(t, 1300, 3600))})` }} />
        {AGENTES.map((a, i) => (
          <li key={a.nome} style={entra(t, 1500 + i * 480, { dy: 0, dx: 26, dur: 550 })}>
            <span className="rv-agentes-mes">{o.en ? a.month : a.mes}</span>
            <i style={{ background: a.cor }} />
            <strong>{a.nome}</strong>
            <span className="rv-agentes-emp">{a.empresa}</span>
          </li>
        ))}
      </ol>
      <p className="rv-foot" style={surge(t, 700, 500)}>
        {LS(o, "Fonte: linha do tempo do Panorama da IA (UFG), até 4 dez. 2026.", "Source: Panorama da IA timeline (UFG), through Dec 4, 2026.")}
      </p>
    </>
  ),
};

/* ─── Cena 8 (entra logo depois da capa): quantos lançamentos ─── */

function ColunaAno({ t, inicio, ano, valor, max, cor }: { t: number; inicio: number; ano: string; valor: number; max: number; cor: string }) {
  const p = saida(prog(t, inicio, 1100));
  return (
    <div className="rv-col">
      <strong className="rv-col-valor rv-col-valor--qtd" style={surge(t, inicio + 850, 400)}>{valor}</strong>
      <span className="rv-col-trilho"><span className="rv-col-barra" style={{ background: cor, transform: `scaleY(${(valor / max) * p})` }} /></span>
      <span className="rv-col-nome rv-col-ano" style={surge(t, inicio - 200, 400)}>{ano}</span>
    </div>
  );
}

export const cena8: Cena = {
  id: 8,
  dur: 6000,
  titulo: ["Lançamentos", "Launches"],
  render: (t, d, o) => {
    const { ano2025: a, ano2026: b } = d.lancamentos;
    const pct = Math.round(((b - a) / a) * 100);
    const max = Math.max(a, b) * 1.04;
    return (
      <>
        <Cabeca t={t} kicker={LS(o, "Lançamentos", "Launches")}
          titulo={L(o, <>2026 teve {b} lançamentos de IA, {pct}% a mais que 2025</>, <>2026 had {b} AI launches, {pct}% more than 2025</>)} />
        <p className="rv-explica" style={entra(t, 450, { dy: 14 })}>
          {L(o, <>Modelos e ferramentas liberados ao público entre <strong>1º de janeiro e 4 de dezembro</strong> de cada ano.</>,
            <>Models and tools released to the public between <strong>January 1 and December 4</strong> of each year.</>)}
        </p>
        <div className="rv-cols rv-cols--qtd" style={surge(t, 800, 400)}>
          <ColunaAno t={t} inicio={1100} ano="2025" valor={a} max={max} cor="rgba(244, 247, 245, .42)" />
          <ColunaAno t={t} inicio={1900} ano="2026" valor={b} max={max} cor={COR.Anthropic} />
          <span className="rv-qtd-selo" style={entra(t, 3200, { dy: 0, dur: 500 })}>+{pct}%</span>
        </div>
        <p className="rv-foot" style={surge(t, 700, 500)}>
          {o.en
            ? `Source: Panorama da IA timeline (UFG), counted on ${dataCurta(d.lancamentos.contadoEm, o)}. Each publicly available model or tool counts once.`
            : `Fonte: linha do tempo do Panorama da IA (UFG), contagem de ${dataCurta(d.lancamentos.contadoEm, o)}. Cada modelo ou ferramenta com acesso público conta uma vez.`}
        </p>
      </>
    );
  },
};

/* ─── Cena 7: encerramento ─── */

export const cena7: Cena = {
  id: 7,
  dur: 5500,
  titulo: ["O que fica de 2026", "What 2026 leaves behind"],
  render: (t, _d, o) => (
    <div className="rv-fim">
      <p className="rv-kicker" style={entra(t, 0, { dy: 18 })}>{LS(o, "O que fica de 2026", "What 2026 leaves behind")}</p>
      <p className="rv-fim-frase" style={entra(t, 200, { dur: 800, dy: 26 })}>
        {LS(o, "A IA que você usava em janeiro já não é a melhor de dezembro.", "The AI you used in January is no longer December's best.")}
      </p>
      <div className="rv-fim-assina" style={entra(t, 1500, { dur: 700 })}>
        <img src={import.meta.env.BASE_URL + "brand/observatorio-coruja.svg"} alt="" width={96} />
        <div>
          {!o.site && <small>{LS(o, "Os dados e a linha do tempo completa:", "The data and the full timeline:")}</small>}
          <strong>Observatório UFG-IA</strong>
          <span>lapig-ufg.github.io/observatorio-ia</span>
        </div>
      </div>
      <p className="rv-foot" style={surge(t, 1900, 500)}>
        {LS(o, "Dados: Epoch AI (ECI), Artificial Analysis e Panorama da IA (UFG), até 4 dez. 2026.",
          "Data: Epoch AI (ECI), Artificial Analysis and Panorama da IA (UFG), through Dec 4, 2026.")}
      </p>
    </div>
  ),
};

export const CENAS: Cena[] = [cena1, cena8, cena2, cena3, cena4, cena5, cena6, cena7];
