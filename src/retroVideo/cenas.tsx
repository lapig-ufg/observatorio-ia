// Cenas do vídeo da Retrospectiva 2026 (1080×1920). Cada cena é uma função pura do tempo (ms).
// Roteiro e fontes: docs/retrospectiva-2026.md. Números do ECI: public/data/retro-2026-eci.json.
import type { ReactNode } from "react";
import { Box, Lock, LockOpen, Monitor, Server } from "lucide-react";
import { LOGOS } from "./logos";
import { entra, num, prog, saida, suave, surge } from "./tempo";

export type Ponto = { nome: string; eci: number; lo: number; hi: number; data: string };
export type Escada = { empresa: string; abriu: Ponto; fecha: Ponto; ganho: number; degraus: Ponto[] };
export type Dados = { corte: string; escadas: Escada[]; cena4: { opus45: Ponto; qwen38_27b: Ponto } };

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
const xData = (iso: string) => {
  const ms = Date.parse(iso + "T00:00:00Z");
  return ESC.x0 + ESC.w * Math.max(0, (ms - INICIO) / (FIM - INICIO));
};
const yEci = (v: number) => ESC.h * (1 - (v - ESC.min) / (ESC.max - ESC.min));

/** Pontos da escada: horizontal até a data do recorde, sobe, segue até 4 de dezembro. */
function pontosEscada(e: Escada) {
  const pts: Array<[number, number]> = [[ESC.x0, yEci(e.degraus[0].eci)]];
  const cantos: Array<[number, number]> = [];
  for (const d of e.degraus.slice(1)) {
    const x = xData(d.data);
    pts.push([x, pts.at(-1)![1]], [x, yEci(d.eci)]);
    cantos.push([x, yEci(d.eci)]);
  }
  pts.push([ESC.x0 + ESC.w, pts.at(-1)![1]]);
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
  const { pts, cantos } = pontosEscada(e);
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

/* ─── Cena 4: o topo de janeiro virou aberto e pequeno ─── */

function Linha({ t, inicio, icone: [IcA, IcB], a, b }: { t: number; inicio: number; icone: [typeof Lock, typeof Lock]; a: ReactNode; b: ReactNode }) {
  return (
    <div className="rv-row" style={entra(t, inicio, { dy: 16, dur: 550 })}>
      <div className="rv-cell"><IcA size={34} strokeWidth={2} aria-hidden /><span>{a}</span></div>
      <div className="rv-cell rv-cell--b"><IcB size={34} strokeWidth={2} aria-hidden /><span>{b}</span></div>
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
  dur: 10000,
  render: (t) => (
    <>
      <Cabeca t={t} kicker="Janeiro × dezembro" titulo={<>O topo de janeiro virou aberto e pequeno</>} />
      <div className="rv-vs">
        <div className="rv-card" style={entra(t, 800, { dy: 0, dx: -44, dur: 700 })}>
          <div className="rv-card-top"><Logo empresa="Anthropic" tam={58} /><small>Anthropic<br />novembro de 2025</small></div>
          <strong>Claude Opus 4.5</strong>
          <span>o melhor da Anthropic em janeiro</span>
        </div>
        <div className="rv-card rv-card--b" style={entra(t, 1450, { dy: 0, dx: 44, dur: 700 })}>
          <div className="rv-card-top"><Logo empresa="Qwen" tam={58} /><small>Alibaba (Qwen)<br />4 de dezembro de 2026</small></div>
          <strong>Qwen4-35B-A3B</strong>
          <span>o primeiro modelo aberto do Qwen4</span>
        </div>
        <span className="rv-approx" style={entra(t, 2050, { dy: 0, dur: 500 })}>≈</span>
      </div>
      <div className="rv-rows">
        <Linha t={t} inicio={2300} icone={[Lock, LockOpen]} a="Fechado" b="Pesos abertos (Apache 2.0)" />
        <Linha t={t} inicio={2900} icone={[Server, Monitor]} a="Só nos servidores da Anthropic" b="Roda num PC com placa de vídeo de 24 GB" />
        <Linha t={t} inicio={3500} icone={[Box, Box]} a="Tamanho não divulgado" b={<>35 bilhões de parâmetros,<br />3 bilhões ativos a cada palavra</>} />
      </div>
      <section className="rv-evid" style={entra(t, 4300, { dy: 22 })}>
        <p className="rv-evid-label">MMMU-Pro · raciocínio com imagens e gráficos</p>
        <Barra t={t} inicio={4650} nome="Opus 4.5" valor={74} cor={COR.Anthropic} />
        <Barra t={t} inicio={4650} nome="Qwen4-35B" valor={76} cor={COR.Qwen} />
        <p className="rv-evid-note" style={surge(t, 6000, 500)}>
          No índice geral da Artificial Analysis, o Qwen4 supera o antecessor (25 × 20), que já estava
          na faixa do Opus 4.5 na Epoch AI.
        </p>
      </section>
      <p className="rv-foot" style={surge(t, 700, 500)}>
        Fontes: Artificial Analysis (MMMU-Pro, índice v5.0.2), Epoch AI (ECI), Qwen e Unsloth (versão de 4 bits). Até 4 dez. 2026.
      </p>
    </>
  ),
};

export const CENAS: Cena[] = [cena3, cena4];
