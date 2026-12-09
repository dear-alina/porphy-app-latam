import { useEffect, useState } from 'react';
import { useServices } from '@/platform/use-services';

// Whether writes are still waiting to go up to the cloud: «Encendida · al día» or «se sube con conexión».
export function useSyncState(): { pending: boolean } {
  const { cloudSync } = useServices();
  const [pending, setPending] = useState(false);
  useEffect(() => cloudSync.observePending(setPending), [cloudSync]);
  return { pending };
}
