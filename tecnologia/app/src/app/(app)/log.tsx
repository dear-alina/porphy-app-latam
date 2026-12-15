import { TodayDoses } from '@/features/care';
import { LogScreen } from '@/features/daily-log';

// Route only: the «Registro» tab opens on today; the day is chosen inside the screen. The doses of that day come
// from «Cuidados» (spec daily-log, «Tomas de hoy en el registro»).
export default function LogRoute() {
  return <LogScreen doses={(date) => <TodayDoses date={date} />} />;
}
