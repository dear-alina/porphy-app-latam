import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { cleanTime12, from12, HALF_LABEL, parseTime, timeError12, to12, type Half } from '@/shared/domain/clock-time';
import { TextField } from './form';
import { PillGroup } from './pills';
import { space } from './theme';

// A time typed from 1 to 12 with the numeric keyboard («900» reads «9:00»), and «a. m.» or «p. m.» beside it
// (decision 21). It hands back HH:mm in 24 h, as before; while it is not a whole time it hands back ''.
export function TimeField({ label = 'Hora', value, onChange, accessibilityLabel, required }: { label?: string; value: string; onChange: (time: string) => void; accessibilityLabel?: string; required?: boolean }) {
  const start = parseTime(value);
  const [text, setText] = useState(start ? to12(start).time : '');
  const [half, setHalf] = useState<Half>(start ? to12(start).half : 'am');
  // A whole time from outside (a saved one, another dose) shows as it is: adjusted while rendering, as React suggests.
  const [seen, setSeen] = useState(value);
  if (value !== seen) {
    setSeen(value);
    const outside = parseTime(value);
    if (outside && outside !== from12(text, half)) {
      const t = to12(outside);
      setText(t.time);
      setHalf(t.half);
    }
  }
  const emit = (t: string, h: Half) => onChange(from12(t, h) ?? '');
  const name = accessibilityLabel ?? label;
  return (
    <View style={styles.row}>
      <View style={styles.field}>
        <TextField
          label={label}
          accessibilityLabel={name}
          required={required}
          value={text}
          onChangeText={(typed) => {
            const t = cleanTime12(typed);
            setText(t);
            emit(t, half);
          }}
          placeholder="9:00"
          keyboardType="number-pad"
          maxLength={5}
          error={timeError12(text)}
        />
      </View>
      <View style={styles.half}>
        <PillGroup
          label={`${name}: a. m. o p. m.`}
          columns={2}
          options={(['am', 'pm'] as const).map((h) => ({ value: h, label: HALF_LABEL[h] }))}
          value={half}
          onChange={(h) => {
            setHalf(h);
            emit(text, h);
          }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: space.field },
  field: { flex: 1 },
  half: { width: 160, paddingTop: 4 },
});
