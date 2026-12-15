// Browser half of @jaco-tech/dsh-steen-ui (DSH client module format).
window.__ModuleLoader__.load({
  id: "@jaco-tech/dsh-steen-ui",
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
      "--dsw-alias-brand-text": { light: "#036082", dark: "#AAE0F5" },
      "--dsw-alias-label-primary": { light: "#036082", dark: "#AAE0F5" },
      "--dsw-alias-state-business-primary": { light: "#1DAAE2", dark: "#1DAAE2" },
      "--dsw-alias-border-l1": { light: "#E4E7EA", dark: "#E4E7EA" },
      "--dsw-alias-bg-layer-1": { light: "#F7F8F9", dark: "#F7F8F9" },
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
      var file = isDarkMark(props) ? "steen-logo-secondary-white.svg" : "steen-logo-secondary.svg";
      return h("img", {
        src: ASSET_BASE + file,
        alt: "Steen",
        height: props && props.size ? props.size : 20,
      });
    }

    function SteenBrandName() {
      return h(
        "div",
        { className: "steen-brand-name" },
        h("span", { className: "steen-brand-title" }, "Steen Assistent"),
        h("span", { className: "steen-brand-powered" }, "powered by DeepSeek")
      );
    }

    function SteenHeroMark(props) {
      return h(SteenBrandMark, { size: 40, useTheme: props && props.useTheme });
    }

    function SteenHomeFrame(props) {
      var hero = props.hero;
      var children = props.children;
      var canvasRef = React.useRef(null);
      var onClick = function (event) {
        if (canvasRef.current !== null && isBlankClick(event)) {
          var handle = canvasRef.current.__steenPow;
          if (handle) handle.play();
        }
      };
      return h(
        "div",
        { className: "steen-home-frame", onClick: onClick },
        hero ? h("canvas", { ref: canvasRef, className: "steen-pow-canvas", "aria-hidden": "true" }) : null,
        children
      );
    }

    function apply(ctx) {
      ctx.slots.inject("conversation.hero.frame", function () {
        return ctx.slots.register({ name: "conversation.hero.frame", id: "steen-pow" }, SteenHomeFrame);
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
      ctx.theme.register({ id: "steen", colorScheme: "light", tokens: TOKENS });
    }

    var STYLES = [
      "@font-face { font-family: \"Barlow\"; font-weight: 700; font-style: normal; src: url(\"" + ASSET_BASE + "Barlow-Bold.ttf\") format(\"truetype\"); }",
      "@font-face { font-family: \"Barlow\"; font-weight: 800; font-style: normal; src: url(\"" + ASSET_BASE + "Barlow-ExtraBold.ttf\") format(\"truetype\"); }",
      ".steen-brand-name { display: flex; flex-direction: column; min-width: 0; }",
      ".steen-brand-title { font-family: var(--dsw-font-family-brand); font-weight: 700; color: var(--dsw-alias-label-primary); line-height: 1.15; }",
      ".steen-brand-powered { font-size: 10px; color: var(--dsw-alias-label-secondary); line-height: 1.2; }",
      ".steen-home-frame { display: contents; }",
      ".steen-pow-canvas { z-index: -1; pointer-events: none; opacity: .18; width: 100%; height: 100%; color: var(--dsw-alias-label-secondary); filter: grayscale(); font-family: var(--ds-font-family-code); display: block; position: absolute; inset: 0; }",
      "h1, h2, h3, .dsw-markdown h1, .dsw-markdown h2, .dsw-markdown h3 { font-family: var(--dsw-font-family-brand); }",
    ].join("\n");

    function meta() {
      return { stylesheets: { "steen.css": { text: STYLES } } };
    }

    module.exports = { name: name, inject: inject, apply: apply, meta: meta };
    return module.exports;
  }
});
