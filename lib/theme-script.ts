import { THEME_KEY_PATTERN, THEME_STORAGE_KEY } from "@/lib/themes";

/**
 * Inline script for the top of `<head>`: applies the saved theme before first paint.
 *
 * It checks only the value's shape, so no theme name ships in the static HTML;
 * an unknown key matches no CSS rule and renders the default. The `try` covers
 * blocked storage.
 */
export const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)});if(t&&/${THEME_KEY_PATTERN.source}/.test(t))document.documentElement.setAttribute("data-theme",t)}catch(e){}})()`;
