import { contrastLevel, dynamicTokens } from "./lib/dynamic-scheme";
import { readDeviceAccent } from "./lib/accent";
import { normalizeScheme, type Scheme } from "./lib/scheme";

const DYNAMIC_PROPERTIES = ["--accent-strong", "--accent-soft", "--focus-ring", "--content-text", "--shadow-rgb"];

type DynamicColorApi = {
  apply: (scheme: Scheme) => boolean;
};

function currentScheme(): Scheme {
  return normalizeScheme(document.documentElement.getAttribute("data-scheme")) ?? "light";
}

function isDynamicProperty(name: string): boolean {
  return name.startsWith("--md-") || DYNAMIC_PROPERTIES.includes(name);
}

function clearDynamicProperties(): void {
  const root = document.documentElement;
  const names: string[] = [];
  for (let index = 0; index < root.style.length; index += 1) {
    const name = root.style.item(index);
    if (isDynamicProperty(name)) {
      names.push(name);
    }
  }
  for (const name of names) {
    root.style.removeProperty(name);
  }
  root.removeAttribute("data-dynamic-color");
}

function writeTokens(tokens: Record<string, string>): void {
  const root = document.documentElement;
  clearDynamicProperties();
  for (const [name, value] of Object.entries(tokens)) {
    root.style.setProperty(name, value);
  }
  root.setAttribute("data-dynamic-color", "true");
  const surface = tokens["--md-surface"];
  const meta = document.querySelector('meta[name="theme-color"]');
  if (surface && meta) {
    meta.setAttribute("content", surface);
  }
}

function forcedColors(): boolean {
  return window.matchMedia("(forced-colors: active)").matches;
}

function apply(scheme: Scheme): boolean {
  if (forcedColors()) {
    clearDynamicProperties();
    return false;
  }
  const accent = readDeviceAccent();
  if (!accent) {
    clearDynamicProperties();
    return false;
  }
  writeTokens(dynamicTokens(accent, scheme, contrastLevel()));
  return true;
}

const api: DynamicColorApi = { apply };
(globalThis as typeof globalThis & { celaDynamic?: DynamicColorApi }).celaDynamic = api;
api.apply(currentScheme());

const forcedQuery = window.matchMedia("(forced-colors: active)");
if (typeof forcedQuery.addEventListener === "function") {
  forcedQuery.addEventListener("change", () => {
    api.apply(currentScheme());
  });
}
