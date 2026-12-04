import { isValidEmail, normalizeEmail } from './email';
import { isExpiredLink, signInMessage } from './sign-in-messages';

describe('email rules', () => {
  it('normalizes what the person types', () => {
    expect(normalizeEmail('  Ana.Perez@Correo.PE ')).toBe('ana.perez@correo.pe');
  });

  it('catches obvious typos before asking for a link', () => {
    expect(isValidEmail('ana@correo.pe')).toBe(true);
    expect(isValidEmail('ana@correo')).toBe(false);
    expect(isValidEmail('ana correo.pe')).toBe(false);
    expect(isValidEmail('')).toBe(false);
  });
});

describe('sign-in messages', () => {
  it('explains a missing connection and an expired link without codes', () => {
    expect(signInMessage('auth/network-request-failed')).toMatch(/internet/);
    expect(signInMessage('auth/invalid-action-code')).toBe('Este enlace ya no sirve. Pide uno nuevo.');
    expect(signInMessage('auth/something-new')).not.toMatch(/auth\//);
  });

  it('knows which failures ask for a new link', () => {
    expect(isExpiredLink('auth/expired-action-code')).toBe(true);
    expect(isExpiredLink('auth/network-request-failed')).toBe(false);
  });
});
