import type { Phone } from './phone';

export type MemoryPhone = Phone & {
  readonly calls: readonly string[];
  readonly messages: readonly { numbers: readonly string[]; text: string }[];
  // Calls and messages in the order they were opened.
  readonly log: readonly string[];
  setAvailable(available: boolean): void;
};

// Test and demo double: nothing is dialed; what would open is kept.
export function createMemoryPhone(): MemoryPhone {
  const calls: string[] = [];
  const messages: { numbers: readonly string[]; text: string }[] = [];
  const log: string[] = [];
  let available = true;
  return {
    calls,
    messages,
    log,
    setAvailable: (next) => (available = next),
    async call(number) {
      if (!available) return false;
      calls.push(number);
      log.push(`call:${number}`);
      return true;
    },
    async message(numbers, text) {
      if (!available) return false;
      messages.push({ numbers, text });
      log.push(`message:${numbers.join(',')}`);
      return true;
    },
  };
}
