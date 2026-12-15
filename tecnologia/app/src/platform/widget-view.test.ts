import { widgetView } from './widget-view';

const state = { signedIn: true, loggedToday: true, count: 12, day: '2026-12-14', enabled: true };

it('logged: «12», «días registrados» and «✓ Registrado hoy», and it opens today’s log', () => {
  expect(widgetView(state, '2026-12-14')).toEqual({ kind: 'count', count: '12', unit: 'días registrados', status: '✓ Registrado hoy', done: true, uri: 'porphyapp:///log' });
});
it('after midnight it says «Registrar hoy» by itself', () => {
  expect(widgetView(state, '2026-12-15')).toMatchObject({ status: '○ Registrar hoy', done: false, count: '12' });
});
it('without a session, only «PorphyApp» and «Entrar»', () => {
  expect(widgetView({ ...state, signedIn: false }, '2026-12-14')).toEqual({ kind: 'brand', title: 'PorphyApp', action: 'Entrar ›', uri: 'porphyapp:///' });
  expect(widgetView(null, '2026-12-14')).toMatchObject({ action: 'Entrar ›' });
});
it('turned off, nothing of the log', () => {
  expect(widgetView({ ...state, enabled: false }, '2026-12-14')).toMatchObject({ kind: 'brand', action: 'Abrir ›' });
});
