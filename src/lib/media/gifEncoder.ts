/**
 * Standards-compliant pure TypeScript GIF89a encoder with Netscape 2.0 infinite
 * loop extension and LZW compression. Produces genuine, playable `.gif` files
 * directly in the browser (and Node/Vitest) with zero external dependencies.
 */

export interface GifFrameInput {
  /** RGBA pixel buffer of length width * height * 4 */
  rgba: Uint8ClampedArray;
  /** Frame delay in centiseconds (e.g. 10 = 100ms, 10fps) */
  delayCs: number;
}

/**
 * Builds a fixed 256-color RGB palette tuned for Frost & Fizz's festive colors
 * (6x6x6 RGB cube = 216 colors + 40 warm champagne/ivory/evergreen/burgundy ramp).
 */
function buildFestivePalette(): Uint8Array {
  const palette = new Uint8Array(256 * 3);
  let offset = 0;

  // 6x6x6 uniform color cube (indices 0..215)
  for (let r = 0; r < 6; r++) {
    for (let g = 0; g < 6; g++) {
      for (let b = 0; b < 6; b++) {
        palette[offset++] = Math.round((r * 255) / 5);
        palette[offset++] = Math.round((g * 255) / 5);
        palette[offset++] = Math.round((b * 255) / 5);
      }
    }
  }

  // 40 curated festive luxury tones (Midnight Forest, Deep Evergreen, Velvet Burgundy, Champagne Gold, Warm Ivory)
  const festiveAccents: Array<[number, number, number]> = [
    [16, 35, 29],
    [24, 55, 44],
    [34, 74, 60],
    [46, 94, 76],
    [92, 23, 40],
    [118, 30, 52],
    [146, 40, 66],
    [216, 184, 120],
    [232, 206, 152],
    [244, 226, 184],
    [248, 242, 232],
    [255, 253, 248],
    [17, 24, 39],
    [28, 38, 56],
    [184, 148, 86],
    [152, 118, 64],
  ];

  for (let i = 0; i < 40; i++) {
    const base = festiveAccents[i % festiveAccents.length]!;
    const factor = i >= festiveAccents.length ? 0.85 : 1;
    palette[offset++] = Math.min(255, Math.round(base[0] * factor));
    palette[offset++] = Math.min(255, Math.round(base[1] * factor));
    palette[offset++] = Math.min(255, Math.round(base[2] * factor));
  }

  return palette;
}

function quantizeFrame(
  rgba: Uint8ClampedArray,
  pixelCount: number,
  palette: Uint8Array,
): Uint8Array {
  const indexed = new Uint8Array(pixelCount);

  for (let i = 0; i < pixelCount; i++) {
    const p = i * 4;
    const r = rgba[p]!;
    const g = rgba[p + 1]!;
    const b = rgba[p + 2]!;

    // Fast nearest index in 6x6x6 cube
    const ri = Math.round((r * 5) / 255);
    const gi = Math.round((g * 5) / 255);
    const bi = Math.round((b * 5) / 255);
    let bestIdx = ri * 36 + gi * 6 + bi;
    let dr = r - palette[bestIdx * 3]!;
    let dg = g - palette[bestIdx * 3 + 1]!;
    let db = b - palette[bestIdx * 3 + 2]!;
    let bestDist = dr * dr + dg * dg + db * db;

    // Also check curated festive accents (216..231) for crisp brand colors
    for (let j = 216; j < 232; j++) {
      dr = r - palette[j * 3]!;
      dg = g - palette[j * 3 + 1]!;
      db = b - palette[j * 3 + 2]!;
      const dist = dr * dr + dg * dg + db * db;
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = j;
      }
    }

    indexed[i] = bestIdx;
  }

  return indexed;
}

/**
 * LZW encoder for 8-bit GIF indexed image data (minCodeSize = 8).
 */
