import { Feather } from '@expo/vector-icons';
import { Redirect, useRouter } from 'expo-router';
import { useRef } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type AccessibilityActionEvent, type GestureResponderEvent } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Segmented } from '@/shared/ui/form';
import { colors, fonts, radii, sizes, type } from '@/shared/ui/theme';
import { hourAt } from './light-level';
import { useTodaysLightScreen, type LightScreenViewModel } from './use-todays-light';

const LEVEL_COLOR = { low: colors.uvLow, moderate: colors.uvMid, high: colors.uvHigh, none: colors.line, night: colors.line } as const;
// White reads on the high red; the title color on the green, the yellow and the night.
const ON_LEVEL = { low: colors.title, moderate: colors.title, high: colors.onPrimary, night: colors.title } as const;

function LevelPill({ level, text, big }: { level: keyof typeof ON_LEVEL; text: string; big?: boolean }) {
  return (
    <View style={[styles.pill, big && styles.pillBig, { backgroundColor: LEVEL_COLOR[level] }]}>
      <Text style={[styles.pillText, big && styles.pillTextBig, { color: ON_LEVEL[level] }]}>{text}</Text>
    </View>
  );
}

// The 24 hours, which are also the control to pick one: drag along them, or tap an hour. For screen readers
// it is an adjustable control; «Hora anterior» and «Hora siguiente» do the same without dragging.
export function HourStrip({ vm }: { vm: Pick<LightScreenViewModel, 'hours' | 'hour' | 'now' | 'detail' | 'setHour' | 'nextHour' | 'previousHour'> }) {
  const width = useRef(0);
  // React Native's gesture responder: the strip takes the touch, and the finger's x picks the hour.
  // The bars do not take touches, so `locationX` is always measured on the strip.
  const pick = (event: GestureResponderEvent) => vm.setHour(hourAt(event.nativeEvent.locationX, width.current));
  const hours = vm.hours ?? [];
  const onAction = (event: AccessibilityActionEvent) => {
    if (event.nativeEvent.actionName === 'increment') vm.nextHour();
    if (event.nativeEvent.actionName === 'decrement') vm.previousHour();
  };
  return (
    <View
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel="Hora"
      accessibilityValue={{ text: vm.detail ? `${vm.detail.label}, índice UV ${vm.detail.uv}, ${vm.detail.levelText}` : '' }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={onAction}
      onLayout={(e) => (width.current = e.nativeEvent.layout.width)}
      testID="hour-strip"
      style={styles.stripArea}
      onStartShouldSetResponder={() => true}
      onMoveShouldSetResponder={() => true}
      onResponderTerminationRequest={() => false}
      onResponderGrant={pick}
      onResponderMove={pick}
    >
      <View pointerEvents="none" style={styles.strip}>
        {hours.map((level, hour) => (
          <View key={hour} style={[styles.hour, { backgroundColor: LEVEL_COLOR[level] }]} />
        ))}
      </View>
      <View pointerEvents="none" style={[styles.mark, { left: `${((vm.hour + 0.5) / 24) * 100}%` }]} />
      <View pointerEvents="none" testID="now-mark" style={[styles.now, { left: `${vm.now * 100}%` }]} />
    </View>
  );
}

function HourButton({ label, icon, onPress, disabled }: { label: string; icon: 'chevron-left' | 'chevron-right'; onPress: () => void; disabled: boolean }) {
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

// «Luz del día»: the day's maximum with its level, how it changes hour by hour and why each level is so
// today, with its source, its time and the approximate place. Never says it is safe to go out.
export function TodaysLightScreen() {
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
            <View style={styles.placeRow}>
              <Feather name="map-pin" size={16} color={stale ? colors.caution : colors.text2} />
              <Text style={[styles.place, stale && styles.caution]}>{vm.place}</Text>
            </View>
            {vm.main && (
              <View style={styles.mainRow}>
                <Text accessibilityLabel={`Índice UV máximo ${vm.main.uvMax}`} style={styles.big}>
                  {vm.main.uvMax}
                </Text>
                <LevelPill level={vm.main.level} text={vm.main.levelText} big />
              </View>
            )}
            {vm.visibleLightNote && (
              <>
                <Text style={type.screenTitle}>La luz de hoy</Text>
                <Text style={styles.line}>{vm.visibleLightNote}</Text>
              </>
            )}
            {vm.summary && <Text style={[styles.line, stale && styles.caution]}>{vm.summary}</Text>}
            {vm.lowNote && <Text style={styles.line}>{vm.lowNote}</Text>}
          </View>
        )}

        {vm.ago && (
          <View style={styles.updatedRow}>
            <Text style={type.hint}>{vm.ago}</Text>
            {vm.refresh && (
              <Button
                title={vm.refresh.label}
                kind="text"
                disabled={vm.refresh.disabled}
                onPress={vm.onRefresh}
                icon={<Feather name="refresh-cw" size={16} color={colors.link} />}
              />
            )}
          </View>
        )}

        {stale && <Button title="Intentar otra vez" onPress={vm.retry} />}

        {vm.hours && vm.detail && (
          <View style={styles.section}>
            <View style={styles.sectionHead}>
              <Text accessibilityRole="header" style={type.section}>
                Por hora
              </Text>
              <Text style={type.caption}>Desliza para ver cada hora</Text>
            </View>
            <HourStrip vm={vm} />
            <View style={styles.hourScale}>
              {['0:00', '6:00', '12:00', '18:00', '24:00'].map((h) => (
                <Text key={h} style={type.caption}>
                  {h}
                </Text>
              ))}
            </View>

            <View style={styles.detail}>
              <View style={styles.detailHead}>
                <HourButton label="Hora anterior" icon="chevron-left" onPress={vm.previousHour} disabled={vm.hour === 0} />
                <View accessibilityLiveRegion="polite" style={styles.detailTitle}>
                  <Text testID="hour-label" style={styles.detailHour}>
                    {vm.detail.label}
                  </Text>
                  <LevelPill level={vm.detail.level} text={vm.detail.levelText} />
                </View>
                <HourButton label="Hora siguiente" icon="chevron-right" onPress={vm.nextHour} disabled={vm.hour === 23} />
              </View>
              <View style={styles.grid}>
                <Datum label="Índice UV" value={String(vm.detail.uv)} />
                {vm.detail.extra && (
                  <>
                    <Datum label="Con cielo despejado" value={vm.detail.extra.clearSky} />
                    <Datum label="Nubes" value={vm.detail.extra.clouds} />
                    <Datum label="Temperatura" value={vm.detail.extra.temperature} />
                  </>
                )}
              </View>
              {vm.detail.extra && <Text style={styles.note}>{vm.detail.extra.note}</Text>}
            </View>
          </View>
        )}

        {vm.levelInfo && (
          <View style={styles.section}>
            <Text accessibilityRole="header" style={type.section}>
              Niveles de hoy
            </Text>
            <Segmented label="Nivel" options={vm.levels} value={vm.level} onChange={vm.setLevel} />
            <View accessibilityLiveRegion="polite" style={styles.levelText}>
              <Text style={styles.levelTitle}>{vm.levelInfo.title}</Text>
              <Text style={type.body}>{vm.levelInfo.body}</Text>
              {vm.levelInfo.extra && <Text style={[type.body, styles.muted]}>{vm.levelInfo.extra}</Text>}
            </View>
          </View>
        )}

        {vm.place && <Text style={type.caption}>Fuente: Open-Meteo</Text>}
      </ScrollView>
    </SafeAreaView>
  );
}

