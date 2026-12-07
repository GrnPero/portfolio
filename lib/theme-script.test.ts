import { runInNewContext } from "node:vm";
import { describe, expect, it } from "vitest";
import { THEME_SCRIPT } from "@/lib/theme-script";
import {
  DEFAULT_THEME,
  THEME_KEYS,
  THEME_STORAGE_KEY,
  THEMES,
} from "@/lib/themes";

/**
 * Runs the head script against a fake browser.
 *
 * @param stored - What localStorage holds for the theme, or a function that throws.
 * @returns The `data-theme` the script left on `<html>`.
 */
function run(stored: string | null | (() => never)) {
  const attrs: Record<string, string> = { "data-theme": DEFAULT_THEME };

  const localStorage = {
    getItem: (key: string) => {
      if (typeof stored === "function") return stored();

      return key === THEME_STORAGE_KEY ? stored : null;
    },
  };

  const document = {
    documentElement: {
      setAttribute: (name: string, value: string) => {
        attrs[name] = value;
      },
    },
  };

  runInNewContext(THEME_SCRIPT, { localStorage, document });

  return attrs["data-theme"];
}

describe("THEME_SCRIPT", () => {
  it.each(THEME_KEYS)("applies a saved %s", (key) => {
    expect(run(key)).toBe(key);
  });

  it("keeps the default when nothing is saved", () => {
    expect(run(null)).toBe(DEFAULT_THEME);
  });

  it.each(["", "CASIO-DAD", "casio dad", '"><script>', "a".repeat(33)])(
    "ignores a malformed value %j",
    (value) => {
      expect(run(value)).toBe(DEFAULT_THEME);
    },
  );

  it("survives storage that throws", () => {
    const blocked = () => {
      throw new Error("SecurityError");
    };

    expect(() => run(blocked)).not.toThrow();
    expect(run(blocked)).toBe(DEFAULT_THEME);
  });

  it("ships no theme key, label or album name in the HTML", () => {
    const names = THEME_KEYS.flatMap((k) => [
      k,
      THEMES[k].label,
      THEMES[k].album,
    ]);

    for (const name of names) {
      expect(THEME_SCRIPT).not.toContain(name);
    }
  });
});
