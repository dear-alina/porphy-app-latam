// Cloud Storage rules against the emulator (spec firestore-rules): only the owner touches photos/{uid}/,
// at most 10 MB per file and only `application/octet-stream`, because the photos go encrypted.
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { assertFails, assertSucceeds, initializeTestEnvironment } = require('@firebase/rules-unit-testing');
const { deleteObject, getBytes, listAll, ref, uploadBytes } = require('firebase/storage');

const OPAQUE = { contentType: 'application/octet-stream' };
const MB = 1024 * 1024;
const bytes = (size) => new Uint8Array(size).fill(7);

let env;

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-porphyapp',
    storage: { rules: readFileSync(join(__dirname, 'storage.rules'), 'utf8') },
  });
});

afterAll(() => env.cleanup());

beforeEach(async () => {
  await env.clearStorage();
  await env.withSecurityRulesDisabled(async (ctx) => {
    await uploadBytes(ref(ctx.storage(), 'photos/A/foto-1'), bytes(100), OPAQUE);
    await uploadBytes(ref(ctx.storage(), 'otra/cosa'), bytes(100), OPAQUE);
  });
});

const as = (uid) => env.authenticatedContext(uid).storage();
const anonymous = () => env.unauthenticatedContext().storage();

describe('the owner', () => {
  it('uploads, reads, lists and deletes their photos', async () => {
    const storage = as('A');
    await assertSucceeds(uploadBytes(ref(storage, 'photos/A/foto-2'), bytes(300 * 1024), OPAQUE));
    await assertSucceeds(getBytes(ref(storage, 'photos/A/foto-1')));
    await assertSucceeds(listAll(ref(storage, 'photos/A')));
    await assertSucceeds(deleteObject(ref(storage, 'photos/A/foto-1')));
  });

  it('uploads a file of exactly 10 MB', async () => {
    await assertSucceeds(uploadBytes(ref(as('A'), 'photos/A/grande'), bytes(10 * MB), OPAQUE));
  });

  it('a file too large: 20 MB is rejected', async () => {
    await assertFails(uploadBytes(ref(as('A'), 'photos/A/enorme'), bytes(20 * MB), OPAQUE));
  });

  it('a photo that is not opaque bytes is rejected', async () => {
    await assertFails(uploadBytes(ref(as('A'), 'photos/A/foto-3'), bytes(100), { contentType: 'image/jpeg' }));
  });
});

describe('someone else', () => {
  it('cannot read, list, upload or delete photos of A', async () => {
    const storage = as('B');
    await assertFails(getBytes(ref(storage, 'photos/A/foto-1')));
    await assertFails(listAll(ref(storage, 'photos/A')));
    await assertFails(uploadBytes(ref(storage, 'photos/A/foto-9'), bytes(100), OPAQUE));
    await assertFails(deleteObject(ref(storage, 'photos/A/foto-1')));
  });
});

describe('without a session', () => {
  it('cannot read or upload', async () => {
    await assertFails(getBytes(ref(anonymous(), 'photos/A/foto-1')));
    await assertFails(uploadBytes(ref(anonymous(), 'photos/A/foto-9'), bytes(100), OPAQUE));
  });
});

describe('outside photos', () => {
  it('any session is rejected', async () => {
    await assertFails(getBytes(ref(as('A'), 'otra/cosa')));
    await assertFails(uploadBytes(ref(as('A'), 'A/foto'), bytes(100), OPAQUE));
  });
});
