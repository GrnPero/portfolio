import { content } from "@/lib/content";
import {
  CELL,
  SEGMENT_BOXES,
  SEGMENT_IDS,
  type SegmentBox,
  type SegmentId,
  litSegments,
} from "@/lib/segments";

/** The favicon's letter: the first glyph of the seven-segment name. */
export const ICON_GLYPH = content.segmentName[0];

/** Share of the icon's height the glyph cell fills, leaving room for the glow and the skew. */
export const ICON_FILL = 0.84;

/** Corner radius of the favicon's background, as a share of its size. The Apple icon stays square: iOS rounds it. */
export const FAVICON_RADIUS = 0.2;

/**
 * The icons the site ships. Each path is a force-static route folder in `app/` (such as `app/favicon.png/`),
 * so the export writes a real `.png` that any host serves as `image/png`.
 */
export const ICONS = {
  favicon: { path: "/favicon.png", size: 32, rounded: true },
  apple: { path: "/apple-touch-icon.png", size: 180, rounded: false },
} as const;

/** The icons' format. */
export const ICON_TYPE = "image/png";

/**
 * `/favicon.ico`: the favicon PNG wrapped in an ICO, for clients that request it by convention
 * without reading the `<link>` tags. Not linked in `<head>`: browsers use the PNG.
 */
export const FAVICON_ICO = {
  path: "/favicon.ico",
  type: "image/x-icon",
} as const;

/**
 * Formats a square icon's size for a `<link sizes>` attribute.
 *
 * @param size - The icon's width and height.
 * @returns The size, such as `32x32`.
 */
export function iconSizes(size: number): string {
  return `${size}x${size}`;
}

/** One bar of the icon glyph, in icon px. */
export type IconBar = SegmentBox & { id: SegmentId; lit: boolean };

/**
 * Scale from mockup px to icon px.
 *
 * @param size - The icon's width and height.
 * @returns Icon px per mockup px.
 */
export function iconScale(size: number): number {
  return (size * ICON_FILL) / CELL.height;
}

/**
 * Lays out the icon glyph's seven bars, scaled from the hero's geometry and centered in the icon.
 *
 * @param size - The icon's width and height.
 * @returns Every bar, with whether it is lit.
 */
export function iconBars(size: number): IconBar[] {
  const scale = iconScale(size);
  const lit = litSegments(ICON_GLYPH);
  const offsetX = (size - CELL.width * scale) / 2;
  const offsetY = (size - CELL.height * scale) / 2;

  return SEGMENT_IDS.map((id) => {
    const box = SEGMENT_BOXES[id];

    return {
      id,
      lit: lit.has(id),
      left: offsetX + box.left * scale,
      top: offsetY + box.top * scale,
      width: box.width * scale,
      height: box.height * scale,
    };
  });
}

/**
 * Mixes a hex colour with transparency, like the page's `color-mix()`, which the icon renderer can't read.
 *
 * @param hex - A `#RRGGBB` colour.
 * @param percent - Opacity, 0–100.
 * @returns An `rgba()` colour.
 */
export function rgba(hex: string, percent: number): string {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

  return `rgba(${r}, ${g}, ${b}, ${percent / 100})`;
}
