/**
 * Video to JPEG frame extraction via FFmpeg.
 */

import { MissingDependencyError, UnsupportedFormatError } from './types.ts';
import type { ExtractOptions } from './types.ts';
import { clampQuality } from './quality.ts';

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
  options: ExtractOptions = {},
): Promise<Uint8Array> {
  const quality = clampQuality(options.quality);

  try {
    const ffmpegCheck = new Deno.Command('ffmpeg', {
      args: ['-version'],
      stdout: 'null',
      stderr: 'null',
    });
    const { success } = await ffmpegCheck.output();
    if (!success) {
      throw new Error('FFmpeg check failed');
    }
  } catch (error) {
    if (error instanceof MissingDependencyError) throw error;
    throw new MissingDependencyError(
      'ffmpeg',
      'Video frame extraction requires FFmpeg.\n\n' +
        'Install FFmpeg:\n' +
        '  - macOS: brew install ffmpeg\n' +
        '  - Ubuntu/Debian: apt-get install ffmpeg\n' +
        '  - Windows: Download from https://ffmpeg.org/download.html\n' +
        '  - Or use the HEIC still from Photos instead (usually sharper than video frames).',
    );
  }

  const tempDir = await Deno.makeTempDir({ prefix: 'livephoto-video-' });
  const inputPath = `${tempDir}/input.mov`;
  const outputPath = `${tempDir}/output.jpg`;

  try {
    await Deno.writeFile(inputPath, videoData);

    // -q:v JPEG quality scale 2–31 (lower is better); map 100→2, 1→31
    const qscale = Math.round(2 + ((100 - quality) * 29) / 99);

    const ffmpeg = new Deno.Command('ffmpeg', {
      args: [
        '-i',
        inputPath,
        '-vframes',
        '1',
        '-q:v',
        String(qscale),
        '-y',
        outputPath,
      ],
      stdout: 'null',
      stderr: 'piped',
    });

    const { success, stderr } = await ffmpeg.output();
    if (!success) {
      const detail = new TextDecoder().decode(stderr).trim().split('\n').pop() ??
        '';
      throw new UnsupportedFormatError(
        detail
          ? `Failed to extract frame from video: ${detail}`
          : 'Failed to extract frame from video. The file may be corrupted or not a valid video.',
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