function lzwEncode(indexed: Uint8Array, minCodeSize = 8): Uint8Array {
  const clearCode = 1 << minCodeSize;
  const eoiCode = clearCode + 1;

  const out: number[] = [];
  let bitBuffer = 0;
  let bitCount = 0;

  const emitCode = (code: number, size: number) => {
    bitBuffer |= code << bitCount;
    bitCount += size;
    while (bitCount >= 8) {
      out.push(bitBuffer & 0xff);
      bitBuffer >>= 8;
      bitCount -= 8;
    }
  };

  let codeSize = minCodeSize + 1;
  let nextCode = eoiCode + 1;
  const table = new Map<number, number>();

  emitCode(clearCode, codeSize);

  if (indexed.length > 0) {
    let prefix = indexed[0]!;
    for (let i = 1; i < indexed.length; i++) {
      const k = indexed[i]!;
      const key = (prefix << 8) | k;
      const existing = table.get(key);
      if (existing !== undefined) {
        prefix = existing;
      } else {
        emitCode(prefix, codeSize);
        if (nextCode < 4096) {
          table.set(key, nextCode++);
          if (nextCode > (1 << codeSize) && codeSize < 12) {
            codeSize++;
          }
        } else {
          emitCode(clearCode, codeSize);
          table.clear();
          codeSize = minCodeSize + 1;
          nextCode = eoiCode + 1;
        }
        prefix = k;
      }
    }
    emitCode(prefix, codeSize);
  }

  emitCode(eoiCode, codeSize);
  if (bitCount > 0) {
    out.push(bitBuffer & 0xff);
  }

  // Pack into GIF sub-blocks (max 255 bytes each) + 0x00 block terminator
  const blocks: number[] = [minCodeSize];
  let offset = 0;
  while (offset < out.length) {
    const chunkLen = Math.min(255, out.length - offset);
    blocks.push(chunkLen);
    for (let i = 0; i < chunkLen; i++) {
      blocks.push(out[offset + i]!);
    }
    offset += chunkLen;
  }
  blocks.push(0x00);

  return new Uint8Array(blocks);
}

/**
 * Encodes an array of RGBA frames into a genuine looping GIF89a byte buffer.
 */
export function encodeAnimatedGif(
  width: number,
  height: number,
  frames: readonly GifFrameInput[],
): Uint8Array {
  if (width <= 0 || height <= 0 || frames.length === 0) {
    throw new Error("GIF encoder requires positive dimensions and at least one frame.");
  }

  const palette = buildFestivePalette();
  const chunks: Uint8Array[] = [];

  // 1. Header ("GIF89a")
  chunks.push(new Uint8Array([0x47, 0x49, 0x46, 0x38, 0x39, 0x61]));

  // 2. Logical Screen Descriptor (Global Color Table flag = 1, 256 colors)
  const lsd = new Uint8Array(7);
  lsd[0] = width & 0xff;
  lsd[1] = (width >> 8) & 0xff;
  lsd[2] = height & 0xff;
  lsd[3] = (height >> 8) & 0xff;
  lsd[4] = 0xf7; // GCT=1, color res=7, sort=0, size=7 (2^(7+1)=256)
  lsd[5] = 0x00; // background color index
  lsd[6] = 0x00; // pixel aspect ratio
  chunks.push(lsd);

  // 3. Global Color Table (768 bytes)
  chunks.push(palette);

  // 4. Netscape 2.0 Application Extension (infinite looping)
  chunks.push(
    new Uint8Array([
      0x21, 0xff, 0x0b,
      0x4e, 0x45, 0x54, 0x53, 0x43, 0x41, 0x50, 0x45, 0x32, 0x2e, 0x30,
      0x03, 0x01, 0x00, 0x00, 0x00,
    ]),
  );

  const pixelCount = width * height;

  // 5. Frames
  for (const frame of frames) {
    const delay = Math.max(2, Math.min(65535, Math.round(frame.delayCs)));
    // Graphic Control Extension
    chunks.push(
      new Uint8Array([
        0x21, 0xf9, 0x04, 0x04,
        delay & 0xff,
        (delay >> 8) & 0xff,
        0x00, 0x00,
      ]),
    );

    // Image Descriptor
    chunks.push(
      new Uint8Array([
        0x2c,
        0x00, 0x00, 0x00, 0x00,
        width & 0xff,
        (width >> 8) & 0xff,
        height & 0xff,
        (height >> 8) & 0xff,
        0x00, // no local color table
      ]),
    );

    const indexed = quantizeFrame(frame.rgba, pixelCount, palette);
    chunks.push(lzwEncode(indexed, 8));
  }

  // 6. GIF Trailer (0x3B)
  chunks.push(new Uint8Array([0x3b]));

  const totalLen = chunks.reduce((sum, c) => sum + c.length, 0);
  const result = new Uint8Array(totalLen);
  let pos = 0;
  for (const c of chunks) {
    result.set(c, pos);
    pos += c.length;
  }
  return result;
}
