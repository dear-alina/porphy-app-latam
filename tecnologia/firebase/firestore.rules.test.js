// Firestore rules against the emulator (spec firestore-rules, EQ-02): only the owner reads and writes
// their own data, and 100 % of what belongs to someone else is rejected.
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { assertFails, assertSucceeds, initializeTestEnvironment } = require('@firebase/rules-unit-testing');
const { deleteDoc, doc, getDoc, setDoc, setLogLevel } = require('firebase/firestore');

// The rejections are expected: the SDK would log each one as a warning.
setLogLevel('error');

const DATE = '2026-12-03';
const day = (overrides = {}) => ({
  entryDate: DATE,
  symptoms: 'some',
  values: { fatigue: 3 },
  mood: null,
  erVisit: false,
  hospitalStay: false,
  updatedAt: 1764763200000,
  deviceId: 'device-a',
  ...overrides,
});

let env;

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-porphyapp',
    firestore: { rules: readFileSync(join(__dirname, 'firestore.rules'), 'utf8') },
  });
});

afterAll(() => env.cleanup());

beforeEach(async () => {
  await env.clearFirestore();
  // Data of patient B, written bypassing the rules.
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await setDoc(doc(db, 'patients/B'), { country: 'PE' });
    await setDoc(doc(db, `patients/B/days/${DATE}`), day({ deviceId: 'device-b' }));
    await setDoc(doc(db, 'config/app'), { minVersion: 1 });
  });
});

const as = (uid) => env.authenticatedContext(uid).firestore();
const anonymous = () => env.unauthenticatedContext().firestore();

describe('the owner', () => {
  it('reads and writes their patient document', async () => {
    const db = as('A');
    await assertSucceeds(setDoc(doc(db, 'patients/A'), { country: 'PE' }));
    await assertSucceeds(getDoc(doc(db, 'patients/A')));
  });

  it('reads, writes and deletes their days', async () => {
    const db = as('A');
    await assertSucceeds(setDoc(doc(db, `patients/A/days/${DATE}`), day()));
    await assertSucceeds(getDoc(doc(db, `patients/A/days/${DATE}`)));
    await assertSucceeds(deleteDoc(doc(db, `patients/A/days/${DATE}`)));
  });
});

describe('someone else', () => {
  const db = () => as('A');

  it.each([
    ['patients/B'],
    [`patients/B/days/${DATE}`],
  ])('cannot read %s', async (path) => {
    await assertFails(getDoc(doc(db(), path)));
  });

  it.each([
    ['patients/B', { country: 'PE' }],
    [`patients/B/days/${DATE}`, day()],
  ])('cannot write %s', async (path, data) => {
    await assertFails(setDoc(doc(db(), path), data));
  });

  it('cannot delete a day of B', async () => {
    await assertFails(deleteDoc(doc(db(), `patients/B/days/${DATE}`)));
  });
});

describe('without a session', () => {
  it.each([['patients/A'], ['patients/B'], [`patients/B/days/${DATE}`], ['config/app']])('cannot read %s', async (path) => {
    await assertFails(getDoc(doc(anonymous(), path)));
  });

  it.each([
    ['patients/A', { country: 'PE' }],
    [`patients/A/days/${DATE}`, day()],
    ['config/app', { minVersion: 2 }],
  ])('cannot write %s', async (path, data) => {
    await assertFails(setDoc(doc(anonymous(), path), data));
  });
});

describe('outside patients', () => {
  it('any session is rejected', async () => {
    const db = as('A');
    await assertFails(getDoc(doc(db, 'config/app')));
    await assertFails(setDoc(doc(db, 'config/app'), { minVersion: 2 }));
    await assertFails(setDoc(doc(db, 'A/days'), day()));
  });
});

