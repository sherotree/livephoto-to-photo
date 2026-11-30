/**
 * Extract a still JPEG from a .livp container.
 *
 * .livp files (common on some Android Live Photo exports) are ZIP archives
 * that typically contain a JPEG still and an MP4 video clip.
 */

import { readZipEntries } from './zip.ts';
import { extractFromVideo } from './video.ts';
import { UnsupportedFormatError } from './types.ts';
import type { ExtractOptions } from './types.ts';

function basenameLower(path: string): string {
  const parts = path.replace(/\\/g, '/').split('/');
  return (parts[parts.length - 1] ?? path).toLowerCase();
}

function isJpegName(name: string): boolean {
  const n = basenameLower(name);
  return n.endsWith('.jpg') || n.endsWith('.jpeg');
}

function isVideoName(name: string): boolean {
  const n = basenameLower(name);
  return n.endsWith('.mp4') || n.endsWith('.mov') || n.endsWith('.m4v');
}

function isJpegBytes(data: Uint8Array): boolean {
  return data.length >= 3 && data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff;
}

/**
 * Extract a still JPEG from .livp ZIP bytes.
 * Prefers an embedded JPEG; falls back to the first frame of an embedded video.
 */
export async function extractFromLivp(
  livpData: Uint8Array,
  options: ExtractOptions = {},
): Promise<Uint8Array> {
  const entries = await readZipEntries(livpData);

  // Prefer JPEG still (usually sharper / the intended key photo)
  const jpegEntry = entries.find((e) => isJpegName(e.name) || isJpegBytes(e.data));
  if (jpegEntry) {
    if (!isJpegBytes(jpegEntry.data)) {
      throw new UnsupportedFormatError(
        `LIVP entry "${jpegEntry.name}" does not look like a JPEG.`,
      );
    }
    return jpegEntry.data;
  }

  // Fall back to video frame
  const videoEntry = entries.find((e) => isVideoName(e.name));
  if (videoEntry) {
    return await extractFromVideo(videoEntry.data, options);
  }

  throw new UnsupportedFormatError(
    'LIVP container has no JPEG still or .mp4/.mov video to extract.',
  );
}
