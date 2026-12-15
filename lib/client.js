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
      "--dsw-alias-label-primary": { light: "#036082", dark: "#AAE0F5" },
      "--dsw-alias-label-secondary": { light: "#036082", dark: "#AAE0F5" },
      "--dsw-alias-state-business-primary": { light: "#1DAAE2", dark: "#1DAAE2" },
      "--dsw-alias-border-l1": { light: "#E4E7EA", dark: "#E4E7EA" },
      "--dsw-font-family-brand": { light: '"Barlow", Arial, sans-serif', dark: '"Barlow", Arial, sans-serif' },
    };

    function SteenBrandMark(props) {
      return h("img", {
        src: "/plugins/@jaco-tech/dsh-steen-ui/assets/steen-logo-secondary.svg",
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

    function SteenHeroMark() {
      return h(SteenBrandMark, { size: 40 });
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

    module.exports = { name: name, inject: inject, apply: apply };
    return module.exports;
  }
});
