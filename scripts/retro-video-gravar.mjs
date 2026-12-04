// Grava o vídeo da Retrospectiva quadro a quadro (Playwright) e monta o MP4 (ffmpeg).
// Pré-requisitos: servidor do Vite no ar (pnpm dev) e playwright-core acessível (PLAYWRIGHT_CORE
// aponta para o pacote, se não estiver nas dependências) com um Chromium instalado (CHROMIUM).
//
//   node scripts/retro-video-gravar.mjs --cenas 3,4 --saida pasta [--quadros 2000,5000] [--url http://localhost:5173]
//
// Com --quadros, só tira PNGs desses instantes (ms). Sem ele, grava todos os quadros a 30 fps em
// pasta/quadros/ e monta pasta/video.mp4 (H.264 yuv420p, crf 18, com faixa de áudio silenciosa).
import { mkdir, rm } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import path from "node:path";

const args = Object.fromEntries(process.argv.slice(2).reduce((acc, a, i, arr) => (a.startsWith("--") ? [...acc, [a.slice(2), arr[i + 1]]] : acc), []));
const FPS = 30;
const url = `${args.url || "http://localhost:5173"}/retro-video.html?captura=1&cenas=${args.cenas || "3,4"}`;
const saida = path.resolve(args.saida || "retro-video-saida");

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_CORE || "playwright-core");

const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined });
const pagina = await navegador.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
pagina.on("pageerror", (e) => console.error("Erro na página:", e.message));
await pagina.goto(url);
await pagina.waitForFunction(() => window.__pronto === true);
const duracao = await pagina.evaluate(() => window.__duracao);
const tela = pagina.locator(".rv");

if (args.quadros) {
  await mkdir(saida, { recursive: true });
  for (const ms of args.quadros.split(",").map(Number)) {
    await pagina.evaluate((t) => window.__setTime(t), ms);
    await tela.screenshot({ path: path.join(saida, `t${String(ms).padStart(6, "0")}.png`) });
  }
  console.log(`Quadros em ${saida}`);
} else {
  const pasta = path.join(saida, "quadros");
  await rm(pasta, { recursive: true, force: true });
  await mkdir(pasta, { recursive: true });
  const total = Math.round((duracao / 1000) * FPS);
  const inicio = Date.now();
  for (let i = 0; i < total; i++) {
    await pagina.evaluate((t) => window.__setTime(t), (i * 1000) / FPS);
    await tela.screenshot({ path: path.join(pasta, `q${String(i).padStart(5, "0")}.png`) });
    if (i % 60 === 0) console.log(`quadro ${i}/${total} (${Math.round((Date.now() - inicio) / 1000)} s)`);
  }
  const ffmpeg = spawnSync("ffmpeg", [
    "-y", "-loglevel", "error", "-framerate", String(FPS), "-i", path.join(pasta, "q%05d.png"),
    "-f", "lavfi", "-i", "anullsrc=channel_layout=stereo:sample_rate=48000",
    "-shortest", "-c:v", "libx264", "-profile:v", "high", "-pix_fmt", "yuv420p", "-crf", "18", "-tune", "film",
    "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", path.join(saida, "video.mp4"),
  ], { stdio: "inherit" });
  if (ffmpeg.status !== 0) process.exitCode = 1;
  else console.log(`Vídeo: ${path.join(saida, "video.mp4")} (${total} quadros)`);
}
await navegador.close();
