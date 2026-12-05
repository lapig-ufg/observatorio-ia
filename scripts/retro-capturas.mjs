// Tira uma captura de cada tela da Retrospectiva do site, no celular e no computador, depois que a
// animação de entrada termina. Serve para revisão (leitor cego, outra IA) e para a folha de contato.
// Pré-requisitos: servidor do Vite no ar (pnpm dev), playwright-core (PLAYWRIGHT_CORE) e um Chromium
// do Playwright (CHROMIUM), como no gravador do vídeo.
//
//   node scripts/retro-capturas.mjs --saida pasta [--url http://localhost:5173] [--en]
import { mkdir } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";

const args = Object.fromEntries(process.argv.slice(2).reduce((acc, a, i, arr) => (a.startsWith("--") ? [...acc, [a.slice(2), arr[i + 1]?.startsWith("--") ? "1" : arr[i + 1] ?? "1"]] : acc), []));
const base = args.url || "http://localhost:5173";
const url = `${base}/${args.en ? "en/" : ""}#panorama?retrospectiva`;
const saida = path.resolve(args.saida || "retro-capturas");
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_CORE || "playwright-core");

const FORMATOS = [
  { nome: "celular", viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
  { nome: "computador", viewport: { width: 1280, height: 820 }, deviceScaleFactor: 1 },
];

const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined });
for (const { nome, ...opcoes } of FORMATOS) {
  const pasta = path.join(saida, nome);
  await mkdir(pasta, { recursive: true });
  const pagina = await navegador.newPage(opcoes);
  pagina.on("pageerror", (e) => console.error(`[${nome}] erro na página:`, e.message));
  await pagina.goto(url);
  await pagina.waitForSelector(".rt-tela", { timeout: 30000 });
  const total = await pagina.locator(".retro-seg").count();
  for (let i = 0; i < total; i++) {
    await pagina.waitForTimeout(4500);
    const sobra = await pagina.evaluate(() => {
      const palco = document.querySelector(".retro-stage");
      return palco ? palco.scrollHeight - palco.clientHeight : 0;
    });
    const arquivo = path.join(pasta, `${String(i + 1).padStart(2, "0")}.png`);
    await pagina.screenshot({ path: arquivo });
    console.log(`${nome} ${i + 1}/${total}${sobra > 2 ? `  (rola ${sobra}px)` : ""}`);
    await pagina.keyboard.press("ArrowRight");
  }
  await pagina.close();
}
await navegador.close();
