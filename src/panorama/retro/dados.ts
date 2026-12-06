/* Dados congelados da Retrospectiva (public/data/retro-2026-*.json), gerados por
   scripts/retro-eci.mjs (nota da Epoch AI), scripts/retro-lancamentos.mjs (régua
   do Panorama) e scripts/retro-testes.mjs (testes da Epoch). Corte: 4/12/2026.
   Fontes e regras: docs/retrospectiva-2026.md. */

import { assetUrl } from "../../catalog";

export type Modelo = { nome: string; eci: number; lo: number; hi: number; data: string; aberto?: boolean; bilhoes?: number; org?: string };
export type Versao = { d: string; c: string; m: string };
export type Lab = { empresa: string; abriu: Modelo; fecha: Modelo; ganho: number; semNota?: { nome: string; data: string } };
export type Trecho = { org: string; de: string; ate: string; modelos: string[] };
export type Teste = { chave: string; nome: string; jan: { nota: number; modelos: string[] }; hoje: { nota: number; modelos: string[] } };

export type DadosRetro = {
  corte: string;
  inicio: string;
  fronteira: { jan: Modelo; hoje: Modelo; ganho: number };
  labs: Lab[];
  lideranca: Trecho[];
  frenteHoje: Array<Modelo & { empresa: string }>;
  economico: { haikuJan: Modelo; haikuHoje: Modelo; melhorJan: Modelo };
  abertoPequeno: { opus45: Modelo; qwen38_27b: Modelo; inkling2mini: Modelo; melhorAbertoJan: Modelo };
  curvas: { fechado: Modelo[]; aberto: Modelo[] };
  abertos: { jan: Modelo; hoje: Modelo; distanciaJan: number; distanciaHoje: number };
  gpt4: Modelo;
  versoes: { ano2025: Versao[]; ano2026: Versao[] };
  /* Todos os lançamentos de 2026 na régua (marcos e secundários): data, ecossistema, empresa. */
  regua2026: Array<{ d: string; e: "na" | "cn" | "out"; c: string }>;
  testes: Teste[];
};

export async function carregarRetro(sinal?: AbortSignal): Promise<DadosRetro> {
  const ler = (nome: string) => fetch(assetUrl(`data/${nome}`), { signal: sinal }).then((r) => {
    if (!r.ok) throw new Error(`${nome}: ${r.status}`);
    return r.json();
  });
  const [eci, lanc, testes] = await Promise.all([ler("retro-2026-eci.json"), ler("retro-2026-lancamentos.json"), ler("retro-2026-testes.json")]);
  return {
    ...eci,
    inicio: "2026-01-01",
    versoes: { ano2025: lanc.fronteira.versoes2025, ano2026: lanc.fronteira.versoes2026 },
    regua2026: lanc.regua2026,
    testes: testes.testes,
  };
}

/* Nome da organização na Epoch → nome da empresa no Panorama (cor e logo). */
const ORG: Record<string, string> = { "Google DeepMind": "Google", Moonshot: "Moonshot AI", "Z.ai (Zhipu AI)": "Zhipu AI", "Meta AI": "Meta" };
export const empresaDe = (org = "") => ORG[org] || org;

/* Nome de tela de alguns modelos (o da Epoch é longo ou traz a data da versão). */
const NOME: Record<string, string> = {
  "Qwen3-235B-A22B-Thinking (Jul 2025)": "Qwen3 235B",
  "DeepSeek V4.1 Flash 1017": "DeepSeek V4.1 Flash",
};
export const nomeDe = (nome: string) => NOME[nome] || nome;

/* Posição de uma data no ano (0 a 1), de 1º de janeiro ao corte. */
export function fracao(data: string, inicio: string, fim: string) {
  const t = (d: string) => Date.parse(d + "T12:00:00Z");
  return Math.max(0, Math.min(1, (t(data) - t(inicio)) / (t(fim) - t(inicio))));
}

/* Mesma data, um ano depois (para pôr 2025 no eixo de 2026). */
export const noAnoDe = (data: string, ano: number) => `${ano}${data.slice(4)}`;
