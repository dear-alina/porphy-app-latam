import { useEffect, useRef, useState } from 'react';
import { doseText, KIND_LABEL, ROUTE_LABEL, scheduleText, STATUS_LABEL, useTreatments } from '@/features/care';
import { LESION_WORDS, todayLocal, useConditions, useLesions, useLoggedDays, useOwnFields } from '@/features/daily-log';
import { useServices } from '@/platform/use-services';
import { ALL_PROFILES } from '@/shared/domain/profile';
import { buildExport } from './build';
import { createZip } from './zip';

type Stage = { readonly kind: 'idle' } | { readonly kind: 'building'; readonly done: number; readonly total: number };

// «Llevarme mi registro» (RF-28): the file is made here, without network, and leaves only through the phone's own
// share sheet. It is cleared from the cache when the person leaves the screen or makes another.
export function useRecordExport() {
  const { content, clock, camera, documents } = useServices();
  const days = useLoggedDays();
  const { fields: ownFields } = useOwnFields();
  const { conditions } = useConditions();
  const { lesions } = useLesions();
  const { treatments, doses } = useTreatments();
  const [stage, setStage] = useState<Stage>({ kind: 'idle' });
  const [error, setError] = useState<string | null>(null);
  const job = useRef(0); // the file being made; another number cancels it
  const made = useRef<string | null>(null);

  const clear = async () => {
    const uri = made.current;
    made.current = null;
    if (uri) await documents.remove(uri);
  };
  const clearRef = useRef(clear);
  useEffect(() => {
    clearRef.current = clear;
  });
  useEffect(
    () => () => {
      job.current += 1;
      void clearRef.current();
    },
    [],
  );

  const ready = days !== null && ownFields !== null && conditions !== null && lesions !== null && treatments !== null;
  const create = async () => {
    if (!days || !ownFields || !conditions || !lesions || !treatments) return;
    const mine = ++job.current;
    const cancelled = () => job.current !== mine;
    setError(null);
    setStage({ kind: 'building', done: 0, total: 0 });
    try {
      await clear();
      const logs = ALL_PROFILES.map((type) => content.logFor(type));
      const kept = lesions.filter((l) => l.deletedAt === null);
      const createdOn = todayLocal(new Date(clock.now()));
      const files = buildExport({
        createdOn,
        days,
        fields: logs.flatMap((log) => [...(log.light ?? []), ...log.skin, ...log.symptoms, ...log.suggestions, ...log.mood]),
        ownFields,
        conditions,
        lesions: kept,
        lesionWords: [...LESION_WORDS.places, ...LESION_WORDS.compared, ...LESION_WORDS.durations, ...logs.flatMap((log) => [...(log.lesion?.signs ?? []), ...(log.lesion?.causes ?? [])])],
        photosHere: new Set(kept.flatMap((l) => l.photos.map((p) => p.id)).filter((id) => camera.files.uriOf(id) !== null)),
        treatments: treatments.map((t) => ({
          name: t.name,
          kind: KIND_LABEL[t.kind],
          status: STATUS_LABEL[t.status],
          dose: doseText(t.dose),
          route: t.route && ROUTE_LABEL[t.route],
          schedule: scheduleText(t.schedule),
          forCondition: t.forCondition,
          startedOn: t.startedOn,
          stoppedOn: t.stoppedOn,
          instructions: t.instructions,
          doses: doses.get(t.id) ?? [],
        })),
      });
      const zip = await createZip(files, {
        bytesOf: camera.files.bytesOf,
        onProgress: (done, total) => !cancelled() && setStage({ kind: 'building', done, total }),
        cancelled,
      });
      if (!zip || cancelled()) return;
      const uri = await documents.writeFile(`mi-registro-${createdOn}.zip`, zip);
      made.current = uri;
      if (cancelled()) return void (await clear());
      setStage({ kind: 'idle' });
      const outcome = await documents.share(uri, { mimeType: 'application/zip', title: 'Mi registro' });
      if (outcome === 'unavailable') setError('Este celular no puede compartir archivos.');
    } catch {
      if (cancelled()) return;
      setStage({ kind: 'idle' });
      setError('No se pudo crear el archivo. Prueba otra vez.');
    }
  };

  return {
    ready,
    building: stage.kind === 'building' ? { text: stage.total > 0 ? `Armando el archivo… fotos ${stage.done} de ${stage.total}` : 'Armando el archivo…', done: stage.done, total: stage.total } : null,
    error,
    cancel: () => {
      job.current += 1;
      setStage({ kind: 'idle' });
    },
    create,
  };
}
