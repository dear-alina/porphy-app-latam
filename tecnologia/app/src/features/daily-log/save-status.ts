import type { DailyEntry } from './daily-entry';

export type SaveStatus = 'empty' | 'unsaved' | 'phone-only' | 'saved-on-phone' | 'uploaded' | 'rejected';

// Saved on the phone is not the same as accepted by the server (RNF-14). Without the copy in the cloud
// nothing will be uploaded, so the status never promises it (EQ-02).
export function saveStatus(
  saved: DailyEntry | null,
  draft: DailyEntry | null,
  pendingUpload: boolean,
  rejected: boolean,
  cloudEnabled: boolean,
): SaveStatus {
  if (rejected) return 'rejected';
  if (draft) return 'unsaved';
  if (!saved) return 'empty';
  if (!cloudEnabled) return 'phone-only';
  return pendingUpload ? 'saved-on-phone' : 'uploaded';
}
