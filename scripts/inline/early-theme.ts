import { configuredDefault, readExplicitScheme, type Scheme } from "../lib/scheme";

function rememberChoice(): boolean {
  return document.documentElement.dataset.rememberChoice === "true";
}

function resolveScheme(): Scheme {
  if (rememberChoice()) {
    const stored = readExplicitScheme();
    if (stored) {
      return stored;
    }
  }

  const fallback = configuredDefault(document.documentElement.dataset.defaultTheme);
  if (fallback) {
    return fallback;
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function applyEarlyTheme(): void {
  const scheme = resolveScheme();
  const root = document.documentElement;
  root.classList.add("js");
  root.setAttribute("data-scheme", scheme);
  root.classList.toggle("dark", scheme === "dark");
  document.body?.classList.toggle("dark", scheme === "dark");

  const colorSchemeMeta = document.querySelector('meta[name="color-scheme"]');
  if (colorSchemeMeta) {
    colorSchemeMeta.setAttribute("content", scheme);
  }
}

applyEarlyTheme();
