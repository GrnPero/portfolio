import { describe, expect, it, vi } from "vitest";
import { crackEgg } from "@/components/easter-egg/crack";
import { DEFAULT_THEME, type ThemeKey } from "@/lib/themes";

/** A theme other than the default, to switch to. */
const NEXT: ThemeKey = "casio-dad";

/**
 * Builds fake effects so a test can check what a crack did.
 *
 * @param muted - Whether the squeak is muted.
 * @returns The fakes, ready to pass to crackEgg.
 */
function effects(muted = false) {
  return { muted, apply: vi.fn(), save: vi.fn(), play: vi.fn() };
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

  it("does nothing when the selected egg is clicked again", () => {
    const fx = effects();

    expect(crackEgg(NEXT, NEXT, fx)).toBe(NEXT);
    expect(fx.apply).not.toHaveBeenCalled();
    expect(fx.save).not.toHaveBeenCalled();
    expect(fx.play).not.toHaveBeenCalled();
  });
});
