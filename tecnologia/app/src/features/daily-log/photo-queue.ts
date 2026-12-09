// What still has to happen in the cloud with the photos (spec photo-backup), kept in KeyValue so it survives
// closing the app: it is tried again when the app opens and after each new step. One step at a time, in order.
export type PhotoOp = { readonly op: 'upload'; readonly id: string } | { readonly op: 'remove'; readonly id: string } | { readonly op: 'wipe' };

export const PHOTO_QUEUE_KEY = 'photos.pending';

// Adds a step: a photo is uploaded once; removing a photo drops its pending upload; revoking (wipe) drops
// everything else, since every copy goes anyway.
export function withOp(queue: readonly PhotoOp[], op: PhotoOp): PhotoOp[] {
  if (op.op === 'wipe') return [op];
  if (op.op === 'remove') return [...queue.filter((q) => q.op === 'wipe' || q.id !== op.id), op];
  if (queue.some((q) => q.op === 'upload' && q.id === op.id)) return [...queue];
  return [...queue, op];
}

const same = (a: PhotoOp, b: PhotoOp) => a.op === b.op && (a.op === 'wipe' || (b.op !== 'wipe' && a.id === b.id));

// The queue after the first step was done; if the queue changed meanwhile (a wipe replaced it), it stays.
export function withoutDone(queue: readonly PhotoOp[], done: PhotoOp): PhotoOp[] {
  return queue[0] && same(queue[0], done) ? queue.slice(1) : [...queue];
}
