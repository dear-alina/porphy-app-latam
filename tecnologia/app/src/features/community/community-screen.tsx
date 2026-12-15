import { Feather } from '@expo/vector-icons';
import { Redirect, useRouter } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GroupCard, GroupRow, IconBox, InfoBox } from '@/shared/ui/blocks';
import { BottomSheet, SheetButton } from '@/shared/ui/bottom-sheet';
import { Button, Checkbox } from '@/shared/ui/form';
import { FieldError } from '@/shared/ui/notices';
import { ScreenHead } from '@/shared/ui/screen-head';
import { ScreenNav } from '@/shared/ui/screen-nav';
import { fonts, makeStyles, radii, sizes, space, useTheme } from '@/shared/ui/theme';
import { useCommunity } from './use-community';

type ViewModel = ReturnType<typeof useCommunity>;

// «Comunidad» as the prototype's «UPA Community»: the events in cards, and the list below.
export function CommunityScreen() {
  const styles = useStyles();
  const vm = useCommunity();
  const router = useRouter();
  if (!vm.on) return <Redirect href="/home" />;
  return (
    <SafeAreaView style={styles.safe}>
      <ScreenNav onBack={() => (router.canGoBack() ? router.back() : router.replace('/home'))} />
      <ScrollView contentContainerStyle={styles.content}>
        <ScreenHead kicker="Tu comunidad" title="Eventos y grupos" chip="Próximas sesiones · apúntate aquí" />
        {vm.events.length === 0 && <InfoBox>No hay eventos por ahora.</InfoBox>}
        {vm.events.map((e) => (
          <EventCard key={e.id} event={e} />
        ))}
        <View style={styles.list}>
          <GroupCard>
            <GroupRow icon="stethoscope" tone="light" title="Buscar un especialista" subtitle="En porphyria.lat" onPress={vm.openSpecialists} />
            <GroupRow icon="book-open" tone="drug" title="Biblioteca UPA" subtitle="Artículos para tu tipo" onPress={vm.openLibrary} />
            <GroupRow icon="message-square" title="Ayúdanos a mejorar la app" subtitle="Envía tu opinión a UPA" onPress={() => router.push('/feedback')} />
          </GroupCard>
        </View>
      </ScrollView>
      <Preview vm={vm} />
    </SafeAreaView>
  );
}

function EventCard({ event }: { event: ViewModel['events'][number] }) {
  const styles = useStyles();
  const { colors, type } = useTheme();
  return (
    <View style={styles.card}>
      <View style={styles.head}>
        <IconBox icon="calendar" tone={event.open ? 'community' : 'light'} size={44} />
        <View style={styles.flex}>
          <Text accessibilityRole="header" style={type.question}>
            {event.name}
          </Text>
          <Text style={type.hint}>{event.when}</Text>
        </View>
      </View>
      <Text style={[styles.audience, { color: event.open ? colors.successInk : colors.tintLightInk }]}>{event.audience}</Text>
      {event.signedUp ? (
        <View style={styles.signed}>
          <View style={styles.signedText}>
            <Feather name="check" size={16} color={colors.successInk} accessibilityElementsHidden importantForAccessibility="no" />
            <Text style={styles.done}>Apuntado</Text>
          </View>
          <Button kind="text" edge="end" title="Añadir a mi calendario" onPress={() => void event.addToCalendar()} />
        </View>
      ) : (
        <Button size="sheet" title="Apuntarme" accessibilityLabel={`Apuntarme a ${event.name}`} onPress={event.signUp} />
      )}
      {event.signedUp && event.waiting && <Text style={type.hint}>Se envía cuando tengas conexión.</Text>}
    </View>
  );
}

// «Esto le llega a UPA para apuntarte:», before anything is sent.
function Preview({ vm }: { vm: ViewModel }) {
  const styles = useStyles();
  const { type } = useTheme();
  const p = vm.preview;
  return (
    <BottomSheet
      visible={p !== null}
      onClose={vm.cancel}
      title={p?.name ?? ''}
      subtitle={p?.when}
      footer={
        <>
          <SheetButton title="Cancelar" kind="secondary" onPress={vm.cancel} />
          <SheetButton title="Apuntarme" disabled={!p?.canConfirm} onPress={() => void vm.confirm()} />
        </>
      }>
      {p && (
        <View style={styles.preview}>
          <Text style={type.body}>Esto le llega a UPA para apuntarte:</Text>
          <View style={styles.data}>
            <Text style={type.caption}>Nombre</Text>
            <Text style={type.question}>{p.person}</Text>
            <Text style={[type.caption, styles.second]}>Correo</Text>
            <Text style={type.question}>{p.email}</Text>
          </View>
          {p.type && <Checkbox label="Compartir mi tipo de porfiria con este evento" checked={p.type.shared} onChange={p.type.toggle} />}
          {p.error && <FieldError>{p.error}</FieldError>}
        </View>
      )}
    </BottomSheet>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  safe: { flex: 1, backgroundColor: colors.surface },
  content: { padding: sizes.screenPadding, paddingTop: 4, gap: 12 },
  flex: { flex: 1, gap: 2 },
  list: { marginTop: 8 },
  card: { borderWidth: 1, borderColor: colors.line, borderRadius: radii.card, padding: 16, gap: 10 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  audience: { fontFamily: fonts.bodySemi, fontSize: 13, lineHeight: 18 },
  signed: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', columnGap: 8, borderTopWidth: 1, borderTopColor: colors.line, paddingTop: 8 },
  signedText: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: sizes.touch },
  done: { fontFamily: fonts.bodyBold, fontSize: 14, lineHeight: 19, color: colors.successInk },
  preview: { gap: space.field },
  data: { borderRadius: radii.control, backgroundColor: colors.lavender, padding: 14, gap: 2 },
  second: { marginTop: 8 },
}));
