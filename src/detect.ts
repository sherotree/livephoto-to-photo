/**
 * File format detection utilities.
 */

/**
 * Detect the format of a Live Photo component from its byte signature.
 */
export function detectFormat(data: Uint8Array): 'heic' | 'video' | 'unknown' {
  // Check HEIC/HEIF signature
  // ftyp box at offset 4-8, with brand heic, heix, mif1, etc.
  if (data.length >= 12) {
    const ftyp = new TextDecoder().decode(data.slice(4, 8));
    if (ftyp === 'ftyp') {
      const brand = new TextDecoder().decode(data.slice(8, 12));
      if (brand === 'heic' || brand === 'heix' || brand === 'mif1' || brand === 'hevc') {
        return 'heic';
      }
    }
  }

  // Check QuickTime/MP4 signature
  if (data.length >= 8) {
    const ftyp = new TextDecoder().decode(data.slice(4, 8));
    if (ftyp === 'ftyp') {
      return 'video';
    }
  }

  return 'unknown';
}
