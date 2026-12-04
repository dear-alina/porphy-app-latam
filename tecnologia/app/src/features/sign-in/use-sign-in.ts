import { useEffect, useRef, useState } from 'react';
import { useServices } from '@/platform/use-services'; // contracts, never adapters
import { isValidEmail, normalizeEmail } from './email';
import { INVALID_EMAIL_MESSAGE, signInMessage } from './sign-in-messages';

type Busy = 'google' | 'link' | null;

// Signing in with Google or with a link by email (RF-01, CU-01), never a code or a password (RC03).
// When it works, the session changes and the route guard takes the person into the app.
export function useSignIn() {
  const { session } = useServices();
  const pending = session.pendingEmail();
  const [email, setEmail] = useState(pending ?? '');
  const [sentTo, setSentTo] = useState<string | null>(pending);
  const [busy, setBusy] = useState<Busy>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // After a successful sign-in the guard unmounts this screen while a promise may still settle.
  const mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const start = (what: Busy) => {
    setBusy(what);
    setError(null);
    setNotice(null);
  };

  const send = async (address: string, again: boolean) => {
    start('link');
    const outcome = await session.sendEmailLink(address);
    if (!mounted.current) return;
    setBusy(null);
    if (outcome.status === 'sent') {
      setSentTo(address);
      if (again) setNotice('Te mandamos un enlace nuevo.');
    } else {
      setError(signInMessage(outcome.code));
    }
  };

  return {
    email,
    sentTo,
    busy,
    error,
    notice,
    setEmail: (value: string) => {
      setEmail(value);
      setError(null);
    },
    continueWithGoogle: async () => {
      start('google');
      const outcome = await session.signInWithGoogle();
      if (!mounted.current) return;
      setBusy(null);
      if (outcome.status === 'failed') setError(signInMessage(outcome.code)); // closing the picker is not an error
    },
    sendLink: async () => {
      const address = normalizeEmail(email);
      if (!isValidEmail(address)) {
        setError(INVALID_EMAIL_MESSAGE);
        return;
      }
      await send(address, false);
    },
    resend: async () => {
      if (sentTo) await send(sentTo, true);
    },
    changeEmail: () => {
      setSentTo(null);
      setError(null);
      setNotice(null);
    },
  };
}

export type SignInViewModel = ReturnType<typeof useSignIn>;
