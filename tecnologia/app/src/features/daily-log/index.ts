// What other features and the routes may use from the daily log.
export { isLogged } from './daily-entry';
export { LogScreen } from './log-screen';
export { todayLocal } from './today';
export { useDailyLog, type DailyLogViewModel } from './use-daily-log';
export { useEraseRecords, type EraseChoice } from './use-erase-records';
export { useLoggedCount } from './use-logged-count';
export { CONDITION_COLORS, PORPHYRIA_DOT, conditionId, conditionName, dotOf, nextColor, type Condition, type ConditionColor } from './condition';
export { useConditions } from './use-conditions';
export { useLastHospitalStay } from './use-last-hospital-stay';
export { hasPhotoConsent, usePhotoBackup } from './use-photo-backup';
export { useLesions } from './use-lesions';
export { useLoggedDays } from './use-logged-days';
export { useOwnFields } from './use-own-fields';
export type { DailyEntry } from './daily-entry';
export { LESION_WORDS } from './lesion';
export type { Lesion } from './lesion';
