// Cenas do vídeo da Retrospectiva 2026 (1080×1920). Cada cena é uma função pura do tempo (ms).
// Roteiro e fontes: docs/retrospectiva-2026.md. Números do ECI: public/data/retro-2026-eci.json.
import type { ReactNode } from "react";
import { Lock, LockOpen } from "lucide-react";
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

/** O que são os pontos, em letra legível: sem isto, os números só fazem sentido para quem lê as fontes. */
function Explica({ t }: { t: number }) {
  return (
    <p className="rv-explica" style={entra(t, 450, { dy: 14 })}>
      <strong>Pontos</strong> são a nota de capacidade da Epoch AI, que junta dezenas de testes numa escala só.
      Para comparar: o GPT-4, de 2023, tem 122.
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
          +{num(e.ganho)} <small>pontos no ano</small>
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
        <Cabeca t={t} kicker="1º de janeiro → 4 de dezembro" titulo={<>Quanto subiu o melhor modelo da Anthropic, do Google e da OpenAI</>} />
        <Explica t={t} />
        <div className="rv-axis" style={surge(t, 700, 500)}>
          <span>melhor em 1º jan.</span>
          <span>melhor em 4 dez.</span>
        </div>
        {ordem.map((e, i) => (
          <Painel key={e.empresa} t={t} e={e} inicio={900 + i * 2150} />
        ))}
        <p className="rv-foot" style={surge(t, 700, 500)}>
          Dados: Epoch AI (ECI), CC BY, até 4 dez. 2026. Cada degrau é um novo recorde da empresa no ano.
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

const rotulo = (r: Ponto) => `${r.nome} · ${num(r.eci)}`;

export const cena2: Cena = {
  id: 2,
  dur: 11000,
  render: (t, d) => {
    const { fechado, aberto } = d.curvas;
    const pF = suave(prog(t, 1300, 2200));
    const pA = suave(prog(t, 3700, 1800));
    const fimF = fechado.at(-1)!, fimA = aberto.at(-1)!;
    // Os nomes do começo saem antes de os colchetes entrarem no mesmo lugar.
    const nomesInicio = 1 - prog(t, 5900, 400);
    const xE = G.x0 + 56, xD = G.x1 - 30;
    // Rótulos dos colchetes no meio do vão livre entre as linhas (não entre as pontas), para não cruzar degraus.
    const cE = gy((fechado[0].eci + aberto[1].eci) / 2);
    // À direita, o rótulo fica um ponto abaixo do meio: acima dele há o degrau de julho do fechado.
    const cD = gy((fechado.at(-2)!.eci + fimA.eci) / 2 - 1);
    return (
      <>
        <Cabeca t={t} kicker="Fechados × abertos"
          titulo={<>Os abertos subiram junto, mas seguem {Math.round(d.abertos.distanciaHoje)} pontos atrás</>} />
        <Explica t={t} />
        <div className="rv-legend" style={surge(t, 900, 500)}>
          <span>1º jan.</span>
          <span className="rv-legend-key"><i style={{ background: COR_FECHADO }} />Melhor fechado</span>
          <span className="rv-legend-key"><i style={{ background: COR.Qwen }} />Melhor aberto</span>
          <span>4 dez.</span>
        </div>
        <svg className="rv-chart" viewBox={`0 0 ${G.w} ${G.h}`} width={G.w} height={G.h}>
          {[150, 160, 170].map((v) => <line key={v} x1={G.x0} x2={G.x1} y1={gy(v)} y2={gy(v)} className="rv-base" style={surge(t, 900, 500)} />)}
          <Curva degraus={aberto} p={pA} cor={COR.Qwen} corPonto={() => COR.Qwen} />
          <Curva degraus={fechado} p={pF} cor={COR_FECHADO} corPonto={(r) => corOrg(r.org)} />
          <text x={G.x0} y={gy(fechado[0].eci) + 46} className="rv-svg-label" style={{ opacity: Number(surge(t, 1150, 400).opacity) * nomesInicio }}>{rotulo(fechado[0])}</text>
          <text x={G.x1} y={gy(fimF.eci) - 28} textAnchor="end" className="rv-svg-label is-strong" style={entra(t, 3400, { dy: 10, dur: 600 })}>{rotulo(fimF)}</text>
          <text x={G.x0} y={gy(aberto[0].eci) + 46} className="rv-svg-label is-open" style={{ opacity: Number(surge(t, 3550, 400).opacity) * nomesInicio }}>{rotulo(aberto[0])}</text>
          <text x={G.x1} y={gy(fimA.eci) + 92} textAnchor="end" className="rv-svg-label is-strong is-open" style={entra(t, 5400, { dy: -10, dur: 600 })}>{rotulo(fimA)}</text>
          <Colchete x={xE} y1={gy(fechado[0].eci) + 16} y2={gy(aberto[0].eci) - 16} p={saida(prog(t, 6400, 600))} />
          <g style={entra(t, 6800, { dy: 0, dx: -16, dur: 550 })}>
            <text x={xE + 30} y={cE - 34} className="rv-svg-label">distância em janeiro</text>
            <text x={xE + 30} y={cE + 12} className="rv-gap">{Math.round(d.abertos.distanciaJan)} pontos</text>
          </g>
          <Colchete x={xD} y1={gy(fimF.eci) + 16} y2={gy(fimA.eci) - 16} p={saida(prog(t, 7700, 600))} />
          <g style={entra(t, 8100, { dy: 0, dx: 16, dur: 550 })}>
            <text x={xD - 30} y={cD + 4} textAnchor="end" className="rv-gap">{Math.round(d.abertos.distanciaHoje)}</text>
            <text x={xD - 30} y={cD + 40} textAnchor="end" className="rv-svg-label">de distância hoje</text>
          </g>
        </svg>
        <p className="rv-foot" style={surge(t, 900, 500)}>
          {`Dados: Epoch AI (ECI), CC BY, até 4 dez. 2026. Cada ponto da linha é um novo recorde, na cor da empresa. Distância exata: ${num(d.abertos.distanciaJan)} e ${num(d.abertos.distanciaHoje)}.`}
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
  dur: 9500,
  render: (t) => (
    <>
      <Cabeca t={t} kicker="Pesos abertos" titulo={<>O melhor Claude do início do ano já tem um rival aberto</>} />
      <div className="rv-vs">
        <div className="rv-card" style={entra(t, 800, { dy: 0, dx: -44, dur: 700 })}>
          <div className="rv-card-top"><Logo empresa="Anthropic" tam={58} /><small>Anthropic<br />lançado em nov. 2025</small></div>
          <strong>Claude Opus 4.5</strong>
          <p className="rv-card-line"><Lock size={34} strokeWidth={2} aria-hidden /><span>Fechado: só se usa pela nuvem</span></p>
        </div>
        <div className="rv-card rv-card--b" style={entra(t, 1450, { dy: 0, dx: 44, dur: 700 })}>
          <div className="rv-card-top"><Logo empresa="Qwen" tam={58} /><small>Alibaba<br />lançado em 4 dez. 2026</small></div>
          <strong>Qwen4-35B</strong>
          <p className="rv-card-line"><LockOpen size={34} strokeWidth={2} aria-hidden /><span>Aberto: qualquer um pode baixar e rodar</span></p>
        </div>
        <span className="rv-approx" style={entra(t, 2150, { dy: 0, dur: 500 })}>×</span>
      </div>
      <section className="rv-evid" style={entra(t, 2900, { dy: 22 })}>
        <p className="rv-evid-title">Acertos no teste MMMU-Pro</p>
        <p className="rv-evid-sub">perguntas sobre imagens e gráficos; único teste já feito com os dois</p>
        <Barra t={t} inicio={3300} nome="Opus 4.5" valor={74} cor={COR.Anthropic} />
        <Barra t={t} inicio={3300} nome="Qwen4-35B" valor={76} cor={COR.Qwen} />
      </section>
      <p className="rv-foot" style={surge(t, 700, 500)}>
        Fonte: Artificial Analysis (MMMU-Pro), até 4 dez. 2026. No índice geral da Epoch AI, o antecessor do Qwen4 já
        estava na faixa do Opus 4.5.
      </p>
    </>
  ),
};

/* ─── Cena 1: capa ─── */

export const cena1: Cena = {
  id: 1,
  dur: 4000,
  render: (t, d) => {
    const { fechado } = d.curvas;
    return (
      <div className="rv-capa">
        <svg className="rv-capa-linha" viewBox={`0 0 ${G.w} ${G.h}`} width={G.w} height={G.h} aria-hidden>
          <Curva degraus={fechado} p={suave(prog(t, 500, 2800))} cor="rgba(244, 247, 245, .3)" corPonto={() => "rgba(244, 247, 245, .45)"} />
        </svg>
        <h1 className="rv-capa-titulo" style={entra(t, 150, { dur: 800, dy: 36 })}>Quanto a IA avançou em 2026?</h1>
        <p className="rv-capa-sub" style={entra(t, 800, { dur: 700 })}>O que os dados mostram, de janeiro a 4 de dezembro</p>
      </div>
    );
  },
};

/* ─── Cena 5: na prática, numa prova de especialistas ─── */

function Coluna({ t, inicio, valor, nome, quando, cor }: { t: number; inicio: number; valor: number; nome: string; quando: string; cor: string }) {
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
  dur: 8500,
  render: (t) => (
    <>
      <Cabeca t={t} kicker="Um teste concreto" titulo={<>Numa prova de nível especialista, o Claude foi de 40% para 74% de acertos</>} />
      <p className="rv-explica" style={entra(t, 450, { dy: 14 })}>
        <strong>Humanity's Last Exam</strong>: 2.158 perguntas de texto, de matemática, ciências e humanidades, criadas e
        revisadas por especialistas.
      </p>
      <div className="rv-cols" style={surge(t, 1000, 500)}>
        <Coluna t={t} inicio={1500} valor={39.9} nome="Claude Opus 4.6" quando="fevereiro" cor="rgba(244, 247, 245, .42)" />
        <Coluna t={t} inicio={3100} valor={74.3} nome="Claude Fable 5.2" quando="novembro" cor={COR.Anthropic} />
      </div>
      <p className="rv-foot" style={surge(t, 700, 500)}>
        Fonte: Artificial Analysis, até 4 dez. 2026. Uma tentativa por pergunta, versão Max dos dois modelos. A prova completa
        tem 2.500 perguntas; as que usam imagem ficam de fora.
      </p>
    </>
  ),
};

/* ─── Cena 6: o ano dos agentes ─── */

// Da linha do tempo do Panorama (aba Lancamentos, 04/12/2026): agentes lançados em 2026 pelas grandes
// empresas, com a data do primeiro acesso público. A contagem não serve de manchete: a régua tem 18
// ferramentas em 2025 e 17 em 2026. O que mudou foi quem lançou.
const AGENTES = [
  { mes: "jan.", nome: "Claude Cowork", empresa: "Anthropic", cor: COR.Anthropic },
  { mes: "fev.", nome: "Codex app", empresa: "OpenAI", cor: COR.OpenAI },
  { mes: "mai.", nome: "Grok Build", empresa: "xAI", cor: "#d7dde0" },
  { mes: "mai.", nome: "Antigravity 2.0", empresa: "Google", cor: COR.Google },
  { mes: "ago.", nome: "Muse Code", empresa: "Meta", cor: "#3d8bff" },
  { mes: "ago.", nome: "DeepSeek Harness", empresa: "DeepSeek", cor: "#7d93ff" },
  { mes: "set.", nome: "Dots", empresa: "OpenAI", cor: COR.OpenAI },
];

export const cena6: Cena = {
  id: 6,
  dur: 9000,
  render: (t) => (
    <>
      <Cabeca t={t} kicker="O ano dos agentes" titulo={<>Seis grandes empresas lançaram sete agentes em 2026</>} />
      <p className="rv-explica" style={entra(t, 450, { dy: 14 })}>
        <strong>Agentes</strong> são IAs que executam tarefas em vez de só responder: mexem em arquivos, rodam programas, usam o navegador.
      </p>
      <p className="rv-agentes-cap" style={surge(t, 1100, 500)}>Mês em que o público pôde começar a usar</p>
      <ol className="rv-agentes">
        <span className="rv-agentes-linha" style={{ transform: `scaleY(${suave(prog(t, 1300, 3600))})` }} />
        {AGENTES.map((a, i) => (
          <li key={a.nome} style={entra(t, 1500 + i * 480, { dy: 0, dx: 26, dur: 550 })}>
            <span className="rv-agentes-mes">{a.mes}</span>
            <i style={{ background: a.cor }} />
            <strong>{a.nome}</strong>
            <span className="rv-agentes-emp">{a.empresa}</span>
          </li>
        ))}
      </ol>
      <p className="rv-foot" style={surge(t, 700, 500)}>
        Fonte: linha do tempo do Panorama da IA (UFG), até 4 dez. 2026.
      </p>
    </>
  ),
};

/* ─── Cena 7: encerramento ─── */

export const cena7: Cena = {
  id: 7,
  dur: 7000,
  render: (t) => (
    <div className="rv-fim">
      <p className="rv-kicker" style={entra(t, 0, { dy: 18 })}>2026 em três frases</p>
      {["O melhor modelo subiu de 157 para 173 pontos.", "Um modelo aberto já rivaliza com o melhor Claude de janeiro.", "E as grandes empresas lançaram agentes que executam tarefas."].map((f, i) => (
        <p key={i} className="rv-fim-frase" style={entra(t, 200 + i * 650, { dur: 750, dy: 26 })}>{f}</p>
      ))}
      <div className="rv-fim-assina" style={entra(t, 2400, { dur: 700 })}>
        <img src={import.meta.env.BASE_URL + "brand/observatorio-coruja.svg"} alt="" width={96} />
        <div>
          <strong>Observatório UFG-IA</strong>
          <span>lapig-ufg.github.io/observatorio-ia</span>
        </div>
      </div>
      <p className="rv-foot" style={surge(t, 2900, 500)}>
        Dados: Epoch AI (ECI), Artificial Analysis e Panorama da IA (UFG), até 4 dez. 2026.
      </p>
    </div>
  ),
};

export const CENAS: Cena[] = [cena1, cena2, cena3, cena4, cena5, cena6, cena7];
