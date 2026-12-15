import type { LocalDb, Unsubscribe } from '@/platform/local-db';
import type { LogAlert } from './log-alert';

// The notices about the log, in patients/{uid}/alerts/{id}: they travel with the account (decision 8).
export function createLogAlertStore(db: LocalDb, uid: string, now: () => number) {
  const alerts = `patients/${uid}/alerts`;
  const write = (a: LogAlert): void => void db.set(`${alerts}/${a.id}`, a).server;
  return {
    observe(listener: (list: readonly LogAlert[]) => void, onError: (error: Error) => void): Unsubscribe {
      return db.observeCollection<LogAlert>(alerts, (docs) => listener([...docs.values()].sort((a, b) => a.createdAt - b.createdAt)), onError);
    },
    add(input: Pick<LogAlert, 'fieldCode' | 'label' | 'value' | 'days'>): void {
      const createdAt = now();
      write({ id: `alert-${createdAt}`, ...input, on: true, notifiedOn: null, createdAt });
    },
    turn: (a: LogAlert, on: boolean) => write({ ...a, on }),
    notified: (a: LogAlert, date: string) => write({ ...a, notifiedOn: date }),
    remove: (a: LogAlert): void => void db.remove(`${alerts}/${a.id}`).server,
  };
}
