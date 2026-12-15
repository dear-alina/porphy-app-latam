import { useEffect, useState } from 'react';
import type { AppConfig, FeatureName } from '@/platform/remote-config';
import { useServices } from '@/platform/use-services';
import { isUpdateRequired } from './version';

// What the team turned on or off and the minimum version (decisions 9 and 14). null until the phone answers, which
// is at once: with no connection it is the copy kept on it, and without one everything is on. The server only
// answers with a session, so it is asked again when someone signs in.
export function useAppConfig(): AppConfig | null {
  const { remoteConfig, session } = useServices();
  const [config, setConfig] = useState<AppConfig | null>(null);
  const [uid, setUid] = useState(() => session.current()?.uid ?? null);
  useEffect(() => session.subscribe(() => setUid(session.current()?.uid ?? null)), [session]);
  useEffect(() => remoteConfig.observeConfig(setConfig), [remoteConfig, uid]);
  return config;
}

// Whether a function is on. The quick access, the rows and the routes all ask here, so turning one off leaves no
// button that goes nowhere.
export function useFeature(name: FeatureName): boolean {
  return useAppConfig()?.features[name] ?? true;
}

// The gate of the root layout (RF-45): true when the installed version is older than the minimum.
export function useUpdateRequired(): boolean {
  const { appInfo } = useServices();
  return isUpdateRequired(appInfo.version(), useAppConfig()?.minVersion ?? null);
}

// «Actualiza la app»: why, and the installation link.
export function useUpdateScreen() {
  const { browser } = useServices();
  const config = useAppConfig();
  const url = config?.installUrl ?? null;
  return { reason: config?.reason ?? null, update: url ? () => void browser.open(url) : null };
}
