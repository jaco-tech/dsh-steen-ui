// Browser half of @jaco-tech/dsh-steen-ui (DSH client module format).
window.__ModuleLoader__.load({
  id: "@jaco-tech/dsh-steen-ui",
  meta: function () {
    return {
      stylesheets: {
        "steen.css": {
          text: function (context) {
            var asset = function (name) {
              return context && typeof context.asset === "function"
                ? context.asset("plugins/@jaco-tech/dsh-steen-ui/assets/" + name)
                : "/plugins/@jaco-tech/dsh-steen-ui/assets/" + name;
            };
            return [
              '@font-face { font-family: "Barlow"; font-weight: 700; font-style: normal; src: url("' + asset("Barlow-Bold.ttf") + '") format("truetype"); }',
              '@font-face { font-family: "Barlow"; font-weight: 800; font-style: normal; src: url("' + asset("Barlow-ExtraBold.ttf") + '") format("truetype"); }',
              // Sidebar brand row: stack the Steen wordmark over "Assistant" + caption, like the logo's tagline.
              '[class$="_brandIdentity"]:has(.steen-brand-name) { flex-direction: column; align-items: flex-start; gap: 2px; }',
              '[class$="_brandName"]:has(.steen-brand-name) { margin-left: 0; }',
              'button:has(.steen-brand-name) { height: auto; min-height: 24px; overflow: visible; padding: 2px 0; }',
            '.steen-logo-mark { height: 28px; width: auto; display: block; }',
              '.steen-hero-mark { width: 100%; max-width: 560px; height: auto; display: block; margin: 0 auto; transition: filter .25s ease; }',
              '[class$="_fishHitbox"]:has(.steen-hero-mark) { display: block; width: 100%; max-width: 560px; }',
              '[class$="_headline"]:has(.steen-hero-mark) { width: 100%; max-width: 560px; }',
              '[class$="_headline"]:has(.steen-hero-mark) [class$="_titleGroup"] { display: none; }',
              '.steen-hero-mark.steen-glow { animation: steen-glow 1.4s ease-out; }',
              '@keyframes steen-glow { 0% { filter: drop-shadow(0 0 0 rgba(29,170,226,0)); } 30% { filter: drop-shadow(0 0 10px rgba(29,170,226,.55)); } 100% { filter: drop-shadow(0 0 0 rgba(29,170,226,0)); } }',
              '.steen-brand-name { display: flex; flex-direction: column; justify-content: flex-start; align-items: flex-start; min-width: 0; gap: 0; }',
              '.steen-brand-title { font-family: var(--ds-font-family-text); font-weight: 500; font-size: 9.5px; letter-spacing: .02em; color: var(--dsw-alias-label-secondary); line-height: 1.1; white-space: nowrap; }',
              '.steen-brand-powered { font-size: 7.5px; color: var(--dsw-alias-label-secondary); opacity: .8; line-height: 1.15; white-space: nowrap; }',
              // Hide the DeepSeek-account Feedback and Sign in rows in the sidebar account menu (we use OpenRouter keys).
              '[role="menuitem"]:has([data-icon="dsw-icon-paper-plane-outline-regular"]), [role="menuitem"]:has([data-icon="dsw-icon-user-outline-regular"]) { display: none; }',
              '.steen-home-frame { display: contents; }',
              '.steen-sparkle-canvas { z-index: -1; pointer-events: none; opacity: .9; width: 100%; height: 100%; color: var(--dsw-alias-brand-primary); display: block; position: absolute; inset: 0; }',
              'h1, h2, h3, .dsw-markdown h1, .dsw-markdown h2, .dsw-markdown h3 { font-family: var(--dsw-font-family-brand); }'
            ].join("\n");
          }
        }
      }
    };
  },
  factory: function (require) {
    var module = { exports: {} };
    var React = require("react");
    var h = React.createElement;

    var name = "dsh-steen-ui-client";
    var inject = ["slots", "theme"];

    var CONTROLS =
      'button, a, input, textarea, select, label, [contenteditable], [role="button"], [role="dialog"], [role="menu"], [role="listbox"], [data-composer-card]';

    function isBlankClick(event) {
      var target = event.target;
      var frame = event.currentTarget;
      var selection = window.getSelection();
      return (
        event.button === 0 &&
        frame.contains(target) &&
        target.closest(CONTROLS) === null &&
        !(selection !== null && !selection.isCollapsed && frame.contains(selection.anchorNode))
      );
    }

    var TOKENS = {
      "--dsw-alias-brand-primary": { light: "#1DAAE2", dark: "#1DAAE2" },
      "--dsw-alias-button-info-fill": { light: "#1DAAE2", dark: "#1DAAE2" },
      "--dsw-alias-brand-text": { light: "#036082", dark: "#AAE0F5" },
      "--dsw-alias-label-primary": { light: "#036082", dark: "#AAE0F5" },
      "--dsw-alias-state-business-primary": { light: "#1DAAE2", dark: "#1DAAE2" },
      "--dsw-alias-border-l1": { light: "#E4E7EA", dark: "#E4E7EA" },
      "--dsw-alias-bg-layer-1": { light: "#F7F8F9", dark: "#202124" },
      "--dsw-font-family-brand": { light: '"Barlow", Arial, sans-serif', dark: '"Barlow", Arial, sans-serif' },
    };

    var ASSET_BASE = "/plugins/@jaco-tech/dsh-steen-ui/assets/";

    function isDarkMark(props) {
      if (props && typeof props.useTheme === "function") {
        var active = props.useTheme(function (s) { return s.active; });
        return Boolean(active && active.colorScheme === "dark");
      }
      return false;
    }

    function SteenBrandMark(props) {
      var file = isDarkMark(props) ? "assistant-logo-dark.svg" : "assistant-logo-light.svg";
      return h("img", {
        className: "steen-logo-mark",
        src: ASSET_BASE + file,
        alt: "Steen Assistant",
      });
    }

    function SteenBrandName() {
      return h(
        "div",
        { className: "steen-brand-name" },
        h("span", { className: "steen-brand-powered" }, "powered by DeepSeek")
      );
    }

    function SteenHeroMark(props) {
      var file = isDarkMark(props) ? "steen-logo-secondary-white.svg" : "steen-logo-secondary.svg";
      return h("img", {
        className: "steen-hero-mark",
        src: ASSET_BASE + file,
        alt: "Steen",
      });
    }

    function createSparkleRenderer(canvas) {
      if (!canvas || typeof canvas.getContext !== "function") return null;
      var ctx = canvas.getContext("2d");
      if (!ctx) return null;
      var media = typeof matchMedia === "function" ? matchMedia("(prefers-reduced-motion: reduce)") : null;
      var started;
      var raf = 0;
      var last = -Infinity;
      var disposed = false;
      var duration = 1600;
      var count = 22;
      var center = { x: 0.5, y: 0.45, w: 0.2 };

      function paint(time) {
        var rect = canvas.getBoundingClientRect();
        var width = rect.width;
        var height = rect.height;
        var dpr = Math.min(window.devicePixelRatio || 1, 2);
        if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
          canvas.width = Math.round(width * dpr);
          canvas.height = Math.round(height * dpr);
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, width, height);
        if (started === undefined) return;
        var progress = (time - started) / duration;
        if (progress >= 1) { started = undefined; return; }
        var fade = Math.min(1, progress * 6, (1 - progress) * 3);
        var cx = center.x;
        var cy = center.y;
        var rx = Math.max(40, center.w * 0.55);
        var ink = getComputedStyle(canvas).color;
        if (typeof ctx.createRadialGradient === "function") {
          var grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, rx * 1.6);
          grad.addColorStop(0, ink);
          grad.addColorStop(0.35, ink);
          grad.addColorStop(1, "rgba(0,0,0,0)");
          ctx.save();
          ctx.globalAlpha = 0.1 * fade;
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(cx, cy, rx * 1.6, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        ctx.fillStyle = ink;
        for (var i = 0; i < count; i++) {
          var seed = Math.sin((i + 1) * 12.9898) * 43758.5453;
          var r1 = seed - Math.floor(seed);
          var seed2 = Math.sin((i + 1) * 78.233) * 12543.321;
          var r2 = seed2 - Math.floor(seed2);
          var angle = r1 * Math.PI * 2;
          var distance = rx * (0.55 + r2 * 0.9 + progress * 0.7);
          var x = cx + Math.cos(angle) * distance * 1.35;
          var y = cy + Math.sin(angle) * distance * 0.9;
          var twinkle = Math.max(0, Math.sin(Math.PI * ((progress * (0.8 + r2) + r1) % 1)));
          var alpha = 0.55 * twinkle * fade;
          if (alpha < 0.02) continue;
          ctx.globalAlpha = alpha;
          ctx.beginPath();
          ctx.arc(x, y, 1 + r2 * 1.6, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }

      function tick(time) {
        raf = 0;
        if (disposed) return;
        if (time - last >= 1000 / 30) { paint(time); last = time; }
        if (started !== undefined) raf = requestAnimationFrame(tick);
      }

      function play(at) {
        if (disposed || (media && media.matches) || started !== undefined) return;
        if (at) center = at;
        started = performance.now();
        last = -Infinity;
        tick(started);
      }

      function redraw() { if (!disposed) paint(performance.now()); }

      function dispose() {
        disposed = true;
        started = undefined;
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
      }

      return { play: play, redraw: redraw, dispose: dispose };
    }

    function SteenHomeFrame(props) {
      var hero = props.hero;
      var children = props.children;
      var sparkle = React.useRef(null);
      var canvasRef = React.useCallback(function (canvas) {
        if (sparkle.current) sparkle.current.dispose();
        sparkle.current = canvas === null ? null : createSparkleRenderer(canvas);
      }, []);
      var palette = typeof props.useTheme === "function" ? props.useTheme(function (s) { return s.active; }) : undefined;
      React.useEffect(function () { if (sparkle.current) sparkle.current.redraw(); }, [palette]);
      var onClick = function (event) {
        if (!sparkle.current || !isBlankClick(event)) return;
        var canvas = event.currentTarget && event.currentTarget.querySelector ? event.currentTarget.querySelector(".steen-sparkle-canvas") : null;
        var mark = typeof document !== "undefined" ? document.querySelector(".steen-hero-mark") : null;
        var at;
        if (canvas && mark) {
          var cr = canvas.getBoundingClientRect();
          var mr = mark.getBoundingClientRect();
          if (cr.width > 0 && mr.width > 0) {
            at = {
              x: mr.left - cr.left + mr.width / 2,
              y: mr.top - cr.top + mr.height / 2,
              w: mr.width,
            };
          }
        }
        sparkle.current.play(at);
        if (mark && mark.classList) {
          mark.classList.remove("steen-glow");
          void mark.offsetWidth;
          mark.classList.add("steen-glow");
        }
      };
      return h(
        "div",
        { className: "steen-home-frame", onClick: onClick },
        hero ? h("canvas", { ref: canvasRef, className: "steen-sparkle-canvas", "aria-hidden": "true" }) : null,
        children
      );
    }

    function apply(ctx) {
      ctx.slots.inject("conversation.hero.frame", function () {
        return ctx.slots.register({ name: "conversation.hero.frame", id: "steen-sparkle" }, SteenHomeFrame);
      });
      ctx.slots.inject("conversation.hero.brand.mark", function () {
        return ctx.slots.register({ name: "conversation.hero.brand.mark" }, SteenHeroMark);
      });
      ctx.slots.inject("sidebar.brand.mark", function () {
        return ctx.slots.inject("sidebar.brand.name", function* () {
          yield ctx.slots.register({ name: "sidebar.brand.mark" }, SteenBrandMark);
          yield ctx.slots.register({ name: "sidebar.brand.name" }, SteenBrandName);
        });
      });
      ctx.theme.overrideTokens("@jaco-tech/dsh-steen-ui", TOKENS);
    }

    module.exports = { name: name, inject: inject, apply: apply };
    return module.exports;
  }
});
