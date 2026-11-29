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
  sourceFormat: 'heic' | 'video';
}

/**
 * Options for extracting a photo from a Live Photo.
 */
export interface ExtractOptions {
  /** JPEG quality (1-100, default: 92) */
  quality?: number;
}

/**
 * Error thrown when extraction requires an external dependency.
 */
export class MissingDependencyError extends Error {
  constructor(dependency: string, instructions: string) {
    super(`Missing dependency: ${dependency}\n\n${instructions}`);
    this.name = 'MissingDependencyError';
  }
}

/**
 * Error thrown when the input format is not supported.
 */
export class UnsupportedFormatError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'UnsupportedFormatError';
  }
}
