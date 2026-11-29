/**
 * Tests for format detection.
 */

import { assertEquals } from '@std/assert';
import { detectFormat } from '../src/detect.ts';

Deno.test('detectFormat - detects video format', async () => {
  const videoData = await Deno.readFile('./tests/fixtures/test-video.mov');
  const format = detectFormat(videoData);
  assertEquals(format, 'video');
});

Deno.test('detectFormat - detects MP4 video format', async () => {
  const videoData = await Deno.readFile('./tests/fixtures/test-video.mp4');
  const format = detectFormat(videoData);
  assertEquals(format, 'video');
});

Deno.test('detectFormat - returns unknown for invalid data', () => {
  const invalidData = new Uint8Array([0x00, 0x01, 0x02, 0x03]);
  const format = detectFormat(invalidData);
  assertEquals(format, 'unknown');
});

Deno.test('detectFormat - returns unknown for empty data', () => {
  const emptyData = new Uint8Array(0);
  const format = detectFormat(emptyData);
  assertEquals(format, 'unknown');
});

Deno.test('detectFormat - returns unknown for too-short data', () => {
  const shortData = new Uint8Array([0x00, 0x01]);
  const format = detectFormat(shortData);
  assertEquals(format, 'unknown');
});
