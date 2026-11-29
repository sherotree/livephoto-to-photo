/**
 * Video to JPEG frame extraction.
 */

import { MissingDependencyError, UnsupportedFormatError } from './types.ts';
import type { ExtractOptions } from './types.ts';

/**
 * Extract the first frame from a video as JPEG.
 * 
 * Requires FFmpeg to be installed and available in PATH.
 * 
 * @param videoData - Video file bytes (.mov or .mp4)
 * @param options - Extraction options
 * @returns JPEG image data
 * @throws {MissingDependencyError} If FFmpeg is not installed
 * @throws {UnsupportedFormatError} If the video data is invalid
 */
export async function extractFromVideo(
  videoData: Uint8Array,
  options: ExtractOptions = {}
): Promise<Uint8Array> {
  const quality = options.quality ?? 92;

  // Check if FFmpeg is available
  const ffmpegCheck = new Deno.Command('ffmpeg', {
    args: ['-version'],
    stdout: 'null',
    stderr: 'null',
  });

  try {
    const { success } = await ffmpegCheck.output();
    if (!success) {
      throw new Error('FFmpeg check failed');
    }
  } catch {
    throw new MissingDependencyError(
      'ffmpeg',
      'Video frame extraction requires FFmpeg.\n\n' +
      'Install FFmpeg:\n' +
      '  - macOS: brew install ffmpeg\n' +
      '  - Ubuntu/Debian: apt-get install ffmpeg\n' +
      '  - Windows: Download from https://ffmpeg.org/download.html\n' +
      '  - Or use the HEIC still from Photos instead (usually sharper than video frames).'
    );
  }

  // Create temporary files for input and output
  const tempDir = await Deno.makeTempDir();
  const inputPath = `${tempDir}/input.mov`;
  const outputPath = `${tempDir}/output.jpg`;

  try {
    // Write input video
    await Deno.writeFile(inputPath, videoData);

    // Extract first frame with FFmpeg
    // -i: input file
    // -vframes 1: extract only 1 frame
    // -q:v: JPEG quality (2-31, lower is better; we map 100->2, 1->31)
    const qscale = Math.round(2 + (100 - quality) * 29 / 99);
    
    const ffmpeg = new Deno.Command('ffmpeg', {
      args: [
        '-i', inputPath,
        '-vframes', '1',
        '-q:v', qscale.toString(),
        '-y', // overwrite output
        outputPath,
      ],
      stdout: 'null',
      stderr: 'null',
    });

    const { success } = await ffmpeg.output();
    if (!success) {
      throw new UnsupportedFormatError('Failed to extract frame from video. The file may be corrupted or not a valid video.');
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
