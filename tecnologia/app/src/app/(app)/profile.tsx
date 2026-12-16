import { ProfileScreen } from '@/features/profile';
import { WidgetProfileRow } from '@/features/widget';

// Route only: the «Perfil» tab, with «Widget de Porphy» in «App y cuenta».
export default function ProfileRoute() {
  return <ProfileScreen widgetRow={<WidgetProfileRow />} />;
}
