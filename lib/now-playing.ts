import type { NowPlaying } from "@/lib/content";

/** How long the gist gets to answer before the fallback album stays. */
export const NOW_PLAYING_TIMEOUT_MS = 3000;

/** Cover Art Archive's release-group endpoint; the mbid and size follow. */
export const COVER_ART_URL = "https://coverartarchive.org/release-group/";

/** The cover thumbnail width Cover Art Archive serves, the smallest above the 72px box at 2x. */
export const COVER_SIZE = 250;

/** A MusicBrainz id: a lowercase UUID. It goes into the cover URL's path, so nothing else gets through. */
export const MBID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/** The only scheme the `listen ↗` link may use. */
const LINK_SCHEME = "https://";

/**
 * Checks that a value is a string with something other than spaces in it.
 *
 * @param value - Any value.
 * @returns Whether it is a non-blank string.
 */
function isFilled(value: unknown): value is string {
  return typeof value === "string" && value.trim() !== "";
}

/**
 * Validates the gist's JSON as a `NowPlaying` album.
 *
 * @param raw - The parsed JSON.
 * @returns The album with only its known fields, or `null` if any field is missing or malformed.
 */
export function parseNowPlaying(raw: unknown): NowPlaying | null {
  // Valid JSON that isn't an object (null, a string, a number or an array) can't be an album.
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
    return null;
  }

  const { artist, album, mbid, url } = raw as Record<string, unknown>;

  if (!isFilled(artist) || !isFilled(album)) return null;

  if (typeof mbid !== "string" || !MBID_PATTERN.test(mbid)) return null;

  if (typeof url !== "string" || !url.startsWith(LINK_SCHEME)) return null;

  return { artist, album, mbid, url };
}

/**
 * Validates an album that must be well-formed, such as the repo's fallback.
 *
 * @param raw - The parsed JSON.
 * @returns The album.
 * @throws Error if the album is malformed, so a bad `lib/now-playing.json` fails the build.
 */
export function requireNowPlaying(raw: unknown): NowPlaying {
  const album = parseNowPlaying(raw);

  if (!album)
    throw new Error(`Malformed now-playing album: ${JSON.stringify(raw)}`);

  return album;
}

/**
 * Builds the cover image URL for an album.
 *
 * @param mbid - The MusicBrainz release-group id.
 * @returns The Cover Art Archive thumbnail URL.
 */
export function coverUrl(mbid: string): string {
  return `${COVER_ART_URL}${mbid}/front-${COVER_SIZE}`;
}

/**
 * Fetches this week's album from the gist, keeping the fallback on any failure.
 *
 * @param url - The gist's raw file URL.
 * @param fallback - The album baked into the static HTML.
 * @param fetchImpl - The fetch to use; tests pass a fake.
 * @param timeoutMs - How long to wait before giving up.
 * @returns The gist's album if it is valid, otherwise `fallback`. Never rejects.
 */
export async function fetchNowPlaying(
  url: string,
  fallback: NowPlaying,
  fetchImpl: typeof fetch = fetch,
  timeoutMs = NOW_PLAYING_TIMEOUT_MS,
): Promise<NowPlaying> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetchImpl(url, {
      cache: "no-store",
      signal: controller.signal,
    });

    if (!res.ok) return fallback;

    return parseNowPlaying(await res.json()) ?? fallback;
  } catch {
    // Offline, timed out or bad JSON: the fallback is already on screen.
    return fallback;
  } finally {
    clearTimeout(timer);
  }
}
