/**
 * Core types for Live Photo still extraction.
 */

/**
 * Result of extracting a still image from a Live Photo.
 */
export interface ExtractedPhoto {
  /** JPEG image data as bytes */
  data: Uint8Array;
  /** Original source format */
  sourceFormat: 'heic' | 'video' | 'livp';
}

/**
 * Options for extracting a photo from a Live Photo.
 */
export interface ExtractOptions {
  /** JPEG quality (1-100, default: 92). Applied when encoding from HEIC/video. */
  quality?: number;
}

/**
 * Error thrown when extraction requires an external dependency.
 */
export class MissingDependencyError extends Error {
  /** Name of the missing dependency (e.g. "ffmpeg", "libheif") */
  readonly dependency: string;

  constructor(dependency: string, instructions: string) {
    super(`Missing dependency: ${dependency}\n\n${instructions}`);
    this.name = 'MissingDependencyError';
    this.dependency = dependency;
  }
}

/**
 * Error thrown when the input format is not supported or cannot be decoded.
 */
export class UnsupportedFormatError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'UnsupportedFormatError';
  }
}
