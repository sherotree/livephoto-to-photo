/**
 * Minimal ZIP reader for .livp containers (stored / deflate entries).
 */

import { UnsupportedFormatError } from './types.ts';

const LOCAL_FILE_HEADER = 0x04034b50;
const CENTRAL_DIRECTORY = 0x02014b50;
const END_OF_CENTRAL_DIRECTORY = 0x06054b50;

export interface ZipEntry {
  name: string;
  data: Uint8Array;
}

/**
 * Inflate raw DEFLATE data (ZIP method 8).
 */
async function inflateRaw(data: Uint8Array): Promise<Uint8Array> {
  const copy = new Uint8Array(data.byteLength);
  copy.set(data);
  const stream = new Blob([copy.buffer]).stream().pipeThrough(
    new DecompressionStream('deflate-raw'),
  );
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

/**
 * Parse ZIP local file headers and return uncompressed entries.
 * Stops at the central directory. Sufficient for typical .livp files.
 */
export async function readZipEntries(data: Uint8Array): Promise<ZipEntry[]> {
  if (data.length < 4) {
    throw new UnsupportedFormatError('Invalid ZIP/LIVP container: file too short.');
  }

  const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
  const sig = view.getUint32(0, true);
  if (sig !== LOCAL_FILE_HEADER) {
    throw new UnsupportedFormatError('Invalid ZIP/LIVP container: missing local file header.');
  }

  const entries: ZipEntry[] = [];
  let offset = 0;

  while (offset + 30 <= data.length) {
    const headerSig = view.getUint32(offset, true);
    if (
      headerSig === CENTRAL_DIRECTORY ||
      headerSig === END_OF_CENTRAL_DIRECTORY
    ) {
      break;
    }
    if (headerSig !== LOCAL_FILE_HEADER) {
      break;
    }

    const method = view.getUint16(offset + 8, true);
    const flags = view.getUint16(offset + 6, true);
    const compSize = view.getUint32(offset + 18, true);
    const nameLen = view.getUint16(offset + 26, true);
    const extraLen = view.getUint16(offset + 28, true);

    // Bit 3: sizes follow in data descriptor — uncommon in .livp; reject clearly
    if (flags & 0x08) {
      throw new UnsupportedFormatError(
        'Unsupported ZIP/LIVP layout (data descriptors). Re-export the Live Photo as HEIC or .mov/.mp4.',
      );
    }

    const nameStart = offset + 30;
    const nameEnd = nameStart + nameLen;
    const dataStart = nameEnd + extraLen;
    const dataEnd = dataStart + compSize;

    if (dataEnd > data.length) {
      throw new UnsupportedFormatError('Invalid ZIP/LIVP container: truncated entry.');
    }

    const name = new TextDecoder().decode(data.subarray(nameStart, nameEnd));
    const compressed = data.subarray(dataStart, dataEnd);

    let content: Uint8Array;
    if (method === 0) {
      content = compressed.slice();
    } else if (method === 8) {
      try {
        content = await inflateRaw(compressed);
      } catch {
        throw new UnsupportedFormatError(`Failed to decompress ZIP entry: ${name}`);
      }
    } else {
      throw new UnsupportedFormatError(
        `Unsupported ZIP compression method ${method} in entry: ${name}`,
      );
    }

    // Skip directory entries
    if (!name.endsWith('/')) {
      entries.push({ name, data: content });
    }

    offset = dataEnd;
  }

  if (entries.length === 0) {
    throw new UnsupportedFormatError('ZIP/LIVP container contains no files.');
  }

  return entries;
}
