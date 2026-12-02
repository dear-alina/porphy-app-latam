// Who is signed in on this phone. Identity Platform is not wired yet (ADR-006).
export type Session = {
  uid(): string;
  deviceId(): string;
};

export function createSyntheticSession(uid = 'synthetic-patient-01', deviceId = 'synthetic-device-01'): Session {
  return { uid: () => uid, deviceId: () => deviceId };
}
