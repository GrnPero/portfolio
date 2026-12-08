/** The WCAG AA minimum contrast for body text. */
export const MIN_TEXT_CONTRAST = 4.5;

/** The WCAG AA minimum contrast for non-text UI, such as a selected tab's indicator. */
export const MIN_UI_CONTRAST = 3;

/**
 * Converts one 0–255 sRGB channel to linear light, per WCAG.
 *
 * @param channel - The channel value, 0–255.
 * @returns The linear value, 0–1.
 */
function linear(channel: number): number {
  const c = channel / 255;

  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

/**
 * Computes a colour's WCAG relative luminance.
 *
 * @param hex - A `#RRGGBB` colour.
 * @returns The luminance, 0 (black) to 1 (white).
 */
export function luminance(hex: string): number {
  const n = parseInt(hex.slice(1), 16);

  return (
    0.2126 * linear((n >> 16) & 255) +
    0.7152 * linear((n >> 8) & 255) +
    0.0722 * linear(n & 255)
  );
}

/**
 * Computes the WCAG contrast ratio between two colours; the order doesn't matter.
 *
 * @param a - A `#RRGGBB` colour.
 * @param b - Another `#RRGGBB` colour.
 * @returns The ratio, from 1 (identical) to 21 (black on white).
 */
export function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);

  return (hi + 0.05) / (lo + 0.05);
}
