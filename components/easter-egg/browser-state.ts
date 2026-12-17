import {
  clearTheme,
  readTheme,
  writeTheme,
} from "@/components/easter-egg/storage";
import { LIGHT_SCHEME_QUERY, type ThemeKey } from "@/lib/themes";

/** Everyone watching the saved theme in this tab; localStorage fires no event for its own tab's writes. */
const savedListeners = new Set<() => void>();

/** Tells every watcher that the saved theme may have changed. */
function notifySaved() {
  for (const listener of savedListeners) listener();
}

/**
 * Watches the saved theme: this tab's saves and resets, and changes made in other tabs.
 *
 * @param onChange - Called after every change.
 * @returns A function that stops watching.
 */
export function subscribeSaved(onChange: () => void) {
  savedListeners.add(onChange);
  window.addEventListener("storage", onChange);

  return () => {
    savedListeners.delete(onChange);
    window.removeEventListener("storage", onChange);
  };
}

/**
 * Reads the saved theme.
 *
 * @returns The saved theme key, or null when none is saved.
 */
export function getSavedTheme(): ThemeKey | null {
  return readTheme();
}

/**
 * The saved theme as the server sees it: none, so the static HTML holds no picker state.
 *
 * @returns Null.
 */
export function getServerSavedTheme(): ThemeKey | null {
  return null;
}

/**
 * Saves the theme and tells watchers.
 *
 * @param key - The theme to save.
 */
export function saveTheme(key: ThemeKey) {
  writeTheme(key);
  notifySaved();
}

/** Forgets the saved theme and tells watchers. */
export function forgetTheme() {
  clearTheme();
  notifySaved();
}

/**
 * Watches the OS light/dark setting.
 *
 * @param onChange - Called after every change.
 * @returns A function that stops watching.
 */
export function subscribeScheme(onChange: () => void) {
  const query = matchMedia(LIGHT_SCHEME_QUERY);

  query.addEventListener("change", onChange);

  return () => query.removeEventListener("change", onChange);
}

/**
 * Reads the OS light/dark setting.
 *
 * @returns Whether the OS prefers a light colour scheme.
 */
export function getPrefersLight(): boolean {
  return matchMedia(LIGHT_SCHEME_QUERY).matches;
}

/**
 * The OS setting as the server sees it: dark, the static HTML's default.
 *
 * @returns False.
 */
export function getServerPrefersLight(): boolean {
  return false;
}
