import { useMemo } from 'react';
import { useServices } from '@/platform/use-services';
import { addDays } from '@/shared/domain/date-label';
import type { PorphyriaType } from '@/shared/domain/profile';
import { withValue } from './daily-entry';
import { createDayStore } from './day-store';
import { createDraftStore } from './draft-store';
import { createLesionStore } from './lesion-store';
import { createOwnFieldStore } from './own-field-store';
import { WEEK_PAGES } from './calendar';
import { todayLocal } from './today';

export type EraseChoice = 'keep' | 'previous-type' | 'all';

// What happens to what was logged when the type changes from Perfil (spec home, «Cambiar el tipo desde
// Perfil»): nothing; the values of the previous type's fields that the new type does not have; or every day,
// every lesion and its photos, and her own symptoms and feelings. Other conditions and the profile always stay.
export function useEraseRecords() {
  const { localDb, keyValue, session, clock, content, camera } = useServices();
  const uid = session.uid();
  const days = useMemo(() => createDayStore(localDb, keyValue, uid, session.deviceId(), clock.now), [localDb, keyValue, uid, session, clock]);
  const lesions = useMemo(() => createLesionStore(localDb, uid, clock.now), [localDb, uid, clock]);
  const drafts = useMemo(() => createDraftStore(keyValue), [keyValue]);
  const ownFields = useMemo(() => createOwnFieldStore(localDb, uid, clock.now), [localDb, uid, clock]);

  // Drafts are kept per date; the log reaches a year back (the strip's pages), so those are the dates.
  const draftDates = () => {
    const today = todayLocal(new Date(clock.now()));
    return Array.from({ length: WEEK_PAGES * 7 }, (_, i) => addDays(today, -i));
  };

  return async (choice: EraseChoice, from: PorphyriaType, to: PorphyriaType): Promise<void> => {
    if (choice === 'keep') return;
    if (choice === 'previous-type') {
      const codesOf = (type: PorphyriaType) => {
        const log = content.logFor(type);
        return [...(log.light ?? []), ...log.skin, ...log.symptoms, ...log.mood].map((f) => f.code);
      };
      const keep = new Set(codesOf(to));
      const codes = codesOf(from).filter((c) => !keep.has(c));
      await days.removeValuesEverywhere(codes);
      for (const date of draftDates()) {
        let draft = drafts.load(date);
        if (!draft) continue;
        for (const code of codes) if (code in draft.values) draft = withValue(draft, code, null, false);
        drafts.save(date, draft);
      }
      return;
    }
    await days.removeAll();
    for (const date of draftDates()) drafts.clear(date);
    const gone = await lesions.removeAll();
    for (const lesion of gone) for (const photo of lesion.photos) camera.files.remove(photo.id);
    await ownFields.removeSymptomsAndFeelings();
  };
}