describe('minimal shape of a day', () => {
  const path = `patients/A/days/${DATE}`;

  it('rejects a date different from the id', async () => {
    await assertFails(setDoc(doc(as('A'), path), day({ entryDate: '2026-12-04' })));
  });

  it('rejects a day without updatedAt or deviceId, or with the wrong types', async () => {
    const { updatedAt, ...noUpdatedAt } = day();
    const { deviceId, ...noDeviceId } = day();
    await assertFails(setDoc(doc(as('A'), path), noUpdatedAt));
    await assertFails(setDoc(doc(as('A'), path), noDeviceId));
    await assertFails(setDoc(doc(as('A'), path), day({ updatedAt: 'ayer' })));
    await assertFails(setDoc(doc(as('A'), path), day({ deviceId: 7 })));
  });
});

describe('devices of the account', () => {
  const CLOSED_AT = 1765292400000;

  beforeEach(async () => {
    await env.withSecurityRulesDisabled(async (ctx) => {
      const db = ctx.firestore();
      await setDoc(doc(db, 'patients/A/devices/device-b'), { name: 'Moto G', lastActiveAt: 1, closedAt: CLOSED_AT });
      await setDoc(doc(db, 'patients/B/devices/device-x'), { name: 'Galaxy', lastActiveAt: 1 });
    });
  });

  it('the owner registers and updates their phone, and reads their phones', async () => {
    const db = as('A');
    await assertSucceeds(setDoc(doc(db, 'patients/A/devices/device-a'), { name: 'Pixel', lastActiveAt: 1 }));
    await assertSucceeds(setDoc(doc(db, 'patients/A/devices/device-a'), { name: 'Pixel', lastActiveAt: 2 }));
    await assertSucceeds(getDoc(doc(db, 'patients/A/devices/device-b')));
  });

  it('the app cannot write closedAt', async () => {
    await assertFails(
      setDoc(doc(as('A'), 'patients/A/devices/device-a'), { name: 'Pixel', lastActiveAt: 1, closedAt: 5 }),
    );
  });

  it('the lost phone is not reopened: writing without closedAt is rejected', async () => {
    await assertFails(setDoc(doc(as('A'), 'patients/A/devices/device-b'), { name: 'Moto G', lastActiveAt: 2 }));
  });

  it('a closed phone cannot be deleted to register it again', async () => {
    await assertFails(deleteDoc(doc(as('A'), 'patients/A/devices/device-b')));
  });

  it('a closed phone does not write days', async () => {
    await assertFails(setDoc(doc(as('A'), `patients/A/days/${DATE}`), day({ deviceId: 'device-b' })));
  });

  it('an open phone, or one not registered yet, writes days', async () => {
    const db = as('A');
    await setDoc(doc(db, 'patients/A/devices/device-a'), { name: 'Pixel', lastActiveAt: 1 });
    await assertSucceeds(setDoc(doc(db, `patients/A/days/${DATE}`), day({ deviceId: 'device-a' })));
    await assertSucceeds(setDoc(doc(db, 'patients/A/days/2026-12-04'), day({ entryDate: '2026-12-04', deviceId: 'nuevo' })));
  });

  it('another patient does not see the phones', async () => {
    await assertFails(getDoc(doc(as('A'), 'patients/B/devices/device-x')));
    await assertFails(setDoc(doc(as('A'), 'patients/B/devices/device-y'), { name: 'Otro', lastActiveAt: 1 }));
  });
});

describe('the photo key', () => {
  it('only the owner reads, writes and deletes keys/photos', async () => {
    const db = as('A');
    await assertSucceeds(setDoc(doc(db, 'patients/A/keys/photos'), { key: 'abc', createdAt: 1 }));
    await assertSucceeds(getDoc(doc(db, 'patients/A/keys/photos')));
    await assertSucceeds(deleteDoc(doc(db, 'patients/A/keys/photos')));
    await assertFails(getDoc(doc(as('B'), 'patients/A/keys/photos')));
    await assertFails(setDoc(doc(as('B'), 'patients/A/keys/photos'), { key: 'otra', createdAt: 1 }));
  });

  it('no other key is accepted', async () => {
    await assertFails(setDoc(doc(as('A'), 'patients/A/keys/otra'), { key: 'abc' }));
  });
});
