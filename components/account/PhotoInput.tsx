'use client';
import { useState } from 'react';
import { fieldCls } from './fields';

const MAX_EDGE = 2000, QUALITY = 0.85;

/**
 * Resizes photos in the browser before upload so a submission stays under the
 * hosting platform's request limit (about 4.5 MB). Re-encoding through a canvas
 * also drops EXIF data; the server strips metadata again regardless.
 */
export function PhotoInput({ id, name, max = 3, hint }: { id: string; name: string; max?: number; hint?: string }) {
  const MAX_FILES = max;
  const [note, setNote] = useState('');
  async function shrink(f: File): Promise<File> {
    if (!f.type.startsWith('image/') || f.type === 'image/heic' || f.type === 'image/heif') return f;
    const bmp = await createImageBitmap(f).catch(() => null);
    if (!bmp) return f;
    const k = Math.min(1, MAX_EDGE / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas');
    c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
    c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height);
    const blob = await new Promise<Blob | null>((r) => c.toBlob(r, 'image/jpeg', QUALITY));
    return blob ? new File([blob], f.name.replace(/\.\w+$/, '.jpg'), { type: 'image/jpeg' }) : f;
  }
  async function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    const input = e.currentTarget;
    const files = Array.from(input.files ?? []).slice(0, MAX_FILES);
    setNote('Preparing photos…');
    const out = await Promise.all(files.map(shrink));
    const dt = new DataTransfer();
    out.forEach((f) => dt.items.add(f));
    input.files = dt.files;
    const mb = out.reduce((a, f) => a + f.size, 0) / 1048576;
    setNote(mb > 4.2 ? 'These photos are too large together. Choose fewer.' : `${out.length} photo${out.length === 1 ? '' : 's'} ready (${mb.toFixed(1)} MB).`);
  }
  return (
    <>
      <input id={id} name={name} type="file" multiple required accept="image/jpeg,image/png,image/webp,image/heic,image/heif" onChange={onChange} className={`${fieldCls} py-2.5`} aria-describedby={`${id}-n`} />
      <p id={`${id}-n`} aria-live="polite" className="mt-1 text-[0.8125rem] text-stone-600">{note || hint || `Up to ${MAX_FILES} photos. We remove location data and other hidden details from every photo.`}</p>
    </>
  );
}
