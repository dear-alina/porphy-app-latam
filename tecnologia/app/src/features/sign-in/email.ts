// What the person types is normalized before sending: Identity Platform treats addresses without
// case, and a stray space would make the link go nowhere.
export function normalizeEmail(raw: string): string {
  return raw.trim().toLowerCase();
}

// A light format check, only to catch typos before asking for a link; the server has the last word.
export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
