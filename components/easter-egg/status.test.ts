import { describe, expect, it } from "vitest";
import { themeStatus } from "@/components/easter-egg/status";
import { eggPickerCopy } from "@/lib/content";
import { SYSTEM_THEMES, THEMES } from "@/lib/themes";

describe("themeStatus", () => {
  it("says it follows a dark system, and names the theme it maps to", () => {
    const text = themeStatus(null, false, eggPickerCopy);

    expect(text).toContain(eggPickerCopy.followingSystem);
    expect(text).toContain(eggPickerCopy.schemeLabels.dark);
    expect(text).toContain(THEMES[SYSTEM_THEMES.dark].label);
  });

  it("says it follows a light system, and names the theme it maps to", () => {
    const text = themeStatus(null, true, eggPickerCopy);

    expect(text).toContain(eggPickerCopy.schemeLabels.light);
    expect(text).toContain(THEMES[SYSTEM_THEMES.light].label);
  });

  it("names the saved theme, whatever the system says", () => {
    for (const prefersLight of [true, false]) {
      const text = themeStatus("casio-dad", prefersLight, eggPickerCopy);

      expect(text).toContain(eggPickerCopy.saved);
      expect(text).toContain(THEMES["casio-dad"].label);
      expect(text).toContain(eggPickerCopy.savedNote);
      expect(text).not.toContain(eggPickerCopy.followingSystem);
    }
  });
});
