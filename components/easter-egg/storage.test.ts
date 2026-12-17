import { afterEach, describe, expect, it, vi } from "vitest";
import {
  EGG_SOUND_OFF,
  EGG_SOUND_ON,
  EGG_SOUND_STORAGE_KEY,
  type KeyValueStorage,
  clearTheme,
  readMuted,
  readTheme,
  writeMuted,
  writeTheme,
} from "@/components/easter-egg/storage";
import { THEME_KEYS, THEME_STORAGE_KEY } from "@/lib/themes";

/**
 * Builds an in-memory stand-in for localStorage.
 *
 * @param initial - Values it starts with.
 * @returns The fake and the map behind it, to check what was written.
 */
function memoryStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));

  const storage: KeyValueStorage = {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value);
    },
    removeItem: (key) => {
      data.delete(key);
    },
  };

  return { storage, data };
}

/** Storage that throws on every call, like a browser with storage blocked. */
const blocked: KeyValueStorage = {
  getItem: () => {
    throw new Error("SecurityError");
  },
  setItem: () => {
    throw new Error("QuotaExceededError");
  },
  removeItem: () => {
    throw new Error("SecurityError");
  },
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("readTheme / writeTheme", () => {
  it.each(THEME_KEYS)("round-trips %s", (key) => {
    const { storage, data } = memoryStorage();

    writeTheme(key, storage);

    expect(data.get(THEME_STORAGE_KEY)).toBe(key);
    expect(readTheme(storage)).toBe(key);
  });

  it("returns null when nothing is saved", () => {
    expect(readTheme(memoryStorage().storage)).toBeNull();
  });

  it.each(["", "CASIO-DAD", "casio dad", "not-a-theme", "__proto__"])(
    "returns null for an unknown value %j",
    (value) => {
      const { storage } = memoryStorage({ [THEME_STORAGE_KEY]: value });

      expect(readTheme(storage)).toBeNull();
    },
  );

  it("survives storage that throws", () => {
    expect(readTheme(blocked)).toBeNull();
    expect(() => writeTheme(THEME_KEYS[0], blocked)).not.toThrow();
  });

  it("falls back to the global localStorage", () => {
    const { storage, data } = memoryStorage();

    vi.stubGlobal("localStorage", storage);
    writeTheme(THEME_KEYS[1]);

    expect(data.get(THEME_STORAGE_KEY)).toBe(THEME_KEYS[1]);
    expect(readTheme()).toBe(THEME_KEYS[1]);
  });

  it("survives a missing localStorage", () => {
    vi.stubGlobal("localStorage", undefined);

    expect(readTheme()).toBeNull();
    expect(() => writeTheme(THEME_KEYS[0])).not.toThrow();
  });
});

describe("clearTheme", () => {
  it("removes the saved theme", () => {
    const { storage, data } = memoryStorage({
      [THEME_STORAGE_KEY]: THEME_KEYS[0],
    });

    clearTheme(storage);

    expect(data.has(THEME_STORAGE_KEY)).toBe(false);
    expect(readTheme(storage)).toBeNull();
  });

  it("leaves the squeak setting alone", () => {
    const { storage, data } = memoryStorage({
      [THEME_STORAGE_KEY]: THEME_KEYS[0],
      [EGG_SOUND_STORAGE_KEY]: EGG_SOUND_OFF,
    });

    clearTheme(storage);

    expect(data.get(EGG_SOUND_STORAGE_KEY)).toBe(EGG_SOUND_OFF);
  });

  it("survives storage that throws", () => {
    expect(() => clearTheme(blocked)).not.toThrow();
  });

  it("falls back to the global localStorage", () => {
    const { storage, data } = memoryStorage({
      [THEME_STORAGE_KEY]: THEME_KEYS[0],
    });

    vi.stubGlobal("localStorage", storage);
    clearTheme();

    expect(data.has(THEME_STORAGE_KEY)).toBe(false);
  });
});

describe("readMuted / writeMuted", () => {
  it("defaults to sound on", () => {
    expect(readMuted(memoryStorage().storage)).toBe(false);
  });

  it.each([true, false])("round-trips muted = %s", (muted) => {
    const { storage, data } = memoryStorage();

    writeMuted(muted, storage);

    expect(data.get(EGG_SOUND_STORAGE_KEY)).toBe(
      muted ? EGG_SOUND_OFF : EGG_SOUND_ON,
    );
    expect(readMuted(storage)).toBe(muted);
  });

  it("treats an unknown value as sound on", () => {
    const { storage } = memoryStorage({ [EGG_SOUND_STORAGE_KEY]: "maybe" });

    expect(readMuted(storage)).toBe(false);
  });

  it("survives storage that throws", () => {
    expect(readMuted(blocked)).toBe(false);
    expect(() => writeMuted(true, blocked)).not.toThrow();
  });
});
