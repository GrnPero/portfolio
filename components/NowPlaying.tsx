import EggPicker from "@/components/easter-egg/EggPicker";
import NowPlayingAlbum from "@/components/NowPlayingAlbum";
import { NOW_PLAYING_URL, content } from "@/lib/content";
import { requireNowPlaying } from "@/lib/now-playing";
import fallbackJson from "@/lib/now-playing.json";

/** The terminal section's anchor id. */
const NOW_PLAYING_SECTION = "now-playing";

/** macOS window buttons: close, minimise, zoom. Fixed colours, the same in every theme. */
export const WINDOW_DOTS = ["#FF5F57", "#FEBC2E", "#28C840"] as const;

// Validated at build time: a malformed fallback fails `npm run build`.
const fallback = requireNowPlaying(fallbackJson);

/**
 * The now-playing terminal: a macOS-style window showing this week's album, server-rendered with the repo fallback; the gist album swaps in on mount.
 *
 * @returns The section; only the album part is a client component.
 */
export default function NowPlaying() {
  const { label, windowTitle, prompt, note, separator, listen } =
    content.nowPlaying;

  return (
    <section
      id={NOW_PLAYING_SECTION}
      aria-label={label}
      className="overflow-hidden rounded-window border border-line bg-panel text-meta"
    >
      {/* Dots left, title centred over the whole bar: the empty third column balances the dots. */}
      <div className="grid grid-cols-[1fr_auto_1fr] items-center border-b border-line px-3.5 py-2.5">
        <div aria-hidden="true" className="flex gap-2">
          {WINDOW_DOTS.map((color) => (
            <span
              key={color}
              className="size-3 rounded-full"
              style={{ background: color }}
            />
          ))}
        </div>
        <p className="text-muted">{windowTitle}</p>
      </div>
      <NowPlayingAlbum
        initial={fallback}
        url={NOW_PLAYING_URL}
        prompt={
          <p>
            <span className="text-a1">{prompt.user}</span>{" "}
            <span className="text-a2">{prompt.path}</span> {prompt.command}
          </p>
        }
        copy={{ note, separator, listen }}
      >
        <EggPicker prompt={prompt} />
      </NowPlayingAlbum>
    </section>
  );
}
