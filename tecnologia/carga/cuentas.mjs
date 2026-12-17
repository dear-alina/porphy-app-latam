// Cuentas de prueba para k6 (EQ-08): crea carga-0001…N, entra con cada una y deja sus ID tokens en tokens.json.
// Con --borrar elimina las cuentas y los días que escribieron. Usa el token de gcloud de quien lo corre, sin claves.
//
//   node cuentas.mjs --crear 2000
//   node cuentas.mjs --borrar 2000
import { execSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

const PROJECT = 'porphyapp-latam';
const TOOLKIT = 'https://identitytoolkit.googleapis.com/v1';
const FIRESTORE = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents`;
const PARALLEL = 20;

const [mode, rawCount] = process.argv.slice(2);
const count = Number(rawCount ?? 100);
if (!['--crear', '--borrar'].includes(mode) || !Number.isInteger(count) || count < 1 || count > 5000) {
  console.error('Uso: node cuentas.mjs --crear|--borrar <cantidad de 1 a 5000>');
  process.exit(1);
}

const uids = Array.from({ length: count }, (_, i) => `carga-${String(i + 1).padStart(4, '0')}`);
const adminToken = execSync('gcloud auth print-access-token', { encoding: 'utf8' }).trim();
const admin = { Authorization: `Bearer ${adminToken}`, 'x-goog-user-project': PROJECT, 'Content-Type': 'application/json' };

/** The public web key of the app, read from google-services.json so it is never copied here. */
function apiKey() {
  const url = new URL('../app/google-services.json', import.meta.url);
  return JSON.parse(readFileSync(url, 'utf8')).client[0].api_key[0].current_key;
}

async function call(url, init) {
  const res = await fetch(url, init);
  const body = await res.json().catch(() => ({}));
  return { status: res.status, body };
}

/** Runs `work` over every item, PARALLEL at a time. */
async function inBatches(items, work) {
  const out = [];
  for (let i = 0; i < items.length; i += PARALLEL) {
    out.push(...(await Promise.all(items.slice(i, i + PARALLEL).map(work))));
    process.stdout.write(`\r${Math.min(i + PARALLEL, items.length)}/${items.length}`);
  }
  process.stdout.write('\n');
  return out;
}

async function create() {
  const key = apiKey();
  const password = randomBytes(18).toString('base64url');
  const tokens = await inBatches(uids, async (uid) => {
    const email = `${uid}@carga.porphyapp.lat`;
    const made = await call(`${TOOLKIT}/projects/${PROJECT}/accounts`, {
      method: 'POST',
      headers: admin,
      body: JSON.stringify({ localId: uid, email, password, emailVerified: true }),
    });
    if (made.status !== 200) {
      // Already there from an earlier run: give it this run's password.
      const reset = await call(`${TOOLKIT}/projects/${PROJECT}/accounts:update`, {
        method: 'POST',
        headers: admin,
        body: JSON.stringify({ localId: uid, password }),
      });
      if (reset.status !== 200) throw new Error(`${uid}: ${JSON.stringify(reset.body)}`);
    }
    const signed = await call(`${TOOLKIT}/accounts:signInWithPassword?key=${key}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, returnSecureToken: true }),
    });
    if (signed.status !== 200) throw new Error(`${uid}: ${JSON.stringify(signed.body)}`);
    return { uid, token: signed.body.idToken };
  });
  writeFileSync(new URL('./tokens.json', import.meta.url), JSON.stringify(tokens));
  console.log(`tokens.json con ${tokens.length} cuentas. Los tokens vencen en 1 hora.`);
}

async function remove() {
  let days = 0;
  await inBatches(uids, async (uid) => {
    const list = await call(`${FIRESTORE}/patients/${uid}/days?pageSize=300&mask.fieldPaths=entryDate`, { headers: admin });
    for (const doc of list.body.documents ?? []) {
      await call(`https://firestore.googleapis.com/v1/${doc.name}`, { method: 'DELETE', headers: admin });
      days += 1;
    }
    await call(`${FIRESTORE}/patients/${uid}`, { method: 'DELETE', headers: admin });
  });
  for (let i = 0; i < uids.length; i += 1000) {
    const res = await call(`${TOOLKIT}/projects/${PROJECT}/accounts:batchDelete`, {
      method: 'POST',
      headers: admin,
      body: JSON.stringify({ localIds: uids.slice(i, i + 1000), force: true }),
    });
    if (res.status !== 200) throw new Error(JSON.stringify(res.body));
    if (res.body.errors?.length) console.warn(`${res.body.errors.length} cuentas no se borraron`, res.body.errors.slice(0, 3));
  }
  console.log(`Borradas ${uids.length} cuentas y ${days} días.`);
}

await (mode === '--crear' ? create() : remove());
