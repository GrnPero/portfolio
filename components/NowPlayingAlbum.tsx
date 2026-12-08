"use client";

import Image from "next/image";
import { type ReactNode, useEffect, useState } from "react";
import type { Content, NowPlaying } from "@/lib/content";
import { coverUrl, fetchNowPlaying } from "@/lib/now-playing";

/** The cover's rendered size in px, a 72px square. */
export const COVER_PX = 72;

/**
 * The now-playing terminal's body: the cover, then the prompt line and `♪ Artist — Album  listen ↗` beside it.
 *
 * Shows `initial` first, then swaps in the gist's album on mount; on any failure `initial` stays.
 *
 * @param props - The album to show first (the repo fallback, so it is in the static HTML), the gist's raw URL, the server-rendered prompt line, the album line's copy, and rows to add after the album line (the egg picker).
 * @returns A grid: the cover on the left, the text lines beside it; a row that spans both columns runs full width below.
 */
export default function NowPlayingAlbum({
  initial,
  url,
  prompt,
  copy,
  children,
}: {
  initial: NowPlaying;
  url: string;
  prompt: ReactNode;
  copy: Pick<Content["nowPlaying"], "note" | "separator" | "listen">;
  children?: ReactNode;
}) {
  const [album, setAlbum] = useState(initial);
  // Keyed by mbid, so a new album's cover gets its own try.
  const [failedMbid, setFailedMbid] = useState<string | null>(null);
  const coverFailed = failedMbid === album.mbid;

  useEffect(() => {
    // Ignores a late answer if the component unmounted first.
    let ignore = false;

    fetchNowPlaying(url, initial).then((next) => {
      if (!ignore) setAlbum(next);
    });

    return () => {
      ignore = true;
    };
  }, [url, initial]);

  return (
    // The cover spans the three text lines (prompt, album, theme) and stays centred beside them.
    <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-0.5 px-4 py-3.5">
      {coverFailed ? (
        // An a1 block stands in when Cover Art Archive has no cover or is down.
        <div
          aria-hidden="true"
          className="row-span-3 size-18 border border-line bg-a1"
        />
      ) : (
        <Image
          src={coverUrl(album.mbid)}
          // Decorative: the album line beside it names the album.
          alt=""
          width={COVER_PX}
          height={COVER_PX}
          loading="lazy"
          onError={() => setFailedMbid(album.mbid)}
          className="row-span-3 size-18 border border-line bg-a1 object-cover"
        />
      )}
      {prompt}
      <p>
        {copy.note} {album.artist}
        {copy.separator}
        {album.album}{" "}
        <a
          href={album.url}
          target="_blank"
          rel="noopener"
          // A 44px hit area for touch without changing the line's height.
          className="-my-2.75 inline-block py-2.75 text-a1"
        >
          {copy.listen}
        </a>
      </p>
      {children}
    </div>
  );
}
