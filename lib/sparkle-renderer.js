// Canvas sparkle/glow renderer for a click on blank home: a soft helderblauw
// halo and a handful of tiny sparkles around the Steen mark, then nothing.
// Mirrors the client-half copy in lib/client.js so it can be unit-tested.
export const NOOP_RENDERER = { play() {}, redraw() {}, dispose() {} };

export function createSparkleRenderer(canvas, env = {}) {
  const requestFrame = env.requestAnimationFrame ?? ((fn) => setTimeout(() => fn(Date.now()), 16));
  const cancelFrame = env.cancelAnimationFrame ?? ((id) => clearTimeout(id));
  const now = env.now ?? (() => Date.now());
  const reduced = env.reducedMotion ?? (() => false);
  const durationMs = env.durationMs ?? 1600;
  const sparkleCount = env.sparkleCount ?? 18;
  const context = canvas && typeof canvas.getContext === "function" ? canvas.getContext("2d") : null;
  if (!context || typeof canvas.getBoundingClientRect !== "function") return NOOP_RENDERER;
  let started;
  let raf = 0;
  let last = -Infinity;
  let disposed = false;
  let center = { x: 0.5, y: 0.45, w: 0.25 };

  function geometry() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(env.devicePixelRatio ?? 1, 2);
    if (canvas.width !== Math.round(rect.width * dpr) || canvas.height !== Math.round(rect.height * dpr)) {
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
    }
    return { width: rect.width, height: rect.height, dpr };
  }

  function paint(time) {
    const { width, height, dpr } = geometry();
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    context.clearRect(0, 0, width, height);
    if (started === undefined) return;
    const progress = (time - started) / durationMs;
    if (progress >= 1) { started = undefined; return; }
    const fade = Math.min(1, progress * 6, (1 - progress) * 3);
    const cx = center.x;
    const cy = center.y;
    const rx = Math.max(40, center.w * 0.55);
    const style = typeof getComputedStyle === "function" ? getComputedStyle(canvas) : undefined;
    const ink = style ? style.color : "currentColor";
    // soft halo behind the mark
    if (typeof context.createRadialGradient === "function") {
      const grad = context.createRadialGradient(cx, cy, 0, cx, cy, rx * 1.6);
      grad.addColorStop(0, ink);
      grad.addColorStop(0.35, ink);
      grad.addColorStop(1, "rgba(0,0,0,0)");
      context.save();
      context.globalAlpha = 0.05 * fade;
      context.fillStyle = grad;
      context.beginPath();
      context.arc(cx, cy, rx * 1.6, 0, Math.PI * 2);
      context.fill();
      context.restore();
    }
    // tiny sparkles drifting outward, deterministic from their index
    context.fillStyle = ink;
    for (let i = 0; i < sparkleCount; i++) {
      const seed = Math.sin((i + 1) * 12.9898) * 43758.5453;
      const r1 = seed - Math.floor(seed);
      const seed2 = Math.sin((i + 1) * 78.233) * 12543.321;
      const r2 = seed2 - Math.floor(seed2);
      const angle = r1 * Math.PI * 2;
      const distance = rx * (0.55 + r2 * 0.9 + progress * 0.7);
      const x = cx + Math.cos(angle) * distance * 1.35;
      const y = cy + Math.sin(angle) * distance * 0.9;
      const twinkle = Math.max(0, Math.sin(Math.PI * ((progress * (0.8 + r2) + r1) % 1)));
      const alpha = 0.55 * twinkle * fade;
      if (alpha < 0.02) continue;
      const size = 1.8 + r2 * 2.4;
      context.globalAlpha = alpha;
      context.beginPath();
      context.arc(x, y, size, 0, Math.PI * 2);
      context.fill();
    }
    context.globalAlpha = 1;
  }

  function tick(time) {
    raf = 0;
    if (disposed) return;
    if (time - last >= 1000 / 30) { paint(time); last = time; }
    if (started !== undefined) raf = requestFrame(tick);
  }

  function play(at) {
    if (disposed || reduced() || started !== undefined) return;
    if (at) center = at;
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
