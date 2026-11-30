# livephoto-to-photo

[Live Photo to Photo](https://www.uwarp.design/livephoto-to-photo) — free browser tool for extracting still JPEGs from Apple Live Photos (the reference UI for this library).

Portable TypeScript library for extracting still JPEG images from Live Photos. Supports HEIC stills, `.mov`/`.mp4` video components, and `.livp` ZIP containers. All operations are local-first with no network dependencies.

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

// From .livp container (embedded JPEG preferred)
const livpData = await Deno.readFile('IMG_1234.livp');
const { data: fromLivp } = await extractPhoto(livpData);
await Deno.writeFile('photo.jpg', fromLivp);
```

## System dependencies

This library shells out to well-known tools. Missing tools fail with `MissingDependencyError` and install instructions.

| Input | Dependency | Install |
| --- | --- | --- |
| HEIC / HEIF still | **libheif** (`heif-convert` on PATH) | macOS: `brew install libheif`<br>Ubuntu/Debian: `apt-get install libheif-examples` |
| `.mov` / `.mp4` video | **FFmpeg** (`ffmpeg` on PATH) | macOS: `brew install ffmpeg`<br>Ubuntu/Debian: `apt-get install ffmpeg`<br>Windows: [ffmpeg.org](https://ffmpeg.org/download.html) |
| `.livp` with embedded JPEG | None (ZIP parse only) | — |
| `.livp` video-only fallback | **FFmpeg** | Same as video row |

**Tip:** Prefer the HEIC still when available (sharper key photo). The video path only needs FFmpeg and is often easier to set up than libheif.

## CLI

```bash
deno run -A jsr:@sherotree/livephoto-to-photo/cli -- IMG_1234.MOV photo.jpg --quality=92
# or from a checkout:
deno run -A cli.ts IMG_1234.MOV photo.jpg --quality=92
```

## API

| Export | Role |
| --- | --- |
| `extractPhoto(data, options?)` | Extract still JPEG from HEIC, video, or `.livp` |
| `ExtractedPhoto` | Result type with JPEG data and source format |
| `ExtractOptions` | Options for quality control |
| `MissingDependencyError` | Error when required tools are not installed |
| `UnsupportedFormatError` | Error when input format is not recognized / cannot be decoded |

### Types

```ts
interface ExtractedPhoto {
  data: Uint8Array;                       // JPEG image data
  sourceFormat: 'heic' | 'video' | 'livp'; // Original input format
}

interface ExtractOptions {
  quality?: number;  // JPEG quality (1-100, default: 92); applies to HEIC/video encode
}
```

## Examples

### Extract from HEIC still

```ts
import { extractPhoto } from '@sherotree/livephoto-to-photo';

const heicData = await Deno.readFile('IMG_1234.HEIC');
const { data, sourceFormat } = await extractPhoto(heicData);

console.log('Source:', sourceFormat); // 'heic'
await Deno.writeFile('photo.jpg', data);
```

### Extract from video (.mov)

```ts
import { extractPhoto } from '@sherotree/livephoto-to-photo';

const videoData = await Deno.readFile('IMG_1234.MOV');
const { data } = await extractPhoto(videoData);
await Deno.writeFile('photo.jpg', data);
```

### Extract from .livp

```ts
import { extractPhoto } from '@sherotree/livephoto-to-photo';

// .livp is a ZIP with a JPEG still and/or MP4 clip (common on some phone exports)
const livpData = await Deno.readFile('IMG_1234.livp');
const { data, sourceFormat } = await extractPhoto(livpData);
console.log(sourceFormat); // 'livp'
await Deno.writeFile('photo.jpg', data);
```

### Control JPEG quality

```ts
import { extractPhoto } from '@sherotree/livephoto-to-photo';

const videoData = await Deno.readFile('IMG_1234.MOV');
const hq = await extractPhoto(videoData, { quality: 95 });
await Deno.writeFile('photo-hq.jpg', hq.data);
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
    console.error('Missing required tool:', error.dependency);
    console.error(error.message);
  } else if (error instanceof UnsupportedFormatError) {
    console.error('Invalid file format:', error.message);
  } else {
    throw error;
  }
}
```

## Live Photo formats

1. **HEIC still** (`.heic` / `.HEIC`) — Main high-resolution photo; requires libheif.
2. **Video component** (`.mov` / `.mp4`) — Short clip; FFmpeg extracts the first frame as JPEG.
3. **`.livp` container** — ZIP with an embedded JPEG and/or MP4; JPEG is used when present (no external tools). Video-only `.livp` files fall back to FFmpeg.

## Checks

```bash
deno task check
deno task test
deno task example
deno task publish:dry-run
```

## License

MIT. See [LICENSE](./LICENSE).

## Author

[Sherotree](https://github.com/sherotree)
