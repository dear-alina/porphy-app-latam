// The phone's approximate location, only to ask for the light of the person's zone (RF-24, ADR-005).
// The adapter rounds to a 0.1° cell (about 10 km) on the phone: the exact position never leaves this contract.
// `denied`: no permission; `off`: the phone's location is turned off or could not be read.
export type ApproximateCell =
  | { status: 'ok'; lat: number; lon: number; place: string | null }
  | { status: 'denied' }
  | { status: 'off' };

export type PermissionOutcome = 'granted' | 'denied';

export type Location = {
  // Never asks: without permission it answers `denied`.
  approximateCell(): Promise<ApproximateCell>;
  // Shows the system prompt, for approximate location only.
  requestPermission(): Promise<PermissionOutcome>;
};
