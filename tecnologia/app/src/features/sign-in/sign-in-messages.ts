// What the person reads when signing in fails: calm, without codes, and saying what to do (RNF-20).
// Signing in for the first time needs a connection (RNF-13).
const MESSAGES: Record<string, string> = {
  'auth/invalid-email': 'Ese correo no parece válido. Revísalo e inténtalo otra vez.',
  'auth/network-request-failed': 'No hay conexión. Para entrar por primera vez necesitas internet.',
  'auth/too-many-requests': 'Pediste varios enlaces seguidos. Espera unos minutos e inténtalo otra vez.',
  'auth/invalid-action-code': 'Este enlace ya no sirve. Pide uno nuevo.',
  'auth/expired-action-code': 'Este enlace ya no sirve. Pide uno nuevo.',
  'not-a-sign-in-link': 'Este enlace no sirve para entrar. Pide uno nuevo.',
  'auth/user-disabled': 'Esta cuenta está desactivada. Escríbenos si crees que es un error.',
};

export const INVALID_EMAIL_MESSAGE = 'Escribe un correo válido, por ejemplo nombre@correo.com.';
const FALLBACK = 'No pudimos completar la entrada. Inténtalo otra vez.';

export function signInMessage(code: string): string {
  return MESSAGES[code] ?? FALLBACK;
}

export function isExpiredLink(code: string): boolean {
  return code === 'auth/invalid-action-code' || code === 'auth/expired-action-code' || code === 'not-a-sign-in-link';
}
