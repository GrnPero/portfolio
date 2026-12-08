import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { content } from "@/lib/content";
import {
  FAVICON_ICO,
  ICON_FILL,
  ICONS,
  ICON_GLYPH,
  iconBars,
  iconSizes,
  iconScale,
  rgba,
} from "@/lib/segment-icon";
import { CELL, SEGMENT_BOXES, SEGMENT_IDS, litSegments } from "@/lib/segments";

/** Sizes the icons ship at: the favicon and the Apple touch icon. */
const SIZES = Object.values(ICONS).map((icon) => icon.size);

describe("ICON_GLYPH", () => {
  it("is the first letter of the seven-segment name", () => {
    expect(ICON_GLYPH).toBe(content.segmentName[0]);
  });
});

describe("iconBars", () => {
  it("draws all seven segments, lighting only the glyph's", () => {
    const bars = iconBars(32);
    const lit = litSegments(ICON_GLYPH);

    expect(bars.map((b) => b.id)).toEqual([...SEGMENT_IDS]);

    for (const bar of bars) expect(bar.lit).toBe(lit.has(bar.id));
  });

  it.each(SIZES)("scales the cell to ICON_FILL of a %ipx icon", (size) => {
    const scale = iconScale(size);

    expect(CELL.height * scale).toBeCloseTo(size * ICON_FILL);

    for (const bar of iconBars(size)) {
      expect(bar.width).toBeCloseTo(SEGMENT_BOXES[bar.id].width * scale);
      expect(bar.height).toBeCloseTo(SEGMENT_BOXES[bar.id].height * scale);
    }
  });

  it.each(SIZES)("centers the cell in a %ipx icon", (size) => {
    const bars = iconBars(size);
    const left = Math.min(...bars.map((b) => b.left));
    const right = Math.max(...bars.map((b) => b.left + b.width));
    const top = Math.min(...bars.map((b) => b.top));
    const bottom = Math.max(...bars.map((b) => b.top + b.height));

    expect(left).toBeCloseTo(size - right);
    expect(top).toBeCloseTo(size - bottom);
  });
});

describe("rgba", () => {
  it("turns a hex colour and a percent into rgba()", () => {
    expect(rgba("#33D1C1", 55)).toBe("rgba(51, 209, 193, 0.55)");
    expect(rgba("#0b0b10", 100)).toBe("rgba(11, 11, 16, 1)");
  });
});

describe("ICONS", () => {
  it.each([...Object.values(ICONS), FAVICON_ICO])(
    "has a route folder in app/ for $path",
    ({ path }) => {
      expect(existsSync(join(process.cwd(), "app", path, "route.ts"))).toBe(
        true,
      );
    },
  );
});

describe("iconSizes", () => {
  it("formats a square size for <link sizes>", () => {
    expect(iconSizes(32)).toBe("32x32");
  });
});
