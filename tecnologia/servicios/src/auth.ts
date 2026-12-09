import type { RequestHandler } from 'express';

export const PROJECT_ID = 'porphyapp-latam';

/** Checks an Identity Platform token; rejects it if expired, from another project or invalid. */
export type VerifyToken = (token: string) => Promise<{ uid: string }>;

/**
 * firebase-admin's `verifyIdToken` with Cloud Run's default credentials and the porphyapp-latam project.
 * firebase-admin loads on first use, so the tests, which replace this function, never load it.
 */
export function firebaseVerifyToken(): VerifyToken {
  let auth: Promise<import('firebase-admin/auth').Auth> | undefined;
  const load = async () => {
    const { applicationDefault, getApps, initializeApp } = await import('firebase-admin/app');
    const { getAuth } = await import('firebase-admin/auth');
    const app = getApps()[0] ?? initializeApp({ credential: applicationDefault(), projectId: PROJECT_ID });
    return getAuth(app);
  };
  return async (token) => (await (auth ??= load())).verifyIdToken(token);
}

/**
 * Requires `Authorization: Bearer <token>`. Answers 401 and stops if it is missing or invalid. The uid of the token
 * goes in `res.locals.uid` only for this request, so the account routes act on that account and never on a uid
 * sent in the body. Nothing about the caller is stored.
 */
export function requireSession(verify: VerifyToken): RequestHandler {
  return async (req, res, next) => {
    const match = /^Bearer (.+)$/.exec(req.get('authorization') ?? '');
    if (!match) {
      res.status(401).json({ error: 'unauthenticated', message: 'Falta el token de la sesión.' });
      return;
    }
    try {
      res.locals.uid = (await verify(match[1])).uid;
    } catch {
      res.status(401).json({ error: 'unauthenticated', message: 'La sesión no es válida o venció.' });
      return;
    }
    next();
  };
}
