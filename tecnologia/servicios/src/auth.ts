import type { RequestHandler } from 'express';

export const PROJECT_ID = 'porphyapp-latam';

/** Checks an Identity Platform token; rejects it if expired, from another project or invalid. */
export type VerifyToken = (token: string) => Promise<unknown>;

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
 * Requires `Authorization: Bearer <token>`. Answers 401 and stops if it is missing or invalid. It keeps neither
 * the uid nor anything about the caller: it only decides whether the request goes on.
 */
export function requireSession(verify: VerifyToken): RequestHandler {
  return async (req, res, next) => {
    const match = /^Bearer (.+)$/.exec(req.get('authorization') ?? '');
    if (!match) {
      res.status(401).json({ error: 'unauthenticated', message: 'Falta el token de la sesión.' });
      return;
    }
    try {
      await verify(match[1]);
    } catch {
      res.status(401).json({ error: 'unauthenticated', message: 'La sesión no es válida o venció.' });
      return;
    }
    next();
  };
}
