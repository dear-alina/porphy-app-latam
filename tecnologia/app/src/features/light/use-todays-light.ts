import { useCallback, useEffect, useState } from 'react';
import { useProfile } from '@/features/access-profile';
import { useServices } from '@/platform/use-services';
import { isLightType, showsUvIndex, UV_LEVEL_LABEL, type LightReading, type UvLevel } from '@/shared/domain/light';
import {
  dayFraction,
  footText,
  heroLine,
  hourDetail,
  hourLevels,
  isTodays,
  levelRows,
  placeText,
  refreshWaitMinutes,
  SUN_NOTE,
  updatedText,
  waitText,
  type HourDetail,
  type HourLevel,
  type LevelRow,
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
  else if (result?.state.status === 'fresh') state = result.state; // «Actualizar» keeps today's reading in view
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

// The clock, read on every render and at least every 30 s, so «hace N min» and the wait of «Actualizar»
// move on their own.
function useNow(clock: { now: () => number }): number {
  const [, setTick] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setTick((n) => n + 1), 30_000);
    return () => clearInterval(timer);
  }, []);
  return clock.now();
}

export type LightScreenViewModel = {
  status: TodaysLight['status'];
  showsIndex: boolean;
  // «Hoy · cerca de Lima», or «Última lectura · cerca de Lima» when it could not be updated.
  place: string | null;
  main: { uvMax: number; level: UvLevel; levelText: string } | null;
  summary: string | null; // the high stretch and the peak, or the old reading's time
  sunNote: string | null;
  visibleLightNote: string | null; // EPP and XLP
  foot: string | null; // «Fuente: Open-Meteo · actualizado hace 18 min»
  // The refresh icon: `waiting` until 15 minutes passed; `wait` is shown after a tap before that.
  refresh: { waiting: boolean; wait: string | null } | null;
  hours: HourLevel[] | null; // the strip; null without today's reading or for EPP and XLP
  now: number; // where the «now» mark goes, from 0 to 1
  hour: number;
  detail: HourDetail | null;
  levelsOpen: boolean;
  levelRows: LevelRow[] | null;
  setHour: (hour: number) => void;
  previousHour: () => void;
  nextHour: () => void;
  openLevels: () => void;
  closeLevels: () => void;
  onRefresh: () => void;
  retry: () => void;
  activate: () => Promise<void>;
};

// The «Luz del día» screen: what to show for each state and type. EPP and XLP never get a number, a level,
// the strip or the levels of today. Nothing ever says an hour is safe.
export function useTodaysLightScreen(): LightScreenViewModel {
  const { clock } = useServices();
  const { state, showsIndex, retry, activate } = useTodaysLight();
  const nowMs = useNow(clock);
  const now = new Date(nowMs);
  const nowHour = now.getHours();
  const [hour, setHourState] = useState(nowHour); // starts at the current hour
  const [levelsOpen, setLevelsOpen] = useState(false);
  const [askedEarly, setAskedEarly] = useState(false); // tapped «Actualizar» before its time

  const reading = state.status === 'fresh' || state.status === 'stale' ? state.reading : null;
  const today = state.status === 'fresh' && reading !== null;
  const wait = reading ? refreshWaitMinutes(reading.fetchedAt, nowMs) : 0;
  const setHour = (next: number) => setHourState(Math.min(23, Math.max(0, Math.round(next))));

  const base: LightScreenViewModel = {
    status: state.status,
    showsIndex,
    place: null,
    main: null,
    summary: null,
    sunNote: null,
    visibleLightNote: null,
    foot: null,
    refresh: null,
    hours: null,
    now: dayFraction(now),
    hour,
    detail: null,
    levelsOpen: false,
    levelRows: null,
    setHour,
    previousHour: () => setHourState((h) => Math.max(0, h - 1)),
    nextHour: () => setHourState((h) => Math.min(23, h + 1)),
    openLevels: () => setLevelsOpen(true),
    closeLevels: () => setLevelsOpen(false),
    // Asks for the light again, without the saved reading, once 15 minutes passed since the data;
    // before that, only says how long is left.
    onRefresh: () => {
      if (!today) return;
      if (wait > 0) return setAskedEarly(true);
      setAskedEarly(false);
      retry();
    },
    retry,
    activate,
  };
  if (!reading || (state.status !== 'fresh' && state.status !== 'stale')) return base;

  const place = `${today ? 'Hoy' : 'Última lectura'} · ${placeText(state.place)}`;
  const main = showsIndex ? { uvMax: reading.uvMax, level: reading.level, levelText: UV_LEVEL_LABEL[reading.level] } : null;
  const visibleLightNote = showsIndex ? null : 'Ningún pronóstico mide la luz visible que afecta en la EPP y la XLP, así que aquí no le ponemos un nivel.';

  if (!today) {
    return {
      ...base,
      place,
      main,
      visibleLightNote,
      sunNote: showsIndex ? SUN_NOTE : null,
      foot: 'Fuente: Open-Meteo',
      summary: `Sin conexión. ${updatedText(reading.fetchedAt, now)} · puede haber cambiado.`,
    };
  }
  const detail = showsIndex ? hourDetail(reading, hour, nowHour) : null;
  return {
    ...base,
    place,
    main,
    visibleLightNote,
    summary: showsIndex ? heroLine(reading) : null,
    sunNote: showsIndex ? SUN_NOTE : null,
    foot: footText(reading.fetchedAt, now),
    refresh: showsIndex ? { waiting: wait > 0, wait: askedEarly && wait > 0 ? waitText(wait) : null } : null,
    hours: showsIndex ? hourLevels(reading.hourly) : null,
    detail,
    levelsOpen: showsIndex && levelsOpen,
    levelRows: showsIndex ? levelRows(reading, hourDetail(reading, nowHour, nowHour).level) : null,
  };
}
