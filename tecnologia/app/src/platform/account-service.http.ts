import { AccountServiceError, type AccountService } from './account-service';

// Deleting everything can take a while on a large account; closing a phone is one batch.
export const ACCOUNT_TIMEOUT_MS = 30000;

// POST to our own services with the session's Identity Platform token, like the light (light-source.http.ts).
export function createHttpAccountService(opts: {
  servicesUrl: string;
  idToken: () => Promise<string>;
  deviceId: () => string;
  fetch?: typeof fetch;
  timeoutMs?: number;
}): AccountService {
  const doFetch = opts.fetch ?? fetch;
  const timeoutMs = opts.timeoutMs ?? ACCOUNT_TIMEOUT_MS;
  const base = opts.servicesUrl.replace(/\/+$/, '');

  const post = async <T>(path: string, body?: object): Promise<T> => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    let response: Response;
    try {
      const token = await opts.idToken();
      response = await doFetch(`${base}${path}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, ...(body ? { 'Content-Type': 'application/json' } : {}) },
        body: body ? JSON.stringify(body) : undefined,
        signal: controller.signal,
      });
    } catch (error) {
      if (controller.signal.aborted) throw new AccountServiceError('timeout', `POST ${path} timed out`);
      throw new AccountServiceError('offline', `POST ${path}: ${String(error)}`);
    } finally {
      clearTimeout(timer);
    }
    if (response.status === 401) throw new AccountServiceError('unauthorized', `POST ${path} answered 401`);
    if (!response.ok) throw new AccountServiceError('unavailable', `POST ${path} answered ${response.status}`);
    return (await response.json()) as T;
  };

  return {
    async deleteAccount() {
      const answer = await post<{ deleted?: boolean }>('/v1/cuenta/borrado');
      if (answer.deleted !== true) throw new AccountServiceError('unavailable', 'The deletion did not finish');
    },
    async closeDevices(target) {
      const body = target === undefined ? { deviceId: opts.deviceId() } : { deviceId: opts.deviceId(), target };
      const answer = await post<{ closed?: string[] }>('/v1/sesiones/cerrar-anteriores', body);
      return answer.closed ?? [];
    },
  };
}
