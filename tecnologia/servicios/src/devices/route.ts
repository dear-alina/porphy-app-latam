import express, { Router } from 'express';
import type { AccountAdmin } from '../account/admin';

const isId = (value: unknown): value is string => typeof value === 'string' && value.trim().length > 0;

/**
 * `POST /v1/sesiones/cerrar-anteriores`: closes the session of the account's other devices, or only `target`
 * (RF-08). It never closes the device that calls.
 */
export function devicesRouter(admin: AccountAdmin): Router {
  const router = Router();
  router.post('/v1/sesiones/cerrar-anteriores', express.json({ limit: '1kb' }), async (req, res) => {
    const uid: string = res.locals.uid;
    const { deviceId, target } = (req.body ?? {}) as { deviceId?: unknown; target?: unknown };
    if (!isId(deviceId)) {
      res.status(400).json({ error: 'missing_device', message: 'Falta el celular que pide el cierre.' });
      return;
    }
    if (target !== undefined && !isId(target)) {
      res.status(400).json({ error: 'invalid_target', message: 'El celular a cerrar no es válido.' });
      return;
    }
    if (target === deviceId) {
      res.status(400).json({ error: 'same_device', message: 'No puedes cerrar la sesión de este mismo celular aquí.' });
      return;
    }
    try {
      const closed = await admin.closeDevices(uid, deviceId, target);
      res.json({ closed });
    } catch {
      res
        .status(503)
        .json({ error: 'close_failed', message: 'No pudimos cerrar la sesión en ese celular. Intenta otra vez.' });
    }
  });
  return router;
}
