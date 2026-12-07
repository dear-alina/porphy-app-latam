import type { Porphyria } from '@/shared/domain/profile';

// The names of the glossary (docs/00-contexto/02-glosario.md), as onboarding shows them.
const NAMES = {
  AIP: 'Porfiria aguda intermitente',
  VP: 'Porfiria variegata',
  HCP: 'Coproporfiria hereditaria',
  ADP: 'Porfiria por déficit de ALA deshidratasa',
  PCT: 'Porfiria cutánea tarda',
  CEP: 'Porfiria eritropoyética congénita',
  HEP: 'Porfiria hepatoeritropoyética',
  EPP: 'Protoporfiria eritropoyética',
  XLP: 'Protoporfiria ligada al cromosoma X',
} as const;

// «PCT · Porfiria cutánea tarda», or the family without a diagnosis.
export function typeLabel(porphyria: Porphyria): string {
  if (porphyria.diagnosed) return `${porphyria.type} · ${NAMES[porphyria.type]}`;
  return porphyria.family === 'cutaneous' ? 'Porfiria cutánea, sin diagnóstico' : 'Porfiria aguda (hepática), sin diagnóstico';
}
