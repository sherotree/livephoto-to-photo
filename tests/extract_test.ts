/**
 * Tests for Live Photo extraction functionality.
 */

import { assertEquals, assertExists, assertRejects } from '@std/assert';
import {
  extractPhoto,
  UnsupportedFormatError,
} from '../mod.ts';

const TEST_VIDEO_MOV = './tests/fixtures/test-video.mov';
const TEST_VIDEO_MP4 = './tests/fixtures/test-video.mp4';
const TEST_LIVP = './tests/fixtures/test.livp';
const TEST_LIVP_DEFLATED = './tests/fixtures/test-deflated.livp';
const TEST_LIVP_VIDEO_ONLY = './tests/fixtures/test-video-only.livp';
const SYNTHETIC_HEIC = './tests/fixtures/synthetic.heic';

function assertJpeg(data: Uint8Array): void {
  assertEquals(data[0], 0xff);
  assertEquals(data[1], 0xd8);
  assertEquals(data[2], 0xff);
}

Deno.test('extractPhoto - extracts JPEG from MOV video', async () => {
  const videoData = await Deno.readFile(TEST_VIDEO_MOV);
  const result = await extractPhoto(videoData);

  assertExists(result);
  assertExists(result.data);
  assertEquals(result.sourceFormat, 'video');
  assertEquals(result.data instanceof Uint8Array, true);
  assertEquals(result.data.length > 0, true);
  assertJpeg(result.data);
});

Deno.test('extractPhoto - extracts JPEG from MP4 video', async () => {
  const videoData = await Deno.readFile(TEST_VIDEO_MP4);
  const result = await extractPhoto(videoData);

  assertExists(result);
  assertEquals(result.sourceFormat, 'video');
  assertJpeg(result.data);
});

Deno.test('extractPhoto - extracts JPEG from livp container', async () => {
  const livpData = await Deno.readFile(TEST_LIVP);
  const result = await extractPhoto(livpData);

  assertEquals(result.sourceFormat, 'livp');
  assertJpeg(result.data);
  assertEquals(result.data.length > 0, true);
});

Deno.test('extractPhoto - extracts JPEG from deflated livp container', async () => {
  const livpData = await Deno.readFile(TEST_LIVP_DEFLATED);
  const result = await extractPhoto(livpData);

  assertEquals(result.sourceFormat, 'livp');
  assertJpeg(result.data);
});

Deno.test('extractPhoto - livp video-only falls back to ffmpeg frame', async () => {
  const livpData = await Deno.readFile(TEST_LIVP_VIDEO_ONLY);
  const result = await extractPhoto(livpData);

  assertEquals(result.sourceFormat, 'livp');
  assertJpeg(result.data);
});

Deno.test('extractPhoto - invalid HEIC yields UnsupportedFormatError', async () => {
  const heic = await Deno.readFile(SYNTHETIC_HEIC);
  await assertRejects(
    async () => await extractPhoto(heic),
    UnsupportedFormatError,
  );
});

Deno.test('extractPhoto - respects quality option', async () => {
  const videoData = await Deno.readFile(TEST_VIDEO_MOV);
  const lowQuality = await extractPhoto(videoData, { quality: 10 });
  const highQuality = await extractPhoto(videoData, { quality: 95 });

  assertExists(lowQuality.data);
  assertExists(highQuality.data);
  assertEquals(lowQuality.data instanceof Uint8Array, true);
  assertEquals(highQuality.data instanceof Uint8Array, true);
});

Deno.test('extractPhoto - rejects unsupported format', async () => {
  const invalidData = new Uint8Array([0x00, 0x01, 0x02, 0x03]);
  await assertRejects(
    async () => await extractPhoto(invalidData),
    UnsupportedFormatError,
    'Unsupported file format',
  );
});

Deno.test('extractPhoto - handles empty input', async () => {
  await assertRejects(
    async () => await extractPhoto(new Uint8Array(0)),
    UnsupportedFormatError,
  );
});

Deno.test('extractPhoto - output can be written to file', async () => {
  const videoData = await Deno.readFile(TEST_VIDEO_MOV);
  const result = await extractPhoto(videoData);

  const tempFile = await Deno.makeTempFile({ suffix: '.jpg' });
  try {
    await Deno.writeFile(tempFile, result.data);
    const readBack = await Deno.readFile(tempFile);
    assertEquals(readBack.length, result.data.length);
    assertJpeg(readBack);
  } finally {
    await Deno.remove(tempFile);
  }
});

Deno.test('extractPhoto - handles different quality values', async () => {
  const videoData = await Deno.readFile(TEST_VIDEO_MOV);
  const q1 = await extractPhoto(videoData, { quality: 1 });
  const q50 = await extractPhoto(videoData, { quality: 50 });
  const q100 = await extractPhoto(videoData, { quality: 100 });

  assertJpeg(q1.data);
  assertJpeg(q50.data);
  assertJpeg(q100.data);
});
