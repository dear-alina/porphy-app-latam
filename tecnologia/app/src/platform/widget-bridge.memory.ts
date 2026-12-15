import type { WidgetBridge, WidgetState } from './widget-bridge';

export type MemoryWidgetBridge = WidgetBridge & { readonly states: readonly WidgetState[] };

export function createMemoryWidgetBridge(): MemoryWidgetBridge {
  const states: WidgetState[] = [];
  return { states, refresh: (state) => void states.push(state) };
}
