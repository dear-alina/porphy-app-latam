import { useEffect } from 'react';
import { currentDeviceName } from '@/platform/devices';
import { useServices } from '@/platform/use-services';

// While the app is open with a session (RF-08): this phone says it is active, at most once an hour, and if its
// session was closed from another phone, it is left as new and the access says why.
export function useThisPhone() {
  const { devices, session } = useServices();
  useEffect(() => {
    devices.register(currentDeviceName());
    return devices.observeOwnClosed(() => void session.deleteLocalData('closed'));
  }, [devices, session]);
}
