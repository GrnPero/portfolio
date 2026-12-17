import { luminance } from "@/lib/contrast";

/** The colour tokens every theme sets, in the order `globals.css` lists them. */
export const TOKENS = [
  "bg",
  "fg",
  "muted",
  "line",
  "panel",
  "a1",
  "onA1",
  "a2",
  "a3",
] as const;

/** One colour token name, such as `a1`. */
export type Token = (typeof TOKENS)[number];

/**
 * Names the CSS variable `globals.css` sets for a token; Tailwind reads it as `bg-<token>`, `text-<token>`, ….
 *
 * @param token - The token, such as `onA1`.
 * @returns The variable name, such as `--color-on-a1`.
 */
export function tokenVar(token: Token): string {
  return `--color-${token.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`;
}

/** One palette: the colour tokens plus its picker label and, for album themes, its now-playing album line. */
export type Palette = Record<Token, string> & {
  label: string;
  /** Absent on Light, which isn't tied to an album. */
  album?: string;
};

/**
 * The 12 palettes (11 albums and Light), keyed by the value of `<html data-theme>`.
 *
 * Roles: a1 = links, tags, glow, active nav; onA1 = text on solid a1;
 * a2 = section labels and the prompt; a3 = `[soon]` tags.
 * Client-only: never render these labels or albums into the static HTML.
 * The now-playing album comes from `lib/now-playing.json`, not from here.
 */
export const THEMES = {
  "glass-beach": {
    label: "glass beach",
    album: "Glass Beach — the first glass beach album",
    bg: "#0B0B10",
    fg: "#F3EEE3",
    muted: "#9AA3B5",
    line: "#272B38",
    panel: "#12141C",
    a1: "#33D1C1",
    onA1: "#0B0B10",
    a2: "#F25560",
    a3: "#F07AB0",
  },
  "away-with-words": {
    label: "away with words",
    album: "Away With Words — taste blood",
    bg: "#FBF6F4",
    fg: "#141414",
    muted: "#5E5757",
    line: "#E6D5D8",
    panel: "#F6EAEC",
    a1: "#C2185B",
    onA1: "#FFFFFF",
    a2: "#141414",
    a3: "#A8465C",
  },
  "spider-webs": {
    label: "spider webs",
    album: "Away With Words — spider webs",
    bg: "#F2DFDF",
    fg: "#1A1416",
    muted: "#634F53",
    line: "#DDBEC1",
    panel: "#EBD1D2",
    a1: "#A3242F",
    onA1: "#FFF6F6",
    a2: "#1A1416",
    a3: "#7E3A44",
  },
  collage: {
    label: "collage",
    album: "Away With Words — collage era",
    bg: "#ECEBE3",
    fg: "#1C1D1A",
    muted: "#5A5C55",
    line: "#D3D1C4",
    panel: "#E2E0D5",
    a1: "#9D4A3A",
    onA1: "#FFF8F2",
    a2: "#4C5848",
    a3: "#706152",
  },
  "casio-dad": {
    label: "casio dad",
    album: "Casio Dad — He’s not with us anymore",
    bg: "#3A2540",
    fg: "#F2E9DA",
    muted: "#CDBBCB",
    line: "#56395C",
    panel: "#442C4B",
    a1: "#F28C4E",
    onA1: "#2A1A2E",
    a2: "#9DCBEB",
    a3: "#C7C291",
  },
  angel: {
    label: "angel",
    album: "Angel You Are an Angel — it’s fine to dream",
    bg: "#100E1C",
    fg: "#ECE8F7",
    muted: "#9C95BA",
    line: "#2B2742",
    panel: "#17142A",
    a1: "#B6A7F2",
    onA1: "#100E1C",
    a2: "#DE90CE",
    a3: "#D2D2E4",
  },
  kse: {
    label: "kse",
    album: "Killswitch Engage — Alive or Just Breathing",
    bg: "#F3ECDD",
    fg: "#2B2218",
    muted: "#685A48",
    line: "#D9CCB2",
    panel: "#EBE0C9",
    a1: "#A8361C",
    onA1: "#FBF5EA",
    a2: "#5D5A2E",
    a3: "#7D6010",
  },
  converge: {
    label: "converge",
    album: "Converge — Jane Doe",
    bg: "#16110E",
    fg: "#EFE6D8",
    muted: "#A69A8A",
    line: "#30261F",
    panel: "#1E1712",
    a1: "#E8592E",
    onA1: "#16110E",
    a2: "#D8B76E",
    a3: "#EFE6D8",
  },
  "times-of-grace": {
    label: "times of grace",
    album: "Times of Grace — The Hymn of a Broken Man",
    bg: "#121413",
    fg: "#E6E8E6",
    muted: "#9DA2A0",
    line: "#2A2E2C",
    panel: "#1A1D1C",
    a1: "#D8DDDE",
    onA1: "#121413",
    a2: "#A9B6B2",
    a3: "#C5CBC9",
  },
  blackening: {
    label: "the blackening",
    album: "Machine Head — The Blackening",
    bg: "#070707",
    fg: "#E9E7E2",
    muted: "#9A9894",
    line: "#262626",
    panel: "#101010",
    a1: "#C9CBCD",
    onA1: "#070707",
    a2: "#E9E7E2",
    a3: "#9A9894",
  },
  "horse-the-band": {
    label: "horse the band",
    album: "HORSE the Band — Desperate Living",
    bg: "#0C0B0B",
    fg: "#EFE7DA",
    muted: "#A39C93",
    line: "#2A2624",
    panel: "#151312",
    a1: "#E0503F",
    onA1: "#0C0B0B",
    a2: "#5B8BEA",
    a3: "#CDAE7E",
  },
  light: {
    label: "light",
    bg: "#F7F7F4",
    fg: "#16161A",
    muted: "#5C6070",
    line: "#DEDED8",
    panel: "#EFEFEA",
    a1: "#0B766D",
    onA1: "#FFFFFF",
    a2: "#B8323D",
    a3: "#9A3A6E",
  },
} as const satisfies Record<string, Palette>;

