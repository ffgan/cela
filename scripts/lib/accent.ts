export type Rgb = {
  r: number;
  g: number;
  b: number;
};

/**
 * Browsers that will not reveal the device accent serialize `AccentColor`
 * as one of these constants. Chrome uses the first outside an installed app;
 * WebKit always uses the second.
 */
const SPOOFED_ACCENTS = new Set([
  "0,117,255",
  "0,122,255",
]);

export function parseCssColor(value: string): Rgb | null {
  const rgb = value
    .trim()
    .match(/^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+))?/i);
  if (rgb) {
    const red = rgb[1];
    const green = rgb[2];
    const blue = rgb[3];
    const alpha = rgb[4];
    if (!red || !green || !blue) {
      return null;
    }
    if (alpha !== undefined && Number(alpha) === 0) {
      return null;
    }
    return {
      r: Math.round(Number(red)),
      g: Math.round(Number(green)),
      b: Math.round(Number(blue)),
    };
  }

  const srgb = value.trim().match(/^color\(\s*srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)/i);
  if (!srgb) {
    return null;
  }
  const red = srgb[1];
  const green = srgb[2];
  const blue = srgb[3];
  if (!red || !green || !blue) {
    return null;
  }
  const channel = (raw: string): number => {
    const value = Number(raw);
    return Math.round(value <= 1 ? value * 255 : value);
  };
  return { r: channel(red), g: channel(green), b: channel(blue) };
}

export function isSpoofedAccent(rgb: Rgb): boolean {
  return SPOOFED_ACCENTS.has(`${rgb.r},${rgb.g},${rgb.b}`);
}

export function readDeviceAccent(): Rgb | null {
  if (typeof CSS === "undefined" || typeof CSS.supports !== "function") {
    return null;
  }
  if (!CSS.supports("color", "AccentColor")) {
    return null;
  }

  const probe = document.createElement("span");
  probe.style.color = "AccentColor";
  probe.hidden = true;
  document.documentElement.appendChild(probe);
  let computed = "";
  try {
    computed = getComputedStyle(probe).color;
  } finally {
    probe.remove();
  }

  const rgb = parseCssColor(computed);
  if (!rgb || isSpoofedAccent(rgb)) {
    return null;
  }
  return rgb;
}
