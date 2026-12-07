import type { CSSProperties } from "react";
import { content } from "@/lib/content";
import {
  CELL,
  CELL_GAP,
  COLON,
  SEGMENT_BOXES,
  SEGMENT_IDS,
  SEGMENT_RADIUS,
  SEG_UNIT_VAR,
  SKEW_DEG,
  glyphs,
  segLength,
  segUnit,
} from "@/lib/segments";

/** The colon's two dots. */
const COLON_DOTS = 2;

/**
 * The seven-segment name: `content.segmentName` drawn as LCD glyphs, then a colon.
 * Decorative only: the row is `aria-hidden`; the hero's hidden `<h1>` carries the name.
 * The row flickers and the colon blinks, both off under `prefers-reduced-motion`.
 *
 * @returns The glyph row, sized with `clamp()` so it fits a 390px phone.
 */
export default function SegmentName() {
  const rowStyle = {
    [SEG_UNIT_VAR]: segUnit(),
    gap: segLength(CELL_GAP),
    transform: `skewX(${SKEW_DEG}deg)`,
  } as CSSProperties;

  const dotStyle: CSSProperties = {
    width: segLength(COLON.dot),
    height: segLength(COLON.dot),
    borderRadius: segLength(COLON.radius),
  };

  return (
    <div
      aria-hidden="true"
      className="flex origin-bottom-left items-end pt-1.5 pb-1 motion-safe:animate-flick"
      style={rowStyle}
    >
      {glyphs(content.segmentName).map((glyph, i) => (
        <span
          // The name is static, so the index is a stable key.
          key={i}
          className="relative inline-block shrink-0"
          style={{
            width: segLength(CELL.width),
            height: segLength(CELL.height),
          }}
        >
          {SEGMENT_IDS.map((id) => {
            const box = SEGMENT_BOXES[id];

            return (
              <span
                key={id}
                className={`absolute ${glyph[id] ? "seg-on" : "seg-off"}`}
                style={{
                  left: segLength(box.left),
                  top: segLength(box.top),
                  width: segLength(box.width),
                  height: segLength(box.height),
                  borderRadius: segLength(SEGMENT_RADIUS),
                }}
              />
            );
          })}
        </span>
      ))}
      <span
        className="flex shrink-0 flex-col motion-safe:animate-blink"
        style={{
          gap: segLength(COLON.gap),
          margin: COLON.margin.map(segLength).join(" "),
        }}
      >
        {Array.from({ length: COLON_DOTS }, (_, i) => (
          <span key={i} className="seg-on" style={dotStyle} />
        ))}
      </span>
    </div>
  );
}
