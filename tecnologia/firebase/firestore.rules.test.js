// Firestore rules against the emulator (spec firestore-rules, EQ-02): only the owner reads and writes
// their own data, and 100 % of what belongs to someone else is rejected.
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { assertFails, assertSucceeds, initializeTestEnvironment } = require('@firebase/rules-unit-testing');
const { collection, deleteDoc, doc, getDoc, getDocs, setDoc, setLogLevel } = require('firebase/firestore');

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

describe('what is outside the person', () => {
  const signup = (overrides = {}) => ({ uid: 'A', eventId: 'ev1', givenNames: 'Ana', familyNames: 'Pérez', email: 'ana@example.com', signedUpAt: 1, ...overrides });
  const opinion = (overrides = {}) => ({ chips: ['Idea'], text: 'Me gusta', sentAt: 1, ...overrides });
  const without = (data, key) => Object.fromEntries(Object.entries(data).filter(([k]) => k !== key));

  beforeEach(async () => {
    await env.withSecurityRulesDisabled(async (ctx) => {
      const db = ctx.firestore();
      await setDoc(doc(db, 'event-signups/ev9_A'), signup({ eventId: 'ev9' }));
      await setDoc(doc(db, 'feedback/f0'), opinion());
      await setDoc(doc(db, 'app-config/current'), { minVersion: null });
      await setDoc(doc(db, 'corrections/c1'), { title: 'x' });
    });
  });

  it('signs up to an event, with the type only as text', async () => {
    await assertSucceeds(setDoc(doc(as('A'), 'event-signups/ev1_A'), signup()));
    await assertSucceeds(setDoc(doc(as('A'), 'event-signups/ev2_A'), signup({ eventId: 'ev2', type: 'VP' })));
    await assertFails(setDoc(doc(as('A'), 'event-signups/ev3_A'), signup({ eventId: 'ev3', type: 7 })));
  });

  it('never signs up someone else, nor with something missing or extra', async () => {
    await assertFails(setDoc(doc(as('A'), 'event-signups/ev1_B'), signup({ uid: 'B' })));
    await assertFails(setDoc(doc(as('A'), 'event-signups/ev1_B'), signup()));
    for (const key of Object.keys(signup())) await assertFails(setDoc(doc(as('A'), 'event-signups/ev1_A'), without(signup(), key)));
    await assertFails(setDoc(doc(as('A'), 'event-signups/ev1_A'), signup({ signedUpAt: 'hoy' })));
    await assertFails(setDoc(doc(as('A'), 'event-signups/ev1_A'), signup({ phone: '1' })));
    await assertFails(setDoc(doc(anonymous(), 'event-signups/ev1_A'), signup()));
  });

  it('a sign-up is not read, changed or deleted from the app, not even by its owner', async () => {
    const ref = doc(as('A'), 'event-signups/ev9_A');
    await assertFails(getDoc(ref));
    await assertFails(getDocs(collection(as('A'), 'event-signups')));
    await assertFails(setDoc(ref, signup({ eventId: 'ev9', email: 'otra@example.com' })));
    await assertFails(deleteDoc(ref));
  });

  it('an opinion is sent without saying who, within its limits', async () => {
    await assertSucceeds(setDoc(doc(as('A'), 'feedback/f1'), opinion()));
    await assertSucceeds(setDoc(doc(as('A'), 'feedback/f2'), opinion({ type: 'VP', family: 'hepatic', text: '' })));
    for (const extra of [{ uid: 'A' }, { email: 'a@b.c' }, { givenNames: 'Ana' }, { name: 'Ana' }, { chips: ['1', '2', '3', '4', '5'] }, { text: 'a'.repeat(1001) }, { sentAt: 'hoy' }])
      await assertFails(setDoc(doc(as('A'), 'feedback/f3'), opinion(extra)));
    await assertFails(setDoc(doc(anonymous(), 'feedback/f3'), opinion()));
    await assertFails(getDoc(doc(as('A'), 'feedback/f0')));
    await assertFails(setDoc(doc(as('A'), 'feedback/f0'), opinion({ text: 'otra' })));
    await assertFails(deleteDoc(doc(as('A'), 'feedback/f0')));
  });

  it.each(['app-config/current', 'corrections/c1'])('%s is only read, and with a session', async (path) => {
    await assertSucceeds(getDoc(doc(as('A'), path)));
    await assertFails(setDoc(doc(as('A'), path), { minVersion: '9.0.0' }));
    await assertFails(deleteDoc(doc(as('A'), path)));
    await assertFails(getDoc(doc(anonymous(), path)));
  });
});
