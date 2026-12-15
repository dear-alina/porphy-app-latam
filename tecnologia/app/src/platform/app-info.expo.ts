import * as Application from 'expo-application';
import type { AppInfo } from './app-info';

const TIMEOUT_MS = 3000;

// `probeUrl`: an address of the project's own Hosting, asked with HEAD and no data, to know if there is connection.
export function createExpoAppInfo(opts: { probeUrl: string | null }): AppInfo {
  return {
    version: () => Application.nativeApplicationVersion ?? '0.0.0',
    async isOnline() {
      if (!opts.probeUrl) return true;
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
      try {
        await fetch(opts.probeUrl, { method: 'HEAD', signal: controller.signal });
        return true; // any answer means there is connection
      } catch {
        return false;
      } finally {
        clearTimeout(timer);
      }
    },
  };
}
