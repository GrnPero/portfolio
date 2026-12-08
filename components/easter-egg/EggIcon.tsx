/** The icon's rendered size in px and its viewBox, which leaves room for the lifted lid. */
export const EGG_ICON = { width: 20, height: 25, viewBox: "-3 -7 30 37" };

/** The shell's fill opacity over its theme's a1. */
export const EGG_FILL_OPACITY = 0.18;

/** The shell's outline width, in viewBox units. */
export const EGG_STROKE_WIDTH = 2;

/** A whole egg. */
const WHOLE =
  "M12 2 C18 2 22 13 22 19 C22 25 17.5 28 12 28 C6.5 28 2 25 2 19 C2 13 6 2 12 2 Z";

/** The bottom half, cracked along a zigzag. */
const BOTTOM =
  "M2.4 15 L6 12.5 L9 15.5 L12 12.5 L15 15.5 L18 12.5 L21.6 15 C21.9 16.4 22 17.8 22 19 C22 25 17.5 28 12 28 C6.5 28 2 25 2 19 C2 17.8 2.1 16.4 2.4 15 Z";

/** The lid, with the matching zigzag. */
const LID =
  "M2.4 15 C3.4 9 7 2 12 2 C17 2 20.6 9 21.6 15 L18 12.5 L15 15.5 L12 12.5 L9 15.5 L6 12.5 Z";

/** The yolk dot inside a cracked egg. */
const YOLK = { cx: 12, cy: 17.5, r: 3 };

/**
 * One egg in the theme picker: whole, or cracked open with its lid off and a yolk showing.
 *
 * @param props - Whether it is cracked, the shell colour (its theme's a1) and the yolk colour (its theme's a2).
 * @returns The decorative SVG; the button around it carries the label.
 */
export default function EggIcon({
  cracked,
  swatch,
  yolk,
}: {
  cracked: boolean;
  swatch: string;
  yolk: string;
}) {
  const shell = {
    fill: swatch,
    fillOpacity: EGG_FILL_OPACITY,
    stroke: swatch,
    strokeWidth: EGG_STROKE_WIDTH,
    strokeLinejoin: "round" as const,
  };

  return (
    <svg {...EGG_ICON} aria-hidden="true" className="egg-svg">
      {cracked ? (
        <>
          <path d={BOTTOM} {...shell} />
          <circle {...YOLK} fill={yolk} className="egg-yolk" />
          <path d={LID} {...shell} className="egg-top" />
        </>
      ) : (
        <path d={WHOLE} {...shell} />
      )}
    </svg>
  );
}
