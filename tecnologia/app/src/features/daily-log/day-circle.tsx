import { Image } from 'expo-image';
import { StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { colors, fonts } from '@/shared/ui/theme';
import type { DayLevel } from './use-log-screen';

// A day drawn as in the prototype's calendar (D201): the date inside a circle whose tint, ink and edge say
// the level; ER (siren) or hospital (H) in the upper right, told apart by shape. Never the colour alone:
// whoever shows it also gives the level in words.
const ER = require('../../../assets/icons/er.svg');
const HOSPITAL = require('../../../assets/icons/hospital.svg');

const LOOK: Record<DayLevel, { circle: ViewStyle; ink: string }> = {
  none: { circle: { borderWidth: 1.5, borderStyle: 'dashed', borderColor: colors.lineStrong }, ink: colors.muted },
  clear: { circle: { backgroundColor: colors.surface, borderWidth: 1.5, borderColor: colors.calClearEdge }, ink: colors.text },
  other: { circle: { backgroundColor: colors.calOther }, ink: colors.primary },
  low: { circle: { backgroundColor: colors.calLow }, ink: colors.calLowInk },
  mid: { circle: { backgroundColor: colors.calMid, borderWidth: 1.5, borderColor: colors.calMidEdge }, ink: colors.calMidInk },
  high: { circle: { backgroundColor: colors.calHigh, borderWidth: 1.5, borderColor: colors.calHighEdge }, ink: colors.calHighInk },
};

export function MarkIcon({ kind, size = 13 }: { kind: 'er' | 'hospital'; size?: number }) {
  return <Image source={kind === 'er' ? ER : HOSPITAL} accessible={false} contentFit="contain" style={{ width: size, height: size }} />;
}

export function DayCircle({
  day,
  level,
  er,
  hospital,
  size = 36,
  selected,
  future,
  bold,
}: {
  day: number;
  level: DayLevel;
  er: boolean;
  hospital: boolean;
  size?: number;
  selected?: boolean;
  future?: boolean;
  bold?: boolean;
}) {
  const look = future ? { circle: {}, ink: '#C9C6D2' } : LOOK[level];
  return (
    <View style={[styles.ring, selected && styles.ringOn, { borderRadius: size }]}>
      <View style={[styles.circle, { width: size, height: size, borderRadius: size / 2 }, look.circle]}>
        <Text style={[styles.num, { color: look.ink }, bold && styles.bold]}>{day}</Text>
        {!future && (er || hospital) && (
          <View style={styles.mark}>
            <MarkIcon kind={hospital ? 'hospital' : 'er'} />
          </View>
        )}
      </View>
    </View>
  );
}

// The legend's sample of a level: a small circle drawn like the days.
export function LevelSample({ level }: { level: DayLevel }) {
  return <View style={[styles.sample, LOOK[level].circle]} />;
}

const styles = StyleSheet.create({
  ring: { padding: 2, borderWidth: 2, borderColor: 'transparent' },
  ringOn: { borderColor: colors.primary },
  circle: { alignItems: 'center', justifyContent: 'center' },
  num: { fontFamily: fonts.bodyBold, fontSize: 14 },
  bold: { fontFamily: fonts.bodyBold },
  mark: { position: 'absolute', top: -6, right: -6, width: 16, height: 16, borderRadius: 8, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  sample: { width: 16, height: 16, borderRadius: 8 },
});
