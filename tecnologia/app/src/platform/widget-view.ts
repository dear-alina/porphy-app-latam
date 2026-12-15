import type { WidgetState } from './widget-bridge';

// What the widget says (spec log-widget): the count and whether today is logged, nothing else. Without a session or
// with the widget turned off, only «PorphyApp». Its touch opens today's log, or the app.
export type WidgetView =
  | { kind: 'count'; count: string; unit: string; status: string; done: boolean; uri: string }
  | { kind: 'brand'; title: string; action: string; uri: string };

export function widgetView(state: WidgetState | null, today: string): WidgetView {
  if (!state?.signedIn) return { kind: 'brand', title: 'PorphyApp', action: 'Entrar ›', uri: 'porphyapp:///' };
  if (!state.enabled) return { kind: 'brand', title: 'PorphyApp', action: 'Abrir ›', uri: 'porphyapp:///' };
  const done = state.loggedToday && state.day === today;
  return {
    kind: 'count',
    count: String(state.count),
    unit: state.count === 1 ? 'día registrado' : 'días registrados',
    status: done ? '✓ Registrado hoy' : '○ Registrar hoy',
    done,
    uri: 'porphyapp:///log',
  };
}
