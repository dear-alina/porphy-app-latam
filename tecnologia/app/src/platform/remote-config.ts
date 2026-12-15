import type { Unsubscribe } from './local-db';

// What the team can change without publishing a version (RF-45, RNF-11, decision 9): a minimum version, the
// functions that can be turned off, and the corrections of the content (RF-42). The app only reads them.
export type FeatureName = 'videos' | 'community' | 'widget' | 'drugs';

export type AppConfig = {
  minVersion: string | null;
  reason: string | null;
  installUrl: string | null;
  features: Readonly<Record<FeatureName, boolean>>;
};

// `types`: the types and families it is for («AIP», «hepatic»); `correctedAt`: a local date.
export type Correction = { id: string; types: readonly string[]; title: string; whatChanged: string; correctedAt: string; contentVersion: string };

// Without a configuration (never read, or the read is refused) everything is on and no version is required.
export const DEFAULT_APP_CONFIG: AppConfig = { minVersion: null, reason: null, installUrl: null, features: { videos: true, community: true, widget: true, drugs: true } };

export type RemoteConfig = {
  // The last configuration known, at once and on every change. With no connection it is the copy kept on the phone.
  observeConfig(listener: (config: AppConfig) => void): Unsubscribe;
  observeCorrections(listener: (corrections: readonly Correction[]) => void): Unsubscribe;
};
