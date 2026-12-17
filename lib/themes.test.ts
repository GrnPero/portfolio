import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  MIN_TEXT_CONTRAST,
  MIN_UI_CONTRAST,
  contrastRatio,
} from "@/lib/contrast";
import { SEGMENT_LIGHT, segmentVars } from "@/lib/segments";
import {
  DEFAULT_THEME,
  GLOW,
  SYSTEM_THEMES,
  THEME_KEY_PATTERN,
  THEME_KEYS,
  THEMES,
  TOKENS,
  glowVars,
  isLightTheme,
  isThemeKey,
  systemTheme,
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

/** Uppercases values the way `readCssThemes` does. */
function upper(vars: Record<string, string>) {
  return Object.fromEntries(
    Object.entries(vars).map(([k, v]) => [k, v.toUpperCase()]),
  );
}

/** The CSS variables a `[data-theme]` block should set: its colours, plus the light glow on light themes. */
function expectedVars(key: (typeof THEME_KEYS)[number]) {
  return {
    ...Object.fromEntries(TOKENS.map((t) => [tokenVar(t), THEMES[key][t]])),
    ...(isLightTheme(key)
      ? {
          ...upper(glowVars(GLOW.light)),
          ...upper(segmentVars(SEGMENT_LIGHT.light)),
        }
      : {}),
  };
}

describe("THEMES", () => {
  it("has the 11 album themes and Light", () => {
    expect(THEME_KEYS).toHaveLength(12);
    expect(THEME_KEYS).toEqual(Object.keys(THEMES));
    expect(THEME_KEYS).toContain("light");
  });

  it("labels the Light theme `light`, with no album", () => {
    expect(THEMES.light.label).toBe("light");
    expect("album" in THEMES.light).toBe(false);
  });

  it("maps the OS dark and light settings to real themes", () => {
    expect(SYSTEM_THEMES.dark).toBe(DEFAULT_THEME);
    expect(THEME_KEYS).toContain(SYSTEM_THEMES.light);
    expect(isLightTheme(SYSTEM_THEMES.light)).toBe(true);
    expect(isLightTheme(SYSTEM_THEMES.dark)).toBe(false);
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

  it.each(THEME_KEYS)("%s has a label", (key) => {
    expect(THEMES[key].label).not.toBe("");
  });

  it.each(THEME_KEYS.filter((k) => k !== "light"))("%s has an album", (key) => {
    expect(THEMES[key as Exclude<typeof key, "light">].album).not.toBe("");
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

  // Marks the selected project tab (its top edge); the tab touches both bg and panel.
  const INDICATOR = "a1";

  it(`gives the selected project tab its ${INDICATOR} top edge`, () => {
    const source = readFileSync(
      new URL("../components/ProjectTabs.tsx", import.meta.url),
      "utf8",
    );

    const selected = source.match(/selected:\s*"([^"]+)"/)?.[1] ?? "";

    expect(selected.split(/\s+/)).toContain(`border-t-${INDICATOR}`);
  });

  it.each(THEME_KEYS)(
    `%s tab indicator (${INDICATOR}) reaches ${MIN_UI_CONTRAST}:1 on bg and panel`,
    (key) => {
      const p = THEMES[key];

      for (const surface of SURFACES) {
        expect(
          contrastRatio(p[INDICATOR], p[surface]),
          `${key} ${INDICATOR} on ${surface}`,
        ).toBeGreaterThanOrEqual(MIN_UI_CONTRAST);
      }
    },
  );

  it.each(THEME_KEYS)("%s onA1 reaches 4.5:1 on a1", (key) => {
    const p = THEMES[key];

    expect(contrastRatio(p.onA1, p.a1)).toBeGreaterThanOrEqual(
      MIN_TEXT_CONTRAST,
    );
  });
});

describe("isLightTheme", () => {
  it("marks the five pale-background themes as light", () => {
    expect(THEME_KEYS.filter(isLightTheme)).toEqual([
      "away-with-words",
      "spider-webs",
      "collage",
      "kse",
      "light",
    ]);
  });

  it("treats the default as dark, so the @theme glow is the dark one", () => {
    expect(isLightTheme(DEFAULT_THEME)).toBe(false);
  });
});

describe("glowVars", () => {
  it("turns glow settings into the CSS variables .glow reads", () => {
    expect(glowVars(GLOW.dark)).toEqual({
      "--glow-near": `${GLOW.dark.near}%`,
      "--glow-far": `${GLOW.dark.far}%`,
      "--glow-far-blur": `${GLOW.dark.farBlur}rem`,
    });
  });

  it("sizes the far blur in rem, per the spec", () => {
    expect(GLOW.dark.farBlur).toBe(1);
    expect(GLOW.light.farBlur).toBe(0.875);
  });

  it("is softer on light themes", () => {
    expect(GLOW.light.near).toBeLessThan(GLOW.dark.near);
    expect(GLOW.light.far).toBeLessThan(GLOW.dark.far);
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

  it("sets the default theme's tokens and the dark glows in @theme, so :root falls back to them", () => {
    expect(css["@theme static"]).toEqual({
      ...expectedVars(DEFAULT_THEME),
      ...upper(glowVars(GLOW.dark)),
      ...upper(segmentVars(SEGMENT_LIGHT.dark)),
    });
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

describe("systemTheme", () => {
  it("maps a light OS to Light and a dark OS to the default", () => {
    expect(systemTheme(true)).toBe(SYSTEM_THEMES.light);
    expect(systemTheme(false)).toBe(SYSTEM_THEMES.dark);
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
