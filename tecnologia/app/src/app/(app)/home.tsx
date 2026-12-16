import { HomeScreen } from '@/features/home';
import { WidgetHomeInvite } from '@/features/widget';

// Route only: the «Inicio» tab, with the widget's invitation under Porphy's stage (spec log-widget).
export default function HomeRoute() {
  return <HomeScreen invite={<WidgetHomeInvite />} />;
}
