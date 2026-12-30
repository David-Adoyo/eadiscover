/** Identify a file by its first bytes, not by the type the browser claims. */
export type Sniffed = 'application/pdf' | 'image/jpeg' | 'image/png' | 'image/webp' | 'image/heic' | null;
export function sniffType(b: Uint8Array): Sniffed {
  const at = (i: number, ...v: number[]) => v.every((x, k) => b[i + k] === x);
  if (at(0, 0x25, 0x50, 0x44, 0x46, 0x2d)) return 'application/pdf';            // %PDF-
  if (at(0, 0xff, 0xd8, 0xff)) return 'image/jpeg';
  if (at(0, 0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)) return 'image/png';
  if (at(0, 0x52, 0x49, 0x46, 0x46) && at(8, 0x57, 0x45, 0x42, 0x50)) return 'image/webp'; // RIFF....WEBP
  if (at(4, 0x66, 0x74, 0x79, 0x70) && /^(heic|heix|hevc|mif1|msf1)$/.test(String.fromCharCode(...b.slice(8, 12)))) return 'image/heic';
  return null;
}
