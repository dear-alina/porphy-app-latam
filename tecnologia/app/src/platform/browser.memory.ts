import type { Browser } from './browser';

export type MemoryBrowser = Browser & { readonly opened: readonly string[] };

export function createMemoryBrowser(): MemoryBrowser {
  const opened: string[] = [];
  return {
    opened,
    async open(url) {
      opened.push(url);
    },
  };
}
