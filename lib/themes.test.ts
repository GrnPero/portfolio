import { describe, expect, it } from "vitest";
import {
  DEFAULT_THEME,
  THEME_KEY_PATTERN,
  THEME_KEYS,
  THEMES,
  TOKENS,
  isThemeKey,
} from "@/lib/themes";

const HEX = /^#[0-9A-F]{6}$/;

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
