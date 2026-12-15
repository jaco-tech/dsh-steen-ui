// Generates lib/frames.js: ASCII frames for the Steen POW boxing-glove punch.
// Timing follows assets-src/pow_punch.xml (from odoo-steen-addons/steen_rainbowman):
// glove, burst, shards and speed lines play once in 0.95 s with an overshoot ease;
// the home animation adds a short hold and fade. Deterministic: no randomness.
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

export const COLS = 96;
export const ROWS = 36;
export const FRAME_RATE = 24;
const POW_XML = readFileSync(new URL("../assets-src/pow_punch.xml", import.meta.url), "utf8");
const punchMatch = POW_XML.match(/srm-glove\s+([0-9.]+)s/);
export const PUNCH_MS = punchMatch ? Math.round(Number(punchMatch[1]) * 1000) : 950;
export const DURATION_MS = 2200;
export const FRAME_COUNT = Math.round((DURATION_MS / 1000) * FRAME_RATE);

const RAMP = " .:-=+*#%@";
const EASE_OVERSHOOT = (t) => {
  // ease-out-back, matching cubic-bezier(0.22, 0.9, 0.3, 1.06): starts at 0, overshoots, ends at 1
  const c1 = 1.06;
  const c3 = c1 + 1;
  const u = t - 1;
  return 1 + c3 * u * u * u + c1 * u * u;
};
const EASE_OUT = (t) => 1 - Math.pow(1 - t, 3);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

const LEVEL = { "-": 0.2, "+": 0.45, "*": 0.7, "#": 0.9, "@": 1, x: 0.6, o: 0.6 };

function drawLetter(grid, level, x, y) {
  if (y < 0 || y >= ROWS || x < 0 || x >= COLS) return;
  grid[y][x] = Math.max(grid[y][x], level);
}

const POW_GLYPHS = {
  P: [".###.", "#...#", "#...#", "####.", "#....", "#....", "#...."],
  O: [".###.", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  W: ["#...#", "#...#", "#...#", "#.#.#", "#.#.#", "##.##", "#...#"],
};

function stampPOW(grid, ox, oy, scale, level) {
  const text = "POW";
  let cx = ox;
  for (const letter of text) {
    const glyph = POW_GLYPHS[letter];
    for (let r = 0; r < glyph.length; r++) {
      for (let c = 0; c < glyph[r].length; c++) {
        if (glyph[r][c] !== "#") continue;
        for (let dy = 0; dy < scale; dy++)
          for (let dx = 0; dx < scale; dx++)
            drawLetter(grid, level * (level > 0.75 ? 1 : level > 0.45 ? 0.75 : 0.5), cx + c * scale + dx, oy + r * scale + dy);
      }
    }
    cx += 6 * scale;
  }
}

function stampGlove(grid, cx, cy, scale, level) {
  const halfW = Math.round(9 * scale);
  const halfH = Math.round(6 * scale);
  for (let y = cy - halfH; y <= cy + halfH; y++) {
    for (let x = cx - halfW; x <= cx + halfW; x++) {
      const nx = (x - cx) / halfW;
      const ny = (y - cy) / halfH;
      const d = nx * nx + ny * ny;
      if (d > 1) continue;
      // cuff at the left edge, later a bent wrist
      if (nx < -0.72 && Math.abs(ny) > 0.55) continue;
      if (nx < -0.55 && ny > 0.1 && ny < 0.45) continue;
      const ch = d > 0.82 ? 0.45 : d > 0.5 ? 0.9 : 1;
      drawLetter(grid, ch * level, x, y);
    }
  }
}

function stampRing(grid, cx, cy, radius, thickness, level, chars = "+*") {
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      const dx = (x - cx) / 2.1;
      const dy = y - cy;
      const r = Math.sqrt(dx * dx + dy * dy);
      if (Math.abs(r - radius) <= thickness) drawLetter(grid, (r > radius ? 0.7 : 0.9) * level, x, y);
    }
  }
}

