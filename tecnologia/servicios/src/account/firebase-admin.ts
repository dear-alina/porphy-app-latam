import { PROJECT_ID } from '../auth';
import { AccountAdminError, type AccountAdmin } from './admin';

/** The default bucket of the project; `STORAGE_BUCKET` replaces it if it is ever another one. */
export const DEFAULT_BUCKET = `${PROJECT_ID}.firebasestorage.app`;

/** At most 500 writes per batch, Firestore's limit. */
const BATCH_SIZE = 500;

/**
 * `AccountAdmin` with firebase-admin and Cloud Run's default credentials. firebase-admin loads on first use, so
 * the tests, which use the double, never load it.
 */
export function createFirebaseAccountAdmin(bucketName = process.env.STORAGE_BUCKET ?? DEFAULT_BUCKET): AccountAdmin {
  const load = async () => {
    const { applicationDefault, getApps, initializeApp } = await import('firebase-admin/app');
    const { getAuth } = await import('firebase-admin/auth');
    const { getFirestore, FieldValue } = await import('firebase-admin/firestore');
    const { getStorage } = await import('firebase-admin/storage');
    const app = getApps()[0] ?? initializeApp({ credential: applicationDefault(), projectId: PROJECT_ID });
    return {
      auth: getAuth(app),
      firestore: getFirestore(app),
      bucket: getStorage(app).bucket(bucketName),
      serverTime: () => FieldValue.serverTimestamp(),
    };
  };
  let sdk: ReturnType<typeof load> | undefined;
  const get = () => (sdk ??= load());

  const step = async (name: string, work: () => Promise<unknown>) => {
    try {
      await work();
    } catch (error) {
      throw new AccountAdminError(`Falló ${name}: ${(error as Error).message}`);
    }
  };

  return {
    async deleteAccount(uid) {
      const { auth, firestore, bucket } = await get();
      await step('Firestore', () => firestore.recursiveDelete(firestore.doc(`patients/${uid}`)));
      await step('Storage', () => bucket.deleteFiles({ prefix: `photos/${uid}/` }));
      await step('Auth', async () => {
        try {
          await auth.deleteUser(uid);
        } catch (error) {
          if ((error as { code?: string }).code !== 'auth/user-not-found') throw error;
        }
      });
    },

    async closeDevices(uid, callerDevice, target) {
      const { firestore, serverTime } = await get();
      const all = await firestore.collection(`patients/${uid}/devices`).get();
      const toClose = all.docs.filter(
        (doc) =>
          doc.id !== callerDevice && doc.get('closedAt') == null && (target === undefined || doc.id === target),
      );
      for (let i = 0; i < toClose.length; i += BATCH_SIZE) {
        const batch = firestore.batch();
        for (const doc of toClose.slice(i, i + BATCH_SIZE)) batch.update(doc.ref, { closedAt: serverTime() });
        await batch.commit();
      }
      return toClose.map((doc) => doc.id);
    },
  };
}
