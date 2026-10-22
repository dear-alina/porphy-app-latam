import type { LogField, PorphyriaType } from '@/domain/log/log-layout';

// Synthetic content, shaped like the signed package. Never real clinical text (RNF-10).
const ACUTE: readonly LogField[] = [
  { code: 'abdominal-pain', label: 'Dolor abdominal', kind: 'scale', isPain: true },
  { code: 'fatigue', label: 'Cansancio', kind: 'scale' },
  { code: 'nausea', label: 'Náuseas', kind: 'yes-no' },
];

const CUTANEOUS: readonly LogField[] = [
  { code: 'skin-pain', label: 'Dolor en la piel', kind: 'scale', isPain: true },
  { code: 'light-hours', label: 'Horas al sol', kind: 'scale' },
  { code: 'notes', label: 'Notas', kind: 'text' },
];

export const SYNTHETIC_FIELDS: Record<PorphyriaType, readonly LogField[]> = {
  AIP: ACUTE,
  VP: ACUTE,
  HCP: ACUTE,
  ADP: ACUTE,
  'hepatic-general': ACUTE,
  PCT: CUTANEOUS,
  CEP: CUTANEOUS,
  HEP: CUTANEOUS,
  EPP: CUTANEOUS,
  XLP: CUTANEOUS,
  'cutaneous-general': CUTANEOUS,
};

export const ALL_TYPES = Object.keys(SYNTHETIC_FIELDS) as PorphyriaType[];
