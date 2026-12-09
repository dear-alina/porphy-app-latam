import { Router } from 'express';
import type { AccountAdmin } from './admin';

/**
 * `POST /v1/cuenta/borrado`: deletes the account of the token, with its data and its photos (RF-09). It answers 200
 * only when everything finished; on a failure, 503, and the phone may call again. The session is checked before,
 * in app.ts.
 */
export function accountRouter(admin: AccountAdmin): Router {
  const router = Router();
  router.post('/v1/cuenta/borrado', async (_req, res) => {
    const uid: string = res.locals.uid;
    try {
      await admin.deleteAccount(uid);
    } catch {
      res
        .status(503)
        .json({ error: 'delete_failed', message: 'No pudimos borrar tu cuenta. Intenta otra vez.' });
      return;
    }
    res.json({ deleted: true });
  });
  return router;
}
