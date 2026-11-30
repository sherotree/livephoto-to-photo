/**
 * File format detection utilities.
 */

export type DetectedFormat = 'heic' | 'video' | 'livp' | 'unknown';

const HEIC_BRANDS = new Set([
  'heic',
  'heix',
  'hevc',
  'hevx',
  'heim',
  'heis',
  'hevm',
  'hevs',
  'mif1',
  'msf1',
]);

/**
 * Detect the format of a Live Photo component from its byte signature.
 */
export function detectFormat(data: Uint8Array): DetectedFormat {
  // ZIP / .livp (PK\x03\x04)
  if (
    data.length >= 4 &&
    data[0] === 0x50 &&
    data[1] === 0x4b &&
    data[2] === 0x03 &&
    data[3] === 0x04
  ) {
    return 'livp';
  }

  // ISO BMFF: ftyp box at offset 4
  if (data.length >= 12) {
    const ftyp = new TextDecoder().decode(data.subarray(4, 8));
    if (ftyp === 'ftyp') {
      const brand = new TextDecoder().decode(data.subarray(8, 12));
      if (HEIC_BRANDS.has(brand)) {
        return 'heic';
      }
      // Other ftyp brands (isom, qt  , mp41, etc.) → video
      return 'video';
    }
  }

  return 'unknown';
}
