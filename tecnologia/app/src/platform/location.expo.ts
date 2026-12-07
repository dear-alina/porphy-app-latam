import {
  Accuracy,
  getCurrentPositionAsync,
  getForegroundPermissionsAsync,
  getLastKnownPositionAsync,
  hasServicesEnabledAsync,
  requestForegroundPermissionsAsync,
  reverseGeocodeAsync,
} from 'expo-location';
import { roundToCell } from '@/shared/domain/light';
import type { ApproximateCell, Location } from './location';

// A position up to an hour old is good enough for a 10 km cell, and needs no GPS.
const MAX_AGE_MS = 60 * 60 * 1000;

// expo-location with the lowest accuracy. The APK asks only for ACCESS_COARSE_LOCATION (app.config.ts
// blocks ACCESS_FINE_LOCATION). The city is looked up on the rounded cell, never on the exact position.
export function createExpoLocation(): Location {
  return {
    async approximateCell(): Promise<ApproximateCell> {
      const permission = await getForegroundPermissionsAsync();
      if (!permission.granted) return { status: 'denied' };
      if (!(await hasServicesEnabledAsync())) return { status: 'off' };
      let position;
      try {
        position =
          (await getLastKnownPositionAsync({ maxAge: MAX_AGE_MS })) ?? (await getCurrentPositionAsync({ accuracy: Accuracy.Lowest }));
      } catch {
        return { status: 'off' };
      }
      const cell = roundToCell(position.coords.latitude, position.coords.longitude);
      let place: string | null = null;
      try {
        const [address] = await reverseGeocodeAsync({ latitude: cell.lat, longitude: cell.lon });
        place = address?.city ?? address?.subregion ?? address?.region ?? null;
      } catch {
        place = null; // without network or geocoder the screen says «Tu zona»
      }
      return { status: 'ok', lat: cell.lat, lon: cell.lon, place };
    },
    async requestPermission() {
      const response = await requestForegroundPermissionsAsync();
      return response.granted ? 'granted' : 'denied';
    },
  };
}
