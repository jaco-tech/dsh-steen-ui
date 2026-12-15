import { test } from "node:test";
import assert from "node:assert/strict";
import { isBlankClick, CONTROLS } from "../lib/click.js";

test("blank primary click inside the frame is a blank click", () => {
  const target = { closest: () => null };
  const frame = { contains: (n) => n === target };
  assert.equal(isBlankClick({ button: 0, frame, target, selection: null }), true);
});

test("non-primary button is not a blank click", () => {
  const frame = { contains: () => true };
  const target = { closest: () => null };
  assert.equal(isBlankClick({ button: 2, frame, target, selection: null }), false);
});

test("target inside a control is not a blank click", () => {
  const frame = { contains: () => true };
  const target = { closest: (sel) => (sel === CONTROLS ? {} : null) };
  assert.equal(isBlankClick({ button: 0, frame, target, selection: null }), false);
});

test("target outside the frame is not a blank click", () => {
  const frame = { contains: () => false };
  const target = { closest: () => null };
  assert.equal(isBlankClick({ button: 0, frame, target, selection: null }), false);
});

test("a text selection anchored inside the frame blocks the click", () => {
  const anchor = { name: "anchor" };
  const target = { closest: () => null, name: "target" };
  const frame = { contains: (n) => n === target || n === anchor };
  const selection = { isCollapsed: false, anchorNode: anchor };
  assert.equal(isBlankClick({ button: 0, frame, target, selection }), false);
});

test("CONTROLS covers inputs, controls, dialogs and the composer card", () => {
  for (const sel of ["button", "a", "input", "textarea", "select", "label", "[contenteditable]", "[role=\"button\"]", "[role=\"dialog\"]", "[role=\"menu\"]", "[role=\"listbox\"]", "[data-composer-card]"])
    assert.ok(CONTROLS.includes(sel), sel);
});
