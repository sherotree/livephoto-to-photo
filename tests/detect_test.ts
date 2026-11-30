/**
 * Tests for format detection.
 */

import { assertEquals } from '@std/assert';
import { detectFormat } from '../src/detect.ts';

Deno.test('detectFormat - detects video format (mov)', async () => {
  const videoData = await Deno.readFile('./tests/fixtures/test-video.mov');
  assertEquals(detectFormat(videoData), 'video');
});

Deno.test('detectFormat - detects video format (mp4)', async () => {
  const videoData = await Deno.readFile('./tests/fixtures/test-video.mp4');
  assertEquals(detectFormat(videoData), 'video');
});

Deno.test('detectFormat - detects HEIC brand', async () => {
  const heic = await Deno.readFile('./tests/fixtures/synthetic.heic');
  assertEquals(detectFormat(heic), 'heic');
});

Deno.test('detectFormat - detects livp (ZIP) format', async () => {
  const livp = await Deno.readFile('./tests/fixtures/test.livp');
  assertEquals(detectFormat(livp), 'livp');
});

Deno.test('detectFormat - returns unknown for invalid data', () => {
  assertEquals(detectFormat(new Uint8Array([0x00, 0x01, 0x02, 0x03])), 'unknown');
});

Deno.test('detectFormat - returns unknown for empty data', () => {
  assertEquals(detectFormat(new Uint8Array(0)), 'unknown');
});

Deno.test('detectFormat - returns unknown for too-short data', () => {
  assertEquals(detectFormat(new Uint8Array([0x00, 0x01])), 'unknown');
});
