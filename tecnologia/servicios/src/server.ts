import { createFirebaseAccountAdmin } from './account/firebase-admin';
import { createApp } from './app';
import { firebaseVerifyToken } from './auth';
import { createCachedProvider } from './light/cache';
import { createFakeProvider } from './light/fake-provider';
import { createOpenMeteoProvider } from './light/open-meteo';
import type { LightProvider } from './light/provider';

/** `LIGHT_PROVIDER=open-meteo` (default) or `fake`, the double for the load test. */
function providerFromEnv(): LightProvider {
  const name = process.env.LIGHT_PROVIDER ?? 'open-meteo';
  if (name === 'fake') return createFakeProvider();
  if (name === 'open-meteo') return createOpenMeteoProvider();
  throw new Error(`LIGHT_PROVIDER desconocido: ${name}`);
}

const app = createApp({
  provider: createCachedProvider(providerFromEnv()),
  verifyToken: firebaseVerifyToken(),
  account: createFirebaseAccountAdmin(),
});

const port = Number(process.env.PORT ?? 8080);
app.listen(port, () => {
  console.log(`luz escuchando en el puerto ${port}`);
});
