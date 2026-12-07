import { THEME_KEY_PATTERN, THEME_STORAGE_KEY } from "@/lib/themes";

/**
 * Sets `data-theme` on `<html>` from the saved theme.
 *
 * Runs in the browser from its source text (see THEME_SCRIPT), so it must be
 * self-contained: no imports and no outside variables, only its arguments.
 *
 * @param storageKey - The localStorage key that holds the theme.
 * @param pattern - The regex source a value must match to be applied.
 */
function applySavedTheme(storageKey: string, pattern: string) {
  try {
    const theme = localStorage.getItem(storageKey);

    if (theme && new RegExp(pattern).test(theme)) {
      document.documentElement.setAttribute("data-theme", theme);
    }
  } catch {
    // Storage is blocked: keep the default theme.
  }
}

/**
 * Inline script for `<head>`: applies the saved theme before first paint.
 *
 * It checks only the value's shape, so no theme name ships in the static HTML;
 * an unknown key matches no CSS rule and renders the default.
 */
export const THEME_SCRIPT = `(${applySavedTheme.toString()})(${JSON.stringify(THEME_STORAGE_KEY)}, ${JSON.stringify(THEME_KEY_PATTERN.source)})`;
