import assert from "node:assert/strict";
import { test } from "node:test";
import { dynamicTokens } from "./dynamic-scheme";

const pink = { r: 194, g: 24, b: 91 };

test("builds a Material 3 tonal-spot scheme from a device accent", () => {
  const light = dynamicTokens(pink, "light", 0);
  assert.equal(light["--md-primary"], "#8d4a5a");
  assert.equal(light["--md-surface"], "#fff8f7");
  assert.equal(light["--content-text"], light["--md-on-surface"]);
  assert.equal(light["--accent-strong"], light["--md-on-primary-container"]);
  assert.equal(light["--accent-soft"], "rgb(141 74 90 / 0.12)");
  assert.equal(light["--shadow-rgb"], "25 28 33");

  const dark = dynamicTokens(pink, "dark", 0);
  assert.notEqual(dark["--md-primary"], light["--md-primary"]);
  assert.equal(dark["--md-primary"], "#ffb1c2");
  assert.equal(dark["--md-surface"], "#191113");
  assert.equal(dark["--accent-soft"], "rgb(255 177 194 / 0.16)");
  assert.equal(dark["--shadow-rgb"], "0 0 0");
});

test("raises contrast when the device asks for more contrast", () => {
  const standard = dynamicTokens(pink, "light", 0);
  const raised = dynamicTokens(pink, "light", 1);
  assert.notEqual(raised["--md-primary"], standard["--md-primary"]);
  assert.notEqual(raised["--md-on-surface"], standard["--md-on-surface"]);
});
