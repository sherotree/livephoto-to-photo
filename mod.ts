/**
 * TypeScript library for extracting still JPEG images from Apple Live Photos.
 * 
 * Live Photos combine a high-resolution still (HEIC) with a short video clip (.mov/.mp4).
 * This library extracts the still image as a standard JPEG from either component.
 * 
 * Web tool: https://www.uwarp.design/livephoto-to-photo
 * 
 * **Dependencies:**
 * - For HEIC: Requires libheif or a browser with native HEIC support
 * - For video: Requires FFmpeg installed and available in PATH
 * 
 * @example
 * ```ts
 * import { extractPhoto } from '@sherotree/livephoto-to-photo';
 * 
 * // From HEIC still (usually sharper)
 * const heicData = await Deno.readFile('IMG_1234.HEIC');
 * const { data, sourceFormat } = await extractPhoto(heicData);
 * await Deno.writeFile('photo.jpg', data);
 * 
 * // From video component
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
