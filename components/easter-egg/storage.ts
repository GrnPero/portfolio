import { THEME_STORAGE_KEY, type ThemeKey, isThemeKey } from "@/lib/themes";

/** The part of the Web Storage API this module uses; tests pass a fake. */
export type KeyValueStorage = Pick<
  Storage,
  "getItem" | "setItem" | "removeItem"
>;

/** The localStorage key that holds the squeak setting. */
export const EGG_SOUND_STORAGE_KEY = "egg-sound";

/** Saved when the squeak is on. */
export const EGG_SOUND_ON = "on";

/** Saved when the squeak is muted. */
export const EGG_SOUND_OFF = "off";

/**
 * Resolves the storage to use, falling back to the browser's localStorage.
 *
 * Call it inside a `try`: reading `localStorage` itself throws when site data is blocked.
 *
 * @param storage - The storage passed in, if any.
 * @returns The storage, or undefined when there is none.
 */
function resolve(storage?: KeyValueStorage): KeyValueStorage | undefined {
  return storage ?? globalThis.localStorage;
}

/**
 * Reads the saved theme.
 *
 * @param storage - Where to read; defaults to localStorage.
 * @returns The saved theme key, or null when none is saved, it is unknown, or storage is blocked.
 */
export function readTheme(storage?: KeyValueStorage): ThemeKey | null {
  try {
    const value = resolve(storage)?.getItem(THEME_STORAGE_KEY);

    return isThemeKey(value) ? value : null;
  } catch {
    return null;
  }
}

/**
 * Saves the theme; does nothing when storage is blocked or full.
 *
 * @param key - The theme to save.
 * @param storage - Where to write; defaults to localStorage.
 */
export function writeTheme(key: ThemeKey, storage?: KeyValueStorage): void {
  try {
    resolve(storage)?.setItem(THEME_STORAGE_KEY, key);
  } catch {
    // Blocked or full: the theme still applies for this visit.
  }
}

/**
 * Forgets the saved theme, so the site follows the system setting again; does nothing when storage is blocked.
 *
 * @param storage - Where to clear; defaults to localStorage.
 */
export function clearTheme(storage?: KeyValueStorage): void {
  try {
    resolve(storage)?.removeItem(THEME_STORAGE_KEY);
  } catch {
    // Blocked: nothing was saved there anyway.
  }
}

/**
 * Reads whether the egg squeak is muted.
 *
 * @param storage - Where to read; defaults to localStorage.
 * @returns True only when mute was saved; sound is on by default and when storage is blocked.
 */
export function readMuted(storage?: KeyValueStorage): boolean {
  try {
    return resolve(storage)?.getItem(EGG_SOUND_STORAGE_KEY) === EGG_SOUND_OFF;
  } catch {
    return false;
  }
}

/**
 * Saves the squeak setting; does nothing when storage is blocked or full.
 *
 * @param muted - Whether the squeak is muted.
 * @param storage - Where to write; defaults to localStorage.
 */
export function writeMuted(muted: boolean, storage?: KeyValueStorage): void {
  try {
    resolve(storage)?.setItem(
      EGG_SOUND_STORAGE_KEY,
      muted ? EGG_SOUND_OFF : EGG_SOUND_ON,
    );
  } catch {
    // Blocked or full: the setting still applies for this visit.
  }
}
