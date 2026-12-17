import type { EggPickerCopy } from "@/lib/content";
import { type ThemeKey, THEMES, systemTheme } from "@/lib/themes";

/**
 * Builds the comment under the reset button: what the page is following, or what is saved.
 *
 * @param saved - The saved theme, or null when nothing is saved.
 * @param prefersLight - Whether the OS prefers a light colour scheme.
 * @param copy - The picker's copy.
 * @returns The comment, such as `# following your system: dark → glass beach`.
 */
export function themeStatus(
  saved: ThemeKey | null,
  prefersLight: boolean,
  copy: Pick<
    EggPickerCopy,
    "followingSystem" | "arrow" | "schemeLabels" | "saved" | "savedNote"
  >,
): string {
  if (saved) return `${copy.saved} ${THEMES[saved].label} ${copy.savedNote}`;

  const scheme = prefersLight
    ? copy.schemeLabels.light
    : copy.schemeLabels.dark;

  return `${copy.followingSystem} ${scheme} ${copy.arrow} ${THEMES[systemTheme(prefersLight)].label}`;
}
