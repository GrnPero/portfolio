import {
  LIGHT_SCHEME_QUERY,
  SYSTEM_THEMES,
  THEME_KEY_PATTERN,
  THEME_STORAGE_KEY,
} from "@/lib/themes";

/**
 * Sets `data-theme` on `<html>`: the saved theme if there is one, otherwise the system's.
 *
 * Runs in the browser from its source text (see THEME_SCRIPT), so it must be
 * self-contained: no imports and no outside variables, only its arguments.
 * While nothing is saved it also follows live changes of the OS setting.
 *
 * @param storageKey - The localStorage key that holds the theme.
 * @param pattern - The regex source a saved value must match to be applied.
 * @param lightKey - The theme for a light OS.
 * @param darkKey - The theme for a dark OS (also the fallback without `matchMedia`).
 * @param query - The media query that detects a light OS.
 */
function applyTheme(
  storageKey: string,
  pattern: string,
  lightKey: string,
  darkKey: string,
  query: string,
) {
  const root = document.documentElement;

  /**
   * Reads the saved theme.
   *
   * @returns The saved key, or null when none is saved, its shape is wrong or storage is blocked.
   */
  function saved() {
    try {
      const theme = localStorage.getItem(storageKey);

      return theme && new RegExp(pattern).test(theme) ? theme : null;
    } catch {
      return null;
    }
  }

  try {
    const light = matchMedia(query);

    /** Applies the saved theme, or else the one for the OS setting. */
    const apply = () => {
      root.setAttribute(
        "data-theme",
        saved() ?? (light.matches ? lightKey : darkKey),
      );
    };

    apply();

    // A saved theme wins, so OS changes only matter while nothing is saved.
    light.addEventListener("change", () => {
      if (!saved()) apply();
    });
  } catch {
    // No matchMedia: a saved theme still applies, otherwise keep the default.
    const theme = saved();

    if (theme) root.setAttribute("data-theme", theme);
  }
}

/**
 * Inline script for `<head>`: applies the saved or system theme before first paint.
 *
 * It checks only the saved value's shape, so no theme label or album ships in the static HTML;
 * an unknown key matches no CSS rule and renders the default. Only the two system keys appear in it.
 */
export const THEME_SCRIPT = `(${applyTheme.toString()})(${JSON.stringify(THEME_STORAGE_KEY)}, ${JSON.stringify(THEME_KEY_PATTERN.source)}, ${JSON.stringify(SYSTEM_THEMES.light)}, ${JSON.stringify(SYSTEM_THEMES.dark)}, ${JSON.stringify(LIGHT_SCHEME_QUERY)})`;
