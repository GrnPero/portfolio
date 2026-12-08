import type { ThemeKey } from "@/lib/themes";

/** What cracking an egg does; EggPicker passes the real ones, tests pass fakes. */
export type CrackEffects = {
  /** Whether the squeak is muted. */
  muted: boolean;
  /** Sets the theme on the page. */
  apply: (key: ThemeKey) => void;
  /** Saves the theme for the next visit. */
  save: (key: ThemeKey) => void;
  /** Plays the squeak. */
  play: () => void;
};

/**
 * Cracks an egg: switches to its theme, saves it and squeaks unless muted.
 *
 * @param current - The theme now on the page.
 * @param next - The egg's theme.
 * @param effects - The side effects to run.
 * @returns The theme now on the page; unchanged, with nothing run, when the egg is already cracked.
 */
export function crackEgg(
  current: ThemeKey,
  next: ThemeKey,
  { muted, apply, save, play }: CrackEffects,
): ThemeKey {
  if (next === current) return current;

  apply(next);
  save(next);

  if (!muted) play();

  return next;
}
