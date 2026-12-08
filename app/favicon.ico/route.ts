import { segmentIconResponse } from "@/components/SegmentIcon";
import { pngToIco } from "@/lib/ico";
import { FAVICON_ICO, ICONS } from "@/lib/segment-icon";

/** Rendered once at build: the static export writes it to `out/favicon.ico`. */
export const dynamic = "force-static";

/**
 * Serves `/favicon.ico` for clients that ask for it by convention: the 32px favicon PNG in an ICO.
 *
 * @returns The ICO file.
 */
export async function GET(): Promise<Response> {
  const png = new Uint8Array(
    await segmentIconResponse("favicon").arrayBuffer(),
  );

  return new Response(pngToIco(png, ICONS.favicon.size), {
    headers: { "Content-Type": FAVICON_ICO.type },
  });
}
