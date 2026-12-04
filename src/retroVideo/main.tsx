// Composição do vídeo da Retrospectiva 2026 para stories (1080×1920, 30 fps).
// Um relógio só: window.__setTime(ms) desenha o quadro daquele instante. Sem ?captura, toca em loop.
// Parâmetros: ?cenas=3,4 (quais cenas, na ordem) · ?t=5000 (congela num instante) · ?captura=1.
import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { CENAS, type Cena, type Dados } from "./cenas";
import { limitar, prog } from "./tempo";
import "./video.css";

declare global {
  interface Window {
    __setTime?: (ms: number) => Promise<void>;
    __duracao?: number;
    __pronto?: boolean;
  }
}

const SAIDA_MS = 450;
const CORUJA = import.meta.env.BASE_URL + "brand/observatorio-coruja.svg";
const params = new URLSearchParams(location.search);
const ids = (params.get("cenas") || "1,2,3,4,5,6,7").split(",").map(Number);
const cenas: Cena[] = ids.map((id) => CENAS.find((c) => c.id === id)).filter((c): c is Cena => Boolean(c));
const duracao = cenas.reduce((s, c) => s + c.dur, 0);

function quadro(t: number) {
  let resto = limitar(t, 0, duracao - 1);
  for (const c of cenas) {
    if (resto < c.dur) {
      // Saída: o conteúdo some sobre o fundo, que fica parado; a cena seguinte entra do vazio.
      const fora = 1 - prog(resto, c.dur - SAIDA_MS, SAIDA_MS);
      return { cena: c, local: resto, opacidade: fora * fora };
    }
    resto -= c.dur;
  }
  const ultima = cenas[cenas.length - 1];
  return { cena: ultima, local: ultima.dur - 1, opacidade: 0 };
}

let mudarTempo: (ms: number) => void = () => {};

function Video({ dados }: { dados: Dados }) {
  const [t, setT] = useState(() => Number(params.get("t") || 0));
  mudarTempo = setT;
  useEffect(() => {
    if (params.has("captura") || params.has("t")) return;
    let id = 0;
    const zero = performance.now();
    const tique = (agora: number) => { setT((agora - zero) % duracao); id = requestAnimationFrame(tique); };
    id = requestAnimationFrame(tique);
    return () => cancelAnimationFrame(id);
  }, []);
  const { cena, local, opacidade } = quadro(t);
  return (
    <div className="rv">
      <div className="rv-grain" aria-hidden />
      {/* No encerramento a coruja vai para a assinatura; a do canto some devagar. */}
      <img className="rv-owl" src={CORUJA} alt="Observatório UFG-IA" style={{ opacity: cena.id === 7 ? 0.92 * (1 - prog(local, 0, 500)) : 0.92 }} />
      <main key={cena.id} className="rv-scene" style={{ opacity: opacidade }}>
        {cena.render(local, dados)}
      </main>
    </div>
  );
}

async function iniciar() {
  const dados: Dados = await (await fetch(import.meta.env.BASE_URL + "data/retro-2026-eci.json")).json();
  const coruja = new Image();
  coruja.src = CORUJA;
  await coruja.decode();
  const raiz = createRoot(document.getElementById("video")!);
  flushSync(() => raiz.render(<Video dados={dados} />));
  window.__duracao = duracao;
  window.__setTime = async (ms: number) => {
    flushSync(() => mudarTempo(ms));
    await new Promise((r) => requestAnimationFrame(() => r(null)));
  };
  await document.fonts.ready;
  window.__pronto = true;
}

iniciar();
