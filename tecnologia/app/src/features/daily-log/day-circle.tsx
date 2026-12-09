import { Image } from 'expo-image';
import { Text, View, type ViewStyle } from 'react-native';
import { fonts, makeStyles, useTheme, type Colors } from '@/shared/ui/theme';
import type { DayLevel } from './use-log-screen';

// A day drawn as in the prototype's calendar (D201): the date inside a circle whose tint, ink and edge say
// the level; ER (siren) or hospital (H) in the upper right, told apart by shape. Never the colour alone:
// whoever shows it also gives the level in words.
const ER = require('../../../assets/icons/er.svg');
const HOSPITAL = require('../../../assets/icons/hospital.svg');

// Every level says its borderStyle: on Android a view that was dashed («sin registrar») stays dashed when its style
// changes to one that does not name it (seen on the phone, 08-12-2026).
const lookOf = (colors: Colors): Record<DayLevel, { circle: ViewStyle; ink: string }> => ({
  none: { circle: { borderWidth: 1.5, borderStyle: 'dashed', borderColor: colors.lineStrong }, ink: colors.muted },
  clear: { circle: { backgroundColor: colors.surface, borderWidth: 1.5, borderStyle: 'solid', borderColor: colors.calClearEdge }, ink: colors.text },
  other: { circle: { backgroundColor: colors.calOther, borderWidth: 0, borderStyle: 'solid' }, ink: colors.primary },
  low: { circle: { backgroundColor: colors.calLow, borderWidth: 0, borderStyle: 'solid' }, ink: colors.calLowInk },
  mid: { circle: { backgroundColor: colors.calMid, borderWidth: 1.5, borderStyle: 'solid', borderColor: colors.calMidEdge }, ink: colors.calMidInk },
  high: { circle: { backgroundColor: colors.calHigh, borderWidth: 1.5, borderStyle: 'solid', borderColor: colors.calHighEdge }, ink: colors.calHighInk },
});

export function MarkIcon({ kind, size = 13 }: { kind: 'er' | 'hospital'; size?: number }) {
  return <Image source={kind === 'er' ? ER : HOSPITAL} accessible={false} contentFit="contain" style={{ width: size, height: size }} />;
}

// Sizes from the prototype's CSS (LOG-V2): 30 px circles with 13 px numbers on the week strip, 32 px on the month.
// The chosen day's ring is drawn outside the circle, 2 px apart, and takes no room, so the days never crowd.
export function DayCircle({
  day,
  level,
  er,
  hospital,
  size = 30,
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
  const styles = useStyles();
  const { colors } = useTheme();
  const look = future ? { circle: { borderWidth: 0, borderStyle: 'solid' } as ViewStyle, ink: colors.calFuture } : lookOf(colors)[level];
  return (
    <View style={[styles.circle, { width: size, height: size, borderRadius: size / 2 }, look.circle]}>
      {selected && <View pointerEvents="none" style={[styles.ring, ringAt(look.circle), { borderRadius: size }]} />}
      <Text style={[styles.num, { color: look.ink }, bold && styles.bold]}>{day}</Text>
      {!future && (er || hospital) && (
        <View style={styles.mark}>
          <MarkIcon kind={hospital ? 'hospital' : 'er'} />
        </View>
      )}
    </View>
  );
}

// The ring is 2 px from the circle's outer edge and 2 px thick; an absolute child starts inside the border.
function ringAt(circle: ViewStyle): ViewStyle {
  const inset = -(4 + (typeof circle.borderWidth === 'number' ? circle.borderWidth : 0));
  return { top: inset, left: inset, right: inset, bottom: inset };
}

// The legend's sample of a level: a small circle drawn like the days.
export function LevelSample({ level }: { level: DayLevel }) {
  const styles = useStyles();
  const { colors } = useTheme();
  return <View style={[styles.sample, lookOf(colors)[level].circle]} />;
}

const useStyles = makeStyles(({ colors }) => ({
  ring: { position: 'absolute', borderWidth: 2, borderColor: colors.primary },
  circle: { alignItems: 'center', justifyContent: 'center' },
  num: { fontFamily: fonts.bodySemi, fontSize: 13, lineHeight: 15, fontVariant: ['tabular-nums'] },
  bold: { fontFamily: fonts.bodyBold },
  mark: { position: 'absolute', top: -6, right: -6, width: 16, height: 16, borderRadius: 8, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  sample: { width: 16, height: 16, borderRadius: 8 },
}));
