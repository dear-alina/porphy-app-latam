import { UpdateRequiredScreen } from '@/features/app-update';

// Route only: the one screen left when the installed version is older than the minimum (RF-45).
export default function UpdateRequiredRoute() {
  return <UpdateRequiredScreen />;
}
