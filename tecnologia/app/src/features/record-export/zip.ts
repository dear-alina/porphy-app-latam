import { strToU8, Zip, ZipDeflate, ZipPassThrough } from 'fflate';
import type { ExportFiles } from './build';

// The .zip, made on the phone piece by piece (decision 11): the two text files and then the photos, one at a time.
// Between pieces it tells the progress, lets the screen draw and can be cancelled; cancelled, it answers null.
export async function createZip(
  files: ExportFiles,
  opts: { bytesOf: (photoId: string) => Promise<Uint8Array | null>; onProgress: (done: number, total: number) => void; cancelled: () => boolean },
): Promise<Uint8Array | null> {
  const parts: Uint8Array[] = [];
  let failure: Error | null = null;
  const zip = new Zip((error, chunk) => {
    if (error) failure = error;
    else parts.push(chunk);
  });
  const text = (name: string, content: string) => {
    const file = new ZipDeflate(name, { level: 6 });
    zip.add(file);
    file.push(strToU8(content), true);
  };
  const pause = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

  opts.onProgress(0, files.photos.length);
  await pause();
  if (opts.cancelled()) return null;
  text('registro.csv', files.csv);
  text('datos.json', files.json);
  // The folder is there also without photos.
  const folder = new ZipPassThrough('fotos/');
  zip.add(folder);
  folder.push(new Uint8Array(0), true);

  for (const [i, photo] of files.photos.entries()) {
    await pause();
    if (opts.cancelled()) return null;
    const bytes = await opts.bytesOf(photo.id);
    if (bytes) {
      const file = new ZipPassThrough(photo.path); // a photo is already compressed
      zip.add(file);
      file.push(bytes, true);
    }
    opts.onProgress(i + 1, files.photos.length);
  }
  if (opts.cancelled()) return null;
  zip.end();
  if (failure) throw failure;
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const part of parts) {
    out.set(part, at);
    at += part.length;
  }
  return out;
}
