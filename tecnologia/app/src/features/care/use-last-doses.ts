import { lastTaken } from './schedule';
import { byStatus } from './treatment';
import { useTreatments } from './use-treatments';

// The last «Sí» of every active treatment, for the emergency card: {treatment, last: null} when there is none yet.
// «Continuo» has no doses, so it is not here.
export function useLastDoses() {
  const { treatments, doses } = useTreatments();
  return byStatus(treatments ?? [])
    .filter((t) => t.status === 'active' && t.schedule.mode !== 'ongoing')
    .map((t) => {
      const last = lastTaken(doses.get(t.id) ?? []);
      return { treatment: t.name, last: last && { date: last.date, time: last.time } };
    });
}
