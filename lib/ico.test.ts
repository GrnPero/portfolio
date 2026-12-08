import { describe, expect, it } from "vitest";
import { ICO_HEADER_SIZE, pngToIco } from "@/lib/ico";

/** A stand-in PNG payload; the wrapper never reads inside it. */
const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 1, 2, 3, 4, 5]);

/** Reads the little-endian fields the ICO format uses. */
const view = (bytes: Uint8Array) =>
  new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

describe("pngToIco", () => {
  const ico = pngToIco(PNG, 32);
  const dv = view(ico);

  it("writes an icon directory with one image", () => {
    expect(dv.getUint16(0, true)).toBe(0);
    expect(dv.getUint16(2, true)).toBe(1);
    expect(dv.getUint16(4, true)).toBe(1);
  });

  it("describes the image: size, planes and bit depth", () => {
    expect(ico[6]).toBe(32);
    expect(ico[7]).toBe(32);
    expect(ico[8]).toBe(0);
    expect(ico[9]).toBe(0);
    expect(dv.getUint16(10, true)).toBe(1);
    expect(dv.getUint16(12, true)).toBe(32);
  });

  it("points the entry exactly at the PNG", () => {
    expect(dv.getUint32(14, true)).toBe(PNG.length);
    expect(dv.getUint32(18, true)).toBe(ICO_HEADER_SIZE);
    expect(ico.length).toBe(ICO_HEADER_SIZE + PNG.length);
  });

  it("carries the PNG unchanged after the header", () => {
    expect([...ico.subarray(ICO_HEADER_SIZE)]).toEqual([...PNG]);
  });

  it("writes a 256px size as 0, as the format requires", () => {
    const big = pngToIco(PNG, 256);

    expect(big[6]).toBe(0);
    expect(big[7]).toBe(0);
  });

  it("rejects sizes the format can't hold", () => {
    expect(() => pngToIco(PNG, 0)).toThrow();
    expect(() => pngToIco(PNG, 257)).toThrow();
  });
});
