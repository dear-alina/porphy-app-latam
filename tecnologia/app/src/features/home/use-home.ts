import { useProfile, useProfileState } from '@/features/access-profile';
import { useFeature } from '@/features/app-update';
import { useHomeTreatment } from '@/features/care';
import { todayLocal, useConditions, useDailyLog, useLoggedCount } from '@/features/daily-log';
import { lightFact, useTodaysLight } from '@/features/light';
import { clockLabelOf } from '@/shared/domain/clock-time';
import { useServices } from '@/platform/use-services';
import { familyOfType } from '@/shared/domain/content';
import { todayLabel } from '@/shared/domain/date-label';
import { namedSymptoms } from '@/shared/domain/day-symptoms';
import { isLightType } from '@/shared/domain/light';
import { greeting } from './greeting';
import { crisisText, poseOf, sceneAt, stageOf } from './stage';
import { todayFact, type UvFact } from './today-fact';

export type { Pose, Scene, Stage, StageButton } from './stage';

// «9:12», the time of a reading on the phone's clock.
const clockTime = (iso: string) => {
  const at = new Date(iso);
  return clockLabelOf(at);
};

// The home screen (RF-12): the greeting, the emergency card's row, the «Hoy» card with its one fact and Porphy's
// stage, and the quick access of the type. Everything but the light comes from the phone, so it opens at once and
// without network (ADR-001). `dark`: the app's mode, which keeps the stage at night.
export function useHome(dark: boolean) {
  const { session, clock, content } = useServices();
  const { type } = useProfile();
  const profile = useProfileState(session.current()?.uid ?? null);
  const now = new Date(clock.now());
  const log = useDailyLog(todayLocal(now));
  const count = useLoggedCount();
  const { conditions } = useConditions();
  const { state: light } = useTodaysLight();
  const treatment = useHomeTreatment();
  const drugsOn = useFeature('drugs');
  const communityOn = useFeature('community');
  const givenNames = profile.status === 'ready' || profile.status === 'terms-outdated' ? profile.profile.givenNames : null;

  const uv: UvFact | null =
    light.status === 'fresh' ? { text: lightFact(light.reading), detail: [light.place, clockTime(light.reading.fetchedAt)].filter(Boolean).join(' · '), low: light.reading.level === 'low' } : null;
  const fact = todayFact(type, uv, treatment);

  const day = log.savedDay;
  const fields = content.logFor(type);
  const own = (log.ownFields ?? []).filter((f) => f.block !== 'mood');
  const today = {
    logged: log.logged,
    withoutSymptoms: day?.symptoms === 'none',
    symptoms: day ? namedSymptoms(day, [...fields.skin, ...fields.symptoms, ...fields.suggestions, ...own], conditions ?? []) : [],
    count,
    canUndo: log.canUndoNoSymptoms,
  };
  const scene = sceneAt(now, dark);

  return {
    greeting: greeting(now, givenNames),
    date: todayLabel(now),
    fact,
    dose: fact?.asksDose && treatment?.status === 'today' ? treatment.dose : null,
    crisis: crisisText(day, content.pain()),
    scene,
    pose: poseOf(scene, today),
    stage: stageOf(today),
    ready: log.loaded, // what is saved today is known, so the stage can tell when the day becomes logged
    logged: log.logged,
    noSymptoms: log.noSymptoms,
    undo: log.undoNoSymptoms,
    // Only what exists for the type and is on (spec home, «Accesos rápidos»).
    shortcuts: [
      ...(drugsOn && familyOfType(type) === 'hepatic'
        ? [{ id: 'drugs', icon: 'pill', tone: 'drug', title: 'Consultar un fármaco', subtitle: 'Busca en la Porphyria Drug List', href: '/drugs' } as const]
        : []),
      ...(isLightType(type) ? [{ id: 'light', icon: 'sun', tone: 'light', title: 'Luz del día', subtitle: 'La luz de hoy en tu zona', href: '/light' } as const] : []),
      ...(communityOn ? [{ id: 'community', icon: 'users', tone: 'community', title: 'Comunidad', subtitle: 'Eventos, especialistas y artículos', href: '/community' } as const] : []),
      { id: 'my-porphyria', icon: 'heart', tone: 'type', title: 'Mi porfiria', subtitle: 'Qué es y qué la desencadena', href: '/my-porphyria' } as const,
    ],
  };
}
