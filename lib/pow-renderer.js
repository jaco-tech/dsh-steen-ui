// Canvas renderer for the ASCII POW frames. Mirrors the client-half copy in
// lib/client.js so the renderer can be unit-tested in Node.
export const NOOP_RENDERER = { play() {}, redraw() {}, dispose() {} };

export function createPowRenderer(canvas, frames, env = {}) {
  const requestFrame = env.requestAnimationFrame ?? ((fn) => setTimeout(() => fn(Date.now()), 16));
  const cancelFrame = env.cancelAnimationFrame ?? ((id) => clearTimeout(id));
  const now = env.now ?? (() => Date.now());
  const reduced = env.reducedMotion ?? (() => false);
  const context = canvas && typeof canvas.getContext === "function" ? canvas.getContext("2d") : null;
  if (!context || typeof canvas.getBoundingClientRect !== "function") return NOOP_RENDERER;
  let started;
  let raf = 0;
  let last = -Infinity;
  let disposed = false;

  function paint(time) {
    const ctx = context;
    const rect = canvas.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const dpr = Math.min(env.devicePixelRatio ?? 1, 2);
    if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    if (started === undefined) return;
    const progress = (time - started) / frames.durationMs;
    if (progress >= 1) { started = undefined; return; }
    const index = Math.min(frames.frameCount - 1, Math.floor(progress * frames.frameCount));
    const rows = frames.frames[index];
    const cellW = width / frames.cols;
    const cellH = height / frames.rows;
    const style = typeof getComputedStyle === "function" ? getComputedStyle(canvas) : undefined;
    const color = style ? style.color : "currentColor";
    ctx.fillStyle = color;
    ctx.textBaseline = "middle";
    ctx.font = `${Math.max(6, Math.round(cellH * 1.05))}px "DejaVu Sans Mono", ui-monospace, monospace`;
    for (let r = 0; r < rows.length; r++) {
      const line = rows[r];
      for (let c = 0; c < line.length; c++) {
        const ch = line[c];
        if (ch === " " || ch === ".") continue;
        ctx.fillText(ch, c * cellW, (r + 0.5) * cellH);
      }
    }
  }

  function tick(time) {
    raf = 0;
    if (disposed) return;
    if (time - last >= 1000 / frames.frameRate) { paint(time); last = time; }
    if (started !== undefined) raf = requestFrame(tick);
  }

  function play() {
    if (disposed || reduced() || started !== undefined) return;
    started = now();
    last = -Infinity;
    tick(started);
  }

  function redraw() {
    if (!disposed) paint(now());
  }

  function dispose() {
    disposed = true;
    started = undefined;
    if (raf) cancelFrame(raf);
    raf = 0;
  }

  return { play, redraw, dispose };
}