function Datum({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.datum}>
      <Text style={type.caption}>{label}</Text>
      <Text style={styles.datumValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surface },
  nav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, minHeight: 48 },
  back: { flexDirection: 'row', alignItems: 'center', gap: 2, minWidth: 80, minHeight: 44 },
  backText: { ...type.control, color: colors.link },
  navTitle: { ...type.sheetTitle, textAlign: 'center' },
  content: { paddingHorizontal: sizes.screenPadding, paddingTop: 8, paddingBottom: 32, gap: 24 },
  block: { gap: 8 },
  placeRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  place: { ...type.control, color: colors.text2, flexShrink: 1 },
  caution: { color: colors.caution },
  mainRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  big: { fontFamily: fonts.displayBold, fontSize: 56, lineHeight: 60, color: colors.title },
  line: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: colors.text2 },
  pill: { borderRadius: radii.pill, paddingVertical: 4, paddingHorizontal: 10 },
  pillBig: { paddingVertical: 6, paddingHorizontal: 14 },
  pillText: { fontFamily: fonts.bodyBold, fontSize: 12, lineHeight: 16 },
  pillTextBig: { fontSize: 14, lineHeight: 18 },
  updatedRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginTop: -12, borderTopWidth: 1, borderTopColor: colors.line, paddingTop: 4 },
  section: { gap: 12 },
  sectionHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 },
  stripArea: { height: 48, justifyContent: 'center' },
  strip: { flexDirection: 'row', gap: 2, height: 32, borderRadius: 8, overflow: 'hidden' },
  hour: { flex: 1 },
  mark: { position: 'absolute', top: 4, bottom: 4, width: 3, marginLeft: -1.5, borderRadius: 2, backgroundColor: colors.title },
  now: { position: 'absolute', top: 0, width: 0, height: 0, marginLeft: -5, borderLeftWidth: 5, borderRightWidth: 5, borderTopWidth: 6, borderLeftColor: 'transparent', borderRightColor: 'transparent', borderTopColor: colors.link },
  hourScale: { flexDirection: 'row', justifyContent: 'space-between', marginTop: -8 },
  detail: { backgroundColor: colors.soft, borderRadius: radii.card, paddingTop: 8, paddingHorizontal: 8, paddingBottom: 16, gap: 12 },
  detailHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  detailTitle: { flexDirection: 'row', alignItems: 'center', gap: 8, flexShrink: 1 },
  detailHour: { fontFamily: fonts.displayBold, fontSize: 18, lineHeight: 23, color: colors.title },
  hourButton: { width: 44, height: 44, borderRadius: radii.control, borderWidth: 1.5, borderColor: colors.line, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  hourButtonPressed: { backgroundColor: colors.chosen },
  disabled: { opacity: 0.4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 12, paddingHorizontal: 8 },
  datum: { width: '50%', gap: 2 },
  datumValue: { fontFamily: fonts.bodySemi, fontSize: 16, lineHeight: 22, color: colors.text },
  note: { ...type.body, fontSize: 13, lineHeight: 18, color: colors.text2, paddingHorizontal: 8 },
  levelText: { gap: 4 },
  levelTitle: { ...type.question, fontSize: 14 },
  muted: { color: colors.muted },
});
