import type { WidgetBridge, WidgetState } from './widget-bridge';

export type MemoryWidgetBridge = WidgetBridge & { readonly states: readonly WidgetState[]; readonly pins: number; setPlaced(placed: boolean): void };

// Test and demo double. `supported` is false unless asked: where there is no Android widget, nothing invites to it.
export function createMemoryWidgetBridge(opts: { supported?: boolean; placed?: boolean } = {}): MemoryWidgetBridge {
  const states: WidgetState[] = [];
  let placed = opts.placed ?? false;
  const bridge = {
    states,
    pins: 0,
    refresh: (state: WidgetState) => void states.push(state),
    supported: () => opts.supported ?? false,
    isPlaced: async () => placed,
    async pin() {
      bridge.pins += 1;
      return opts.supported ?? false;
    },
    setPlaced: (next: boolean) => (placed = next),
  };
  return bridge;
}
