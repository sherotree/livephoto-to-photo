/**
 * Clamp JPEG quality to the valid 1–100 range (default 92).
 */
export function clampQuality(quality?: number): number {
  if (quality === undefined || Number.isNaN(quality)) {
    return 92;
  }
  return Math.min(100, Math.max(1, Math.round(quality)));
}
