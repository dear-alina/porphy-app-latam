// Versions are compared number by number: 1.10.0 is newer than 1.9.0. A minimum nobody can read asks for nothing.
const parts = (version: string) => version.trim().split('.').map(Number);

export function isUpdateRequired(installed: string, minVersion: string | null): boolean {
  if (!minVersion) return false;
  const [have, need] = [parts(installed), parts(minVersion)];
  if ([...have, ...need].some((n) => !Number.isInteger(n) || n < 0)) return false;
  for (let i = 0; i < Math.max(have.length, need.length); i += 1) {
    const diff = (have[i] ?? 0) - (need[i] ?? 0);
    if (diff !== 0) return diff < 0;
  }
  return false;
}
