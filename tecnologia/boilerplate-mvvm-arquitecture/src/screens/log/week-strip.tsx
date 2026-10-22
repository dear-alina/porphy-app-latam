import { StyleSheet, Text, View } from 'react-native';
import { colors } from '@/components/theme';
import type { LogViewModel } from '@/hooks/use-log-view-model';

const LEVEL_COLOR: Record<LogViewModel['level'], string> = {
  none: colors.surface,
  clear: colors.clear,
  l0: colors.l0,
  l1: colors.l1,
  l2: colors.l2,
  l3: colors.l3,
};

export function WeekStrip({ date, level }: { date: string; level: LogViewModel['level'] }) {
  return (
    <View style={styles.row} accessibilityLabel={`Día ${date}`}>
      <View testID="day-dot" style={[styles.dot, { backgroundColor: LEVEL_COLOR[level] }]} />
      <Text style={styles.date}>{date}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 8 },
  dot: { width: 16, height: 16, borderRadius: 8, borderWidth: 1, borderColor: colors.border },
  date: { fontSize: 16, color: colors.text },
});
