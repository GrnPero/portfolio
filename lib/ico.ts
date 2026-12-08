/**
 * Wraps a PNG in an ICO file. ICO can store a PNG as-is behind a small header,
 * so `/favicon.ico` reuses the favicon PNG with no image library.
 */

/** ICONDIR: reserved, type and image count, 2 bytes each. */
const DIR_SIZE = 6;

/** One ICONDIRENTRY: the image's size, colours, planes, bit depth, byte length and offset. */
const ENTRY_SIZE = 16;

/** Bytes before the PNG starts: one directory and one entry. */
export const ICO_HEADER_SIZE = DIR_SIZE + ENTRY_SIZE;

/** ICONDIR type for an icon (2 is a cursor). */
const TYPE_ICON = 1;

/** The largest size ICO can record; it is written as 0. */
const MAX_SIZE = 256;

/** The PNG is 32-bit RGBA. */
const BIT_DEPTH = 32;

/**
 * Wraps one square PNG in an ICO container.
 *
 * @param png - The PNG file's bytes.
 * @param size - The PNG's width and height, 1–256.
 * @returns The ICO file's bytes.
 * @throws If the size is outside 1–256.
 */
export function pngToIco(
  png: Uint8Array,
  size: number,
): Uint8Array<ArrayBuffer> {
  if (size < 1 || size > MAX_SIZE) {
    throw new Error(`ICO sizes run from 1 to ${MAX_SIZE}, got ${size}`);
  }

  const ico = new Uint8Array(ICO_HEADER_SIZE + png.length);
  const dv = new DataView(ico.buffer);
  const sizeByte = size === MAX_SIZE ? 0 : size;

  // ICONDIR; every field is little-endian.
  dv.setUint16(0, 0, true);
  dv.setUint16(2, TYPE_ICON, true);
  dv.setUint16(4, 1, true);

  // ICONDIRENTRY: width, height, palette colours (none), reserved.
  dv.setUint8(6, sizeByte);
  dv.setUint8(7, sizeByte);
  dv.setUint8(8, 0);
  dv.setUint8(9, 0);
  dv.setUint16(10, 1, true);
  dv.setUint16(12, BIT_DEPTH, true);
  dv.setUint32(14, png.length, true);
  dv.setUint32(18, ICO_HEADER_SIZE, true);

  ico.set(png, ICO_HEADER_SIZE);

  return ico;
}
