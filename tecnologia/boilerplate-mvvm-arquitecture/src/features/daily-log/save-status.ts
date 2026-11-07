import type { DailyEntry } from './daily-entry';

export type SaveStatus = 'empty' | 'unsaved' | 'saved-on-phone' | 'uploaded' | 'rejected';

// Saved on the phone is not the same as accepted by the server (RNF-14).
export function saveStatus(saved: DailyEntry | null, draft: DailyEntry | null, pendingUpload: boolean, rejected: boolean): SaveStatus {
  if (rejected) return 'rejected';
  if (draft) return 'unsaved';
  if (!saved) return 'empty';
  return pendingUpload ? 'saved-on-phone' : 'uploaded';
}
