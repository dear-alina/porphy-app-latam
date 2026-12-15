import { addDays } from '@/shared/domain/date-label';

// «Avísame si llevo 4 días con dolor abdominal 5 o más» (RF-42): what the person asked to watch, word for word. It
// says the streak and nothing about what it means.
export type LogAlert = {
  readonly id: string;
  readonly fieldCode: string;
  readonly label: string;
  readonly value: number; // 1 to 10, «o más»
  readonly days: number; // 2 to 14
  readonly on: boolean;
  readonly notifiedOn: string | null; // the day of the last notice: once per streak
  readonly createdAt: number;
};
export const VALUE_RANGE = { min: 1, max: 10 } as const;
export const DAYS_RANGE = { min: 2, max: 14 } as const;

type Day = { readonly entryDate: string; readonly values: Readonly<Record<string, number | boolean | string>> };

// «Dolor abdominal» → «dolor abdominal»; an acronym keeps its capitals.
const inner = (label: string) => (label.length > 1 && label[1] === label[1].toUpperCase() && /\p{L}/u.test(label[1]) ? label : label.charAt(0).toLowerCase() + label.slice(1));
export const alertTitle = (a: Pick<LogAlert, 'label' | 'value'>) => `${a.label} ${a.value}${a.value < VALUE_RANGE.max ? ' o más' : ''}`;
export const alertDays = (a: Pick<LogAlert, 'days'>) => `${a.days} días seguidos`;
export const alertSentence = (a: Pick<LogAlert, 'label' | 'value' | 'days'>) => `Avísame si llevo ${a.days} días con ${inner(alertTitle(a))}.`;

// The days in a row that reach the value, up to today, or up to yesterday while today has none.
function streakOf(alert: LogAlert, days: readonly Day[], today: string): { length: number; from: string } | null {
  const reached = new Set(days.filter((d) => typeof d.values[alert.fieldCode] === 'number' && (d.values[alert.fieldCode] as number) >= alert.value).map((d) => d.entryDate));
  const todayHasValue = days.some((d) => d.entryDate === today && d.values[alert.fieldCode] !== undefined);
  let date = todayHasValue ? today : addDays(today, -1);
  let length = 0;
  while (reached.has(date)) {
    length += 1;
    date = addDays(date, -1);
  }
  return length > 0 ? { length, from: addDays(date, 1) } : null;
}

// The notices due after saving a day.
export function dueAlerts(alerts: readonly LogAlert[], days: readonly Day[], today: string): readonly { alert: LogAlert; text: string }[] {
  return alerts.flatMap((alert) => {
    if (!alert.on) return [];
    const streak = streakOf(alert, days, today);
    if (!streak || streak.length < alert.days) return [];
    if (alert.notifiedOn !== null && alert.notifiedOn >= streak.from) return []; // already said in this streak
    return [{ alert, text: `Llevas ${streak.length} días con ${inner(alertTitle(alert))}.` }];
  });
}
