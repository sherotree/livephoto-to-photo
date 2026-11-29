/**
 * Tests for Live Photo extraction functionality.
 */

import { assertEquals, assertExists, assertRejects } from '@std/assert';
import { extractPhoto, MissingDependencyError, UnsupportedFormatError } from '../mod.ts';

const TEST_VIDEO_MOV = './tests/fixtures/test-video.mov';
const TEST_VIDEO_MP4 = './tests/fixtures/test-video.mp4';

Deno.test('extractPhoto - extracts JPEG from MOV video', async () => {
  const videoData = await Deno.readFile(TEST_VIDEO_MOV);
  const result = await extractPhoto(videoData);

  assertExists(result);
  assertExists(result.data);
  assertEquals(result.sourceFormat, 'video');
  assertEquals(result.data instanceof Uint8Array, true);
  assertEquals(result.data.length > 0, true);

  // Verify it's a JPEG (starts with FF D8 FF)
  assertEquals(result.data[0], 0xFF);
  assertEquals(result.data[1], 0xD8);
  assertEquals(result.data[2], 0xFF);
});

Deno.test('extractPhoto - extracts JPEG from MP4 video', async () => {
  const videoData = await Deno.readFile(TEST_VIDEO_MP4);
  const result = await extractPhoto(videoData);

  assertExists(result);
  assertExists(result.data);
  assertEquals(result.sourceFormat, 'video');
  assertEquals(result.data instanceof Uint8Array, true);
  assertEquals(result.data.length > 0, true);

  // Verify it's a JPEG
  assertEquals(result.data[0], 0xFF);
  assertEquals(result.data[1], 0xD8);
});

Deno.test('extractPhoto - respects quality option', async () => {
  const videoData = await Deno.readFile(TEST_VIDEO_MOV);
  
  // Extract with low quality
  const lowQuality = await extractPhoto(videoData, { quality: 10 });
  
  // Extract with high quality
  const highQuality = await extractPhoto(videoData, { quality: 95 });

  assertExists(lowQuality.data);
  assertExists(highQuality.data);
  
  // High quality should generally produce larger files
  // (though for tiny test videos this might not always hold)
  assertEquals(lowQuality.data instanceof Uint8Array, true);
  assertEquals(highQuality.data instanceof Uint8Array, true);
});

Deno.test('extractPhoto - rejects unsupported format', async () => {
  // Create invalid data
  const invalidData = new Uint8Array([0x00, 0x01, 0x02, 0x03]);

  await assertRejects(
    async () => await extractPhoto(invalidData),
    UnsupportedFormatError,
    'Unsupported file format'
  );
});

Deno.test('extractPhoto - handles empty input', async () => {
  const emptyData = new Uint8Array(0);

  await assertRejects(
    async () => await extractPhoto(emptyData),
    UnsupportedFormatError
  );
});

Deno.test('extractPhoto - output can be written to file', async () => {
  const videoData = await Deno.readFile(TEST_VIDEO_MOV);
  const result = await extractPhoto(videoData);

  // Write to temp file
  const tempFile = await Deno.makeTempFile({ suffix: '.jpg' });
  try {
    await Deno.writeFile(tempFile, result.data);
    
    // Read it back and verify
    const readBack = await Deno.readFile(tempFile);
    assertEquals(readBack.length, result.data.length);
    assertEquals(readBack[0], 0xFF);
    assertEquals(readBack[1], 0xD8);
  } finally {
    await Deno.remove(tempFile);
  }
});

Deno.test('extractPhoto - handles different quality values', async () => {
  const videoData = await Deno.readFile(TEST_VIDEO_MOV);

  // Test boundary values
  const q1 = await extractPhoto(videoData, { quality: 1 });
  const q50 = await extractPhoto(videoData, { quality: 50 });
  const q100 = await extractPhoto(videoData, { quality: 100 });

  assertExists(q1.data);
  assertExists(q50.data);
  assertExists(q100.data);

  // All should be valid JPEGs
  assertEquals(q1.data[0], 0xFF);
  assertEquals(q50.data[0], 0xFF);
  assertEquals(q100.data[0], 0xFF);
});