export function buildFrames() {
  const frames = [];
  for (let i = 0; i < FRAME_COUNT; i++) {
    const ms = (i / FRAME_RATE) * 1000;
    const grid = new Array(ROWS).fill(null).map(() => new Array(COLS).fill(0));
    const progress = ms / PUNCH_MS;
    const t = clamp(progress, 0, 1);
    const cx = Math.round(COLS * 0.42);
    const cy = Math.round(ROWS * 0.55);
    const fade = ms < PUNCH_MS ? 1 : clamp(1 - (ms - PUNCH_MS - 350) / 600, 0, 1);
    if (fade > 0) {
      // speed lines trailing the glove (first 40% of the punch)
      if (t < 0.45) {
        const n = Math.round((1 - t / 0.45) * 8);
        for (let k = 0; k < n; k++) {
          const y = Math.round(ROWS * 0.28 + k * 2.2 + (k % 2));
          const len = Math.round((1 - t / 0.45) * (18 + k * 2));
          for (let x = 2; x < 2 + len; x++) drawLetter(grid, 0.2, x, y);
        }
      }
      // glove arrives from the left and overshoots in the middle
      const approach = EASE_OVERSHOOT(t);
      const gx = Math.round(-12 + (cx + 12) * clamp(approach, 0, 1.18));
      const scale = 0.7 + 0.5 * clamp(approach, 0, 1.12);
      if (t < 0.62) stampGlove(grid, gx, cy, scale * 0.9, 1);
      // impact burst + shards at ~0.45 of the punch
      if (t >= 0.42) {
        const bt = clamp((t - 0.42) / 0.45, 0, 1);
        const radius = 6 + EASE_OUT(bt) * 16;
        stampRing(grid, cx, cy, radius, 1.1, 1, bt < 0.5 ? "#*" : "+-");
        for (let s = 0; s < 10; s++) {
          const angle = (s / 10) * Math.PI * 2 + 0.3;
          const dist = radius + 4 + EASE_OUT(bt) * 8;
          const sx = Math.round(cx + Math.cos(angle) * dist * 2.1);
          const sy = Math.round(cy + Math.sin(angle) * dist);
          drawLetter(grid, 0.6, sx, sy);
          drawLetter(grid, 0.6, sx + 1, sy);
        }
        if (bt > 0.12) {
          const pscale = bt > 0.6 ? 2 : 1;
          const ox = cx + Math.round(8 + bt * 8);
          const oy = Math.max(1, cy - 16 - Math.round(bt * 4));
          stampPOW(grid, ox, oy, pscale, clamp(1.2 - bt * 0.7, 0.2, 1));
        }
      }
    }
    const rows = grid.map((row) => row.map((v) => RAMP[Math.round(clamp(v * fade, 0, 1) * (RAMP.length - 1))]).join(""));
    frames.push(rows);
  }
  return { cols: COLS, rows: ROWS, frameCount: FRAME_COUNT, frameRate: FRAME_RATE, durationMs: DURATION_MS, frames };
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  const data = buildFrames();
  const out = `// Generated by scripts/build-pow-frames.mjs from assets-src/pow_punch.xml. Do not edit.\nexport const POW_FRAMES = ${JSON.stringify(data)};\n`;
  writeFileSync(new URL("../lib/frames.js", import.meta.url), out);
  const clientPath = new URL("../lib/client.js", import.meta.url);
  const client = readFileSync(clientPath, "utf8");
  const start = "    // >>> POW_FRAMES";
  const end = "    // <<< POW_FRAMES";
  const a = client.indexOf(start);
  const b = client.indexOf(end);
  if (a < 0 || b < a) throw new Error("lib/client.js is missing the POW_FRAMES markers");
  const block = `${start}\n    var POW_FRAMES = ${JSON.stringify(data)};\n${end}`;
  writeFileSync(clientPath, client.slice(0, a) + block + client.slice(b + end.length));
  console.log(`wrote lib/frames.js and lib/client.js: ${data.frameCount} frames ${data.cols}x${data.rows}`);
}
