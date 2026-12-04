// Cenas do vídeo da Retrospectiva 2026 (1080×1920). Cada cena é uma função pura do tempo (ms).
// Roteiro e fontes: docs/retrospectiva-2026.md. Números do ECI: public/data/retro-2026-eci.json.
import type { ReactNode } from "react";
import { Box, Lock, LockOpen, Monitor, Server } from "lucide-react";
import { LOGOS } from "./logos";
import { entra, num, prog, saida, suave, surge } from "./tempo";

export type Ponto = { nome: string; eci: number; lo: number; hi: number; data: string };
export type Escada = { empresa: string; abriu: Ponto; fecha: Ponto; ganho: number; degraus: Ponto[] };
export type Recorde = Ponto & { org: string };
export type Dados = {
  corte: string; escadas: Escada[]; cena4: { opus45: Ponto; qwen38_27b: Ponto };
  fronteira: { ganho: number };
  curvas: { fechado: Recorde[]; aberto: Recorde[] };
  abertos: { distanciaJan: number; distanciaHoje: number };
};

export type Cena = { id: number; dur: number; render: (t: number, d: Dados) => ReactNode };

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

/* ─── Cena 3: com que modelo cada uma abriu e fecha o ano ─── */

const INICIO = Date.UTC(2026, 0, 1);
const FIM = Date.UTC(2026, 11, 4);
const ESC = { x0: 0, w: 880, h: 118, min: 150, max: 174 };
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

function Painel({ t, e, inicio }: { t: number; e: Escada; inicio: number }) {
  const DESENHO = 1500;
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
          +{num(e.ganho)} <small>pontos</small>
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
  dur: 9500,
  render: (t, d) => {
    const ordem = ["Anthropic", "Google", "OpenAI"].map((n) => d.escadas.find((e) => e.empresa === n)!);
    return (
      <>
        <Cabeca t={t} kicker="1º de janeiro → 4 de dezembro" titulo={<>Com que modelo cada uma abriu e fecha o ano</>} />
        <div className="rv-axis" style={surge(t, 700, 500)}>
          <span>1º jan.</span>
          <span>Nota no índice de capacidade da Epoch AI</span>
          <span>4 dez.</span>
        </div>
        {ordem.map((e, i) => (
          <Painel key={e.empresa} t={t} e={e} inicio={900 + i * 2150} />
        ))}
        <p className="rv-foot" style={surge(t, 700, 500)}>
          Dados: Epoch AI (ECI), CC BY, até 4 dez. 2026. Cada degrau é um novo recorde da empresa.
        </p>
      </>
    );
  },
};

/* ─── Cenas 2 e 5: o melhor fechado e o melhor aberto ao longo do ano ─── */

const G = { w: 936, h: 920, x0: 12, x1: 924, yTop: 110, yBot: 840, min: 144, max: 176 };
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

function Legenda({ t }: { t: number }) {
  return (
    <div className="rv-legend" style={surge(t, 500, 500)}>
      <span>1º jan.</span>
      <span className="rv-legend-key"><i style={{ background: COR_FECHADO }} />Melhor fechado</span>
      <span className="rv-legend-key"><i style={{ background: COR.Qwen }} />Melhor aberto</span>
      <span>4 dez.</span>
    </div>
  );
}

const rotulo = (r: Ponto) => `${r.nome} · ${num(r.eci)}`;

export const cena2: Cena = {
  id: 2,
  dur: 8000,
  render: (t, d) => {
    const { fechado, aberto } = d.curvas;
    const pF = suave(prog(t, 900, 2500));
    const pA = suave(prog(t, 3700, 2000));
    const fimF = fechado.at(-1)!, fimA = aberto.at(-1)!;
    return (
      <>
        <Cabeca t={t} kicker="1º de janeiro → 4 de dezembro" titulo={<>O topo subiu {num(d.fronteira.ganho)} pontos</>} />
        <Legenda t={t} />
        <svg className="rv-chart" viewBox={`0 0 ${G.w} ${G.h}`} width={G.w} height={G.h}>
          {[150, 160, 170].map((v) => <line key={v} x1={G.x0} x2={G.x1} y1={gy(v)} y2={gy(v)} className="rv-base" style={surge(t, 500, 500)} />)}
          <Curva degraus={aberto} p={pA} cor={COR.Qwen} corPonto={() => COR.Qwen} />
          <Curva degraus={fechado} p={pF} cor={COR_FECHADO} corPonto={(r) => corOrg(r.org)} />
          <text x={G.x0} y={gy(fechado[0].eci) + 50} className="rv-svg-label" style={surge(t, 750, 400)}>{rotulo(fechado[0])}</text>
          <text x={G.x1} y={gy(fimF.eci) - 30} textAnchor="end" className="rv-svg-label is-strong" style={entra(t, 3300, { dy: 10, dur: 600 })}>{rotulo(fimF)}</text>
          <text x={G.x0} y={gy(aberto[0].eci) + 50} className="rv-svg-label is-open" style={surge(t, 3550, 400)}>{rotulo(aberto[0])}</text>
          <text x={G.x1} y={gy(fimA.eci) + 105} textAnchor="end" className="rv-svg-label is-strong is-open" style={entra(t, 5600, { dy: -10, dur: 600 })}>{rotulo(fimA)}</text>
        </svg>
        <p className="rv-foot" style={surge(t, 700, 500)}>
          Nota no índice de capacidade da Epoch AI (ECI), CC BY, até 4 dez. 2026. Cada ponto é um novo recorde; a cor diz de que empresa.
        </p>
      </>
    );
  },
};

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

