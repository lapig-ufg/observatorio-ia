/* Cartão da Retrospectiva desenhado em <canvas> (1080 × 1350, retrato 4:5,
   o formato que cabe em post e em slide). Nada de biblioteca: texto, formas
   e dois SVG (coruja e selo da empresa) carregados como imagem. */

import type { RetroLaunch, Retrospective } from "../../panoramaRetrospective";

type CardData = { retro: Retrospective; pick: RetroLaunch; english: boolean; owl: string };

const W = 1080, H = 1350;
const SERIF = 'Georgia, "Times New Roman", serif';
const SANS = 'Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';
const MONTHS_PT = ["jan.", "fev.", "mar.", "abr.", "mai.", "jun.", "jul.", "ago.", "set.", "out.", "nov.", "dez."];
const MONTHS_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function loadImage(src: string) {
  return new Promise<HTMLImageElement | null>((resolve) => {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => resolve(image);
    image.onerror = () => resolve(null);
    image.src = src;
  });
}

function markSvg(launch: RetroLaunch) {
  const initials = launch.company.replace(/[^A-Za-z0-9 ]/g, "").split(/\s+/).filter(Boolean).slice(0, 2).map((word) => word[0]).join("").toUpperCase() || "?";
  const body = launch.logoPath
    ? `<g transform="translate(4.95,4.95) scale(${12.1 / 24})" fill="#fff">${launch.logoPath}</g>`
    : `<text x="11" y="12" text-anchor="middle" dominant-baseline="central" font-size="8" font-weight="800" font-family="Arial" fill="#fff">${initials}</text>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 22 22" width="220" height="220"><circle cx="11" cy="11" r="11" fill="${launch.color}"/>${body}</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function shortDate(iso: string, english: boolean) {
  const month = Number(iso.slice(5, 7)) - 1;
  const day = Number(iso.slice(8, 10));
  return english ? `${MONTHS_EN[month]} ${day}, ${iso.slice(0, 4)}` : `${day} ${MONTHS_PT[month]} ${iso.slice(0, 4)}`;
}

/* Reduz a fonte até o texto caber na largura. */
function fit(context: CanvasRenderingContext2D, text: string, maxWidth: number, size: number, family: string, weight = "700") {
  let current = size;
  do {
    context.font = `${weight} ${current}px ${family}`;
    if (context.measureText(text).width <= maxWidth) break;
    current -= 2;
  } while (current > 18);
  return current;
}

export async function drawShareCard(canvas: HTMLCanvasElement, { retro, pick, english, owl }: CardData): Promise<Blob> {
  const t = (pt: string, en: string) => (english ? en : pt);
  canvas.width = W;
  canvas.height = H;
  const c = canvas.getContext("2d")!;
  const [owlImage, markImage] = await Promise.all([loadImage(owl), loadImage(markSvg(pick))]);
  await document.fonts?.ready;

  // Fundo: verde-noite, brilho de menta e de terracota, céu estrelado.
  c.fillStyle = "#0a382d";
  c.fillRect(0, 0, W, H);
  const glow = (x: number, y: number, r: number, color: string) => {
    const gradient = c.createRadialGradient(x, y, 0, x, y, r);
    gradient.addColorStop(0, color);
    gradient.addColorStop(1, "rgba(10,56,45,0)");
    c.fillStyle = gradient;
    c.fillRect(0, 0, W, H);
  };
  glow(900, 160, 620, "rgba(129,192,173,0.30)");
  glow(120, 1240, 560, "rgba(213,107,71,0.28)");
  let seed = retro.total * 97 + retro.year;
  const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let star = 0; star < 90; star += 1) {
    c.fillStyle = `rgba(255,255,255,${0.15 + random() * 0.5})`;
    c.beginPath();
    c.arc(random() * W, random() * H * 0.62, random() * 1.8 + 0.4, 0, Math.PI * 2);
    c.fill();
  }

  // Cabeçalho
  if (owlImage) c.drawImage(owlImage, 80, 76, 92, 80);
  c.fillStyle = "#cbe6d9";
  c.font = `700 24px ${SANS}`;
  c.fillText(t("OBSERVATÓRIO UFG-IA", "UFG-AI OBSERVATORY").split("").join(String.fromCharCode(8202)), 190, 108);
  c.fillStyle = "rgba(255,255,255,0.72)";
  c.font = `400 24px ${SANS}`;
  c.fillText(t("Panorama da IA generativa", "Generative AI Landscape"), 190, 142);

  // Título: "Retrospectiva 2026" numa linha, o ano em menta.
  c.fillStyle = "#ffffff";
  c.font = `600 66px ${SERIF}`;
  const kicker = t("Retrospectiva ", "The year in AI ");
  c.fillText(kicker, 80, 262);
  const kickerW = c.measureText(kicker).width;
  c.fillStyle = "#cbe6d9";
  c.font = `700 92px ${SERIF}`;
  c.fillText(String(retro.year), 80 + kickerW, 266);

  // Escolha da pessoa: no alto, como na prévia da tela.
  const boxY = 320;
  c.fillStyle = "rgba(255,255,255,0.08)";
  c.strokeStyle = "rgba(203,230,217,0.35)";
  c.lineWidth = 2;
  c.beginPath();
  c.roundRect(80, boxY, W - 160, 250, 28);
  c.fill();
  c.stroke();
  c.fillStyle = "#cbe6d9";
  c.font = `700 24px ${SANS}`;
  c.fillText(t("O LANÇAMENTO QUE MARCOU MEU ANO", "THE RELEASE THAT DEFINED MY YEAR"), 116, boxY + 58);
  if (markImage) c.drawImage(markImage, 116, boxY + 88, 104, 104);
  c.fillStyle = "#ffffff";
  fit(c, pick.model, W - 160 - 200, 76, SERIF, "700");
  c.fillText(pick.model, 244, boxY + 158);
  c.fillStyle = "rgba(255,255,255,0.72)";
  c.font = `400 26px ${SANS}`;
  c.fillText(`${pick.company} · ${shortDate(pick.date, english)}`, 244, boxY + 202);

  // Faixa dos meses: uma barra por mês, a do mês da escolha em terracota.
  const monthMax = Math.max(1, ...retro.months);
  const pickMonth = Number(pick.date.slice(5, 7)) - 1;
  retro.months.forEach((value, month) => {
    const barH = (value / monthMax) * 130;
    c.fillStyle = month === pickMonth ? "#d56b47" : "rgba(203,230,217,0.55)";
    c.fillRect(80 + month * 77, 790 - barH, 56, barH);
  });
  c.fillStyle = "rgba(255,255,255,0.6)";
  c.font = `400 20px ${SANS}`;
  c.fillText(t("lançamentos por mês · em destaque, o mês da minha escolha", "releases per month · highlighted: the month of my pick"), 80, 822);

  // Números
  const best = retro.records[retro.records.length - 1];
  const stats: Array<[string, string]> = [
    [String(retro.total), t("lançamentos registrados pela curadoria", "releases logged by the curators")],
    [String(retro.companyCount), t("empresas", "companies")],
    ...(retro.ampliada ? [[String(retro.ampliada.total), t(`na régua ampliada (${retro.ampliada.companies} empresas)`, `on the expanded timeline (${retro.ampliada.companies} companies)`)] as [string, string]] : []),
    ...(best ? [[String(best.score), t(`maior nota do índice · ${best.model}`, `top index score · ${best.model}`)] as [string, string]] : []),
  ];
  stats.slice(0, 4).forEach(([value, label], position) => {
    const x = 80 + (position % 2) * 470;
    const y = 930 + Math.floor(position / 2) * 150;
    c.fillStyle = position === 0 ? "#f08a62" : "#ffffff";
    c.font = `700 84px ${SERIF}`;
    c.fillText(value, x, y);
    c.fillStyle = "rgba(255,255,255,0.75)";
    fit(c, label, 430, 24, SANS, "400");
    c.fillText(label, x, y + 40);
  });

  // Rodapé
  c.fillStyle = "rgba(255,255,255,0.55)";
  c.font = `400 20px ${SANS}`;
  const cutoff = retro.closed ? "" : t(` · dados até ${shortDate(retro.cutoff, false)}`, ` · data through ${shortDate(retro.cutoff, true)}`);
  c.fillText(`lapig-ufg.github.io/observatorio-ia${cutoff}`, 80, H - 72);
  c.fillText(t("Fontes: planilha do Panorama (curadoria LAPIG/UFG) e Artificial Analysis", "Sources: Panorama spreadsheet (LAPIG/UFG curation) and Artificial Analysis"), 80, H - 44);

  return new Promise((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("canvas vazio"))), "image/png"));
}