/** A theme key, such as `glass-beach`. */
export type ThemeKey = keyof typeof THEMES;

/** Every theme key, in picker order. */
export const THEME_KEYS = Object.keys(THEMES) as ThemeKey[];

/** The theme the server HTML ships and the fallback for anything unknown. */
export const DEFAULT_THEME = "glass-beach" satisfies ThemeKey;

/** The theme each OS colour-scheme setting gets while nothing is saved. */
export const SYSTEM_THEMES = {
  dark: DEFAULT_THEME,
  light: "light",
} as const satisfies Record<"dark" | "light", ThemeKey>;

/**
 * Picks the theme the system setting maps to.
 *
 * @param prefersLight - Whether the OS prefers a light colour scheme.
 * @returns The Light theme for a light OS, otherwise the default dark one.
 */
export function systemTheme(prefersLight: boolean): ThemeKey {
  return prefersLight ? SYSTEM_THEMES.light : SYSTEM_THEMES.dark;
}

/** The media query the head script uses to detect a light OS. */
export const LIGHT_SCHEME_QUERY = "(prefers-color-scheme: light)";

/** Backgrounds at or above this WCAG luminance count as light. */
export const LIGHT_BG_LUMINANCE = 0.5;

/**
 * Tells light themes from dark ones by the luminance of their background.
 *
 * @param key - A theme key.
 * @returns Whether the theme has a light background.
 */
export function isLightTheme(key: ThemeKey): boolean {
  return luminance(THEMES[key].bg) >= LIGHT_BG_LUMINANCE;
}

/** One glow strength: near and far a1 opacity (percent) and the far blur radius (rem). */
export type Glow = { near: number; far: number; farBlur: number };

/** The a1 text glow on the hero highlight; softer on light themes, where a strong glow smears. */
export const GLOW = {
  dark: { near: 65, far: 35, farBlur: 1 },
  light: { near: 30, far: 18, farBlur: 0.875 },
} as const satisfies Record<"dark" | "light", Glow>;

/**
 * Turns a glow strength into the CSS variables `.glow` in `globals.css` reads.
 *
 * @param glow - The glow strength.
 * @returns The variables and their CSS values.
 */
export function glowVars(glow: Glow): Record<string, string> {
  return {
    "--glow-near": `${glow.near}%`,
    "--glow-far": `${glow.far}%`,
    "--glow-far-blur": `${glow.farBlur}rem`,
  };
}

/** The localStorage key that holds the saved theme. */
export const THEME_STORAGE_KEY = "theme";

/**
 * The shape the inline head script accepts before setting `data-theme`.
 * It stands in for the key list so no theme name ships in the static HTML;
 * an unknown key that passes matches no CSS rule and renders the default.
 */
export const THEME_KEY_PATTERN = /^[a-z-]{1,32}$/;

/**
 * Checks that a value is one of the 12 theme keys.
 *
 * @param value - The raw value, for example one read from localStorage.
 * @returns Whether the value is a theme key.
 */
export function isThemeKey(value: unknown): value is ThemeKey {
  return typeof value === "string" && Object.hasOwn(THEMES, value);
}
