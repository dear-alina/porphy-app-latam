import type { LocalDb, Unsubscribe } from './local-db';

// The documents that are not the person's: what the team publishes (the configuration and the corrections) and what
// the person chooses to send (a sign-up, an opinion). They go apart from the phone's document store because that one
// has its network off until the copy in the cloud is authorized (EQ-02), and these must work for everybody without
// letting a single document of the person out.
export type Delivery = 'sent' | 'waiting' | 'rejected'; // waiting: there is no connection, and it goes by itself later

export type TeamDb = Pick<LocalDb, 'observeDoc' | 'observeCollection'> & {
  // Creates a document once. What waits stays on the phone and is sent when the connection comes back.
  create(path: string, data: Readonly<Record<string, unknown>>): Promise<Delivery>;
  isWaiting(path: string): boolean;
  subscribe(listener: () => void): Unsubscribe; // something waiting was sent, or began to wait
};
