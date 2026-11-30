/**
 * Small CLI for extracting a still JPEG from a Live Photo file.
 *
 * Usage:
 *   deno run -A cli.ts <input> [output.jpg] [--quality=92]
 *
 * Input may be HEIC, .mov/.mp4, or .livp.
 */

import { extractPhoto, MissingDependencyError, UnsupportedFormatError } from './mod.ts';

function usage(): never {
  console.error(`Usage: deno run -A cli.ts <input> [output.jpg] [--quality=92]

Extract a still JPEG from a Live Photo (HEIC, .mov/.mp4, or .livp).

System dependencies:
  HEIC   → libheif (heif-convert)
  video  → ffmpeg
  .livp  → none if a JPEG is embedded; ffmpeg if only video is present
`);
  Deno.exit(1);
}

function defaultOutput(input: string): string {
  const base = input.replace(/\.(heic|heif|mov|mp4|m4v|livp)$/i, '');
  return `${base}.jpg`;
}

async function main(): Promise<void> {
  const args = Deno.args;
  if (args.length === 0 || args.includes('-h') || args.includes('--help')) {
    usage();
  }

  let quality = 92;
  const positional: string[] = [];
  for (const arg of args) {
    if (arg.startsWith('--quality=')) {
      const value = Number(arg.slice('--quality='.length));
      if (!Number.isFinite(value)) {
        console.error('Invalid --quality value');
        Deno.exit(1);
      }
      quality = value;
    } else if (arg.startsWith('-')) {
      console.error(`Unknown option: ${arg}`);
      usage();
    } else {
      positional.push(arg);
    }
  }

  const inputPath = positional[0];
  if (!inputPath) usage();
  const outputPath = positional[1] ?? defaultOutput(inputPath);

  try {
    const input = await Deno.readFile(inputPath);
    const { data, sourceFormat } = await extractPhoto(input, { quality });
    await Deno.writeFile(outputPath, data);
    console.log(
      `Wrote ${outputPath} (${data.length} bytes, source=${sourceFormat})`,
    );
  } catch (error) {
    if (
      error instanceof MissingDependencyError ||
      error instanceof UnsupportedFormatError
    ) {
      console.error(error.message);
      Deno.exit(1);
    }
    throw error;
  }
}

if (import.meta.main) {
  await main();
}
