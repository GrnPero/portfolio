import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { MIN_TEXT_CONTRAST, contrastRatio } from "@/lib/contrast";
import {
  DEFAULT_THEME,
  THEME_KEY_PATTERN,
  THEME_KEYS,
  THEMES,
  TOKENS,
  isThemeKey,
  tokenVar,
} from "@/lib/themes";

const HEX = /^#[0-9A-F]{6}$/;

/** Reads `globals.css` into `{ "@theme" | themeKey: { "--color-…": value } }`. */
function readCssThemes() {
  const css = readFileSync(
    new URL("../app/globals.css", import.meta.url),
    "utf8",
  );

  const blocks: Record<string, Record<string, string>> = {};
  const block = /(@theme static|\[data-theme="([^"]+)"\])\s*\{([^}]*)\}/g;

  for (const [, selector, key, body] of css.matchAll(block)) {
    const vars: Record<string, string> = {};

    for (const [, name, value] of body.matchAll(/(--[\w-]+):\s*([^;]+);/g)) {
      // Prettier lowercases hex colours in CSS.
      vars[name] = value.trim().toUpperCase();
    }

    blocks[key ?? selector] = vars;
  }

  return blocks;
}

/** Turns a palette into the CSS variables `globals.css` should set for it. */
function expectedVars(key: (typeof THEME_KEYS)[number]) {
  return Object.fromEntries(TOKENS.map((t) => [tokenVar(t), THEMES[key][t]]));
}

describe("THEMES", () => {
  it("has the 11 album themes", () => {
    expect(THEME_KEYS).toHaveLength(11);
    expect(THEME_KEYS).toEqual(Object.keys(THEMES));
  });

  it("uses a real theme as the default", () => {
    expect(THEME_KEYS).toContain(DEFAULT_THEME);
  });

  it.each(THEME_KEYS)("%s sets every token to a 6-digit hex", (key) => {
    const palette = THEMES[key];

    for (const token of TOKENS) {
      expect(palette[token], `${key}.${token}`).toMatch(HEX);
    }
  });

  it.each(THEME_KEYS)("%s has a label and an album", (key) => {
    expect(THEMES[key].label).not.toBe("");
    expect(THEMES[key].album).not.toBe("");
  });

  it.each(THEME_KEYS)("%s passes the head script's shape check", (key) => {
    expect(key).toMatch(THEME_KEY_PATTERN);
  });
});

describe("contrast", () => {
  // Text can sit on the page or on a panel (the now-playing terminal).
  const TEXT = ["fg", "muted", "a1", "a2", "a3"] as const;
  const SURFACES = ["bg", "panel"] as const;

  it.each(THEME_KEYS)("%s text tokens reach 4.5:1 on bg and panel", (key) => {
    const p = THEMES[key];

    for (const text of TEXT) {
      for (const surface of SURFACES) {
        expect(
          contrastRatio(p[text], p[surface]),
          `${key} ${text} on ${surface}`,
        ).toBeGreaterThanOrEqual(MIN_TEXT_CONTRAST);
      }
    }
  });

  it.each(THEME_KEYS)("%s onA1 reaches 4.5:1 on a1", (key) => {
    const p = THEMES[key];

    expect(contrastRatio(p.onA1, p.a1)).toBeGreaterThanOrEqual(
      MIN_TEXT_CONTRAST,
    );
  });
});

describe("tokenVar", () => {
  it("maps a token to its Tailwind colour variable", () => {
    expect(tokenVar("bg")).toBe("--color-bg");
    expect(tokenVar("onA1")).toBe("--color-on-a1");
  });
});

describe("globals.css", () => {
  const css = readCssThemes();

  it("sets the default theme's tokens in @theme, so :root falls back to it", () => {
    expect(css["@theme static"]).toEqual(expectedVars(DEFAULT_THEME));
  });

  it.each(THEME_KEYS.filter((k) => k !== DEFAULT_THEME))(
    "[data-theme=%s] matches lib/themes.ts",
    (key) => {
      expect(css[key]).toEqual(expectedVars(key));
    },
  );

  it("has no block for an unknown theme", () => {
    const keys = Object.keys(css).filter((k) => k !== "@theme static");

    expect(keys.every(isThemeKey)).toBe(true);
  });
});

describe("isThemeKey", () => {
  it.each(THEME_KEYS)("accepts %s", (key) => {
    expect(isThemeKey(key)).toBe(true);
  });

  it.each([
    "",
    "GLASS-BEACH",
    "glass beach",
    "nope",
    "__proto__",
    "toString",
    "constructor",
    null,
    undefined,
    42,
    {},
  ])("rejects %j", (value) => {
    expect(isThemeKey(value)).toBe(false);
  });
});
