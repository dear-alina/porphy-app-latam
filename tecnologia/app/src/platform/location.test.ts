import * as ExpoLocation from 'expo-location';
import { createExpoLocation } from './location.expo';

jest.mock('expo-location', () => ({
  Accuracy: { Lowest: 1 },
  getForegroundPermissionsAsync: jest.fn(),
  requestForegroundPermissionsAsync: jest.fn(),
  hasServicesEnabledAsync: jest.fn(async () => true),
  getLastKnownPositionAsync: jest.fn(async () => null),
  getCurrentPositionAsync: jest.fn(async () => ({ coords: { latitude: -12.1219, longitude: -77.0298 } })),
  reverseGeocodeAsync: jest.fn(async () => [{ city: 'Lima', subregion: 'Lima', region: 'Lima' }]),
}));

const mocked = ExpoLocation as jest.Mocked<typeof ExpoLocation>;

describe('Expo location adapter', () => {
  beforeEach(() => jest.clearAllMocks());

  it('rounds to the 10 km cell on the phone and looks up the city on the cell, never the exact point', async () => {
    mocked.getForegroundPermissionsAsync.mockResolvedValue({ granted: true } as never);
    const cell = await createExpoLocation().approximateCell();

    expect(cell).toEqual({ status: 'ok', lat: -12.1, lon: -77, place: 'Lima' });
    expect(mocked.getCurrentPositionAsync).toHaveBeenCalledWith({ accuracy: ExpoLocation.Accuracy.Lowest });
    expect(mocked.reverseGeocodeAsync).toHaveBeenCalledWith({ latitude: -12.1, longitude: -77 });
  });

  it('never asks for permission by itself', async () => {
    mocked.getForegroundPermissionsAsync.mockResolvedValue({ granted: false } as never);
    await expect(createExpoLocation().approximateCell()).resolves.toEqual({ status: 'denied' });
    expect(mocked.requestForegroundPermissionsAsync).not.toHaveBeenCalled();
  });

  it('without the geocoder the place is unknown', async () => {
    mocked.getForegroundPermissionsAsync.mockResolvedValue({ granted: true } as never);
    mocked.reverseGeocodeAsync.mockRejectedValueOnce(new Error('no network'));
    await expect(createExpoLocation().approximateCell()).resolves.toMatchObject({ status: 'ok', place: null });
  });
});
