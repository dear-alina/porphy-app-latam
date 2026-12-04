import { useCallback, useEffect, useRef, useState } from 'react';
import { useServices } from '@/platform/use-services';
import { isValidEmail, normalizeEmail } from './email';
import { clearPendingEmailLink, pendingEmailLink } from './email-link-route';
import { INVALID_EMAIL_MESSAGE, isExpiredLink, signInMessage } from './sign-in-messages';

type Step = 'working' | 'needsEmail' | 'failed';

// Completes the sign-in when the link from the email opens the app. On this phone the address is
// already saved; on another phone (or after clearing data) the person types it again. The link comes
// from the mailbox +native-intent filled; `fallbackLink` is only for a link that arrived in the URL.
export function useCompleteSignIn(fallbackLink: string) {
  const { session } = useServices();
  const [link] = useState(() => pendingEmailLink() ?? fallbackLink);
  const [step, setStep] = useState<Step>('working');
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [expired, setExpired] = useState(false);

  const mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const run = useCallback(
    async (address?: string) => {
      setStep('working');
      setError(null);
      const outcome = link ? await session.completeEmailLink(link, address) : ({ status: 'failed', code: 'not-a-sign-in-link' } as const);
      if (!mounted.current) return;
      if (outcome.status === 'signedIn') clearPendingEmailLink();
      if (outcome.status === 'needsEmail') setStep('needsEmail');
      if (outcome.status === 'failed') {
        setStep('failed');
        setError(signInMessage(outcome.code));
        setExpired(isExpiredLink(outcome.code));
      }
      // signedIn: the session changes and the route guard takes the person into the app.
    },
    [session, link],
  );

  // A link can be used only once: never complete it twice, even if the effect runs again.
  const started = useRef(false);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    void run();
  }, [run]);

  return {
    step,
    email,
    error,
    expired,
    setEmail: (value: string) => {
      setEmail(value);
      setError(null);
    },
    confirmEmail: async () => {
      const address = normalizeEmail(email);
      if (!isValidEmail(address)) {
        setError(INVALID_EMAIL_MESSAGE);
        return;
      }
      await run(address);
    },
    retry: () => run(),
  };
}

export type CompleteSignInViewModel = ReturnType<typeof useCompleteSignIn>;
