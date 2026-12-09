import { Feather } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { BottomSheet, SheetButton } from '@/shared/ui/bottom-sheet';
import { fonts, makeStyles, useTheme } from '@/shared/ui/theme';
import { DayCircle, LevelSample, MarkIcon } from './day-circle';
import { MONTHS_BACK, monthOf, monthOffsetOf, type DaySummary, type LocalDate } from './use-log-screen';

const WEEKDAYS = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];

// The month (RF-15, RF-19): one circle per day drawn like the strip, from the chosen day's month, up to
// 11 months back and never after this month. Future days are disabled.
export function MonthSheet({
  visible,
  today,
  selected,
  summaryOf,
  onPick,
  onClose,
}: {
  visible: boolean;
  today: LocalDate;
  selected: LocalDate;
  summaryOf: (date: LocalDate) => DaySummary;
  onPick: (date: LocalDate) => void;
  onClose: () => void;
}) {
  const styles = useStyles();
  const { colors, type } = useTheme();
  // Mounted again each time it opens (its key), so it starts on the chosen day's month.
  const [offset, setOffset] = useState(() => monthOffsetOf(selected, today));
  const { title, weeks } = monthOf(offset, today);

  const header = (
    <View style={styles.head}>
      <View style={styles.headText}>
        <Text accessibilityRole="header" style={type.sheetTitle}>
          {title}
        </Text>
        <Text style={styles.sub}>Toca un día para anotarlo o corregirlo</Text>
      </View>
      <View style={styles.nav}>
        <Pressable accessibilityRole="button" accessibilityLabel="Mes anterior" accessibilityState={{ disabled: offset <= -MONTHS_BACK }} disabled={offset <= -MONTHS_BACK} onPress={() => setOffset(offset - 1)} style={[styles.navButton, offset <= -MONTHS_BACK && styles.off]}>
          <Feather name="chevron-left" size={16} color={colors.primary} />
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Mes siguiente" accessibilityState={{ disabled: offset >= 0 }} disabled={offset >= 0} onPress={() => setOffset(offset + 1)} style={[styles.navButton, offset >= 0 && styles.off]}>
          <Feather name="chevron-right" size={16} color={colors.primary} />
        </Pressable>
      </View>
    </View>
  );

  return (
    <BottomSheet visible={visible} onClose={onClose} header={header} footer={<SheetButton title="Cerrar" kind="secondary" onPress={onClose} />}>
      <View style={styles.grid}>
        <View style={styles.row}>
          {WEEKDAYS.map((d, i) => (
            <Text key={i} accessible={false} style={styles.dw}>
              {d}
            </Text>
          ))}
        </View>
        {weeks.map((week, w) => (
          <View key={w} style={styles.row}>
            {week.map((cell, i) => {
              if (!cell) return <View key={i} style={styles.cell} />;
              const { date, future } = cell;
              const s = summaryOf(date);
              return (
                <Pressable
                  key={date}
                  accessibilityRole="button"
                  accessibilityLabel={future ? s.spoken.split(',')[0] : s.spoken}
                  accessibilityState={{ disabled: future, selected: date === selected }}
                  disabled={future}
                  onPress={() => onPick(date)}
                  style={styles.cell}
                >
                  <DayCircle day={cell.day} size={32} level={s.level} er={s.er} hospital={s.hospital} selected={date === selected} future={future} bold={cell.today} />
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>
      <View style={styles.legend}>
        <Text accessibilityRole="header" style={styles.legendTitle}>
          El color indica cuántos síntomas registraste
        </Text>
        <View style={styles.legendRow}>
          <Legend sample={<LevelSample level="low" />} text="Pocos" />
          <Legend sample={<LevelSample level="mid" />} text="Algunos" />
          <Legend sample={<LevelSample level="high" />} text="Muchos" />
        </View>
        <View style={styles.legendRow}>
          <Legend sample={<LevelSample level="other" />} text="Otros síntomas" />
          <Legend sample={<LevelSample level="clear" />} text="Sin síntomas" />
        </View>
        <View style={styles.legendRow}>
          <Legend sample={<MarkIcon kind="er" />} text="Emergencia" />
          <Legend sample={<MarkIcon kind="hospital" />} text="Hospital" />
        </View>
      </View>
    </BottomSheet>
  );
}

function Legend({ sample, text }: { sample: React.ReactNode; text: string }) {
  const styles = useStyles();
  return (
    <View style={styles.legendItem}>
      {sample}
      <Text style={styles.legendText}>{text}</Text>
    </View>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 },
  headText: { flex: 1, gap: 2 },
  sub: { fontFamily: fonts.body, fontSize: 12, lineHeight: 16, color: colors.muted },
  nav: { flexDirection: 'row', gap: 6 },
  navButton: { width: 48, height: 48, borderRadius: 12, backgroundColor: colors.lavender, alignItems: 'center', justifyContent: 'center' },
  off: { opacity: 0.35 },
  grid: { gap: 2 },
  row: { flexDirection: 'row' },
  dw: { flex: 1, textAlign: 'center', fontFamily: fonts.bodyBold, fontSize: 11, letterSpacing: 0.6, color: colors.muted, paddingBottom: 6 },
  cell: { flex: 1, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  legend: { alignItems: 'center', gap: 8, paddingTop: 12, borderTopWidth: 1, borderTopColor: colors.line },
  // Says what the level measures: how many symptoms were noted (H-a, 09-12-2026).
  legendTitle: { fontFamily: fonts.bodyBold, fontSize: 13, lineHeight: 18, color: colors.title, textAlign: 'center' },
  legendRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: 14, rowGap: 6 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendText: { fontFamily: fonts.body, fontSize: 12, lineHeight: 16, color: colors.text2 },
}));
