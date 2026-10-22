import { collection, deleteDoc, doc, onSnapshot, setDoc, type Firestore } from '@react-native-firebase/firestore';
import type { DailyEntry, LocalDate } from '@/domain/log/daily-entry';
import type { DayRepository } from './day-repository';

export function createFirestoreDayRepository(db: Firestore, uid: string): DayRepository {
  const daysRef = () => collection(db, 'patients', uid, 'days');
  const dayRef = (date: LocalDate) => doc(db, 'patients', uid, 'days', date);

  return {
    observeDay(date, listener) {
      // The cache answers first, online or not; the server confirmation comes later.
      return onSnapshot(dayRef(date), { includeMetadataChanges: true }, (snap) =>
        listener(snap.exists() ? (snap.data() as DailyEntry) : null, { pendingUpload: snap.metadata.hasPendingWrites }),
      );
    },
    observeDays(listener) {
      return onSnapshot(daysRef(), (snap) => {
        const days = new Map<LocalDate, DailyEntry>();
        snap.forEach((d) => {
          days.set(d.id, d.data() as DailyEntry);
        });
        listener(days);
      });
    },
    saveDay(day) {
      // The date is the id: saving the same day twice leaves one day (ADR-001).
      void setDoc(dayRef(day.entryDate), day); // no await: the SDK uploads when the network comes back
    },
    clearDay(date) {
      void deleteDoc(dayRef(date));
    },
  };
}
