import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import type { ComponentProps } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GroupCard, GroupRow, SectionLabel } from '@/shared/ui/blocks';
import { ScreenHead } from '@/shared/ui/screen-head';
import { ScreenNav } from '@/shared/ui/screen-nav';
import { fonts, makeStyles, radii, sizes, useTheme } from '@/shared/ui/theme';
import { useMyPorphyria } from './use-my-porphyria';

type ViewModel = ReturnType<typeof useMyPorphyria>;
const TRIGGER_ICON: Record<ViewModel['triggers'][number]['icon'], ComponentProps<typeof MaterialCommunityIcons>['name']> = {
  drugs: 'pill',
  fasting: 'food-off-outline',
  hormones: 'calendar-month-outline',
  alcohol: 'glass-wine',
  stress: 'lightning-bolt-outline',
  smoking: 'smoking',
  sun: 'white-balance-sunny',
  light: 'lightbulb-on-outline',
  iron: 'water-outline',
  hepatitis: 'virus-outline',
};

// «Mi porfiria» with the prototype's head, the known triggers with their icon, the texts with their source, the
// videos and the way to porphyria.lat.
export function MyPorphyriaScreen() {
  const styles = useStyles();
  const { colors, type } = useTheme();
  const vm = useMyPorphyria();
  const router = useRouter();
  return (
    <SafeAreaView style={styles.safe}>
      <ScreenNav onBack={() => (router.canGoBack() ? router.back() : router.replace('/home'))} />
      <ScrollView contentContainerStyle={styles.content}>
        <ScreenHead kicker={vm.kicker} title={vm.title} chip={vm.chip} text={vm.summary} />

        {vm.triggers.length > 0 && (
          <View style={styles.section}>
            <SectionLabel>Desencadenantes conocidos</SectionLabel>
            <View style={styles.triggers}>
              {vm.triggers.map((t) => (
                <View key={t.label} style={styles.trigger}>
                  <MaterialCommunityIcons name={TRIGGER_ICON[t.icon]} size={20} color={colors.tintTypeInk} accessibilityElementsHidden importantForAccessibility="no" />
                  <Text style={styles.triggerText}>{t.label}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        <View style={styles.section}>
          {vm.general && <SectionLabel>{vm.general}</SectionLabel>}
          {vm.texts.map((t) => (
            <View key={t.id} style={styles.card}>
              <Text accessibilityRole="header" style={styles.cardTitle}>
                {t.title}
              </Text>
              <Text style={type.body}>{t.body}</Text>
              <Text style={type.caption}>
                {t.source} · {t.reviewed}
              </Text>
              <Pressable accessibilityRole="link" accessibilityLabel={`Más en porphyria.lat sobre ${t.title}`} onPress={vm.openSite} style={styles.more}>
                <Text style={styles.moreText}>Más en porphyria.lat</Text>
                <Feather name="chevron-right" size={16} color={colors.link} />
              </Pressable>
            </View>
          ))}
        </View>

        {vm.videos.length > 0 && (
          <View style={styles.section}>
            <SectionLabel>Vídeos</SectionLabel>
            {vm.videos.map((v) => (
              <Video key={v.id} video={v} Player={vm.Player} />
            ))}
          </View>
        )}

        <View style={styles.section}>
          <GroupCard>
            <GroupRow icon="book-open" title="Biblioteca" subtitle="Artículos en porphyria.lat" onPress={vm.openLibrary} />
            <GroupRow icon="stethoscope" tone="community" title="Especialistas" subtitle="En porphyria.lat" onPress={vm.openSpecialists} />
          </GroupCard>
        </View>
        <Text style={[type.caption, styles.version]}>{vm.version}</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

// Its picture with the play button; playing, the player takes its place inside the card.
function Video({ video, Player }: { video: ViewModel['videos'][number]; Player: ViewModel['Player'] }) {
  const styles = useStyles();
  const { type } = useTheme();
  const info = (
    <View style={styles.flex}>
      <Text style={type.question}>{video.title}</Text>
      <Text style={type.hint}>{video.line}</Text>
    </View>
  );
  return (
    <View style={styles.video}>
      {video.playing ? (
        <>
          <Player uri={video.url} title={video.title} captionsUri={video.captionsUrl} onError={video.failed} />
          <View style={styles.videoRow}>{info}</View>
        </>
      ) : (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Ver el vídeo: ${video.title}. ${video.line}`}
          onPress={() => void video.play()}
          style={({ pressed }) => [styles.videoRow, pressed && styles.pressed]}>
          <View style={styles.poster}>
            {video.posterUrl ? (
              <Image source={video.posterUrl} contentFit="cover" style={styles.fill} />
            ) : (
              <LinearGradient colors={['#352A6F', '#63499F']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.fill} />
            )}
            <View style={styles.play}>
              <Feather name="play" size={16} color="#352A6F" />
            </View>
          </View>
          {info}
        </Pressable>
      )}
      {video.offline && (
        <Text accessibilityLiveRegion="polite" style={styles.offline}>
          Sin conexión. Prueba cuando tengas internet.
        </Text>
      )}
    </View>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  safe: { flex: 1, backgroundColor: colors.surface },
  content: { padding: sizes.screenPadding, paddingTop: 4, gap: 18 },
  section: { gap: 10 },
  flex: { flex: 1, gap: 2 },
  triggers: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  trigger: {
    flexGrow: 1,
    flexBasis: '46%',
    minHeight: sizes.touch,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: radii.control,
    backgroundColor: colors.tintType,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  triggerText: { flex: 1, fontFamily: fonts.bodySemi, fontSize: 13, lineHeight: 18, color: colors.title },
  card: { borderWidth: 1, borderColor: colors.line, borderRadius: radii.card, paddingHorizontal: 16, paddingTop: 14, paddingBottom: 4, gap: 6 },
  cardTitle: { fontFamily: fonts.bodyBold, fontSize: 16, lineHeight: 22, color: colors.title },
  more: { minHeight: sizes.touch, flexDirection: 'row', alignItems: 'center', gap: 2 },
  moreText: { fontFamily: fonts.bodySemi, fontSize: 14, lineHeight: 19, color: colors.link },
  video: { borderWidth: 1, borderColor: colors.line, borderRadius: radii.card, overflow: 'hidden' },
  videoRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, minHeight: sizes.touch },
  pressed: { backgroundColor: colors.soft },
  poster: { width: 84, height: 60, borderRadius: 10, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  fill: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 },
  play: { width: 30, height: 30, borderRadius: 15, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', paddingLeft: 2 },
  offline: { paddingHorizontal: 12, paddingBottom: 12, fontFamily: fonts.bodySemi, fontSize: 13, lineHeight: 18, color: colors.text2 },
  version: { marginTop: 6, textAlign: 'center' },
}));
