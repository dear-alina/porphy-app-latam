import { act, fireEvent, screen } from '@testing-library/react-native';
import { router } from 'expo-router';
import { renderRouter } from 'expo-router/testing-library';
import { Text } from 'react-native';
import { RootNavigator } from '@/app/_layout';
import AppTabs from '@/app/(app)/_layout';
import Index from '@/app/index';
import UpdateRequiredRoute from '@/app/update-required';
import { createMemoryAppInfo } from '@/platform/app-info.memory';
import { createMemoryKeyValue } from '@/platform/key-value.memory';
import { ServicesProvider } from '@/platform/services';
import { createMemoryServices, syntheticProfile } from '@/platform/services.memory';
import type { PorphyriaType } from '@/shared/domain/profile';
import { isUpdateRequired } from './version';

const UID = 'synthetic-patient-01';

async function open(opts: { type?: PorphyriaType; version?: string; config?: object; kept?: object; corrections?: Record<string, object>; prefs?: object } = {}) {
  const type = opts.type ?? 'PCT';
  const keyValue = createMemoryKeyValue();
  if (opts.kept) keyValue.set('remote-config.current', opts.kept);
  if (opts.prefs) keyValue.set('notifications.prefs', opts.prefs);
  const services = createMemoryServices({ type, keyValue, appInfo: createMemoryAppInfo({ version: opts.version ?? '1.2.0' }) });
  services.localDb.seed(`patients/${UID}`, syntheticProfile(type));
  if (opts.config) services.localDb.seed('app-config/current', opts.config);
  for (const [id, c] of Object.entries(opts.corrections ?? {})) services.localDb.seed(`corrections/${id}`, c);
  await renderRouter(
    {
      _layout: function Layout() {
        return (
          <ServicesProvider services={services}>
            <RootNavigator />
          </ServicesProvider>
        );
      },
      index: Index,
      '(app)/_layout': AppTabs,
      '(app)/home': function Home() {
        return <Text>Pantalla de inicio</Text>;
      },
      'update-required': UpdateRequiredRoute,
    },
    { initialUrl: '/' },
  );
  await act(async () => {});
  return services;
}

describe('isUpdateRequired', () => {
  it.each([
    ['1.2.0', '1.3.0', true],
    ['1.2.0', '1.2.0', false],
    ['1.10.0', '1.9.0', false],
    ['1.2', '1.2.1', true],
    ['2.0.0', '1.9.9', false],
    ['1.2.0', null, false],
    ['1.2.0', 'la nueva', false],
  ])('%s with a minimum of %s → %s', (installed, min, required) => expect(isUpdateRequired(installed, min)).toBe(required));
});

describe('the minimum version', () => {
  const MIN = { minVersion: '1.3.0', reason: 'la guía de la hemina tenía un error', installUrl: 'https://example.com/app' };

  it('an old version only sees «Actualiza la app», and cannot go on', async () => {
    const services = await open({ config: MIN });
    expect(screen.getByText('Actualiza la app')).toBeTruthy();
    expect(screen.getByText('Corregimos: la guía de la hemina tenía un error')).toBeTruthy();
    await act(async () => router.navigate('/home'));
    expect(screen.queryByText('Pantalla de inicio')).toBeNull();
    await act(async () => fireEvent.press(screen.getByRole('button', { name: 'Actualizar' })));
    expect((services.browser as unknown as { opened: string[] }).opened).toEqual(['https://example.com/app']);
  });

  it('without connection it uses the copy kept on the phone', async () => {
    await open({ kept: MIN });
    expect(screen.getByText('Actualiza la app')).toBeTruthy();
  });

  it.each([
    ['up to date', { ...MIN, minVersion: '1.2.0' }],
    ['without a configuration, or one that cannot be read', undefined],
  ])('%s: it opens as always', async (_name, config) => {
    await open({ config });
    expect(screen.getByText('Pantalla de inicio')).toBeTruthy();
  });
});

describe('the correction notice', () => {
  const CORRECTION = { types: ['PCT'], title: 'Ayuno', whatChanged: 'el texto sobre el ayuno ahora cita la fuente correcta.', correctedAt: '2026-12-10', contentVersion: '2' };
  const OFF = { treatments: false, stillTaking: false, daily: false, dailyTime: '20:00', events: false };

  it('with every notice off, once per phone', async () => {
    const services = await open({ corrections: { c1: CORRECTION }, prefs: OFF });
    expect(screen.getByText('Corregimos información de tu porfiria')).toBeTruthy();
    expect(screen.getByText('Qué cambió: el texto sobre el ayuno ahora cita la fuente correcta.')).toBeTruthy();
    expect(screen.getByText('10 de diciembre de 2026')).toBeTruthy();
    await act(async () => fireEvent.press(screen.getByRole('button', { name: 'Entendido' })));
    expect(screen.queryByText('Corregimos información de tu porfiria')).toBeNull();
    expect(services.keyValue.get('corrections.seen')).toEqual(['c1']);
  });

  it('for the family too, and never for another type', async () => {
    await open({ type: 'EPP', corrections: { c1: { ...CORRECTION, types: ['AIP'] } } });
    expect(screen.queryByText('Corregimos información de tu porfiria')).toBeNull();
    await open({ type: 'EPP', corrections: { c1: { ...CORRECTION, types: ['cutaneous'] } } });
    expect(screen.getByText('Corregimos información de tu porfiria')).toBeTruthy();
  });
});
