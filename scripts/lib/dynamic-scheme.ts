import {
  argbFromRgb,
  Hct,
  hexFromArgb,
  MaterialDynamicColors,
  SchemeTonalSpot,
} from "@material/material-color-utilities";
import type { DynamicColor } from "@material/material-color-utilities";
import type { Rgb } from "./accent";
import type { Scheme } from "./scheme";

const COLOR_ROLES: ReadonlyArray<readonly [string, DynamicColor]> = [
  ["--md-primary", MaterialDynamicColors.primary],
  ["--md-on-primary", MaterialDynamicColors.onPrimary],
  ["--md-primary-container", MaterialDynamicColors.primaryContainer],
  ["--md-on-primary-container", MaterialDynamicColors.onPrimaryContainer],
  ["--md-secondary", MaterialDynamicColors.secondary],
  ["--md-on-secondary", MaterialDynamicColors.onSecondary],
  ["--md-secondary-container", MaterialDynamicColors.secondaryContainer],
  ["--md-on-secondary-container", MaterialDynamicColors.onSecondaryContainer],
  ["--md-tertiary", MaterialDynamicColors.tertiary],
  ["--md-on-tertiary", MaterialDynamicColors.onTertiary],
  ["--md-tertiary-container", MaterialDynamicColors.tertiaryContainer],
  ["--md-on-tertiary-container", MaterialDynamicColors.onTertiaryContainer],
  ["--md-error", MaterialDynamicColors.error],
  ["--md-on-error", MaterialDynamicColors.onError],
  ["--md-error-container", MaterialDynamicColors.errorContainer],
  ["--md-on-error-container", MaterialDynamicColors.onErrorContainer],
  ["--md-surface", MaterialDynamicColors.surface],
  ["--md-surface-dim", MaterialDynamicColors.surfaceDim],
  ["--md-surface-bright", MaterialDynamicColors.surfaceBright],
  ["--md-surface-container-lowest", MaterialDynamicColors.surfaceContainerLowest],
  ["--md-surface-container-low", MaterialDynamicColors.surfaceContainerLow],
  ["--md-surface-container", MaterialDynamicColors.surfaceContainer],
  ["--md-surface-container-high", MaterialDynamicColors.surfaceContainerHigh],
  ["--md-surface-container-highest", MaterialDynamicColors.surfaceContainerHighest],
  ["--md-on-surface", MaterialDynamicColors.onSurface],
  ["--md-on-surface-variant", MaterialDynamicColors.onSurfaceVariant],
  ["--md-outline", MaterialDynamicColors.outline],
  ["--md-outline-variant", MaterialDynamicColors.outlineVariant],
  ["--md-inverse-surface", MaterialDynamicColors.inverseSurface],
  ["--md-inverse-on-surface", MaterialDynamicColors.inverseOnSurface],
  ["--md-inverse-primary", MaterialDynamicColors.inversePrimary],
  ["--md-surface-tint", MaterialDynamicColors.surfaceTint],
];

export type DynamicTokens = Record<string, string>;

function hexChannels(hex: string): string {
  const raw = hex.replace("#", "");
  const red = Number.parseInt(raw.slice(0, 2), 16);
  const green = Number.parseInt(raw.slice(2, 4), 16);
  const blue = Number.parseInt(raw.slice(4, 6), 16);
  return `${red} ${green} ${blue}`;
}

/** Tonal Spot scheme for one seed, the Material 3 dynamic-color default. */
export function dynamicTokens(accent: Rgb, scheme: Scheme, contrastLevel: number): DynamicTokens {
  const source = Hct.fromInt(argbFromRgb(accent.r, accent.g, accent.b));
  const dynamic = new SchemeTonalSpot(source, scheme === "dark", contrastLevel);
  const tokens: DynamicTokens = {};
  for (const [name, role] of COLOR_ROLES) {
    tokens[name] = hexFromArgb(role.getArgb(dynamic));
  }

  const primary = tokens["--md-primary"] ?? "#000000";
  const onSurface = tokens["--md-on-surface"] ?? "#000000";
  const channels = hexChannels(primary);
  const soft = scheme === "dark" ? "0.16" : "0.12";
  const ring = scheme === "dark" ? "0.28" : "0.24";
  tokens["--accent-strong"] = tokens["--md-on-primary-container"] ?? primary;
  tokens["--accent-soft"] = `rgb(${channels} / ${soft})`;
  tokens["--focus-ring"] = `rgb(${channels} / ${ring})`;
  tokens["--content-text"] = onSurface;
  tokens["--shadow-rgb"] = scheme === "dark" ? "0 0 0" : "25 28 33";
  return tokens;
}

export function contrastLevel(): number {
  return window.matchMedia("(prefers-contrast: more)").matches ? 1 : 0;
}
