import { cleanTime, timeError } from '@/shared/domain/clock-time';
import { TextField } from './form';

// A time in one field with the numeric keyboard: the «:» comes by itself («900» reads «9:00»).
export function TimeField({ label = 'Hora', value, onChange, accessibilityLabel, required }: { label?: string; value: string; onChange: (typed: string) => void; accessibilityLabel?: string; required?: boolean }) {
  return <TextField label={label} accessibilityLabel={accessibilityLabel ?? label} required={required} value={value} onChangeText={(t) => onChange(cleanTime(t))} placeholder="9:00" keyboardType="number-pad" maxLength={5} error={timeError(value)} />;
}
