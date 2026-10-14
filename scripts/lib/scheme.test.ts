import assert from "node:assert/strict";
import { test } from "node:test";
import { configuredDefault, EXPLICIT_SCHEME_KEY, readExplicitScheme, writeExplicitScheme } from "./scheme";

test("only light and dark are pinned defaults", () => {
  assert.equal(configuredDefault("auto"), null);
  assert.equal(configuredDefault("dark"), "dark");
  assert.equal(configuredDefault("light"), "light");
  assert.equal(configuredDefault(undefined), null);
});

test("an explicit toggle is stored apart from the legacy visit key", () => {
  const memory = new Map<string, string>();
  const storage = {
    getItem(key: string): string | null {
      return memory.get(key) ?? null;
    },
    setItem(key: string, value: string): void {
      memory.set(key, value);
    },
    removeItem(key: string): void {
      memory.delete(key);
    },
    clear(): void {
      memory.clear();
    },
    key(): string | null {
      return null;
    },
    get length(): number {
      return memory.size;
    },
  } satisfies Storage;

  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: storage,
  });

  writeExplicitScheme("light");
  assert.equal(memory.has("pref-scheme"), false);
  assert.equal(memory.get(EXPLICIT_SCHEME_KEY), "light");
  assert.equal(readExplicitScheme(), "light");
});
