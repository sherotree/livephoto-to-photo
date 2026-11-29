# livephoto-to-photo

[Live Photo to Photo](https://www.uwarp.design/livephoto-to-photo) — free browser tool for extracting still JPEGs from Apple Live Photos (the reference UI for this library).

Portable TypeScript library for extracting still JPEG images from Apple Live Photos. Supports both HEIC still images and .mov/.mp4 video components. All operations are local-first with no network dependencies.

Package: **`@sherotree/livephoto-to-photo`** on [JSR](https://jsr.io/@sherotree/livephoto-to-photo) (`0.1.0`).

## Install

```bash
deno add jsr:@sherotree/livephoto-to-photo
# or
npx jsr add @sherotree/livephoto-to-photo
```

## Quick start

```ts
import { extractPhoto } from '@sherotree/livephoto-to-photo';

// From HEIC still (usually sharper than video)
const heicData = await Deno.readFile('IMG_1234.HEIC');
const { data, sourceFormat } = await extractPhoto(heicData);
await Deno.writeFile('photo.jpg', data);

// From video component (.mov or .mp4)
const videoData = await Deno.readFile('IMG_1234.MOV');
const { data: jpegData } = await extractPhoto(videoData, { quality: 95 });
await Deno.writeFile('photo.jpg', jpegData);
```

## System dependencies

This library requires external tools to decode Live Photo formats:

**For HEIC stills:**
- macOS: `brew install libheif`
- Ubuntu/Debian: `apt-get install libheif-examples`

**For video (.mov/.mp4):**
- macOS: `brew install ffmpeg`
- Ubuntu/Debian: `apt-get install ffmpeg`
- Windows: Download from [ffmpeg.org](https://ffmpeg.org/download.html)

**Tip:** The video component only requires FFmpeg and is often easier to work with than HEIC.

## API

| Export | Role |
| --- | --- |
| `extractPhoto(data, options?)` | Extract still JPEG from Live Photo component |
| `ExtractedPhoto` | Result type with JPEG data and source format |
| `ExtractOptions` | Options for quality control |
| `MissingDependencyError` | Error when required tools are not installed |
| `UnsupportedFormatError` | Error when input format is not recognized |

### Types

```ts
interface ExtractedPhoto {
  data: Uint8Array;              // JPEG image data
  sourceFormat: 'heic' | 'video'; // Original input format
}

interface ExtractOptions {
  quality?: number;  // JPEG quality (1-100, default: 92)
}
```

## Examples

### Extract from HEIC still

```ts
import { extractPhoto } from '@sherotree/livephoto-to-photo';

const heicData = await Deno.readFile('IMG_1234.HEIC');
const { data, sourceFormat } = await extractPhoto(heicData);

console.log('Source:', sourceFormat); // 'heic'
console.log('Size:', data.length, 'bytes');

await Deno.writeFile('photo.jpg', data);
```

### Extract from video (.mov)

```ts
import { extractPhoto } from '@sherotree/livephoto-to-photo';

// Extract first frame from Live Photo video
const videoData = await Deno.readFile('IMG_1234.MOV');
const { data } = await extractPhoto(videoData);

await Deno.writeFile('photo.jpg', data);
```

### Control JPEG quality

```ts
import { extractPhoto } from '@sherotree/livephoto-to-photo';

const videoData = await Deno.readFile('IMG_1234.MOV');

// High quality (larger file)
const hq = await extractPhoto(videoData, { quality: 95 });
await Deno.writeFile('photo-hq.jpg', hq.data);

// Lower quality (smaller file)
const lq = await extractPhoto(videoData, { quality: 70 });
await Deno.writeFile('photo-lq.jpg', lq.data);
```

### Handle errors gracefully

```ts
import {
  extractPhoto,
  MissingDependencyError,
  UnsupportedFormatError,
} from '@sherotree/livephoto-to-photo';

try {
  const data = await Deno.readFile('IMG_1234.HEIC');
  const result = await extractPhoto(data);
  await Deno.writeFile('photo.jpg', result.data);
} catch (error) {
  if (error instanceof MissingDependencyError) {
    console.error('Missing required tool:', error.message);
  } else if (error instanceof UnsupportedFormatError) {
    console.error('Invalid file format:', error.message);
  } else {
    throw error;
  }
}
```

### Process multiple files

```ts
import { extractPhoto } from '@sherotree/livephoto-to-photo';

const files = ['IMG_1234.MOV', 'IMG_5678.MOV', 'IMG_9012.HEIC'];

for (const file of files) {
  const data = await Deno.readFile(file);
  const { data: jpeg, sourceFormat } = await extractPhoto(data);
  
  const outName = file.replace(/\.(HEIC|MOV|mov|heic)$/, '.jpg');
  await Deno.writeFile(outName, jpeg);
  
  console.log(`✓ ${file} (${sourceFormat}) → ${outName}`);
}
```

## Live Photo formats

Apple Live Photos consist of two components:

1. **HEIC still** (`.heic`/`.HEIC`) — The main high-resolution photo
   - Usually sharper and higher quality
   - Requires libheif to decode
   - Exported from iPhone Photos app

2. **Video component** (`.mov`/`.mp4`) — Short video clip (typically 3 seconds)
   - Contains motion before and after the photo
   - Requires FFmpeg to extract frames
   - First frame is extracted as JPEG

This library accepts either component and extracts a standard JPEG photo.

## Performance

- **HEIC**: Decoding time depends on image resolution and libheif performance
- **Video**: Frame extraction is fast (typically <100ms for small videos)
- **Quality**: Higher quality settings increase processing time and file size

## Checks

```bash
deno task check
deno task test
deno task publish:dry-run
```

## License

MIT. See [LICENSE](./LICENSE).

## Author

[Sherotree](https://github.com/sherotree)
