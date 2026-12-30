import { ramp } from "./core";

/**
 * A theme is 8 material slots:
 *  0 deep body · 1 body · 2 surface · 3 light · 4 highlight · 5 accent · 6 accent-light · 7 emissive glow
 * `violet` is the exact palette from astralsmp.org.
 */
export const THEMES: Record<string, string[]> = {
  violet: ["#46278c", "#6b35c4", "#9b52f0", "#c99bff", "#efe0ff", "#b45cff", "#e0b6ff", "#ffcf7a"],
  stardust: ["#34406b", "#4f5f98", "#7a8cc8", "#b0bdee", "#f0f3ff", "#8fa8ff", "#d0dcff", "#fff2a8"],
  comet: ["#1b4a66", "#2b7799", "#4aaed4", "#8fdcf2", "#e8fcff", "#4fe8ff", "#b8fbff", "#ffffff"],
  nova: ["#7a1f5c", "#b02e86", "#e44bb0", "#ff8fd6", "#ffe5f6", "#ff5ca8", "#ffb8d9", "#fff0a0"],
  nebula: ["#3b1f8c", "#5a3bd0", "#7f66f5", "#a9a0ff", "#e8e3ff", "#26d0c4", "#98f5ee", "#ffd68a"],
  elite: ["#6b4a12", "#a8741c", "#e0a82e", "#ffd36b", "#fff3c8", "#e0455a", "#ffb0a0", "#ffffff"],
  immortal: ["#3d0b24", "#701238", "#b8244f", "#ee5588", "#ffd2e2", "#ff4a4a", "#ff9c8c", "#ffd68a"],
  astral: ["#46278c", "#6b35c4", "#9b52f0", "#c99bff", "#efe0ff", "#5ee0ff", "#c4f4ff", "#ffe29a"],
  jade: ["#0f4a3c", "#1a7a5e", "#2fb88a", "#7de8bf", "#e2fff4", "#34e0a1", "#a8ffdc", "#ffe58a"],
  azure: ["#12347a", "#1f56c4", "#3d86f2", "#85b8ff", "#e6f1ff", "#46d2ff", "#b4ebff", "#ffe9a0"],
  gold: ["#5e3d0c", "#9a6a14", "#d9a22a", "#ffd25e", "#fff4cc", "#ff9d3c", "#ffd9a0", "#ffffff"],
};

const cache = new Map<string, string[][]>();

export function getPalette(theme: string): string[][] {
  let p = cache.get(theme);
  if (!p) {
    p = (THEMES[theme] ?? THEMES.violet).map(ramp);
    cache.set(theme, p);
  }
  return p;
}

export function themeHex(theme: string): string[] {
  return THEMES[theme] ?? THEMES.violet;
}
