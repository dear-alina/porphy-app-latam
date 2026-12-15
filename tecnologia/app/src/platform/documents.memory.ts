import type { Documents, ShareOutcome } from './documents';

export type MemoryDocuments = Documents & {
  readonly files: ReadonlyMap<string, Uint8Array | string>; // what is in the cache now, by address
  readonly pdfs: readonly { uri: string; html: string }[];
  readonly shared: readonly { uri: string; mimeType: string; title: string }[];
  readonly mails: readonly { subject: string; body: string; attachments: readonly string[] }[];
  setAvailable(available: boolean): void;
};

// Test and demo double: the files live in memory and nothing leaves.
export function createMemoryDocuments(): MemoryDocuments {
  const files = new Map<string, Uint8Array | string>();
  const pdfs: { uri: string; html: string }[] = [];
  const shared: { uri: string; mimeType: string; title: string }[] = [];
  const mails: { subject: string; body: string; attachments: readonly string[] }[] = [];
  let available = true;
  const outcome = (): ShareOutcome => (available ? 'opened' : 'unavailable');
  return {
    files,
    pdfs,
    shared,
    mails,
    setAvailable: (next) => (available = next),
    async htmlToPdf(html, fileName) {
      const uri = `memory://cache/${fileName}`;
      files.set(uri, html);
      pdfs.push({ uri, html });
      return uri;
    },
    async writeFile(fileName, content) {
      const uri = `memory://cache/${fileName}`;
      files.set(uri, content);
      return uri;
    },
    async share(uri, opts) {
      if (available) shared.push({ uri, ...opts });
      return outcome();
    },
    async mail(opts) {
      if (available) mails.push(opts);
      return outcome();
    },
    async remove(uri) {
      files.delete(uri);
    },
  };
}
