import { afterEach, describe, expect, it, vi } from "vitest";
import type { NowPlaying } from "@/lib/content";
import {
  COVER_ART_URL,
  COVER_SIZE,
  NOW_PLAYING_TIMEOUT_MS,
  coverUrl,
  fetchNowPlaying,
  parseNowPlaying,
  requireNowPlaying,
} from "@/lib/now-playing";
import fallbackJson from "@/lib/now-playing.json";

/** A well-formed album, as the gist would serve it. */
const VALID: NowPlaying = {
  artist: "Test Artist",
  album: "Test Album",
  mbid: "0f1e2d3c-4b5a-6978-8a9b-0c1d2e3f4a5b",
  url: "https://album.link/test",
};

/** What the box shows when the gist can't be used. */
const FALLBACK: NowPlaying = {
  artist: "Fallback Artist",
  album: "Fallback Album",
  mbid: "aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee",
  url: "https://album.link/fallback",
};

/** Any URL; the fake fetch ignores it. */
const GIST_URL = "https://gist.example/raw/now-playing.json";

/**
 * Builds a fake fetch that answers every call with the same response.
 *
 * @param body - The response body.
 * @param status - The HTTP status.
 * @returns The fake, a vi.fn so calls can be checked.
 */
function respondWith(body: string, status = 200) {
  return vi.fn<typeof fetch>(async () => new Response(body, { status }));
}

describe("parseNowPlaying", () => {
  it("accepts a well-formed album", () => {
    expect(parseNowPlaying(VALID)).toEqual(VALID);
  });

  it("keeps only the known fields", () => {
    expect(parseNowPlaying({ ...VALID, extra: "x" })).toEqual(VALID);
  });

  it.each([null, undefined, "text", 42, []])("rejects %s", (raw) => {
    expect(parseNowPlaying(raw)).toBeNull();
  });

  it.each(["artist", "album", "mbid", "url"] as const)(
    "rejects a missing %s",
    (field) => {
      const raw: Partial<NowPlaying> = { ...VALID };

      delete raw[field];
      expect(parseNowPlaying(raw)).toBeNull();
    },
  );

  it.each(["artist", "album"] as const)("rejects a blank %s", (field) => {
    expect(parseNowPlaying({ ...VALID, [field]: "  " })).toBeNull();
  });

  it("rejects a non-string field", () => {
    expect(parseNowPlaying({ ...VALID, artist: 7 })).toBeNull();
  });

  it.each(["not-a-uuid", "../../etc", `${VALID.mbid}/x`])(
    "rejects the mbid %s",
    (mbid) => {
      expect(parseNowPlaying({ ...VALID, mbid })).toBeNull();
    },
  );

  it.each(["http://album.link/x", "javascript:alert(1)", "album.link/x"])(
    "rejects the url %s",
    (url) => {
      expect(parseNowPlaying({ ...VALID, url })).toBeNull();
    },
  );
});

describe("requireNowPlaying", () => {
  it("returns a valid album", () => {
    expect(requireNowPlaying(VALID)).toEqual(VALID);
  });

  it("throws on a malformed album, so a bad fallback fails the build", () => {
    expect(() => requireNowPlaying({ ...VALID, mbid: "nope" })).toThrow();
  });

  it("accepts the repo's fallback album", () => {
    expect(() => requireNowPlaying(fallbackJson)).not.toThrow();
  });
});

describe("coverUrl", () => {
  it("points at the release group's front cover", () => {
    expect(coverUrl(VALID.mbid)).toBe(
      `${COVER_ART_URL}${VALID.mbid}/front-${COVER_SIZE}`,
    );
  });
});

describe("fetchNowPlaying", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("returns the gist's album when it is valid", async () => {
    const fake = respondWith(JSON.stringify(VALID));

    await expect(fetchNowPlaying(GIST_URL, FALLBACK, fake)).resolves.toEqual(
      VALID,
    );
  });

  it("skips the browser cache", async () => {
    const fake = respondWith(JSON.stringify(VALID));

    await fetchNowPlaying(GIST_URL, FALLBACK, fake);
    expect(fake).toHaveBeenCalledWith(
      GIST_URL,
      expect.objectContaining({ cache: "no-store" }),
    );
  });

  it("falls back on bad JSON", async () => {
    const fake = respondWith("{ not json");

    await expect(fetchNowPlaying(GIST_URL, FALLBACK, fake)).resolves.toBe(
      FALLBACK,
    );
  });

  it("falls back when a field is missing", async () => {
    const fake = respondWith(JSON.stringify({ ...VALID, artist: undefined }));

    await expect(fetchNowPlaying(GIST_URL, FALLBACK, fake)).resolves.toBe(
      FALLBACK,
    );
  });

  it("falls back on an error status", async () => {
    const fake = respondWith(JSON.stringify(VALID), 404);

    await expect(fetchNowPlaying(GIST_URL, FALLBACK, fake)).resolves.toBe(
      FALLBACK,
    );
  });

  it("falls back when the request fails", async () => {
    const fake = vi.fn<typeof fetch>(async () => {
      throw new TypeError("Failed to fetch");
    });

    await expect(fetchNowPlaying(GIST_URL, FALLBACK, fake)).resolves.toBe(
      FALLBACK,
    );
  });

  it("aborts and falls back after the timeout", async () => {
    vi.useFakeTimers();

    let signal: AbortSignal | undefined;

    // Never answers on its own; rejects only when aborted, like a real fetch.
    const fake = vi.fn<typeof fetch>(
      (_, init) =>
        new Promise((_resolve, reject) => {
          signal = init?.signal ?? undefined;
          signal?.addEventListener("abort", () =>
            reject(new DOMException("Aborted", "AbortError")),
          );
        }),
    );

    const result = fetchNowPlaying(GIST_URL, FALLBACK, fake);

    await vi.advanceTimersByTimeAsync(NOW_PLAYING_TIMEOUT_MS - 1);
    expect(signal?.aborted).toBe(false);

    await vi.advanceTimersByTimeAsync(1);
    expect(signal?.aborted).toBe(true);
    await expect(result).resolves.toBe(FALLBACK);
  });

  it("clears the timeout once the gist answers", async () => {
    vi.useFakeTimers();

    const fake = respondWith(JSON.stringify(VALID));

    await fetchNowPlaying(GIST_URL, FALLBACK, fake);
    expect(vi.getTimerCount()).toBe(0);
  });
});
