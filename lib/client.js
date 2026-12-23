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
              '[class$="_brandIdentity"]:has(.steen-logo-mark) { flex-direction: column; align-items: flex-start; justify-content: center; gap: 2px; height: 60px; }',
              '.steen-brand-name { display: none; }',
              'button:has(.steen-logo-mark) { height: 60px; min-height: 0; overflow: hidden; padding: 0; align-items: center; }',
            '[class$="_brandMark"]:has(.steen-logo-mark) { width: 100%; }',
            '.steen-logo-mark { height: 48px; width: auto; max-width: 150px; display: block; }',
            '.steen-logo-rail { display: none; }',
            '[class$="_railMark"]:has(.steen-logo-rail) .steen-logo-expanded { display: none; }',
            '[class$="_railMark"]:has(.steen-logo-rail) .steen-logo-rail { display: block; height: 32px; width: 32px; margin: 0 auto; }',
              '.steen-hero-mark { width: min(100%, 440px); height: auto; max-height: none; display: block; margin: 0 auto; transition: filter .25s ease; }',
              '[class$="_fishHitbox"]:has(.steen-hero-mark) { display: flex; justify-content: center; width: 100%; max-width: 440px; height: auto; overflow: visible; }',
              '[class$="_headline"]:has(.steen-hero-mark) { display: flex; justify-content: center; width: 100%; max-width: 440px; height: auto; overflow: visible; margin: 0 auto; }',
              '[class$="_headline"]:has(.steen-hero-mark) [class$="_titleGroup"] { display: none; }',
              '.steen-hero-mark.steen-glow { animation: steen-glow 1.4s ease-out; }',
              '@keyframes steen-glow { 0% { filter: drop-shadow(0 0 0 rgba(29,170,226,0)); } 30% { filter: drop-shadow(0 0 8px rgba(29,170,226,.35)); } 100% { filter: drop-shadow(0 0 0 rgba(29,170,226,0)); } }',
              // Hide the DeepSeek-account Feedback and Sign in rows in the sidebar account menu (we use OpenRouter keys).
              '[role="menuitem"]:has([data-icon="dsw-icon-paper-plane-outline-regular"]), [role="menuitem"]:has([data-icon="dsw-icon-user-outline-regular"]) { display: none; }',
              // Running/thinking indicator: pulse the Steen concentric circles instead of the whale tail.
              '[class$="_runningWhaleAnimated"] { display: block !important; background: var(--dsw-alias-brand-primary) !important; -webkit-mask-image: url("' + asset("steen-icon-circles-light.svg") + '") !important; mask-image: url("' + asset("steen-icon-circles-light.svg") + '") !important; -webkit-mask-size: 100% 100% !important; mask-size: 100% 100% !important; -webkit-mask-repeat: no-repeat !important; mask-repeat: no-repeat !important; mask-mode: alpha !important; animation: steen-thinking 1.4s ease-in-out infinite; will-change: transform, opacity; }',
              '[class$="_runningWhaleStill"] { display: none !important; }',
              '@keyframes steen-thinking { 0%, 100% { transform: scale(.82); opacity: .55; } 50% { transform: scale(1); opacity: 1; } }',
              '@media (prefers-reduced-motion: reduce) { [class$="_runningWhaleAnimated"] { animation: none !important; opacity: .85 !important; transform: none !important; } }',
              '.steen-notify-row { display: flex; align-items: center; justify-content: space-between; gap: 24px; padding: 16px 0; }',
              '.steen-notify-row + .steen-notify-row { border-top: 0.5px solid var(--dsw-alias-border-l2); }',
              '.steen-notify-row > button { flex-shrink: 0; white-space: nowrap; }',
              '.steen-notify-title { font-size: 14px; line-height: 20px; }',
              '.steen-notify-hint { margin-top: 4px; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 18px; }',
              '.steen-home-frame { display: contents; }',
              '.steen-sparkle-canvas { z-index: -1; pointer-events: none; opacity: .9; width: 100%; height: 100%; color: var(--dsw-alias-brand-primary); display: block; position: absolute; inset: 0; }',
              'h1, h2, h3, .dsw-markdown h1, .dsw-markdown h2, .dsw-markdown h3 { font-family: var(--dsw-font-family-brand); color: var(--dsw-alias-brand-text); }'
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
      "--dsw-alias-label-primary": { light: "#0F1A24", dark: "#E6EEF5" },
      "--dsw-alias-state-business-primary": { light: "#1DAAE2", dark: "#1DAAE2" },
      "--dsw-alias-label-deep-diving": { light: "#1DAAE2", dark: "#7FD2F0" },
      "--dsw-alias-label-deep-diving-shimmer": { light: "#7FD2F0", dark: "#AAE0F5" },
      "--dsw-alias-button-primary-hover": { light: "#158EC0", dark: "#4FC0EC" },
      "--dsw-alias-button-primary-dimmed": { light: "#7FD2F0", dark: "#137A9E" },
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
      var dark = isDarkMark(props);
      var badge = dark ? "assistant-logo-dark.svg" : "assistant-logo-light.svg";
      var circles = dark ? "steen-icon-circles-dark.svg" : "steen-icon-circles-light.svg";
      return h(
        React.Fragment,
        null,
        h("img", { className: "steen-logo-mark steen-logo-expanded", src: ASSET_BASE + badge, alt: "Steen Assistant" }),
        h("img", { className: "steen-logo-mark steen-logo-rail", src: ASSET_BASE + circles, alt: "Steen" })
      );
    }

    function SteenBrandName() {
      return null;
    }

    function SteenHeroMark(props) {
      var file = isDarkMark(props) ? "steen-logo-secondary-white.svg" : "steen-logo-secondary.svg";
      return h("img", {
        className: "steen-hero-mark",
        src: ASSET_BASE + file,
        alt: "Steen Assistant",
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
      var count = 18;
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
          ctx.globalAlpha = 0.05 * fade;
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
          ctx.arc(x, y, 1.8 + r2 * 2.4, 0, Math.PI * 2);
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

    // ---- Notifications: tab title number and browser notification ----
    //
    // Source: ctx.uiSession.sessionStatus, the table behind DSH's own row dots
    // (waiting, running, unread, failed), fed by the Host stream. No polling.
// <notify-rules>
var LONG_JOB_MS = 60000;

// browser: "unless-viewing" = unless the user is looking at that conversation;
//          "when-away" = only when no assistant tab has the user's attention.
// chat is not built; it is here so a later channel uses the same levels.
var LEVELS = {
  important: { title: true, browser: "unless-viewing", chat: "long-unread" },
  normal: { title: true, browser: "when-away", chat: "never" },
  quiet: { title: false, browser: "never", chat: "never" },
};

// event: { kind: "waiting" }
//      | { kind: "finished", failed, scheduled, durationMs }
// durationMs is undefined when nobody saw the job run (it ended before the page
// was opened); such a job counts as long, so an unread result is not hidden.
function classify(event) {
  if (event.kind === "waiting") return "important";
  if (event.kind !== "finished") return "quiet";
  var long = event.durationMs === undefined || event.durationMs >= LONG_JOB_MS;
  if (event.failed) return long || event.scheduled ? "important" : "quiet";
  return long ? "normal" : "quiet";
}

// attention: { conversation: looking at this conversation, assistant: looking at any }
function wantsBrowser(level, attention) {
  var rule = LEVELS[level].browser;
  if (rule === "unless-viewing") return !attention.conversation;
  if (rule === "when-away") return !attention.assistant;
  return false;
}
// </notify-rules>

    var TAB_NAME = "Assistant";
    var TEXT = {
      waiting: "Je assistent wacht op je antwoord.",
      failed: "Een taak is mislukt.",
      done: "Een taak is klaar.",
      row: "Browsermeldingen",
      rowOff: "Krijg een melding als je assistent op je wacht of een lange taak klaar is.",
      rowOn: "Aan in deze browser. In de melding staat nooit de inhoud van een gesprek.",
      rowDenied: "Geblokkeerd in je browser. Sta meldingen toe via het icoon links van het adres.",
      rowUnsupported: "Deze browser ondersteunt geen meldingen.",
      enable: "Meldingen aanzetten",
      sound: "Geluid bij meldingen",
      soundHint: "Staat standaard uit.",
    };
    var PREFS_KEY = "steen-notify-prefs";
    var EVENTS_KEY = "steen-notify-events";
    var LOCK = "steen-notify";
    // Time for a tab that shows the conversation to say so before another tab notifies.
    var GRACE_MS = 1500;
    // Run end and the unread mark arrive on two streams; this is how far apart they may be.
    var PAIR_MS = 10000;
    // Two tabs see the same run end at slightly different times.
    var SAME_FINISH_MS = 5000;
    var KEEP_MS = 7 * 24 * 3600 * 1000;

    function readJson(storage, key) {
      try {
        var value = JSON.parse(storage.getItem(key) || "{}");
        return value && typeof value === "object" && !Array.isArray(value) ? value : {};
      } catch (error) {
        return {};
      }
    }

    function writeJson(storage, key, value) {
      try { storage.setItem(key, JSON.stringify(value)); } catch (error) { /* storage full: nothing to do */ }
    }

    // Preferences live in this browser, like the browser's own permission.
    function createPrefs(env) {
      var listeners = new Set();
      var value;
      function load() {
        var saved = env.storage ? readJson(env.storage, PREFS_KEY) : {};
        var permission = env.Notification ? env.Notification.permission : "unsupported";
        var next = { permission: permission, enabled: saved.enabled === true, sound: saved.sound === true };
        if (value && value.permission === next.permission && value.enabled === next.enabled && value.sound === next.sound) return;
        value = next;
        listeners.forEach(function (fn) { fn(); });
      }
      function save(change) {
        writeJson(env.storage, PREFS_KEY, Object.assign({ enabled: value.enabled, sound: value.sound }, change));
        load();
      }
      load();
      return {
        getSnapshot: function () { return value; },
        subscribe: function (fn) { listeners.add(fn); return function () { listeners.delete(fn); }; },
        refresh: load,
        setSound: function (on) { save({ sound: on }); },
        disable: function () { save({ enabled: false }); },
        // Only ever called from a click on our own control.
        enable: function () {
          if (!env.Notification) return Promise.resolve();
          return Promise.resolve(env.Notification.requestPermission()).then(function (permission) {
            if (permission === "granted") save({ enabled: true });
            else load();
          });
        },
      };
    }

    // DSH writes document.title itself; keep its last value and show ours over it.
    function createTitle(doc, Observer) {
      var base = doc.title;
      var shown;
      var count = 0;
      function apply() {
        if (count > 0) {
          shown = "(" + count + ") " + TAB_NAME;
          if (doc.title !== shown) doc.title = shown;
        } else if (shown !== undefined) {
          shown = undefined;
          doc.title = base;
        }
      }
      function observed() {
        if (doc.title === shown) return;
        base = doc.title;
        apply();
      }
      var observer = new Observer(observed);
      observer.observe(doc.head, { childList: true, characterData: true, subtree: true });
      return {
        set: function (next) {
          // A DSH write from this same task has not reached the observer yet.
          if (doc.title !== shown) base = doc.title;
          count = next;
          apply();
        },
        dispose: function () { observer.disconnect(); count = 0; apply(); },
      };
    }

    // deps: { status, sessions, archived(), open(id), scheduled(id, since), prefs, title, env }
    function createNotifier(deps) {
      var env = deps.env;
      var prefs = deps.prefs;
      var runs = new Map(); // session -> { since, waited, waitingSince }
      var ended = new Map(); // session -> finish whose unread mark has not arrived yet
      var unreadBefore = new Map();
      var handled = new Set(); // keys this tab already marked, to write them once
      var doubted = new Set(); // sessions whose "quiet" record may be about an older finish
      var started = new Set(); // keys this tab already started a grace timer for
      var timers = new Set();
      var open = new Map(); // key -> { note, root }
      var events = readJson(env.storage, EVENTS_KEY);
      var disposed = false;

      function locked(fn) {
        return env.locks ? env.locks.request(LOCK, fn) : Promise.resolve().then(fn);
      }

      // Tabs share one record per event. The change is applied to this tab's copy at once.
      function update(change) {
        change(events);
        return locked(function () {
          var shared = readJson(env.storage, EVENTS_KEY);
          var result = change(shared);
          var limit = env.now() - KEEP_MS;
          Object.keys(shared).forEach(function (key) { if (!(shared[key].at > limit)) delete shared[key]; });
          writeJson(env.storage, EVENTS_KEY, shared);
          events = shared;
          return result;
        }).catch(function (error) {
          console.warn("[steen-ui] notification state: " + (error && error.message));
        });
      }

      // A subagent or side conversation is shown inside the conversation it belongs to.
      function rootOf(byId, id) {
        var visited = new Set();
        var row = byId[id];
        while (row && (row.origin === "subagent" || row.origin === "side") && row.parentId && !visited.has(row.id)) {
          visited.add(row.id);
          id = row.parentId;
          row = byId[id];
        }
        return id;
      }

      function attention(list, root) {
        var assistant = env.focused();
        var main = Object.keys(list.byId).find(function (id) {
          var by = list.byId[id].retainedBy;
          return Boolean(by && by.mainView > 0);
        });
        return { assistant: assistant, conversation: assistant && main !== undefined && rootOf(list.byId, main) === root };
      }

      function waits(table, list) {
        var found = [];
        table.forEach(function (row, id) {
          var pending = row.pendingInteraction;
          if (!pending) return;
          // callId is the same in every tab; without it only the kind is.
          found.push({ key: "w:" + id + ":" + (pending.callId || pending.kind), root: rootOf(list.byId, id) });
        });
        return found;
      }

      function finishable(list, archived, id) {
        var row = list.byId[id];
        return Boolean(row) && list.ids.indexOf(id) !== -1 && row.origin !== "subagent" && row.origin !== "side" && !archived.has(id);
      }

      function trackRun(id, row, summary, now) {
        var run = runs.get(id);
        if (row.running) {
          if (!run) {
            // First sight of a running job: the last prompt is the best start we have.
            var known = unreadBefore.has(id);
            var since = !known && summary && summary.updatedAt > 0 ? Math.min(now, summary.updatedAt) : now;
            run = { since: since, waited: 0 };
            runs.set(id, run);
          }
          if (row.pendingInteraction && run.waitingSince === undefined) run.waitingSince = now;
          if (!row.pendingInteraction && run.waitingSince !== undefined) {
            run.waited += now - run.waitingSince;
            run.waitingSince = undefined;
          }
        } else if (run) {
          runs.delete(id);
          var waiting = run.waitingSince === undefined ? 0 : now - run.waitingSince;
          ended.set(id, { at: now, since: run.since, durationMs: now - run.since - run.waited - waiting });
        }
      }

      function finish(id, row, end) {
        var fact = { kind: "finished", failed: row.completionFailed, scheduled: false, durationMs: end.durationMs };
        var level = classify(fact);
        record(id, end, level, fact.failed);
        // Only a short failure depends on whether a schedule started it.
        if (level !== "quiet" || !fact.failed) return;
        Promise.resolve(deps.scheduled(id, end.since)).then(function (scheduled) {
          if (!scheduled || disposed) return;
          record(id, end, classify(Object.assign({}, fact, { scheduled: true })), true);
          refresh();
        }, function () { /* no schedule service: not scheduled */ });
      }

      function record(id, end, level, failed) {
        var key = "f:" + id;
        update(function (all) {
          var old = all[key];
          if (old && Math.abs(old.at - end.at) < SAME_FINISH_MS && LEVELS[old.level] && old.level !== "quiet") return;
          all[key] = { at: end.at, level: level, failed: failed };
        });
        handled.delete(key);
        if (LEVELS[level].browser !== "never") later(key, id, level, failed ? TEXT.failed : TEXT.done);
      }

      function later(key, root, level, body) {
        var timer = env.setTimeout(function () {
          timers.delete(timer);
          notify(key, root, level, body);
        }, GRACE_MS);
        timers.add(timer);
      }

      function pendingStill(key, root) {
        var table = deps.status.getSnapshot();
        if (key.indexOf("f:") === 0) {
          var row = table.get(root);
          return Boolean(row && row.completionUnread);
        }
        return waits(table, deps.sessions.getSnapshot()).some(function (wait) { return wait.key === key; });
      }

      function notify(key, root, level, body) {
        prefs.refresh();
        var pref = prefs.getSnapshot();
        if (disposed || !pref.enabled || pref.permission !== "granted") return;
        if (!pendingStill(key, root) || !wantsBrowser(level, attention(deps.sessions.getSnapshot(), root))) return;
        // The first tab to claim the event shows it.
        var mine = false;
        update(function (all) {
          // Runs twice: on this tab's copy and, under the lock, on the shared one.
          var event = all[key];
          if (all === events) return;
          if (!event) event = all[key] = { at: env.now(), level: level };
          if (event.handled || event.notified) return;
          event.notified = true;
          mine = true;
        }).then(function () { if (mine && !disposed) show(key, root, body, pref.sound); });
      }

      function show(key, root, body, sound) {
        var note;
        try {
          note = new env.Notification(TAB_NAME, { body: body, tag: "steen-" + key, silent: !sound, lang: "nl" });
        } catch (error) {
          // Some mobile browsers only allow notifications from a service worker.
          console.warn("[steen-ui] notification not shown: " + (error && error.message));
          return;
        }
        open.set(key, { note: note, root: root });
        note.onclick = function () {
          note.close();
          open.delete(key);
          env.focus();
          try { deps.open(root); } catch (error) {
            console.warn("[steen-ui] could not open the conversation: " + (error && error.message));
          }
        };
        note.onclose = function () { open.delete(key); };
      }

      function markHandled(key, level) {
        if (handled.has(key)) return;
        handled.add(key);
        update(function (all) {
          all[key] = Object.assign({ at: env.now(), level: level }, all[key], { handled: true });
        });
      }

      function refresh() {
        if (disposed) return;
        var now = env.now();
        var table = deps.status.getSnapshot();
        var list = deps.sessions.getSnapshot();
        var archived = deps.archived();
        var counted = new Set();

        waits(table, list).forEach(function (wait) {
          var level = classify({ kind: "waiting" });
          var looking = attention(list, wait.root);
          if (!wantsBrowser(level, looking)) markHandled(wait.key, level);
          var event = events[wait.key];
          if (event && event.handled) return;
          if (LEVELS[level].title) counted.add(wait.root);
          if (started.has(wait.key)) return;
          started.add(wait.key);
          later(wait.key, wait.root, level, TEXT.waiting);
        });

        table.forEach(function (row, id) {
          trackRun(id, row, list.byId[id], now);
          var before = unreadBefore.get(id) === true;
          var firstSight = !unreadBefore.has(id);
          unreadBefore.set(id, row.completionUnread);
          if (!finishable(list, archived, id)) { ended.delete(id); return; }
          var key = "f:" + id;
          if (!row.completionUnread) {
            if (before) {
              handled.delete(key);
              doubted.delete(id);
              update(function (all) { delete all[key]; });
            }
            return;
          }
          var end = ended.get(id);
          if (end) {
            ended.delete(id);
            doubted.delete(id);
            if (now - end.at < PAIR_MS) finish(id, row, end);
          }
          var event = events[key];
          // A result may have come in while no page was open: never hide it behind an old "quiet".
          if (firstSight && event && event.level === "quiet") doubted.add(id);
          // No record: it ended before this page was opened, or the user marked it unread.
          var level = event && LEVELS[event.level] && !doubted.has(id) ? event.level
            : classify({ kind: "finished", failed: row.completionFailed, scheduled: false, durationMs: undefined });
          if (event && LEVELS[level].browser !== "never" && !wantsBrowser(level, attention(list, id))) markHandled(key, level);
          if (LEVELS[level].title && (event || !row.running)) counted.add(id);
        });

        open.forEach(function (entry, key) {
          var event = events[key];
          if (pendingStill(key, entry.root) && !(event && event.handled)) return;
          open.delete(key);
          entry.note.close();
        });
        deps.title.set(counted.size);
      }

      function storageChanged() {
        events = readJson(env.storage, EVENTS_KEY);
        refresh();
      }

      return {
        refresh: refresh,
        storageChanged: storageChanged,
        dispose: function () {
          disposed = true;
          timers.forEach(function (timer) { env.clearTimeout(timer); });
          open.forEach(function (entry) { entry.note.close(); });
          open.clear();
        },
      };
    }

    // Did a schedule deliver an instruction to this conversation since the run began?
    function scheduledRun(ctx, id, since) {
      var schedule = typeof ctx.get === "function" ? ctx.get("remote.schedule") : undefined;
      if (!schedule) return Promise.resolve(false);
      return Promise.resolve(schedule.catalog()).then(function (result) {
        var tasks = Array.isArray(result) ? result : result && result.ok ? result.value : [];
        return tasks.some(function (task) {
          var last = task.lastDelivery;
          return Boolean(last) && last.targetSessionId === id && Date.parse(last.deliveredAt) >= since - 60000;
        });
      });
    }

    function browserEnv() {
      var storage;
      try { storage = window.localStorage; } catch (error) { storage = undefined; }
      var memory = new Map(); // storage blocked: this tab on its own
      return {
        storage: storage || {
          getItem: function (key) { return memory.has(key) ? memory.get(key) : null; },
          setItem: function (key, value) { memory.set(key, value); },
        },
        locks: navigator.locks,
        Notification: window.isSecureContext ? window.Notification : undefined,
        now: Date.now,
        setTimeout: window.setTimeout.bind(window),
        clearTimeout: window.clearTimeout.bind(window),
        focused: function () { return document.visibilityState === "visible" && document.hasFocus(); },
        focus: function () { window.focus(); },
      };
    }

    function installNotify(ctx) {
      var env = browserEnv();
      var prefs = createPrefs(env);
      ctx.effect(function () {
        var title = createTitle(document, window.MutationObserver);
        var notifier = createNotifier({
          status: ctx.uiSession.sessionStatus,
          sessions: ctx.sessions.list,
          archived: function () { return new Set(ctx.workspaces.list.getSnapshot().archivedSessionIds); },
          open: function (id) { ctx.uiWorkspace.openSession(id); },
          scheduled: function (id, since) { return scheduledRun(ctx, id, since); },
          prefs: prefs,
          title: title,
          env: env,
        });
        var onView = function () { prefs.refresh(); notifier.refresh(); };
        var onStorage = function (event) {
          if (event.key === PREFS_KEY) prefs.refresh();
          else if (event.key === EVENTS_KEY || event.key === null) notifier.storageChanged();
        };
        var stops = [
          ctx.uiSession.sessionStatus.subscribe(notifier.refresh),
          ctx.sessions.list.subscribe(notifier.refresh),
          ctx.workspaces.list.subscribe(notifier.refresh),
        ];
        document.addEventListener("visibilitychange", onView);
        window.addEventListener("focus", onView);
        window.addEventListener("blur", onView);
        window.addEventListener("storage", onStorage);
        notifier.refresh();
        return function () {
          stops.forEach(function (stop) { stop(); });
          document.removeEventListener("visibilitychange", onView);
          window.removeEventListener("focus", onView);
          window.removeEventListener("blur", onView);
          window.removeEventListener("storage", onStorage);
          notifier.dispose();
          title.dispose();
        };
      }, "steen-ui: notifications");

      var ui = require("@deepseek-ai/dsh-client-ui-primitives/client");
      ctx.slots.inject("settings.general.group.notifications.item", function () {
        return ctx.slots.register({ name: "settings.general.group.notifications.item", id: "steen-notify", order: 10 },
          function SteenNotifyRow() { return h(NotifyRow, { prefs: prefs, ui: ui }); });
      });
    }

    function NotifyRow(props) {
      var prefs = props.prefs;
      var ui = props.ui;
      var state = React.useSyncExternalStore(prefs.subscribe, prefs.getSnapshot);
      var on = state.enabled && state.permission === "granted";
      var hint = state.permission === "unsupported" ? TEXT.rowUnsupported
        : state.permission === "denied" ? TEXT.rowDenied
        : on ? TEXT.rowOn : TEXT.rowOff;
      var control = null;
      if (state.permission === "default") {
        control = h(ui.Button, { variant: "outline", size: "sm", onClick: function () { prefs.enable(); } }, TEXT.enable);
      } else if (state.permission === "granted") {
        control = h(ui.Switch, { checked: on, label: TEXT.row, onChange: function (next) { if (next) prefs.enable(); else prefs.disable(); } });
      }
      return h(React.Fragment, null,
        settingsRow(TEXT.row, hint, control),
        on ? settingsRow(TEXT.sound, TEXT.soundHint, h(ui.Switch, { checked: state.sound, label: TEXT.sound, onChange: prefs.setSound })) : null
      );
    }

    function settingsRow(title, hint, control) {
      return h("div", { className: "steen-notify-row" },
        h("div", null,
          h("div", { className: "steen-notify-title" }, title),
          h("div", { className: "steen-notify-hint" }, hint)),
        control);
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
      // Separate from the branding: without these services only the notifications are missing.
      if (typeof ctx.inject === "function") {
        ctx.inject(["uiSession", "uiSession.sessionStatus", "sessions", "workspaces", "uiWorkspace", "slots"], function (scope) {
          try {
            installNotify(scope);
          } catch (error) {
            console.warn("[steen-ui] notifications are off: " + (error && error.message));
          }
        });
      }
    }

    module.exports = {
      name: name,
      inject: inject,
      apply: apply,
      notify: { TEXT: TEXT, GRACE_MS: GRACE_MS, createPrefs: createPrefs, createTitle: createTitle, createNotifier: createNotifier, scheduledRun: scheduledRun, NotifyRow: NotifyRow },
    };
    return module.exports;
  }
});
