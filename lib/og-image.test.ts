import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { content } from "@/lib/content";

/** A PNG's width and height sit in its IHDR chunk, as big-endian uint32s at these byte offsets. */
const PNG_WIDTH_OFFSET = 16;
const PNG_HEIGHT_OFFSET = 20;

describe("the OG image", () => {
  const { path, width, height } = content.meta.ogImage;
  const file = readFileSync(join(process.cwd(), "public", path));

  it("exists in public/ at the path the metadata names", () => {
    expect(file.length).toBeGreaterThan(0);
  });

  it("is the size og:image:width and og:image:height announce", () => {
    expect(file.readUInt32BE(PNG_WIDTH_OFFSET)).toBe(width);
    expect(file.readUInt32BE(PNG_HEIGHT_OFFSET)).toBe(height);
  });
});
