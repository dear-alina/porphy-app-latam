import { Feather } from '@expo/vector-icons';
import { Redirect, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Animated, Modal, Pressable, ScrollView, StyleSheet, Text, View, type AccessibilityActionEvent, type GestureResponderEvent } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/shared/ui/form';
import { fonts, makeStyles, radii, sizes, useTheme, space } from '@/shared/ui/theme';
import { hourAt, hourText, SCALE_LABELS, type LevelRow } from './light-level';
import { useTodaysLightScreen, type LightScreenViewModel } from './use-todays-light';

type Tone = 'low' | 'moderate' | 'high' | 'night';
// The UV scale's colors in the light or dark palette. The text on a level: the title color on the green, the
// yellow and the night, and white on the high red; in dark, the dark surface on every level.
function useTones() {
  const { colors, scheme } = useTheme();
  const onLight = scheme === 'dark' ? colors.surface : colors.title;
  return {
    level: { low: colors.uvLow, moderate: colors.uvMid, high: colors.uvHigh, none: colors.line, night: colors.line } as const,
    on: { low: onLight, moderate: onLight, high: scheme === 'dark' ? colors.surface : colors.onPrimary, night: scheme === 'dark' ? colors.text2 : colors.title } as Record<Tone, string>,
    soft: { low: colors.uvLowSoft, moderate: colors.uvMidSoft, high: colors.uvHighSoft, night: colors.nightSoft } as Record<Tone, string>,
    ink: { low: colors.uvLowInk, moderate: colors.uvMidInk, high: colors.uvHighInk, night: colors.text2 } as Record<Tone, string>,
  };
}

function LevelPill({ level, text, big }: { level: Tone; text: string; big?: boolean }) {
  const tones = useTones();
  const styles = useStyles();
  return (
    <View style={[styles.pill, big && styles.pillBig, { backgroundColor: tones.level[level] }]}>
      <Text style={[styles.pillText, big && styles.pillTextBig, { color: tones.on[level] }]}>{text}</Text>
    </View>
  );
}

const MARK_WIDTH = 4;
const BUBBLE_HALF = 60;

