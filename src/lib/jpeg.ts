const SOS = 0xda;
const EOI = 0xd9;
const DROPPED = (marker: number) => (marker >= 0xe0 && marker <= 0xef && marker !== 0xee) || marker === 0xfe;

/**
 * Checks that these bytes are a whole JPEG and copies only what draws the picture. Left out are comments and
 * application data (where it was taken, with which phone, small previews) and anything hidden after the end.
 * Returns null for anything else. Written by hand because sharp does not run on processors without SSE4.2.
 */
export function cleanJpeg(bytes: Buffer): Buffer | null {
  if (bytes.length < 4 || bytes.readUInt16BE(0) !== 0xffd8) return null;
  const kept = [bytes.subarray(0, 2)];
  let sized = false;
  let at = 2;
  let drawn = false;
  while (at + 2 <= bytes.length) {
    if (bytes[at] !== 0xff) return null;
    const marker = bytes[at + 1];
    if (marker === EOI) return sized && drawn ? Buffer.concat([...kept, bytes.subarray(at, at + 2)]) : null;
    if (marker < 0xc0 || (marker >= 0xd0 && marker <= 0xd8) || at + 4 > bytes.length) return null; // not the start of a block

    let end = at + 2 + bytes.readUInt16BE(at + 2);
    if (end < at + 4 || end > bytes.length) return null;
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) sized = true;
    if (marker === SOS) {
      drawn = true;
      // The picture itself runs until the next marker. FF00 and FFD0 to FFD7 belong to it.
      while (end + 1 < bytes.length && !(bytes[end] === 0xff && bytes[end + 1] !== 0 && !(bytes[end + 1] >= 0xd0 && bytes[end + 1] <= 0xd7))) end++;
    }
    if (!DROPPED(marker)) kept.push(bytes.subarray(at, end));
    at = end;
  }
  return null;
}
