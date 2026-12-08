import { useProfile, useProfileState } from '@/features/access-profile';
import { todayLocal, useDailyLog, useLoggedCount } from '@/features/daily-log';
import { lightFact, useTodaysLight } from '@/features/light';
import { useServices } from '@/platform/use-services';
import { isLightType } from '@/shared/domain/light';
import { todayLabel } from '@/shared/domain/date-label';
import { greeting } from './greeting';
import { todayFact } from './today-fact';

// The home screen (RF-12): the greeting, the «Hoy» card with its one fact, Porphy with the total of days
// logged (never days without symptoms or a streak), the quick log and the quick access of the type.
// Everything but the light comes from the phone, so it opens at once and without network (ADR-001).
export function useHome() {
  const { session, clock } = useServices();
  const { type } = useProfile();
  const profile = useProfileState(session.current()?.uid ?? null);
  const now = new Date(clock.now());
  const log = useDailyLog(todayLocal(now));
  const count = useLoggedCount();
  const { state: light } = useTodaysLight();
  const givenNames = profile.status === 'ready' || profile.status === 'terms-outdated' ? profile.profile.givenNames : null;

  return {
    greeting: greeting(now, givenNames),
    date: todayLabel(now),
    fact: todayFact(type, light.status === 'fresh' ? lightFact(light.reading) : null),
    countText: count === null ? null : { number: String(count), unit: count === 1 ? 'día registrado' : 'días registrados' },
    loggedToday: log.logged,
    canUndo: log.canUndoNoSymptoms,
    noSymptoms: log.noSymptoms,
    undo: log.undoNoSymptoms,
    showsLight: isLightType(type),
  };
}
