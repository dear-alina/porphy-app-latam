import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { useProfile } from '@/features/access-profile';
import type { Correction } from '@/platform/remote-config';
import { useServices } from '@/platform/use-services';
import { isFor, type Audience } from '@/shared/domain/content';
import { dayMonthLabel } from '@/shared/domain/date-label';

export const SEEN_KEY = 'corrections.seen';

// «Corregimos información de tu porfiria» (RF-42): all the corrections are read and chosen here, on the phone, so
// the server never knows who saw which. It depends on no preference nor permission.
export function useCorrection() {
  const { remoteConfig, keyValue } = useServices();
  const { type } = useProfile();
  const [all, setAll] = useState<readonly Correction[]>([]);
  useEffect(() => remoteConfig.observeCorrections(setAll), [remoteConfig]);
  const subscribe = useCallback((listener: () => void) => keyValue.subscribe(SEEN_KEY, listener), [keyValue]);
  const seenText = useSyncExternalStore(subscribe, () => JSON.stringify(keyValue.get<string[]>(SEEN_KEY) ?? []));
  const seen = JSON.parse(seenText) as string[];
  const next = all.find((c) => !seen.includes(c.id) && isFor(c.types as readonly Audience[], type));
  if (!next) return null;
  return {
    whatChanged: `Qué cambió: ${next.whatChanged}`,
    date: `${dayMonthLabel(next.correctedAt)} de ${next.correctedAt.slice(0, 4)}`,
    understood: () => keyValue.set(SEEN_KEY, [...seen, next.id]),
  };
}
