import type { KeyValue } from '@/platform/key-value';
import type { Unsubscribe } from '@/platform/local-db';
import { EMPTY_DRAFT, type OnboardingDraft } from './draft';

const DRAFT_KEY = 'onboarding.draft';

// The onboarding answers, on the phone, saved at every change; cleared when onboarding ends.
// Nothing is written to the cloud store until the person accepts the terms.
export function createOnboardingDraftStore(kv: KeyValue) {
  let cached: { key: string; value: OnboardingDraft } | null = null;
  return {
    // The same object while nothing changed, as useSyncExternalStore requires (KeyValue returns a new
    // object on every read, so it is compared by content).
    read(): OnboardingDraft {
      const raw = kv.get<OnboardingDraft>(DRAFT_KEY);
      const key = JSON.stringify(raw);
      if (cached?.key !== key) cached = { key, value: raw ? { ...EMPTY_DRAFT, ...raw } : EMPTY_DRAFT };
      return cached.value;
    },
    update(change: Partial<OnboardingDraft>) {
      kv.set(DRAFT_KEY, { ...this.read(), ...change });
    },
    clear() {
      kv.remove(DRAFT_KEY);
    },
    subscribe(listener: () => void): Unsubscribe {
      return kv.subscribe(DRAFT_KEY, listener);
    },
  };
}

export type OnboardingDraftStore = ReturnType<typeof createOnboardingDraftStore>;
