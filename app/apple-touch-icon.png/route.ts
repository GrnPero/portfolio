import { segmentIconResponse } from "@/components/SegmentIcon";

/** Rendered once at build: the static export writes it to `out/apple-touch-icon.png`, the path iOS looks for. */
export const dynamic = "force-static";

/**
 * Serves the 180px home-screen icon: the seven-segment `r`, square because iOS rounds the corners itself.
 *
 * @returns The PNG.
 */
export function GET(): Response {
  return segmentIconResponse("apple");
}
