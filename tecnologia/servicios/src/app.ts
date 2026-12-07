import express, { type ErrorRequestHandler } from 'express';
import { requireSession, type VerifyToken } from './auth';
import { lightRouter } from './light/route';
import type { LightProvider } from './light/provider';

/** The app without listening on a port, so supertest can exercise it. */
export function createApp(deps: { provider: LightProvider; verifyToken: VerifyToken }) {
  const app = express();
  app.disable('x-powered-by');

  app.use('/v1', requireSession(deps.verifyToken));
  app.use(lightRouter(deps.provider));

  app.use((_req, res) => {
    res.status(404).json({ error: 'not_found', message: 'Esa ruta no existe.' });
  });

  const onError: ErrorRequestHandler = (_error, _req, res, _next) => {
    res.status(500).json({ error: 'internal', message: 'Algo falló en el servicio.' });
  };
  app.use(onError);

  return app;
}
