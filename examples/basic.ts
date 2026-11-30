/**
 * Basic example: extract a still JPEG from a Live Photo video fixture.
 */

import { extractPhoto } from '../mod.ts';

const videoPath = './tests/fixtures/test-video.mov';
console.log('=== Extract from .mov ===');
const videoData = await Deno.readFile(videoPath);
const fromVideo = await extractPhoto(videoData, { quality: 92 });
console.log('Source format:', fromVideo.sourceFormat);
console.log('JPEG size:', fromVideo.data.length, 'bytes');
console.log('JPEG magic:', fromVideo.data[0]?.toString(16), fromVideo.data[1]?.toString(16));

const livpPath = './tests/fixtures/test.livp';
console.log('\n=== Extract from .livp ===');
const livpData = await Deno.readFile(livpPath);
const fromLivp = await extractPhoto(livpData);
console.log('Source format:', fromLivp.sourceFormat);
console.log('JPEG size:', fromLivp.data.length, 'bytes');

console.log('\n✓ Examples completed successfully');
