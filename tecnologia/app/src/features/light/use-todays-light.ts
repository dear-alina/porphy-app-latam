import { useCallback, useEffect, useState } from 'react';
import { useProfile } from '@/features/access-profile';
import { useServices } from '@/platform/use-services';
import { isLightType, showsUvIndex, type LightReading } from '@/shared/domain/light';
import {
  dayFraction,
  hourLevels,
  isTodays,
  lastReadingText,
  lightTitle,
  peakText,
  placeText,
  updatedText,
  type HourLevel,
} from './light-level';

export const LAST_LIGHT_KEY = 'light.last';
// Within this time the last reading of today is reused, as the service's Cache-Control allows.
const REUSE_MS = 15 * 60 * 1000;

type Stored = { reading: LightReading; place: string | null };

// `hidden`: a type light does not affect; nothing asks for location or light.
export type TodaysLight =
  | { status: 'hidden' }
  | { status: 'needs-permission' }
  | { status: 'loading' }
  | { status: 'fresh'; reading: LightReading; place: string | null }
  | { status: 'stale'; reading: LightReading; place: string | null }
  | { status: 'unavailable' };

// Today's light for the person's zone: the approximate cell from Location, the reading from LightSource,
// and the last good reading in KeyValue for when there is no network. Never asks for permission by itself.
export function useTodaysLight() {
  const { location, light, keyValue, clock } = useServices();
  const { type } = useProfile();
  const applies = isLightType(type);
  const [attempt, setAttempt] = useState(0);
  // The answer of the last attempt; until it arrives, today's last reading or «loading».
  const [result, setResult] = useState<{ attempt: number; state: TodaysLight } | null>(null);

  useEffect(() => {
    if (!applies) return;
    let cancelled = false;
    const last = keyValue.get<Stored>(LAST_LIGHT_KEY);
    const fallback = (): TodaysLight => (last ? { status: 'stale', ...last } : { status: 'unavailable' });
    const settle = (state: TodaysLight) => {
      if (!cancelled) setResult({ attempt, state });
    };
    const now = clock.now();
    const recent = last && isTodays(last.reading, new Date(now)) && now - Date.parse(last.reading.fetchedAt) < REUSE_MS;
    if (recent && attempt === 0) return; // today's reading is still good: no query
    void (async () => {
      const cell = await location.approximateCell();
      if (cell.status === 'denied') return settle({ status: 'needs-permission' });
      if (cell.status === 'off') return settle(fallback());
      try {
        const reading = await light.today({ lat: cell.lat, lon: cell.lon });
        const stored: Stored = { reading, place: cell.place };
        if (!cancelled) keyValue.set(LAST_LIGHT_KEY, stored);
        settle(isTodays(reading, new Date(clock.now())) ? { status: 'fresh', ...stored } : { status: 'stale', ...stored });
      } catch {
        settle(fallback());
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [applies, attempt, location, light, keyValue, clock]);

  let state: TodaysLight;
  if (!applies) state = { status: 'hidden' };
  else if (result?.attempt === attempt) state = result.state;
  else {
    const last = attempt === 0 ? keyValue.get<Stored>(LAST_LIGHT_KEY) : null;
    state = last && isTodays(last.reading, new Date(clock.now())) ? { status: 'fresh', ...last } : { status: 'loading' };
  }

  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  const activate = useCallback(async () => {
    if ((await location.requestPermission()) === 'granted') retry();
  }, [location, retry]);

  return { state, showsIndex: showsUvIndex(type), retry, activate };
}

export type LightScreenViewModel = {
  status: TodaysLight['status'];
  showsIndex: boolean;
  title: string;
  peak: { text: string; level: LightReading['level'] } | null;
  place: string | null;
  hours: HourLevel[] | null;
  now: number;
  notes: string[];
  updated: string | null;
  stale: string | null;
  retry: () => void;
  activate: () => Promise<void>;
};

// The «Luz del día» screen: what to show for each state and type. EPP and XLP never get a number or a level.
export function useTodaysLightScreen(): LightScreenViewModel {
  const { clock } = useServices();
  const { state, showsIndex, retry, activate } = useTodaysLight();
  const now = new Date(clock.now());
  const base = { status: state.status, showsIndex, peak: null, place: null, hours: null, now: dayFraction(now), notes: [], updated: null, stale: null, retry, activate };

  if (state.status === 'fresh') {
    const { reading } = state;
    if (!showsIndex) {
      return {
        ...base,
        title: 'Luz de hoy',
        place: placeText(state.place),
        notes: ['Ningún pronóstico mide la luz visible que afecta en la EPP y la XLP, así que aquí no le ponemos un nivel.'],
        updated: updatedText(reading.fetchedAt, now),
      };
    }
    const low = reading.level === 'low';
    return {
      ...base,
      title: lightTitle(reading),
      peak: { text: peakText(reading), level: reading.peak.level },
      place: placeText(state.place),
      hours: hourLevels(reading.hourly),
      notes: [low ? 'Un índice UV bajo no es lo mismo que no reaccionar. Pronóstico de Open-Meteo.' : 'Pronóstico de Open-Meteo.'],
      updated: updatedText(reading.fetchedAt, now),
    };
  }
  if (state.status === 'stale') {
    const last = showsIndex ? `Sin conexión. Última lectura: ${lastReadingText(state.reading)}.` : 'Sin conexión.';
    return {
      ...base,
      title: 'Luz sin actualizar hoy',
      place: placeText(state.place),
      stale: last,
      updated: `${updatedText(state.reading.fetchedAt, now)} · puede haber cambiado`,
    };
  }
  return { ...base, title: 'Luz de hoy' };
}
