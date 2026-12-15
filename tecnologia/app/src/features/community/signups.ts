// The events this phone signed up to (decision 10): the answer goes to UPA once and cannot be read back, so
// «Apuntado» and the reminder come from here. `uid`: another account on the same phone has its own.
export type EventSignup = { readonly uid: string; readonly eventId: string; readonly startsAt: string };
export const SIGNUPS_KEY = 'community.signups';