// The 24 hours, which are also the control to pick one: drag along them, or tap an hour. The mark follows
// the finger with an Animated value, without drawing the screen again; the hour changes only when the
// finger reaches another one, and on release the mark springs to the hour's center. For screen readers it
// is an adjustable control; «Hora anterior» and «Hora siguiente» do the same without dragging.
export function HourStrip({ vm }: { vm: Pick<LightScreenViewModel, 'hours' | 'hour' | 'now' | 'detail' | 'setHour' | 'nextHour' | 'previousHour'> }) {
  const tones = useTones();
  const styles = useStyles();
  const [width, setWidth] = useState(0);
  const [x] = useState(() => new Animated.Value(0));
  const [dragging, setDragging] = useState(false);
  const center = ((vm.hour + 0.5) / 24) * width;
  // The bubble follows the mark but stays inside the strip.
  const edge = Math.min(BUBBLE_HALF, width / 2);
  const bubbleX = x.interpolate({ inputRange: [edge, Math.max(edge + 1, width - edge)], outputRange: [edge, Math.max(edge + 1, width - edge)], extrapolate: 'clamp' });

  useEffect(() => {
    if (dragging || width === 0) return;
    Animated.spring(x, { toValue: center, useNativeDriver: true, speed: 24, bounciness: 6 }).start();
  }, [center, dragging, width, x]);

  // The bars do not take touches, so `locationX` is always measured on the strip.
  const follow = (event: GestureResponderEvent) => {
    const at = Math.min(width, Math.max(0, event.nativeEvent.locationX));
    x.setValue(at);
    const next = hourAt(at, width);
    if (next !== vm.hour) vm.setHour(next);
  };
  const grab = (event: GestureResponderEvent) => {
    setDragging(true);
    follow(event);
  };
  const drop = () => setDragging(false);
  const onAction = (event: AccessibilityActionEvent) => {
    if (event.nativeEvent.actionName === 'increment') vm.nextHour();
    if (event.nativeEvent.actionName === 'decrement') vm.previousHour();
  };
  const hours = vm.hours ?? [];
  return (
    <View
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel="Hora"
      accessibilityValue={{ text: vm.detail ? `${vm.detail.label}, índice UV ${vm.detail.uv}, ${vm.detail.levelText}` : '' }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={onAction}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      testID="hour-strip"
      style={styles.stripArea}
      onStartShouldSetResponder={() => true}
      onMoveShouldSetResponder={() => true}
      onResponderTerminationRequest={() => false}
      onResponderGrant={grab}
      onResponderMove={follow}
      onResponderRelease={drop}
      onResponderTerminate={drop}
    >
      <View pointerEvents="none" style={styles.strip}>
        {hours.map((level, hour) => (
          <View key={hour} style={[styles.hour, { backgroundColor: tones.level[level] }]} />
        ))}
      </View>
      <View pointerEvents="none" testID="now-mark" style={[styles.now, { left: `${vm.now * 100}%` }]} />
      <Animated.View pointerEvents="none" testID="hour-mark" style={[styles.mark, { transform: [{ translateX: x }] }]} />
      {dragging && (
        <Animated.View pointerEvents="none" style={[styles.bubbleSlot, { transform: [{ translateX: bubbleX }] }]}>
          <View style={styles.bubble}>
            <Text testID="hour-bubble" style={styles.bubbleText}>
              {hourText(vm.hour)}
            </Text>
          </View>
        </Animated.View>
      )}
    </View>
  );
}

function SquareButton({ label, icon, onPress, disabled }: { label: string; icon: 'chevron-left' | 'chevron-right'; onPress: () => void; disabled: boolean }) {
  const styles = useStyles();
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.hourButton, pressed && styles.hourButtonPressed, disabled && styles.disabled]}
    >
      <Feather name={icon} size={20} color={colors.primary} />
    </Pressable>
  );
}

