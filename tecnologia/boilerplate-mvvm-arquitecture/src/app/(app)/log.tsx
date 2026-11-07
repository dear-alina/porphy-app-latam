import { Stack } from 'expo-router';
import { LogScreen, todayLocal } from '@/features/daily-log';

// Route only: registers the screen in Expo Router and mounts the view.
export default function LogRoute() {
  return (
    <>
      <Stack.Screen options={{ title: 'Registro del día' }} />
      <LogScreen date={todayLocal()} />
    </>
  );
}
