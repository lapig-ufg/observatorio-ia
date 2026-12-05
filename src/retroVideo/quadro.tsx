// Um quadro do vídeo: fundo, coruja no canto e a cena no instante `local` (ms).
// Usado pela página de gravação (main.tsx) e pela Retrospectiva do site (src/panorama/retro).
import { prog } from "./tempo";
import type { Cena, Dados, Opcoes } from "./cenas";
import "./video.css";

export const CORUJA = import.meta.env.BASE_URL + "brand/observatorio-coruja.svg";
/** Quanto dura a saída de cada cena no vídeo: o conteúdo some sobre o fundo parado. */
export const SAIDA_MS = 450;

export function Quadro({ cena, local, opacidade = 1, dados, o }: { cena: Cena; local: number; opacidade?: number; dados: Dados; o: Opcoes }) {
  return (
    <div className={`rv${o.site ? " rv--site" : ""}`} lang={o.en ? "en" : "pt-BR"}>
      <div className="rv-grain" aria-hidden />
      {/* No encerramento a coruja vai para a assinatura; a do canto some devagar. */}
      <img className="rv-owl" src={CORUJA} alt="" style={{ opacity: cena.id === 7 ? 0.92 * (1 - prog(local, 0, 500)) : 0.92 }} />
      <main key={cena.id} className="rv-scene" style={{ opacity: opacidade }}>
        {cena.render(local, dados, o)}
      </main>
    </div>
  );
}

/** Lê os dados congelados das cenas (ECI, régua de lançamentos e testes da Epoch). */
export async function carregarDados(sinal?: AbortSignal): Promise<Dados> {
  const base = import.meta.env.BASE_URL + "data/";
  const ler = (nome: string) => fetch(base + nome, { signal: sinal }).then((r) => {
    if (!r.ok) throw new Error(`${nome}: ${r.status}`);
    return r.json();
  });
  const [eci, lancamentos, testes] = await Promise.all([ler("retro-2026-eci.json"), ler("retro-2026-lancamentos.json"), ler("retro-2026-testes.json")]);
  return { ...eci, lancamentos, testes };
}
