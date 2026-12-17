import { runInNewContext } from "node:vm";
import { describe, expect, it } from "vitest";
import { THEME_SCRIPT } from "@/lib/theme-script";
import {
  DEFAULT_THEME,
  SYSTEM_THEMES,
  THEME_KEYS,
  THEME_STORAGE_KEY,
  THEMES,
  type Palette,
} from "@/lib/themes";

/** What a fake browser needs to run the head script. */
type Browser = {
  /** What localStorage holds for the theme, or a function that throws. */
  stored?: string | null | (() => never);
  /** Whether the OS prefers light; undefined means `matchMedia` is missing. */
  osLight?: boolean;
};

/**
 * Runs the head script against a fake browser.
 *
 * @param browser - The storage and OS setting to fake.
 * @returns The `data-theme` now on `<html>`, and `changeOs` to flip the OS setting and fire its change event.
 */
function run({ stored = null, osLight }: Browser = {}) {
  const attrs: Record<string, string> = { "data-theme": DEFAULT_THEME };
  const listeners: (() => void)[] = [];
  let light = osLight ?? false;

  const state = {
    stored,
    get theme() {
      return attrs["data-theme"];
    },
    changeOs(nextLight: boolean) {
      light = nextLight;

      for (const listener of listeners) listener();
    },
  };

  const localStorage = {
    getItem: (key: string) => {
      if (typeof state.stored === "function") return state.stored();

      return key === THEME_STORAGE_KEY ? state.stored : null;
    },
  };

  const document = {
    documentElement: {
      setAttribute: (name: string, value: string) => {
        attrs[name] = value;
      },
    },
  };

  const matchMedia = () => ({
    get matches() {
      return light;
    },
    addEventListener: (_type: string, listener: () => void) => {
      listeners.push(listener);
    },
  });

  runInNewContext(THEME_SCRIPT, {
    localStorage,
    document,
    ...(osLight === undefined ? {} : { matchMedia }),
  });

  return state;
}

describe("THEME_SCRIPT", () => {
  it.each(THEME_KEYS)("applies a saved %s", (key) => {
    expect(run({ stored: key }).theme).toBe(key);
  });

  it.each([true, false])(
    "a saved theme wins over the OS (light = %s)",
    (osLight) => {
      expect(run({ stored: "casio-dad", osLight }).theme).toBe("casio-dad");
    },
  );

  it("follows a light OS when nothing is saved", () => {
    expect(run({ osLight: true }).theme).toBe(SYSTEM_THEMES.light);
  });

  it("follows a dark OS when nothing is saved", () => {
    expect(run({ osLight: false }).theme).toBe(SYSTEM_THEMES.dark);
  });

  it("keeps the default when nothing is saved and matchMedia is missing", () => {
    expect(run().theme).toBe(DEFAULT_THEME);
  });

  it("switches live when the OS changes and nothing is saved", () => {
    const page = run({ osLight: false });

    page.changeOs(true);
    expect(page.theme).toBe(SYSTEM_THEMES.light);

    page.changeOs(false);
    expect(page.theme).toBe(SYSTEM_THEMES.dark);
  });

  it("ignores an OS change while a theme is saved", () => {
    const page = run({ stored: "casio-dad", osLight: false });

    page.changeOs(true);

    expect(page.theme).toBe("casio-dad");
  });

  it("follows the OS again once the saved theme is cleared", () => {
    const page = run({ stored: "casio-dad", osLight: false });

    page.stored = null;
    page.changeOs(true);

    expect(page.theme).toBe(SYSTEM_THEMES.light);
  });

  it.each(["", "CASIO-DAD", "casio dad", '"><script>', "a".repeat(33)])(
    "ignores a malformed value %j and follows the OS",
    (value) => {
      expect(run({ stored: value, osLight: true }).theme).toBe(
        SYSTEM_THEMES.light,
      );
      expect(run({ stored: value }).theme).toBe(DEFAULT_THEME);
    },
  );

  it("falls back to the system theme when storage throws", () => {
    const blocked = () => {
      throw new Error("SecurityError");
    };

    expect(() => run({ stored: blocked })).not.toThrow();
    expect(run({ stored: blocked }).theme).toBe(DEFAULT_THEME);
    expect(run({ stored: blocked, osLight: true }).theme).toBe(
      SYSTEM_THEMES.light,
    );
  });

  it("ships only the two system theme keys, no label or album", () => {
    const allowed = new Set<string>(Object.values(SYSTEM_THEMES));

    const names = THEME_KEYS.flatMap((k) => [
      k,
      THEMES[k].label,
      (THEMES[k] as Palette).album,
    ]).filter((n): n is string => !!n && !allowed.has(n));

    for (const name of names) {
      expect(THEME_SCRIPT).not.toContain(name);
    }

    for (const key of allowed) expect(THEME_SCRIPT).toContain(key);
  });
});
