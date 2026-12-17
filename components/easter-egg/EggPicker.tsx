"use client";

import { useId, useState, useSyncExternalStore } from "react";
import {
  forgetTheme,
  getPrefersLight,
  getSavedTheme,
  getServerPrefersLight,
  getServerSavedTheme,
  saveTheme,
  subscribeSaved,
  subscribeScheme,
} from "@/components/easter-egg/browser-state";
import { crackEgg, resetTheme } from "@/components/easter-egg/crack";
import EggIcon from "@/components/easter-egg/EggIcon";
import { eggSound } from "@/components/easter-egg/sound";
import { themeStatus } from "@/components/easter-egg/status";
import { readMuted, writeMuted } from "@/components/easter-egg/storage";
import { type Content, eggPickerCopy as copy } from "@/lib/content";
import {
  DEFAULT_THEME,
  THEME_KEYS,
  THEMES,
  type ThemeKey,
  isThemeKey,
} from "@/lib/themes";

/**
 * Watches `<html data-theme>` so the picker follows whatever set it.
 *
 * @param onChange - Called after every change.
 * @returns A function that stops watching.
 */
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);

  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });

  return () => observer.disconnect();
}

/**
 * Reads the theme on the page; the head script may have set a saved one before React loaded.
 *
 * @returns The theme key, or the default when the attribute holds anything else.
 */
function getTheme(): ThemeKey {
  const value = document.documentElement.dataset.theme;

  return isThemeKey(value) ? value : DEFAULT_THEME;
}

/**
 * Null on the server and during hydration, so the static HTML holds none of the picker.
 *
 * @returns Null.
 */
function getServerTheme(): ThemeKey | null {
  return null;
}

/**
 * Puts a theme on the page.
 *
 * @param key - The theme to apply.
 */
function applyTheme(key: ThemeKey) {
  document.documentElement.dataset.theme = key;
}

/**
 * The hidden egg theme picker: the terminal's theme line with its toggle, then the egg list, reset button and status once opened.
 *
 * Client-only: it renders an empty line until mounted, so no theme label reaches the static HTML.
 *
 * @param props - The terminal prompt's user and path, shared with the line above.
 * @returns The theme line and, when open, the egg list; both are rows of the terminal body's grid.
 */
export default function EggPicker({
  prompt,
}: {
  prompt: Pick<Content["nowPlaying"]["prompt"], "user" | "path">;
}) {
  const theme = useSyncExternalStore(subscribe, getTheme, getServerTheme);

  const saved = useSyncExternalStore(
    subscribeSaved,
    getSavedTheme,
    getServerSavedTheme,
  );

  const prefersLight = useSyncExternalStore(
    subscribeScheme,
    getPrefersLight,
    getServerPrefersLight,
  );

  const [open, setOpen] = useState(false);
  // Read once; storage is only touched after a click opens the list, never on the server.
  const [muted, setMuted] = useState<boolean | null>(null);
  const listId = useId();

  const isMuted = muted ?? false;

  /** Opens or closes the egg list; the first open reads the saved mute setting. */
  function toggleOpen() {
    if (muted === null) setMuted(readMuted());

    setOpen(!open);
  }

  /** Goes back to the system setting: forgets the saved theme and shows the OS's. */
  function reset() {
    resetTheme(prefersLight, { clear: forgetTheme, apply: applyTheme });
  }

  /** Flips the squeak on or off and saves it. */
  function toggleMute() {
    setMuted(!isMuted);
    writeMuted(!isMuted);
  }

  // Reserves the line so the terminal doesn't grow when the picker mounts.
  if (theme === null) return <p aria-hidden="true" className="h-lh" />;

  return (
    <>
      <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="text-muted">
          {copy.themeLine} {THEMES[theme].label}
        </span>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={listId}
          onClick={toggleOpen}
          // A 44px hit area for touch without changing the line's height.
          className="-my-2.75 cursor-pointer py-2.75 text-a1"
        >
          {open ? copy.close : copy.open}
        </button>
      </p>
      {open && (
        <div
          id={listId}
          // Spans both columns and reaches the terminal's edges, like the mockup's dashed rule.
          className="col-span-2 -mx-4 mt-3.5 flex flex-col gap-0.5 border-t border-dashed border-line px-4 pt-3"
        >
          <p className="flex flex-wrap items-center justify-between gap-x-3">
            <span>
              <span className="text-a1">{prompt.user}</span>{" "}
              <span className="text-a2">{prompt.path}</span> {copy.listCommand}{" "}
              <span className="text-muted">{copy.listNote}</span>
            </span>
            <button
              type="button"
              aria-pressed={isMuted}
              onClick={toggleMute}
              // A 44px hit area for touch without changing the line's height.
              className={`-my-2.75 cursor-pointer py-2.75 ${isMuted ? "text-a1" : "text-muted"}`}
            >
              {copy.mute}
            </button>
          </p>
          <ul className="mt-1.5 flex flex-wrap gap-1.5">
            {THEME_KEYS.map((key) => {
              const selected = key === theme;

              return (
                <li key={key}>
                  <button
                    type="button"
                    aria-pressed={selected}
                    aria-label={`${copy.ariaLabelPrefix}${THEMES[key].label}`}
                    onClick={() =>
                      crackEgg(theme, key, {
                        muted: isMuted,
                        isSaved: saved !== null,
                        apply: applyTheme,
                        save: saveTheme,
                        play: eggSound,
                      })
                    }
                    className={`egg-btn inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-full border py-0.75 pr-3 pl-2 text-label ${
                      selected
                        ? "border-a1 bg-panel font-bold text-fg"
                        : "border-line text-muted"
                    }`}
                  >
                    <EggIcon
                      cracked={selected}
                      swatch={THEMES[key].a1}
                      yolk={THEMES[key].a2}
                    />
                    <span>{THEMES[key].label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
          <p className="mt-2.5 flex flex-wrap items-center gap-x-3">
            <span>
              <span className="text-a1">{prompt.user}</span>{" "}
              <span className="text-a2">{prompt.path}</span> {copy.resetCommand}
            </span>
            <button
              type="button"
              disabled={saved === null}
              onClick={reset}
              // A 44px hit area for touch without changing the line's height.
              className="-my-2.75 py-2.75 text-a1 enabled:cursor-pointer disabled:text-muted"
            >
              {copy.reset}
            </button>
          </p>
          <p aria-live="polite" className="text-muted">
            {themeStatus(saved, prefersLight, copy)}
          </p>
        </div>
      )}
    </>
  );
}
