/**
 * The seven-segment name: letter map and geometry, ported from docs/mockup/Main.dc.html.
 * Lengths are in mockup px for a 56 × 100 cell; the component scales them with `--seg-u`.
 */

/** The seven segments: a top, b top-right, c bottom-right, d bottom, e bottom-left, f top-left, g middle. */
export const SEGMENT_IDS = ["a", "b", "c", "d", "e", "f", "g"] as const;

/** One segment id, such as `g`. */
export type SegmentId = (typeof SEGMENT_IDS)[number];

/** Which segments each drawable letter lights. Case-sensitive: `O` and `o` are different glyphs. */
export const SEGMENT_MAP: Readonly<Record<string, string>> = {
  r: "eg",
  O: "abcdef",
  d: "bcdeg",
  I: "ef",
  G: "acdef",
};

/** One drawn letter: every segment, lit or not. */
export type Glyph = Record<SegmentId, boolean>;

/** The glyph cell. */
export const CELL = { width: 56, height: 100 } as const;

/** Space between glyph cells. */
export const CELL_GAP = 14;

/** Bar thickness. */
export const SEGMENT_THICKNESS = 9;

/** Bar length, horizontal or vertical. */
export const SEGMENT_LENGTH = 40;

/** Bar corner radius. */
export const SEGMENT_RADIUS = 3;

/** How far horizontal bars sit in from the cell's left edge. */
const H_INSET = 8;

/** Tops of the upper and lower vertical bars, and of the middle bar. */
const UPPER_TOP = 7;
const LOWER_TOP = 53;
const MIDDLE_TOP = 46;

/** Left edge of the right-hand vertical bars. */
const RIGHT_LEFT = CELL.width - SEGMENT_THICKNESS;

/** One bar's position and size inside the cell. */
export type SegmentBox = {
  left: number;
  top: number;
  width: number;
  height: number;
};

const horizontal = (top: number): SegmentBox => ({
  left: H_INSET,
  top,
  width: SEGMENT_LENGTH,
  height: SEGMENT_THICKNESS,
});

const vertical = (left: number, top: number): SegmentBox => ({
  left,
  top,
  width: SEGMENT_THICKNESS,
  height: SEGMENT_LENGTH,
});

/** Where each bar sits in the cell. */
export const SEGMENT_BOXES: Readonly<Record<SegmentId, SegmentBox>> = {
  a: horizontal(0),
  b: vertical(RIGHT_LEFT, UPPER_TOP),
  c: vertical(RIGHT_LEFT, LOWER_TOP),
  d: horizontal(CELL.height - SEGMENT_THICKNESS),
  e: vertical(0, LOWER_TOP),
  f: vertical(0, UPPER_TOP),
  g: horizontal(MIDDLE_TOP),
};

/** The blinking colon after the name: dot size and radius, gap between dots, margin (top, right, bottom, left). */
export const COLON = {
  dot: 9,
  radius: 2,
  gap: 22,
  margin: [0, 2, 26, 6],
} as const;

/** The row's italic lean, in degrees. */
export const SKEW_DEG = -7;

/** Lit-segment glow and unlit-segment ghost, as percent of a1. */
export type SegmentLight = { glow: number; ghost: number };

/** Segment light per theme brightness: a softer glow but a stronger ghost on light backgrounds. */
export const SEGMENT_LIGHT = {
  dark: { glow: 55, ghost: 9 },
  light: { glow: 25, ghost: 12 },
} as const satisfies Record<"dark" | "light", SegmentLight>;

/**
 * Turns segment light settings into the CSS variables `.seg` in `globals.css` reads.
 *
 * @param light - The glow and ghost strengths.
 * @returns The variables and their CSS values.
 */
export function segmentVars(light: SegmentLight): Record<string, string> {
  return {
    "--seg-glow": `${light.glow}%`,
    "--seg-ghost": `${light.ghost}%`,
  };
}

/**
 * Lists the segments a letter lights.
 *
 * @param letter - One character of the name.
 * @returns The lit segment ids.
 * @throws If the letter has no seven-segment glyph.
 */
export function litSegments(letter: string): Set<SegmentId> {
  if (!Object.hasOwn(SEGMENT_MAP, letter)) {
    throw new Error(`No seven-segment glyph for "${letter}"`);
  }

  return new Set(SEGMENT_MAP[letter].split("") as SegmentId[]);
}

/**
 * Turns a name into glyphs, one per letter.
 *
 * @param name - The letters to draw, such as `rOdrIGO`.
 * @returns Each letter's segments, lit or not.
 * @throws If any letter has no seven-segment glyph.
 */
export function glyphs(name: string): Glyph[] {
  return [...name].map((letter) => {
    const lit = litSegments(letter);

    return Object.fromEntries(
      SEGMENT_IDS.map((id) => [id, lit.has(id)]),
    ) as Glyph;
  });
}