export const cena5: Cena = {
  id: 5,
  dur: 8000,
  render: (t, d) => {
    const { fechado, aberto } = d.curvas;
    const fimF = fechado.at(-1)!, fimA = aberto.at(-1)!;
    const xE = G.x0 + 56, xD = G.x1 - 30;
    // Rótulos no meio do vão livre entre as linhas (não entre as pontas), para não cruzar os degraus.
    const cE = gy((fechado[0].eci + aberto[1].eci) / 2);
    const cD = gy((fechado.at(-2)!.eci + fimA.eci) / 2);
    return (
      <>
        <Cabeca t={t} kicker="Fechados × abertos" titulo={<>Mas a distância não fechou</>} />
        <Legenda t={t} />
        <svg className="rv-chart" viewBox={`0 0 ${G.w} ${G.h}`} width={G.w} height={G.h}>
          <g style={surge(t, 500, 600)}>
            {[150, 160, 170].map((v) => <line key={v} x1={G.x0} x2={G.x1} y1={gy(v)} y2={gy(v)} className="rv-base" />)}
            <Curva degraus={aberto} p={1} cor={COR.Qwen} corPonto={() => COR.Qwen} />
            <Curva degraus={fechado} p={1} cor={COR_FECHADO} corPonto={(r) => corOrg(r.org)} />
          </g>
          <Colchete x={xE} y1={gy(fechado[0].eci) + 16} y2={gy(aberto[0].eci) - 16} p={saida(prog(t, 1500, 600))} />
          <g style={entra(t, 1950, { dy: 0, dx: -16, dur: 550 })}>
            <text x={xE + 34} y={cE + 2} className="rv-gap">{Math.round(d.abertos.distanciaJan)} pontos</text>
            <text x={xE + 34} y={cE + 40} className="rv-svg-label">em janeiro</text>
          </g>
          <Colchete x={xD} y1={gy(fimF.eci) + 16} y2={gy(fimA.eci) - 16} p={saida(prog(t, 3100, 600))} />
          <g style={entra(t, 3550, { dy: 0, dx: 16, dur: 550 })}>
            <text x={xD - 34} y={cD + 2} textAnchor="end" className="rv-gap">{Math.round(d.abertos.distanciaHoje)}</text>
            <text x={xD - 34} y={cD + 40} textAnchor="end" className="rv-svg-label">pontos agora</text>
          </g>
        </svg>
        <p className="rv-foot" style={surge(t, 700, 500)}>
          {`${num(d.abertos.distanciaJan)} e ${num(d.abertos.distanciaHoje)} pontos no ECI da Epoch AI (CC BY), até 4 dez. 2026. Melhor aberto: ${aberto[0].nome} em janeiro, ${fimA.nome} agora.`}
        </p>
      </>
    );
  },
};

/* ─── Cena 4: o nível do melhor Claude de janeiro já roda num PC ─── */

function Linha({ t, inicio, icone: [IcA, IcB], a, b }: { t: number; inicio: number; icone: [typeof Lock, typeof Lock]; a: ReactNode; b: ReactNode }) {
  return (
    <div className="rv-row" style={entra(t, inicio, { dy: 16, dur: 550 })}>
      <div className="rv-cell"><IcA size={38} strokeWidth={2} aria-hidden /><span>{a}</span></div>
      <div className="rv-cell rv-cell--b"><IcB size={38} strokeWidth={2} aria-hidden /><span>{b}</span></div>
    </div>
  );
}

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
  dur: 9500,
  render: (t) => (
    <>
      <Cabeca t={t} kicker="Aberto e pequeno" titulo={<>O nível do melhor Claude de janeiro já roda num PC</>} />
      <div className="rv-vs">
        <div className="rv-card" style={entra(t, 800, { dy: 0, dx: -44, dur: 700 })}>
          <div className="rv-card-top"><Logo empresa="Anthropic" tam={58} /><small>Anthropic<br />nov. 2025</small></div>
          <strong>Claude Opus 4.5</strong>
        </div>
        <div className="rv-card rv-card--b" style={entra(t, 1450, { dy: 0, dx: 44, dur: 700 })}>
          <div className="rv-card-top"><Logo empresa="Qwen" tam={58} /><small>Alibaba<br />4 dez. 2026</small></div>
          <strong>Qwen4-35B</strong>
        </div>
        <span className="rv-approx" style={entra(t, 2050, { dy: 0, dur: 500 })}>≈</span>
      </div>
      <div className="rv-rows">
        <Linha t={t} inicio={2500} icone={[Lock, LockOpen]} a="Fechado" b="Aberto" />
        <Linha t={t} inicio={3100} icone={[Server, Monitor]} a="Só na nuvem da Anthropic" b="Roda num PC com placa de vídeo de 24 GB" />
      </div>
      <section className="rv-evid" style={entra(t, 3900, { dy: 22 })}>
        <p className="rv-evid-label">MMMU-Pro · imagens e gráficos</p>
        <Barra t={t} inicio={4250} nome="Opus 4.5" valor={74} cor={COR.Anthropic} />
        <Barra t={t} inicio={4250} nome="Qwen4-35B" valor={76} cor={COR.Qwen} />
      </section>
      <p className="rv-foot" style={surge(t, 700, 500)}>
        Fontes: Artificial Analysis (MMMU-Pro; no índice v5.0.2, o Qwen4 faz 25 e o antecessor, 20, que a Epoch AI põe
        na faixa do Opus 4.5) e Unsloth (versão de 4 bits). Até 4 dez. 2026.
      </p>
    </>
  ),
};

export const CENAS: Cena[] = [cena2, cena3, cena4, cena5];
