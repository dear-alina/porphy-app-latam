import { Platform } from 'react-native';
import type { Unsubscribe } from './local-db';

// The phones with a session on the account (RF-08), in patients/{uid}/devices/{deviceId}. The phone writes its
// name and when it was last active; only our server writes `closedAt` when the session is closed from another
// phone, and the rules reject any other change to a closed phone.
export type Device = {
  id: string;
  name: string;
  lastActiveAt: number | null; // ms
  closed: boolean;
  isThisPhone: boolean;
};

export type Devices = {
  // Saves this phone's name and lastActiveAt, at most once an hour (the same name within the hour is skipped).
  register(name: string): void;
  observeAll(listener: (devices: Device[]) => void, onError: (error: Error) => void): Unsubscribe;
  // Calls `onClosed` once if this phone's session was closed from another phone.
  observeOwnClosed(onClosed: () => void): Unsubscribe;
};

export const DEVICE_REGISTERED_KEY = 'devices.registered';
export const REGISTER_EVERY_MS = 60 * 60 * 1000;

type Registered = { name: string; at: number };

// Whether register must write: never registered, another name, or more than an hour since the last time.
export function shouldRegister(last: Registered | null, name: string, now: number): boolean {
  return !last || last.name !== name || now - last.at >= REGISTER_EVERY_MS;
}

// The phone's name without a new dependency: brand and model on Android («motorola moto g54»).
export function currentDeviceName(): string {
  const constants = Platform.constants as { Brand?: string; Model?: string };
  const name = [constants.Brand, constants.Model].filter(Boolean).join(' ').trim();
  return name || (Platform.OS === 'ios' ? 'iPhone' : 'Celular');
}

// This phone first, then the most recently active.
export function sortDevices(devices: Device[]): Device[] {
  return [...devices].sort(
    (a, b) => Number(b.isThisPhone) - Number(a.isThisPhone) || (b.lastActiveAt ?? 0) - (a.lastActiveAt ?? 0),
  );
}
