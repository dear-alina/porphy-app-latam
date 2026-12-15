import { isLightType, showsUvIndex } from '@/shared/domain/light';
import type { PorphyriaType } from '@/shared/domain/profile';

// The one useful fact of the «Hoy» card, by family (RF-12, spec home «Saludo y tarjeta «Hoy»»). No advice and no
// safety verdict.
// - light with an index: today's UV with where and when it was read, or «Luz de hoy» without a reading;
// - EPP and XLP: «Luz de hoy», never a number or a level;
// - VP and HCP: the UV; with a low level today and a treatment with a reminder, the treatment;
// - AIP, ADP and the hepatic family: the next treatment, or «Añade un tratamiento».
export type UvFact = { readonly text: string; readonly detail: string; readonly low: boolean };
export type TreatmentFact = { readonly status: 'none' } | { readonly status: 'today' | 'next'; readonly text: string };
export type TodayFact = {
  readonly label: 'Hoy' | 'Próximo';
  readonly text: string;
  readonly detail: string | null;
  readonly opens: 'light' | 'care';
  readonly asksDose: boolean; // today's dose, with its button
};

const light = (text: string, detail: string | null): TodayFact => ({ label: 'Hoy', text, detail, opens: 'light', asksDose: false });

function treatment(t: TreatmentFact): TodayFact {
  if (t.status === 'today') return { label: 'Hoy', text: t.text, detail: null, opens: 'care', asksDose: true };
  return { label: 'Próximo', text: t.status === 'next' ? t.text : 'Añade un tratamiento', detail: null, opens: 'care', asksDose: false };
}

// `uv` is today's reading, null without one; `next` is null while the treatments are being read.
export function todayFact(type: PorphyriaType, uv: UvFact | null, next: TreatmentFact | null): TodayFact | null {
  if (!isLightType(type)) return next && treatment(next);
  if (!showsUvIndex(type) || !uv) return light('Luz de hoy', null);
  const acuteToo = type === 'VP' || type === 'HCP';
  if (acuteToo && uv.low && next && next.status !== 'none') return treatment(next);
  return light(uv.text, uv.detail);
}
