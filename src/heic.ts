/**
 * HEIC to JPEG conversion via libheif (`heif-convert`).
 */

import { MissingDependencyError, UnsupportedFormatError } from './types.ts';
import type { ExtractOptions } from './types.ts';
import { clampQuality } from './quality.ts';

/**
 * Extract JPEG from HEIC data.
 *
 * Requires `heif-convert` from libheif / libheif-examples on PATH.
 *
 * @param heicData - HEIC file bytes
 * @param options - Extraction options
 * @returns JPEG image data
 * @throws {MissingDependencyError} If libheif is not available
 * @throws {UnsupportedFormatError} If the HEIC data is invalid
 */
export async function extractFromHeic(
  heicData: Uint8Array,
  options: ExtractOptions = {},
): Promise<Uint8Array> {
  const quality = clampQuality(options.quality);

  // Check if heif-convert is available (from libheif-examples)
  try {
    const heifCheck = new Deno.Command('heif-convert', {
      args: ['--version'],
      stdout: 'null',
      stderr: 'null',
    });
    const { success } = await heifCheck.output();
    if (!success) {
      throw new Error('heif-convert check failed');
    }
  } catch (error) {
    if (error instanceof MissingDependencyError) throw error;
    throw new MissingDependencyError(
      'libheif',
      'HEIC decoding requires libheif (`heif-convert` on PATH).\n\n' +
        'Install libheif:\n' +
        '  - macOS: brew install libheif\n' +
        '  - Ubuntu/Debian: apt-get install libheif-examples\n\n' +
        'Alternatively, export the video component (.mov) from your Live Photo instead—\n' +
        'it only requires FFmpeg and is often easier to work with.',
    );
  }

  const tempDir = await Deno.makeTempDir({ prefix: 'livephoto-heic-' });
  const inputPath = `${tempDir}/input.heic`;
  const outputPath = `${tempDir}/output.jpg`;

  try {
    await Deno.writeFile(inputPath, heicData);

    // heif-convert -q QUALITY input.heic output.jpg
    const heifConvert = new Deno.Command('heif-convert', {
      args: [
        '-q',
        String(quality),
        '--quiet',
        inputPath,
        outputPath,
      ],
      stdout: 'piped',
      stderr: 'piped',
    });

    const { success, stderr } = await heifConvert.output();
    if (!success) {
      const detail = new TextDecoder().decode(stderr).trim();
      throw new UnsupportedFormatError(
        detail
          ? `Failed to decode HEIC file: ${detail}`
          : 'Failed to decode HEIC file. The file may be corrupted or not a valid HEIC.',
      );
    }

    return await Deno.readFile(outputPath);
  } finally {
    try {
      await Deno.remove(tempDir, { recursive: true });
    } catch {
      // Ignore cleanup errors
    }
  }
}
