import { describe, expect, it, vi } from "vitest";
import { crackEgg, resetTheme } from "@/components/easter-egg/crack";
import { DEFAULT_THEME, SYSTEM_THEMES, type ThemeKey } from "@/lib/themes";

/** A theme other than the default, to switch to. */
const NEXT: ThemeKey = "casio-dad";

/**
 * Builds fake effects so a test can check what a crack did.
 *
 * @param muted - Whether the squeak is muted.
 * @param isSaved - Whether a theme is already saved.
 * @returns The fakes, ready to pass to crackEgg.
 */
function effects(muted = false, isSaved = false) {
  return { muted, isSaved, apply: vi.fn(), save: vi.fn(), play: vi.fn() };
}

describe("crackEgg", () => {
  it("switches, saves and squeaks once when a new egg cracks", () => {
    const fx = effects();

    expect(crackEgg(DEFAULT_THEME, NEXT, fx)).toBe(NEXT);
    expect(fx.apply).toHaveBeenCalledExactlyOnceWith(NEXT);
    expect(fx.save).toHaveBeenCalledExactlyOnceWith(NEXT);
    expect(fx.play).toHaveBeenCalledOnce();
  });

  it("switches and saves without a squeak when muted", () => {
    const fx = effects(true);

    expect(crackEgg(DEFAULT_THEME, NEXT, fx)).toBe(NEXT);
    expect(fx.apply).toHaveBeenCalledExactlyOnceWith(NEXT);
    expect(fx.save).toHaveBeenCalledExactlyOnceWith(NEXT);
    expect(fx.play).not.toHaveBeenCalled();
  });

  it("saves the egg already shown when nothing is saved, so it pins the system theme", () => {
    const fx = effects(false, false);

    expect(crackEgg(NEXT, NEXT, fx)).toBe(NEXT);
    expect(fx.save).toHaveBeenCalledExactlyOnceWith(NEXT);
    expect(fx.apply).not.toHaveBeenCalled();
    expect(fx.play).not.toHaveBeenCalled();
  });

  it("does nothing when the selected egg is already saved and clicked again", () => {
    const fx = effects(false, true);

    expect(crackEgg(NEXT, NEXT, fx)).toBe(NEXT);
    expect(fx.apply).not.toHaveBeenCalled();
    expect(fx.save).not.toHaveBeenCalled();
    expect(fx.play).not.toHaveBeenCalled();
  });
});

describe("resetTheme", () => {
  it.each([
    [false, SYSTEM_THEMES.dark],
    [true, SYSTEM_THEMES.light],
  ])(
    "clears the saved theme and applies the system one (light = %s)",
    (prefersLight, expected) => {
      const fx = { clear: vi.fn(), apply: vi.fn() };

      expect(resetTheme(prefersLight, fx)).toBe(expected);
      expect(fx.clear).toHaveBeenCalledOnce();
      expect(fx.apply).toHaveBeenCalledExactlyOnceWith(expected);
    },
  );

  it("clears before it applies, so the page never shows a stale save", () => {
    const order: string[] = [];

    resetTheme(false, {
      clear: () => order.push("clear"),
      apply: () => order.push("apply"),
    });

    expect(order).toEqual(["clear", "apply"]);
  });
});
