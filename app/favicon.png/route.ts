import { segmentIconResponse } from "@/components/SegmentIcon";

/** Rendered once at build: the static export writes it to `out/favicon.png`. */
export const dynamic = "force-static";

/**
 * Serves the 32px favicon: the seven-segment `r`.
 *
 * @returns The PNG.
 */
export function GET(): Response {
  return segmentIconResponse("favicon");
}
