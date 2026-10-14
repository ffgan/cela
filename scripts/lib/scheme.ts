export type Scheme = "light" | "dark";

/**
 * Saved only when the reader uses the theme toggle.
 * The older `pref-scheme` key was written on every visit, so it cannot
 * distinguish a choice from the previous forced default.
 */
export const EXPLICIT_SCHEME_KEY = "pref-scheme-choice";

export function normalizeScheme(value: string | null): Scheme | null {
  if (!value) {
    return null;
  }
  if (value === "light" || value === "catppuccin-latte") {
    return "light";
  }
  if (
    value === "dark" ||
    value === "catppuccin-macchiato" ||
    value === "rose-pine" ||
    value === "nord"
  ) {
    return "dark";
  }
  return null;
}

export function configuredDefault(value: string | null | undefined): Scheme | null {
  if (value === "dark" || value === "light") {
    return value;
  }
  return null;
}

export function readExplicitScheme(): Scheme | null {
  try {
    return normalizeScheme(localStorage.getItem(EXPLICIT_SCHEME_KEY));
  } catch {
    return null;
  }
}

export function writeExplicitScheme(scheme: Scheme): void {
  try {
    localStorage.setItem(EXPLICIT_SCHEME_KEY, scheme);
  } catch {
    // Private mode can reject localStorage.
  }
}
