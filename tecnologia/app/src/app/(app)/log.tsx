import { TodayDoses } from '@/features/care';
import { LogScreen } from '@/features/daily-log';
import { WidgetRewardInvite } from '@/features/widget';

// Route only: the «Registro» tab opens on today; the day is chosen inside the screen. The doses of that day come
// from «Cuidados» (spec daily-log, «Tomas de hoy en el registro»), and the first day's sheet invites to the widget.
export default function LogRoute() {
  return <LogScreen doses={(date) => <TodayDoses date={date} />} firstDay={<WidgetRewardInvite />} />;
}
