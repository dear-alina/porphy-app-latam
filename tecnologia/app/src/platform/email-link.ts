// The email sign-in link arrives wrapped by the Hosting domain:
//   https://<project>.firebaseapp.com/__/auth/links?link=<encoded https://…/__/auth/action?…&mode=signIn&oobCode=…>
// Firebase accepts both forms, but the inner action link does not depend on how each native SDK reads
// the wrapper, so the adapter always hands Firebase the inner one. Parsed by hand: React Native's URL
// has no reliable searchParams.
const WRAPPER_PATH = '/__/auth/links';

export function innerSignInLink(url: string): string {
  const query = url.indexOf('?');
  if (query < 0 || !url.slice(0, query).endsWith(WRAPPER_PATH)) return url;
  const end = url.indexOf('#', query);
  const params = url.slice(query + 1, end < 0 ? undefined : end).split('&');
  const link = params.find((p) => p.startsWith('link='));
  if (!link) return url;
  try {
    return decodeURIComponent(link.slice('link='.length));
  } catch {
    return url;
  }
}
