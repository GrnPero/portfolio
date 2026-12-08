import { ImageResponse } from "next/og";
import {
  FAVICON_RADIUS,
  ICONS,
  iconBars,
  iconScale,
  rgba,
} from "@/lib/segment-icon";
import { SEGMENT_LIGHT, SEGMENT_RADIUS, SKEW_DEG } from "@/lib/segments";
import { DEFAULT_THEME, THEMES } from "@/lib/themes";

/** The lit bars' glow blur at full size, as in `.seg-on` in `globals.css`. */
const GLOW_BLUR = 10;

/**
 * The site icon: the seven-segment name's first glyph in Glass Beach, lit bars glowing and the rest ghosted.
 * Rendered to PNG by `ImageResponse`, so it uses inline styles only.
 *
 * @param props - `size` is the icon's width and height; `rounded` rounds the background (off for the Apple icon).
 * @returns The icon markup.
 */
export default function SegmentIcon({
  size,
  rounded,
}: {
  size: number;
  rounded: boolean;
}) {
  const { bg, a1 } = THEMES[DEFAULT_THEME];
  const { glow, ghost } = SEGMENT_LIGHT.dark;
  const scale = iconScale(size);

  return (
    <div
      style={{
        width: size,
        height: size,
        display: "flex",
        position: "relative",
        background: bg,
        borderRadius: rounded ? size * FAVICON_RADIUS : 0,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          transform: `skewX(${SKEW_DEG}deg)`,
        }}
      >
        {iconBars(size).map((bar) => (
          <div
            key={bar.id}
            style={{
              position: "absolute",
              left: bar.left,
              top: bar.top,
              width: bar.width,
              height: bar.height,
              borderRadius: SEGMENT_RADIUS * scale,
              background: bar.lit ? a1 : rgba(a1, ghost),
              boxShadow: bar.lit
                ? `0 0 ${GLOW_BLUR * scale}px ${rgba(a1, glow)}`
                : "none",
            }}
          />
        ))}
      </div>
    </div>
  );
}

/**
 * Renders one of the site's icons to PNG, for its route handler.
 *
 * @param icon - Which icon: the favicon or the Apple touch icon.
 * @returns The PNG response.
 */
export function segmentIconResponse(icon: keyof typeof ICONS): ImageResponse {
  const { size, rounded } = ICONS[icon];

  return new ImageResponse(<SegmentIcon size={size} rounded={rounded} />, {
    width: size,
    height: size,
  });
}
