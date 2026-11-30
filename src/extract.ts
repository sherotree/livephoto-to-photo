/**
 * Main extraction logic.
 */

import { detectFormat } from './detect.ts';
import { extractFromHeic } from './heic.ts';
import { extractFromVideo } from './video.ts';
import { extractFromLivp } from './livp.ts';
import { UnsupportedFormatError } from './types.ts';
import type { ExtractOptions, ExtractedPhoto } from './types.ts';

/**
 * Extract a still JPEG from a Live Photo component.
 *
 * Accepts a HEIC still, a `.mov`/`.mp4` video component, or a `.livp` ZIP container.
 * The HEIC still is usually sharper than a frame extracted from video.
 * For `.livp`, an embedded JPEG is preferred when present.
 *
 * @param livePhotoData - Live Photo bytes (HEIC, .mov/.mp4, or .livp)
 * @param options - Extraction options
 * @returns Extracted JPEG image
 * @throws {UnsupportedFormatError} If the format is not recognized
 * @throws {MissingDependencyError} If required dependencies are missing
 *
 * @example
 * ```ts
 * const heicData = await Deno.readFile('IMG_1234.HEIC');
 * const { data } = await extractPhoto(heicData);
 * await Deno.writeFile('photo.jpg', data);
 * ```
 *
 * @example
 * ```ts
 * const videoData = await Deno.readFile('IMG_1234.MOV');
 * const { data } = await extractPhoto(videoData, { quality: 95 });
 * await Deno.writeFile('photo.jpg', data);
 * ```
 */
export async function extractPhoto(
  livePhotoData: Uint8Array,
  options: ExtractOptions = {},
): Promise<ExtractedPhoto> {
  const format = detectFormat(livePhotoData);

  switch (format) {
    case 'heic': {
      const data = await extractFromHeic(livePhotoData, options);
      return { data, sourceFormat: 'heic' };
    }
    case 'video': {
      const data = await extractFromVideo(livePhotoData, options);
      return { data, sourceFormat: 'video' };
    }
    case 'livp': {
      const data = await extractFromLivp(livePhotoData, options);
      return { data, sourceFormat: 'livp' };
    }
    default:
      throw new UnsupportedFormatError(
        'Unsupported file format. Please provide a HEIC still, .mov/.mp4 video, or .livp container from a Live Photo.',
      );
  }
}
