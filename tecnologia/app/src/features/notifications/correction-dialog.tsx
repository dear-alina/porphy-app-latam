import { Text } from 'react-native';
import { Dialog } from '@/shared/ui/dialog';
import { useTheme } from '@/shared/ui/theme';
import { useCorrection } from './use-correction';

// Shown on opening the app, also with every notice off; only «Entendido» closes it, once per phone.
export function CorrectionDialog() {
  const { type } = useTheme();
  const correction = useCorrection();
  if (!correction) return null;
  return (
    <Dialog visible title="Corregimos información de tu porfiria" text={correction.whatChanged} dismissible={false} actions={[{ label: 'Entendido', onPress: correction.understood }]}>
      <Text style={type.hint}>{correction.date}</Text>
    </Dialog>
  );
}
