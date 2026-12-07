import { describe, expect, it } from "vitest";
import { TAB_KEYS, nextTabIndex } from "@/lib/tabs";

/** A tab row long enough to show wrapping at both ends. */
const COUNT = 3;

/** The index of the last tab in the row. */
const LAST = COUNT - 1;

describe("nextTabIndex", () => {
  it("moves right by one", () => {
    expect(nextTabIndex(0, TAB_KEYS.next, COUNT)).toBe(1);
  });

  it("moves left by one", () => {
    expect(nextTabIndex(LAST, TAB_KEYS.previous, COUNT)).toBe(LAST - 1);
  });

  it("wraps from the last tab to the first", () => {
    expect(nextTabIndex(LAST, TAB_KEYS.next, COUNT)).toBe(0);
  });

  it("wraps from the first tab to the last", () => {
    expect(nextTabIndex(0, TAB_KEYS.previous, COUNT)).toBe(LAST);
  });

  it.each([0, 1, LAST])("jumps from %i to the first tab on Home", (i) => {
    expect(nextTabIndex(i, TAB_KEYS.first, COUNT)).toBe(0);
  });

  it.each([0, 1, LAST])("jumps from %i to the last tab on End", (i) => {
    expect(nextTabIndex(i, TAB_KEYS.last, COUNT)).toBe(LAST);
  });

  it.each(Object.values(TAB_KEYS))("stays on a lone tab for %s", (key) => {
    expect(nextTabIndex(0, key, 1)).toBe(0);
  });

  it.each(["Enter", " ", "Tab", "ArrowUp", "ArrowDown", "a"])(
    "ignores %j",
    (key) => {
      expect(nextTabIndex(1, key, COUNT)).toBeNull();
    },
  );
});
