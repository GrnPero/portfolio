/** The keys that move between tabs, by `KeyboardEvent.key`; the row is horizontal, so Up and Down are left to the page. */
export const TAB_KEYS = {
  next: "ArrowRight",
  previous: "ArrowLeft",
  first: "Home",
  last: "End",
} as const;

/**
 * Picks the tab to focus after a key press in a tab row: arrows wrap around, Home and End jump to the ends.
 *
 * @param current - The index of the focused tab.
 * @param key - The pressed key, as `KeyboardEvent.key` gives it.
 * @param count - How many tabs the row has.
 * @returns The index to focus, or null when the key doesn't move between tabs.
 */
export function nextTabIndex(
  current: number,
  key: string,
  count: number,
): number | null {
  switch (key) {
    case TAB_KEYS.next:
      return (current + 1) % count;

    case TAB_KEYS.previous:
      return (current - 1 + count) % count;

    case TAB_KEYS.first:
      return 0;

    case TAB_KEYS.last:
      return count - 1;

    default:
      return null;
  }
}
