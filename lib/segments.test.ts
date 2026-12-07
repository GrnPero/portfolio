import { describe, expect, it } from "vitest";
import { content } from "@/lib/content";
import {
  CELL,
  CELL_FLUID_VW,
  CELL_GAP,
  CELL_MIN_WIDTH,
  COLON,
  SEG_UNIT_VAR,
  SKEW_DEG,
  SEGMENT_BOXES,
  SEGMENT_IDS,
  SEGMENT_LENGTH,
  SEGMENT_LIGHT,
  SEGMENT_MAP,
  SEGMENT_THICKNESS,
  glyphs,
  litSegments,
  segLength,
  segUnit,
  segmentVars,
} from "@/lib/segments";

/** The letter map as design.md writes it: a top, b top-right, c bottom-right, d bottom, e bottom-left, f top-left, g middle. */
const DESIGN_MAP = {
  r: "eg",
  O: "abcdef",
  d: "bcdeg",
  I: "ef",
  G: "acdef",
};

const HORIZONTAL = ["a", "d", "g"] as const;
const VERTICAL = ["b", "c", "e", "f"] as const;

describe("SEGMENT_MAP", () => {
  it.each(Object.entries(DESIGN_MAP))(
    "%s lights segments %s",
    (letter, segments) => {
      expect([...litSegments(letter)].sort()).toEqual(segments.split(""));
    },
  );

  it("only uses the seven segment ids", () => {
    for (const segments of Object.values(SEGMENT_MAP)) {
      for (const id of segments) expect(SEGMENT_IDS).toContain(id);
    }
  });

  it("is case-sensitive, like an LCD", () => {
    expect(() => litSegments("o")).toThrow();
  });

  it("covers every letter of content.segmentName", () => {
    for (const letter of content.segmentName) {
      expect(() => litSegments(letter), letter).not.toThrow();
    }
  });
});

describe("glyphs", () => {
  it("returns one glyph per letter, each with all seven segments", () => {
    const result = glyphs(content.segmentName);

    expect(result).toHaveLength(content.segmentName.length);

    for (const glyph of result) {
      expect(Object.keys(glyph).sort()).toEqual([...SEGMENT_IDS]);
    }
  });

  it("marks lit segments true and the rest false", () => {
    const [r] = glyphs("r");

    expect(r).toEqual({
      a: false,
      b: false,
      c: false,
      d: false,
      e: true,
      f: false,
      g: true,
    });
  });

  it("throws on a letter it cannot draw, so a typo fails the build", () => {
    expect(() => glyphs("rOdrIGX")).toThrow(/X/);
  });
});

describe("SEGMENT_BOXES", () => {
  it.each(SEGMENT_IDS)("%s sits inside the cell", (id) => {
    const box = SEGMENT_BOXES[id];

    expect(box.left).toBeGreaterThanOrEqual(0);
    expect(box.top).toBeGreaterThanOrEqual(0);
    expect(box.left + box.width).toBeLessThanOrEqual(CELL.width);
    expect(box.top + box.height).toBeLessThanOrEqual(CELL.height);
  });

  it.each(HORIZONTAL)("%s is a horizontal bar", (id) => {
    expect(SEGMENT_BOXES[id]).toMatchObject({
      width: SEGMENT_LENGTH,
      height: SEGMENT_THICKNESS,
    });
  });

  it.each(VERTICAL)("%s is a vertical bar", (id) => {
    expect(SEGMENT_BOXES[id]).toMatchObject({
      width: SEGMENT_THICKNESS,
      height: SEGMENT_LENGTH,
    });
  });

  it("puts the right-hand bars flush with the cell's right edge", () => {
    for (const id of ["b", "c"] as const) {
      const box = SEGMENT_BOXES[id];

      expect(box.left + box.width).toBe(CELL.width);
    }
  });

  it("puts the bottom bar flush with the cell's bottom edge", () => {
    const d = SEGMENT_BOXES.d;

    expect(d.top + d.height).toBe(CELL.height);
  });
});

describe("sizing", () => {
  it("clamps the cell between the phone minimum and the mockup width", () => {
    expect(segUnit()).toBe(
      `calc(clamp(${CELL_MIN_WIDTH}px, ${CELL_FLUID_VW}vw, ${CELL.width}px) / ${CELL.width})`,
    );
  });

  it("fits 7 glyphs + colon in a 390px phone's 342px column", () => {
    const phone = 390;
    const pagePadding = 24; // px-6 on the page wrapper in app/page.tsx
    const column = phone - 2 * pagePadding;

    const cell = Math.min(
      CELL.width,
      Math.max(CELL_MIN_WIDTH, (CELL_FLUID_VW / 100) * phone),
    );

    const u = cell / CELL.width;
    const colon = COLON.dot + COLON.margin[1] + COLON.margin[3];
    const skew = CELL.height * Math.tan((Math.abs(SKEW_DEG) * Math.PI) / 180);
    const row = u * (7 * CELL.width + 7 * CELL_GAP + colon + skew);

    expect(row).toBeLessThanOrEqual(column);
  });

  it("scales lengths by --seg-u", () => {
    expect(segLength(9)).toBe(`calc(var(${SEG_UNIT_VAR}) * 9)`);
  });
});

describe("segmentVars", () => {
  it("turns segment light settings into the CSS variables .seg reads", () => {
    expect(segmentVars(SEGMENT_LIGHT.dark)).toEqual({
      "--seg-glow": `${SEGMENT_LIGHT.dark.glow}%`,
      "--seg-ghost": `${SEGMENT_LIGHT.dark.ghost}%`,
    });
  });

  it("glows softer but ghosts stronger on light themes", () => {
    expect(SEGMENT_LIGHT.light.glow).toBeLessThan(SEGMENT_LIGHT.dark.glow);
    expect(SEGMENT_LIGHT.light.ghost).toBeGreaterThan(SEGMENT_LIGHT.dark.ghost);
  });
});
