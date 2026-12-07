import { describe, expect, it } from "vitest";
import { content } from "@/lib/content";
import {
  CELL,
  SEGMENT_BOXES,
  SEGMENT_IDS,
  SEGMENT_LENGTH,
  SEGMENT_LIGHT,
  SEGMENT_MAP,
  SEGMENT_THICKNESS,
  glyphs,
  litSegments,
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
