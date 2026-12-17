import { type ThemeKey, systemTheme } from "@/lib/themes";

/** What resetting does; EggPicker passes the real ones, tests pass fakes. */
export type ResetEffects = {
  /** Forgets the saved theme. */
  clear: () => void;
  /** Sets the theme on the page. */
  apply: (key: ThemeKey) => void;
};

/**
 * Resets to the system setting: forgets the saved theme, then shows the one the OS maps to.
 *
 * @param prefersLight - Whether the OS prefers a light colour scheme.
 * @param effects - The side effects to run.
 * @returns The theme now on the page.
 */
export function resetTheme(
  prefersLight: boolean,
  { clear, apply }: ResetEffects,
): ThemeKey {
  const key = systemTheme(prefersLight);

  clear();
  apply(key);

  return key;
}

/** What cracking an egg does; EggPicker passes the real ones, tests pass fakes. */
export type CrackEffects = {
  /** Whether the squeak is muted. */
  muted: boolean;
  /** Whether a theme is already saved. */
  isSaved: boolean;
  /** Sets the theme on the page. */
  apply: (key: ThemeKey) => void;
  /** Saves the theme for the next visit. */
  save: (key: ThemeKey) => void;
  /** Plays the squeak. */
  play: () => void;
};

/**
 * Cracks an egg: switches to its theme, saves it and squeaks unless muted.
 * Picking the egg already shown saves it without a squeak when nothing is saved yet.
 *
 * @param current - The theme now on the page.
 * @param next - The egg's theme.
 * @param effects - The side effects to run.
 * @returns The theme now on the page. Picking the egg already shown only saves it, and only when nothing is saved (it pins the system theme).
 */
export function crackEgg(
  current: ThemeKey,
  next: ThemeKey,
  { muted, isSaved, apply, save, play }: CrackEffects,
): ThemeKey {
  if (next === current) {
    if (!isSaved) save(next);

    return current;
  }

  apply(next);
  save(next);

  if (!muted) play();

  return next;
}
