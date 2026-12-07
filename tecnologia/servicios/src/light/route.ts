import { Router } from 'express';
import { InvalidCellError, parseCell } from './cell';
import type { LightProvider } from './provider';

/** How long the phone may reuse the response: 15 min, only for whoever asked. */
export const CACHE_CONTROL = 'private, max-age=900';

/** `GET /v1/luz?lat=&lon=`: today's light for the cell. The session is checked before, in app.ts. */
export function lightRouter(provider: LightProvider): Router {
  const router = Router();
  router.get('/v1/luz', async (req, res) => {
    let cell;
    try {
      cell = parseCell(req.query.lat, req.query.lon);
    } catch (error) {
      if (!(error instanceof InvalidCellError)) throw error;
      res.status(400).json({ error: 'invalid_coordinates', message: error.message });
      return;
    }

    try {
      const reading = await provider.today(cell);
      res.set('Cache-Control', CACHE_CONTROL).json(reading);
    } catch {
      res
        .status(503)
        .set('Cache-Control', 'no-store')
        .json({ error: 'provider_unavailable', message: 'No pudimos traer la luz de hoy. Intenta otra vez en un rato.' });
    }
  });
  return router;
}