function LevelsSheet({ rows, onClose }: { rows: LevelRow[]; onClose: () => void }) {
  const tones = useTones();
  const styles = useStyles();
  const { colors, type } = useTheme();
  return (
    <View style={styles.backdrop}>
      <Pressable accessibilityRole="button" accessibilityLabel="Cerrar niveles de hoy" onPress={onClose} style={StyleSheet.absoluteFill} />
      <View accessibilityViewIsModal style={styles.sheet}>
        <View style={styles.handle} />
        <View style={styles.sheetHead}>
          <Text accessibilityRole="header" style={type.sheetTitle}>
            Niveles de hoy
          </Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Cerrar" onPress={onClose} style={styles.iconButton}>
            <Feather name="x" size={20} color={colors.text2} />
          </Pressable>
        </View>
        <View style={styles.levelList}>
          {rows.map((row, i) => (
            <View key={row.level} style={[styles.levelRow, i > 0 && styles.levelRowLine, row.now && styles.levelRowNow]}>
              <View style={[styles.swatch, { backgroundColor: tones.level[row.level] }, row.level === 'night' && styles.nightSwatch]} />
              <View style={styles.levelText}>
                <View style={styles.levelTitleRow}>
                  <Text style={styles.levelTitle}>{row.title}</Text>
                  {row.now && (
                    <View style={styles.nowTag}>
                      <Text style={styles.nowTagText}>Ahora</Text>
                    </View>
                  )}
                </View>
                <Text style={type.body}>{row.hours}</Text>
              </View>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

// «Luz del día»: the day's maximum with its level, how it changes hour by hour and, in a sheet, the hours
// of each level today, with its source, its time and the approximate place. Never says it is safe to go out.
export function TodaysLightScreen() {
  const tones = useTones();
  const styles = useStyles();
  const { colors, type } = useTheme();
  const vm = useTodaysLightScreen();
  const router = useRouter();
  const back = () => (router.canGoBack() ? router.back() : router.replace('/home'));
  // Light does not affect AIP, ADP or the hepatic family: there is no light screen for them.
  if (vm.status === 'hidden') return <Redirect href="/home" />;
  const stale = vm.status === 'stale';

  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <View style={styles.nav}>
        <Pressable accessibilityRole="button" accessibilityLabel="Volver" onPress={back} hitSlop={8} style={styles.back}>
          <Feather name="chevron-left" size={20} color={colors.link} />
          <Text style={styles.backText}>Volver</Text>
        </Pressable>
        <Text accessibilityRole="header" style={styles.navTitle}>
          Luz del día
        </Text>
        <View style={styles.back} />
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        {vm.status === 'loading' && <Text style={type.hint}>Buscando la luz de tu zona…</Text>}

        {vm.status === 'needs-permission' && (
          <View style={styles.block}>
            <Text style={type.body}>Activa la ubicación aproximada para ver la luz de tu zona.</Text>
            <Button title="Activar ubicación" onPress={() => void vm.activate()} />
          </View>
        )}

        {vm.status === 'unavailable' && (
          <View style={styles.block}>
            <Text style={type.body}>No pudimos traer la luz de hoy.</Text>
            <Button title="Intentar otra vez" onPress={vm.retry} />
          </View>
        )}

        {vm.place && (
          <View style={styles.block}>
            {vm.main ? (
              <View
                accessible
                accessibilityLabel={`Índice UV máximo de hoy, ${vm.place}: ${vm.main.uvMax}, ${vm.main.levelText}`}
                style={[styles.hero, { backgroundColor: stale ? colors.soft : tones.soft[vm.main.level] }]}
              >
                <View style={styles.heroText}>
                  <Text style={styles.heroLabel}>Índice UV máximo de hoy</Text>
                  <Text style={styles.big}>{vm.main.uvMax}</Text>
                  <View style={styles.placeRow}>
                    <Feather name="map-pin" size={12} color={stale ? colors.caution : colors.text2} />
                    <Text style={[styles.place, stale && styles.caution]}>{vm.place}</Text>
                  </View>
                </View>
                <LevelPill level={vm.main.level} text={vm.main.levelText} big />
              </View>
            ) : (
              <View style={styles.placeRow}>
                <Feather name="map-pin" size={16} color={stale ? colors.caution : colors.text2} />
                <Text style={[styles.place, stale && styles.caution]}>{vm.place}</Text>
              </View>
            )}
            {vm.visibleLightNote && (
              <>
                <Text style={type.screenTitle}>La luz de hoy</Text>
                <Text style={styles.line}>{vm.visibleLightNote}</Text>
              </>
            )}
            {vm.summary && <Text style={[styles.line, stale && styles.caution]}>{vm.summary}</Text>}
          </View>
        )}

        {stale && <Button title="Intentar otra vez" onPress={vm.retry} />}

        {vm.hours && vm.detail && (
          <View style={styles.section}>
            <View style={styles.sectionHead}>
              <Text accessibilityRole="header" style={type.section}>
                Por hora
              </Text>
              <Pressable accessibilityRole="button" accessibilityLabel="Ver niveles de hoy" onPress={vm.openLevels} style={styles.iconButton}>
                <Feather name="info" size={20} color={colors.link} />
              </Pressable>
            </View>
            <HourStrip vm={vm} />
            <View style={styles.hourScale}>
              {SCALE_LABELS.map((label, i) => (
                <Text key={i} style={type.caption}>
                  {label}
                </Text>
              ))}
            </View>

            <View style={styles.detail}>
              <View style={styles.detailHead}>
                <SquareButton label="Hora anterior" icon="chevron-left" onPress={vm.previousHour} disabled={vm.hour === 0} />
                <View accessibilityLiveRegion="polite" style={styles.detailTitle}>
                  <Text testID="hour-label" style={styles.detailHour}>
                    {vm.detail.label}
                  </Text>
                  <LevelPill level={vm.detail.level} text={vm.detail.levelText} />
                </View>
                <SquareButton label="Hora siguiente" icon="chevron-right" onPress={vm.nextHour} disabled={vm.hour === 23} />
              </View>
              <View style={styles.detailBody}>
                <View style={[styles.chip, { backgroundColor: tones.soft[vm.detail.level] }]}>
                  <Text accessibilityLabel={`Índice UV ${vm.detail.uv}`} style={[styles.chipText, { color: tones.ink[vm.detail.level] }]}>
                    {vm.detail.uv}
                  </Text>
                </View>
                <View style={styles.detailLines}>
                  <Text style={styles.detailCaption}>Índice UV a esta hora</Text>
                  {vm.detail.cloudLine && <Text style={styles.detailLine}>{vm.detail.cloudLine}</Text>}
                </View>
              </View>
            </View>
          </View>
        )}

        {vm.sunNote && (
          <View style={styles.sunNote}>
            <Feather name="sun" size={16} color={colors.link} />
            <Text style={styles.sunNoteText}>{vm.sunNote}</Text>
          </View>
        )}

        {vm.foot && (
          <View style={styles.foot}>
            <View accessibilityLiveRegion="polite" style={styles.footText}>
              <Text style={type.caption}>{vm.foot}</Text>
              {vm.refresh?.wait && <Text style={type.caption}>{vm.refresh.wait}</Text>}
            </View>
            {vm.refresh && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Actualizar"
                accessibilityState={{ disabled: vm.refresh.waiting }}
                onPress={vm.onRefresh}
                style={[styles.iconButton, vm.refresh.waiting && styles.disabled]}
              >
                <Feather name="refresh-cw" size={18} color={colors.link} />
              </Pressable>
            )}
          </View>
        )}
      </ScrollView>

      <Modal visible={vm.levelsOpen && vm.levelRows !== null} transparent animationType="slide" onRequestClose={vm.closeLevels}>
        {vm.levelRows && <LevelsSheet rows={vm.levelRows} onClose={vm.closeLevels} />}
      </Modal>
    </SafeAreaView>
  );
}

const useStyles = makeStyles(({ colors, type }) => ({
  safe: { flex: 1, backgroundColor: colors.surface },
  nav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, minHeight: 48 },
  back: { flexDirection: 'row', alignItems: 'center', gap: 2, minWidth: 80, minHeight: 48 },
  backText: { ...type.control, color: colors.link },
  navTitle: { ...type.sheetTitle, textAlign: 'center' },
  content: { paddingHorizontal: sizes.screenPadding, paddingTop: space.screenTop, paddingBottom: 32, gap: space.section },
  block: { gap: 8 },
  hero: { flexDirection: 'row', alignItems: 'center', gap: 16, borderRadius: radii.card, paddingVertical: 14, paddingHorizontal: 18 },
  heroText: { flex: 1, gap: 2 },
  heroLabel: { fontFamily: fonts.bodySemi, fontSize: 13, lineHeight: 18, color: colors.text2 },
  big: { fontFamily: fonts.displayBold, fontSize: 56, lineHeight: 60, color: colors.title },
  placeRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  place: { fontFamily: fonts.body, fontSize: 12, lineHeight: 16, color: colors.text2, flexShrink: 1 },
  caution: { color: colors.caution },
  line: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: colors.text2 },
  pill: { borderRadius: radii.pill, paddingVertical: 4, paddingHorizontal: 10 },
  pillBig: { paddingVertical: 8, paddingHorizontal: 16 },
  pillText: { fontFamily: fonts.bodyBold, fontSize: 12, lineHeight: 16 },
  pillTextBig: { fontSize: 15, lineHeight: 19 },
  section: { gap: 8 },
  sectionHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: -10, marginRight: -12 },
  stripArea: { height: 48, justifyContent: 'center', marginTop: 18 },
  strip: { flexDirection: 'row', gap: 1, height: 32, borderRadius: 8, overflow: 'hidden' },
  hour: { flex: 1 },
  mark: { position: 'absolute', left: 0, top: 4, bottom: 4, width: MARK_WIDTH, marginLeft: -MARK_WIDTH / 2, borderRadius: 2, backgroundColor: colors.title, borderWidth: 1, borderColor: colors.surface },
  bubbleSlot: { position: 'absolute', left: 0, top: -30, width: BUBBLE_HALF * 2, marginLeft: -BUBBLE_HALF, alignItems: 'center' },
  bubble: { borderRadius: radii.pill, paddingVertical: 4, paddingHorizontal: 10, backgroundColor: colors.title },
  bubbleText: { fontFamily: fonts.bodyBold, fontSize: 12, lineHeight: 16, color: colors.onPrimary },
  now: { position: 'absolute', top: 0, width: 0, height: 0, marginLeft: -5, borderLeftWidth: 5, borderRightWidth: 5, borderTopWidth: 6, borderLeftColor: 'transparent', borderRightColor: 'transparent', borderTopColor: colors.link },
  hourScale: { flexDirection: 'row', justifyContent: 'space-between', marginTop: -6 },
  detail: { backgroundColor: colors.surface, borderWidth: 1.5, borderColor: colors.line, borderRadius: radii.card, paddingTop: 8, paddingHorizontal: 8, paddingBottom: 14, gap: 10, marginTop: 8 },
  detailHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  detailTitle: { flexDirection: 'row', alignItems: 'center', gap: 8, flexShrink: 1 },
  detailHour: { fontFamily: fonts.displayBold, fontSize: 18, lineHeight: 23, color: colors.title, flexShrink: 1 },
  detailBody: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 8 },
  chip: { width: 56, height: 56, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  chipText: { fontFamily: fonts.displayBold, fontSize: 32, lineHeight: 38 },
  detailLines: { flex: 1, gap: 2 },
  detailCaption: { fontFamily: fonts.bodySemi, fontSize: 13, lineHeight: 18, color: colors.title },
  detailLine: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18, color: colors.text2 },
  hourButton: { width: 48, height: 48, borderRadius: radii.control, backgroundColor: colors.soft, alignItems: 'center', justifyContent: 'center' },
  hourButtonPressed: { backgroundColor: colors.chosen },
  disabled: { opacity: 0.4 },
  iconButton: { width: 48, height: 48, borderRadius: radii.control, alignItems: 'center', justifyContent: 'center' },
  sunNote: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  sunNoteText: { flex: 1, fontFamily: fonts.body, fontSize: 13, lineHeight: 18, color: colors.text2 },
  foot: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginTop: -8, borderTopWidth: 1, borderTopColor: colors.line, paddingTop: 4, marginRight: -12 },
  footText: { flex: 1, gap: 2 },
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(20, 18, 31, 0.45)' },
  sheet: { backgroundColor: colors.surface, borderTopLeftRadius: 20, borderTopRightRadius: 20, paddingTop: 8, paddingHorizontal: sizes.screenPadding, paddingBottom: 28, gap: 12 },
  handle: { alignSelf: 'center', width: 36, height: 4, borderRadius: 2, backgroundColor: colors.line },
  sheetHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginRight: -12 },
  levelList: { borderWidth: 1, borderColor: colors.line, borderRadius: radii.control, overflow: 'hidden' },
  levelRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingVertical: 12, paddingHorizontal: 14, backgroundColor: colors.surface },
  levelRowLine: { borderTopWidth: 1, borderTopColor: colors.line },
  levelRowNow: { backgroundColor: colors.soft },
  swatch: { width: 12, height: 12, marginTop: 4, borderRadius: 3 },
  nightSwatch: { borderWidth: 1, borderColor: colors.muted },
  levelText: { flex: 1, gap: 2 },
  levelTitleRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8 },
  levelTitle: { fontFamily: fonts.bodyBold, fontSize: 14, lineHeight: 20, color: colors.title },
  nowTag: { borderRadius: radii.pill, paddingVertical: 2, paddingHorizontal: 8, backgroundColor: colors.primary },
  nowTagText: { fontFamily: fonts.bodyBold, fontSize: 11, lineHeight: 14, color: colors.onPrimary },
}));
