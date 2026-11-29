/**
 * HEIC to JPEG conversion.
 */

import { MissingDependencyError, UnsupportedFormatError } from './types.ts';
import type { ExtractOptions } from './types.ts';

/**
 * Extract JPEG from HEIC data.
 * 
 * This function requires external tools to decode HEIC format.
 * 
 * @param heicData - HEIC file bytes
 * @param options - Extraction options
 * @returns JPEG image data
 * @throws {MissingDependencyError} If libheif is not available
 * @throws {UnsupportedFormatError} If the HEIC data is invalid
 */
export async function extractFromHeic(
  heicData: Uint8Array,
  options: ExtractOptions = {}
): Promise<Uint8Array> {
  const quality = options.quality ?? 92;

  // Check if heif-convert is available (from libheif-examples)
  const heifCheck = new Deno.Command('heif-convert', {
    args: ['--help'],
    stdout: 'null',
    stderr: 'null',
  });

  try {
    const { success } = await heifCheck.output();
    if (!success) {
      throw new Error('heif-convert check failed');
    }
  } catch {
    throw new MissingDependencyError(
      'libheif',
      'HEIC decoding requires libheif.\n\n' +
      'Install libheif:\n' +
      '  - macOS: brew install libheif\n' +
      '  - Ubuntu/Debian: apt-get install libheif-examples\n\n' +
      'Alternatively, export the video component (.mov) from your Live Photo instead—\n' +
      'it only requires FFmpeg and is often easier to work with.'
    );
  }

  // Create temporary files
  const tempDir = await Deno.makeTempDir();
  const inputPath = `${tempDir}/input.heic`;
  const outputPath = `${tempDir}/output.jpg`;

  try {
    // Write input HEIC
    await Deno.writeFile(inputPath, heicData);

    // Convert with heif-convert
    // heif-convert input.heic output.jpg [quality]
    const heifConvert = new Deno.Command('heif-convert', {
      args: [
        inputPath,
        outputPath,
        quality.toString(),
      ],
      stdout: 'null',
      stderr: 'null',
    });

    const { success } = await heifConvert.output();
    if (!success) {
      throw new UnsupportedFormatError('Failed to decode HEIC file. The file may be corrupted or not a valid HEIC.');
    }

    // Read the output JPEG
    const jpegData = await Deno.readFile(outputPath);
    return jpegData;

  } finally {
    // Clean up temp files
    try {
      await Deno.remove(tempDir, { recursive: true });
    } catch {
      // Ignore cleanup errors
    }
  }
}
