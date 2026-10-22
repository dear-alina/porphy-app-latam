import { Stack } from 'expo-router';
import { todayLocal } from '@/screens/log/today';
import { LogScreen } from '@/screens/log/log-screen';

// Route only: registers the screen in Expo Router and mounts the view.
export default function LogRoute() {
  return (
    <>
      <Stack.Screen options={{ title: 'Registro del día' }} />
      <LogScreen date={todayLocal()} />
    </>
  );
}
