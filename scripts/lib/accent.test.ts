import assert from "node:assert/strict";
import { test } from "node:test";
import { isSpoofedAccent, parseCssColor } from "./accent";

test("parses comma and space separated rgb colors", () => {
  assert.deepEqual(parseCssColor("rgb(194, 24, 91)"), { r: 194, g: 24, b: 91 });
  assert.deepEqual(parseCssColor("rgb(194 24 91)"), { r: 194, g: 24, b: 91 });
  assert.deepEqual(parseCssColor("color(srgb 0.7608 0.0941 0.3569)"), { r: 194, g: 24, b: 91 });
});

test("rejects a transparent color and unresolved keywords", () => {
  assert.equal(parseCssColor("rgba(194, 24, 91, 0)"), null);
  assert.equal(parseCssColor("accentcolor"), null);
});

test("treats browser accent placeholders as unsupported", () => {
  assert.equal(isSpoofedAccent({ r: 0, g: 117, b: 255 }), true);
  assert.equal(isSpoofedAccent({ r: 0, g: 122, b: 255 }), true);
  assert.equal(isSpoofedAccent({ r: 194, g: 24, b: 91 }), false);
});
