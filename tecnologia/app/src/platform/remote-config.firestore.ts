import type { KeyValue } from './key-value';
import type { TeamDb } from './team-db';
import { DEFAULT_APP_CONFIG, type AppConfig, type Correction, type FeatureName, type RemoteConfig } from './remote-config';

export const CONFIG_KEY = 'remote-config.current';
export const CORRECTIONS_KEY = 'remote-config.corrections';
const FEATURES: FeatureName[] = ['videos', 'community', 'widget', 'drugs'];

type StoredConfig = Partial<Omit<AppConfig, 'features'>> & { features?: Partial<Record<FeatureName, boolean>> };

// What is written in the console may miss fields: each one falls back to «on» and «no minimum».
export function readConfig(doc: StoredConfig | null): AppConfig {
  if (!doc) return DEFAULT_APP_CONFIG;
  const text = (v: unknown) => (typeof v === 'string' && v.trim() !== '' ? v : null);
  return {
    minVersion: text(doc.minVersion),
    reason: text(doc.reason),
    installUrl: text(doc.installUrl),
    features: Object.fromEntries(FEATURES.map((f) => [f, doc.features?.[f] !== false])) as Record<FeatureName, boolean>,
  };
}

// `app-config/current` and `corrections` through the team's documents (team-db.ts), with the last copy in KeyValue: it is
// what the app uses with no connection, also before the session is read. A refused read (rules not published,
// no session) keeps the copy, or the defaults.
export function createFirestoreRemoteConfig(db: Pick<TeamDb, 'observeDoc' | 'observeCollection'>, keyValue: KeyValue): RemoteConfig {
  return {
    observeConfig(listener) {
      listener(readConfig(keyValue.get<StoredConfig>(CONFIG_KEY)));
      return db.observeDoc<StoredConfig>(
        'app-config/current',
        (doc, meta) => {
          // A document missing from the cache says nothing: only the server knows it does not exist.
          if (!doc && meta.fromCache) return;
          if (doc) keyValue.set(CONFIG_KEY, doc);
          else keyValue.remove(CONFIG_KEY);
          listener(readConfig(doc));
        },
        () => {},
      );
    },
    observeCorrections(listener) {
      listener(keyValue.get<Correction[]>(CORRECTIONS_KEY) ?? []);
      return db.observeCollection<Omit<Correction, 'id'>>(
        'corrections',
        (docs, meta) => {
          if (docs.size === 0 && meta.fromCache) return;
          const list = [...docs.entries()].map(([id, c]) => ({ ...c, id })).sort((a, b) => a.correctedAt.localeCompare(b.correctedAt));
          keyValue.set(CORRECTIONS_KEY, list);
          listener(list);
        },
        () => {},
      );
    },
  };
}
