import { isLightType, showsUvIndex } from '@/shared/domain/light';
import type { PorphyriaType } from '@/shared/domain/profile';

// The one useful fact of the «Hoy» card, by family (RF-12). No advice and no safety verdict.
// - light with an index: today's UV («Índice UV 7 · alto») when there is a reading of today, or «Luz de hoy»;
// - EPP and XLP: «Luz de hoy», never a number or a level;
// - AIP, ADP and the hepatic family: the log, without naming light or any treatment.
// `uvFact` is today's fact when there is a reading of today, null otherwise.
export type TodayFact = { text: string; opensLight: boolean };

export function todayFact(type: PorphyriaType, uvFact: string | null): TodayFact {
  if (!isLightType(type)) return { text: 'Tu registro está aquí cuando lo necesites.', opensLight: false };
  if (showsUvIndex(type) && uvFact) return { text: uvFact, opensLight: true };
  return { text: 'Luz de hoy', opensLight: true };
}
