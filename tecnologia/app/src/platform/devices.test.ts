import { REGISTER_EVERY_MS, shouldRegister, sortDevices } from './devices';
import { createMemoryDevices } from './devices.memory';

const HOUR = REGISTER_EVERY_MS;

function setup(start = 1_000_000) {
  let now = start;
  const devices = createMemoryDevices({ deviceId: 'a', clock: { now: () => now } });
  return { devices, advance: (ms: number) => (now += ms) };
}

describe('shouldRegister', () => {
  it('writes the first time, with another name or after an hour', () => {
    expect(shouldRegister(null, 'Pixel', 0)).toBe(true);
    expect(shouldRegister({ name: 'Pixel', at: 0 }, 'Pixel', HOUR - 1)).toBe(false);
    expect(shouldRegister({ name: 'Pixel', at: 0 }, 'Moto', 10)).toBe(true);
    expect(shouldRegister({ name: 'Pixel', at: 0 }, 'Pixel', HOUR)).toBe(true);
  });
});

describe('memory devices', () => {
  it('registers this phone at most once an hour', () => {
    const { devices, advance } = setup();
    devices.register('Pixel 8');
    advance(10 * 60 * 1000);
    devices.register('Pixel 8');
    expect(devices.writes).toBe(1);
    advance(HOUR);
    devices.register('Pixel 8');
    expect(devices.writes).toBe(2);
  });

  it('lists this phone first, then the most recently active', () => {
    const { devices } = setup();
    devices.seed({ id: 'b', name: 'Moto G', lastActiveAt: 5 });
    devices.seed({ id: 'c', name: 'Galaxy', lastActiveAt: 9 });
    devices.register('Pixel 8');
    const seen: string[][] = [];
    devices.observeAll((list) => seen.push(list.map((d) => d.id)), () => {});
    expect(seen.at(-1)).toEqual(['a', 'c', 'b']);
  });

  it('tells this phone once when it is closed from another one', () => {
    const { devices } = setup();
    devices.register('Pixel 8');
    const onClosed = jest.fn();
    devices.observeOwnClosed(onClosed);
    expect(onClosed).not.toHaveBeenCalled();
    devices.close('a');
    devices.close('a');
    expect(onClosed).toHaveBeenCalledTimes(1);
  });

  it('a closed phone does not register again', () => {
    const { devices, advance } = setup();
    devices.register('Pixel 8');
    devices.close('a');
    advance(HOUR);
    devices.register('Pixel 8');
    expect(devices.writes).toBe(1);
  });
});

describe('sortDevices', () => {
  it('puts the phones without activity last', () => {
    const list = sortDevices([
      { id: 'x', name: 'X', lastActiveAt: null, closed: false, isThisPhone: false },
      { id: 'y', name: 'Y', lastActiveAt: 3, closed: false, isThisPhone: false },
    ]);
    expect(list.map((d) => d.id)).toEqual(['y', 'x']);
  });
});
