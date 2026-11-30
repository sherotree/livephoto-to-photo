/**
 * TypeScript library for extracting still JPEG images from Apple Live Photos
 * (and compatible `.livp` containers).
 *
 * Live Photos combine a high-resolution still (HEIC) with a short video clip
 * (`.mov`/`.mp4`). This library extracts a standard JPEG from either component,
 * or from a `.livp` ZIP that embeds a JPEG and/or video.
 *
 * Web tool: https://www.uwarp.design/livephoto-to-photo
 *
 * **System dependencies:**
 * - HEIC: `heif-convert` from libheif / libheif-examples
 * - Video (`.mov`/`.mp4`): FFmpeg on PATH
 * - `.livp` with embedded JPEG: no external tools (ZIP parse only)
 * - `.livp` video-only fallback: FFmpeg
 *
 * @example
 * ```ts
 * import { extractPhoto } from '@sherotree/livephoto-to-photo';
 *
 * const heicData = await Deno.readFile('IMG_1234.HEIC');
 * const { data, sourceFormat } = await extractPhoto(heicData);
 * await Deno.writeFile('photo.jpg', data);
 *
 * const videoData = await Deno.readFile('IMG_1234.MOV');
 * const { data: jpegData } = await extractPhoto(videoData, { quality: 95 });
 * await Deno.writeFile('photo.jpg', jpegData);
 * ```
 *
 * @module
 */

export { extractPhoto } from './src/extract.ts';
export type { ExtractedPhoto, ExtractOptions } from './src/types.ts';
export {
  MissingDependencyError,
  UnsupportedFormatError,
} from './src/types.ts';
