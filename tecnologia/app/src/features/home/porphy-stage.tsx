import { Feather } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect } from 'expo-router';
import { useCallback, useRef } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withSequence, withTiming } from 'react-native-reanimated';
import { Porphy } from '@/shared/ui/porphy';
import { fonts, radii } from '@/shared/ui/theme';
import type { Pose, Scene, Stage, StageButton } from './use-home';

const HILL = { day: require('../../../assets/home/hill-day.svg'), night: require('../../../assets/home/hill-night.svg') };
const SUN = require('../../../assets/home/sun.svg');
const MOON = require('../../../assets/home/moon.svg');
const STARS = [
  { left: '58%', top: 14, size: 3, opacity: 0.7 },
  { left: '74%', top: 30, size: 2, opacity: 0.7 },
  { left: '44%', top: 26, size: 2, opacity: 0.7 },
  { left: '66%', top: 52, size: 3, opacity: 0.45 },
  { left: '36%', top: 10, size: 3, opacity: 0.5 },
] as const;
const INK = '#221B47';
const QUIET_INK = { day: '#5A4292', night: '#F0ECFB' };
const HIT = { top: 5, bottom: 5 }; // 48 dp to tap

// Porphy's stage inside the «Hoy» card (the prototype's .hm-stage): a cream sky with a soft sun by day, an indigo
// one with stars and a moon at night; Porphy, the white bubble and the buttons on the yellow hill. Its colors are
// the scene's own, the same in light and dark. At the moment the day becomes logged, the bubble fades in and Porphy
// hops, once, and never with the phone's «reduce motion» on.
export function PorphyStage({
  scene,
  pose,
  stage,
  ready,
  logged,
  onPress,
}: {
  scene: Scene;
  pose: Pose;
  stage: Stage;
  ready: boolean;
  logged: boolean;
  onPress: (action: StageButton['action']) => void;
}) {
  const day = scene === 'day';
  const reduced = useReducedMotion();
  const shown = useSharedValue(1);
  const lift = useSharedValue(0);
  const before = useRef<boolean | null>(null); // null until what is saved today is known
  // On focus: a day saved in the log is celebrated when the person comes back here.
  useFocusEffect(
    useCallback(() => {
      if (!ready) return;
      if (logged && before.current === false && !reduced) {
        shown.set(0);
        shown.set(withTiming(1, { duration: 220, easing: Easing.out(Easing.cubic) }));
        lift.set(withDelay(160, withSequence(withTiming(-8, { duration: 190 }), withTiming(0, { duration: 230 }))));
      }
      before.current = logged;
    }, [ready, logged, reduced, shown, lift]),
  );
  const bubbleStyle = useAnimatedStyle(() => ({ opacity: shown.value, transform: [{ translateY: (1 - shown.value) * 4 }] }));
  const hop = useAnimatedStyle(() => ({ transform: [{ translateY: lift.value }] }));
  const main = logged ? (day ? styles.editDay : styles.editNight) : day ? styles.ctaDay : styles.ctaNight;
  const mainInk = logged ? (day ? INK : '#FFFFFF') : day ? '#FFFFFF' : INK;

  return (
    <View testID={`stage-${scene}-${pose}`} style={styles.scene}>
      <LinearGradient colors={day ? ['#FFFDF7', '#FFF6E6'] : ['#2B2260', '#4A3A8E']} style={StyleSheet.absoluteFill} />
      <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={StyleSheet.absoluteFill}>
        {day ? (
          <Image source={SUN} style={styles.sun} />
        ) : (
          <>
            {STARS.map((s) => (
              <View key={s.left} style={{ position: 'absolute', left: s.left, top: s.top, width: s.size, height: s.size, borderRadius: s.size, backgroundColor: '#F0ECFB', opacity: s.opacity }} />
            ))}
            <Image source={MOON} style={styles.moon} />
          </>
        )}
      </View>

      <View style={styles.row}>
        <Animated.View style={[styles.porphy, hop]}>
          <Porphy pose={pose} width={74} />
        </Animated.View>
        <Animated.View style={[styles.talk, bubbleStyle]}>
          <View accessibilityLiveRegion="polite" style={[styles.bubble, day && styles.bubbleDay]}>
            <View style={[styles.tip, day && styles.tipDay]} />
            <Text style={styles.title}>{stage.title}</Text>
            {stage.summary && <Text style={styles.summary}>{stage.summary}</Text>}
            {stage.count && <Text style={styles.count}>{stage.count}</Text>}
          </View>
        </Animated.View>
      </View>

      <View style={styles.answer}>
        <Image source={HILL[scene]} contentFit="fill" accessible={false} style={styles.hill} />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={stage.main.label}
          hitSlop={HIT}
          onPress={() => onPress(stage.main.action)}
          style={({ pressed }) => [styles.main, main, pressed && styles.pressed]}>
          <Text style={[logged ? styles.editText : styles.ctaText, { color: mainInk }]}>{stage.main.label}</Text>
          <Feather name="chevron-right" size={15} color={mainInk} />
        </Pressable>
        {stage.quiet && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={stage.quiet.label}
            hitSlop={HIT}
            onPress={() => stage.quiet && onPress(stage.quiet.action)}
            style={({ pressed }) => [styles.quiet, pressed && styles.pressed]}>
            <Text style={[styles.quietText, { color: QUIET_INK[scene] }]}>{stage.quiet.label}</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  scene: { marginTop: 12, marginHorizontal: -16, paddingHorizontal: 16, paddingTop: 12, paddingBottom: 14, overflow: 'hidden' },
  sun: { position: 'absolute', right: -30, top: -34, width: 110, height: 110 },
  moon: { position: 'absolute', right: 14, top: 10, width: 18, height: 18 },
  row: { flexDirection: 'row', alignItems: 'flex-end', gap: 10 },
  porphy: { marginBottom: -6, zIndex: 1 },
  talk: { flex: 1, paddingBottom: 12 },
  bubble: { backgroundColor: '#FFFFFF', borderRadius: radii.control, borderBottomLeftRadius: 4, paddingHorizontal: 11, paddingVertical: 7, gap: 3 },
  bubbleDay: { borderWidth: 1, borderColor: '#EBDDB5' },
  tip: { position: 'absolute', left: -5, bottom: 8, width: 10, height: 10, backgroundColor: '#FFFFFF', transform: [{ rotate: '45deg' }] },
  tipDay: { left: -6, borderLeftWidth: 1, borderBottomWidth: 1, borderColor: '#EBDDB5' },
  title: { fontFamily: fonts.bodyBold, fontSize: 14, lineHeight: 19, color: INK },
  summary: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18, color: '#424362' },
  count: { fontFamily: fonts.body, fontSize: 12, lineHeight: 16, color: '#6E6585' },
  answer: { marginTop: 24, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  hill: { position: 'absolute', left: -16, right: -16, top: -20, bottom: -14 },
  main: {
    flexGrow: 1,
    flexBasis: 128,
    minHeight: 38,
    borderRadius: radii.control,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 4,
  },
  ctaDay: { backgroundColor: '#352A6F', borderColor: '#352A6F' },
  ctaNight: { backgroundColor: '#FFB805', borderColor: '#FFB805' },
  editDay: { backgroundColor: '#FFFFFF', borderColor: 'rgba(53,42,111,0.45)' },
  editNight: { backgroundColor: 'rgba(255,255,255,0.1)', borderColor: 'rgba(255,255,255,0.6)' },
  ctaText: { fontFamily: fonts.displayBold, fontSize: 13, lineHeight: 17, letterSpacing: 1, textTransform: 'uppercase' },
  editText: { flexShrink: 1, fontFamily: fonts.bodySemi, fontSize: 13, lineHeight: 17, textAlign: 'center' },
  quiet: { minHeight: 38, justifyContent: 'center', paddingHorizontal: 12 },
  quietText: { fontFamily: fonts.bodySemi, fontSize: 13, lineHeight: 17 },
  pressed: { opacity: 0.85 },
});
