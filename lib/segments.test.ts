import { describe, expect, it } from "vitest";
import {
  CELL,
  SEGMENT_BOXES,
  SEGMENT_IDS,
  SEGMENT_LENGTH,
  SEGMENT_MAP,
  SEGMENT_THICKNESS,
  litSegments,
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
