// Porphy's stage on the home (spec home, «Porphy y el registro rápido»): the scene, the pose, what the bubble says
// and its buttons. Pure rules; the drawing is in porphy-stage.tsx.
export type Scene = 'day' | 'night';
export type Pose = 'point' | 'curious' | 'hug';

// Day from 6:00 to 17:59; night otherwise, or with the app in dark mode.
export function sceneAt(now: Date, dark: boolean): Scene {
  const hour = now.getHours();
  return !dark && hour >= 6 && hour < 18 ? 'day' : 'night';
}

export type TodayLog = { readonly logged: boolean; readonly withoutSymptoms: boolean; readonly symptoms: readonly string[]; readonly count: number | null; readonly canUndo: boolean };

// Happy by day before logging, curious at night or when there were symptoms, and a hug for a day without them.
export function poseOf(scene: Scene, log: Pick<TodayLog, 'logged' | 'withoutSymptoms'>): Pose {
  if (!log.logged) return scene === 'day' ? 'point' : 'curious';
  return log.withoutSymptoms ? 'hug' : 'curious';
}

export type StageButton = { readonly label: string; readonly action: 'log' | 'no-symptoms' | 'undo' };
export type Stage = {
  readonly title: string;
  readonly summary: string | null; // «Dolor abdominal 7, Cansancio» or «Sin síntomas»
  readonly count: string | null; // the days logged, only once today is: never days without symptoms nor a streak
  readonly main: StageButton;
  readonly quiet: StageButton | null;
};

export function stageOf(log: TodayLog): Stage {
  if (!log.logged) return { title: '¿Registramos tu día?', summary: null, count: null, main: { label: 'Registrar', action: 'log' }, quiet: { label: 'Sin síntomas', action: 'no-symptoms' } };
  return {
    title: 'Registrado hoy.',
    summary: log.withoutSymptoms ? 'Sin síntomas' : log.symptoms.length ? log.symptoms.join(', ') : null,
    count: log.count === null ? null : log.count === 1 ? '1 día registrado' : `${log.count} días registrados`,
    main: { label: log.withoutSymptoms ? 'Añadir síntomas' : 'Editar el registro de hoy', action: 'log' },
    quiet: log.canUndo ? { label: 'Deshacer', action: 'undo' } : null,
  };
}

type CrisisDay = { readonly erVisit: boolean; readonly hospitalStay: boolean; readonly values: Readonly<Record<string, number | boolean | string>> };

// Today's log says ER, hospital, or a pain of 6 to 10 (CU-04 4b, D76): the emergency card's row goes first.
export function crisisText(day: CrisisDay | null, painCodes: ReadonlySet<string>): string | null {
  if (!day) return null;
  if (day.hospitalStay) return 'Registraste hospital hoy.';
  if (day.erVisit) return 'Registraste emergencia hoy.';
  const pain = Math.max(0, ...Object.entries(day.values).flatMap(([code, value]) => (painCodes.has(code) && typeof value === 'number' ? [value] : [])));
  return pain >= 6 ? `Registraste dolor ${pain} de 10 hoy.` : null;
}
