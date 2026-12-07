import { LogScreen, todayLocal } from '@/features/daily-log';

// Route only: the «Registro» tab mounts today's log.
export default function LogRoute() {
  return <LogScreen date={todayLocal()} />;
}
