import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppIcon, SectionLabel } from '@/shared/ui/blocks';
import { BottomSheet, SheetButton } from '@/shared/ui/bottom-sheet';
import { Button } from '@/shared/ui/form';
import { Form } from '@/shared/ui/keyboard-form';
import { Banner, Hint } from '@/shared/ui/notices';
import { fonts, makeStyles, radii, sizes, space, useTheme } from '@/shared/ui/theme';
import { EmergencyEditor, useEmergencyCard, type EmergencyCardViewModel } from './use-emergency-card';

const MISSING = 'Aún no añadido';
type CardModel = NonNullable<EmergencyCardViewModel['card']>;

// The emergency card (RF-29), as the prototype's staff card: the white card for who attends first, the links
// under it and the help dock fixed at the bottom. A stack route, without the tabs: who holds the phone cannot
// leave the card by mistake.
export function EmergencyCardScreen({ doses, drugsAvailable = true }: { doses?: Parameters<typeof useEmergencyCard>[0]; drugsAvailable?: boolean }) {
  const styles = useStyles();
  const { colors, type } = useTheme();
  const vm = useEmergencyCard(doses);
  const router = useRouter();
  const [guideOpen, setGuideOpen] = useState(false);
  const back = () => (router.canGoBack() ? router.back() : router.replace('/home'));

  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <View style={styles.nav}>
        <Pressable accessibilityRole="button" accessibilityLabel="Volver" onPress={back} hitSlop={8} style={styles.back}>
          <Feather name="chevron-left" size={20} color={colors.link} />
          <Text style={styles.backText}>Volver</Text>
        </Pressable>
        <Text accessibilityRole="header" style={styles.navTitle}>
          Tarjeta de urgencias
        </Text>
        <View style={styles.back} />
      </View>

      {!vm.card ? (
        <Text style={[type.hint, styles.loading]}>Abriendo tu tarjeta…</Text>
      ) : vm.setup.visible ? (
        <Setup vm={vm} />
      ) : (
        <>
          <ScrollView contentContainerStyle={styles.content}>
            <CardView
              card={vm.card}
              onGuide={() => setGuideOpen(true)}
              onDrugs={drugsAvailable ? () => router.push('/drugs') : null}
              onProfile={() => router.navigate('/profile?edit=health')}
            />
            {!vm.card.complete && <Button title="Completar mi tarjeta" kind="secondary" onPress={vm.edit.open} />}
            <View style={styles.links}>
              <LinkText label="Editar mis datos" onPress={vm.edit.open} />
              <LinkText label="Descargar PDF" onPress={() => vm.share.open('pdf')} />
              <LinkText label="Enviar por correo" onPress={() => vm.share.open('mail')} />
            </View>
          </ScrollView>
          <HelpDock help={vm.help} />
        </>
      )}

      {vm.card?.guide && (
        <BottomSheet visible={guideOpen} onClose={() => setGuideOpen(false)} title={vm.card.guide.title} subtitle={vm.card.guide.subtitle} footer={<SheetButton title="Cerrar" onPress={() => setGuideOpen(false)} />}>
          <Guide guide={vm.card.guide} />
        </BottomSheet>
      )}

      <BottomSheet
        visible={vm.edit.visible}
        onClose={vm.edit.cancel}
        title="Editar mis datos"
        subtitle="Salen en tu tarjeta de urgencias. Todo es opcional."
        footer={
          <>
            <SheetButton title="Cancelar" kind="secondary" onPress={vm.edit.cancel} />
            <SheetButton title="Guardar" onPress={vm.edit.save} disabled={!vm.edit.canSave} />
          </>
        }>
        <EmergencyEditor vm={vm.editor} />
      </BottomSheet>

      <BottomSheet
        visible={vm.share.kind !== null}
        onClose={vm.share.close}
        title={vm.share.kind === 'mail' ? 'Enviar por correo' : 'Descargar PDF'}
        subtitle={vm.share.kind === 'mail' ? 'Esto va en el correo. Sale solo si tú lo envías.' : 'Esto va en el PDF.'}
        footer={
          <>
            <SheetButton title="Cancelar" kind="secondary" onPress={vm.share.close} />
            <SheetButton title={vm.share.kind === 'mail' ? 'Abrir el correo' : 'Crear el PDF'} onPress={vm.share.confirm} disabled={vm.share.busy} />
          </>
        }>
        {vm.share.error && <Banner text={vm.share.error} />}
        <View accessibilityLabel="Vista previa de la tarjeta" style={styles.preview}>
          {vm.share.rows.map((r) => (
            <View key={r.label} style={styles.previewRow}>
              <Text style={type.caption}>{r.label}</Text>
              <Text style={[styles.rowValue, r.missing && styles.missing]}>{r.value}</Text>
            </View>
          ))}
        </View>
        {vm.card?.guide && (
          <View style={styles.previewGuide}>
            <SectionLabel>{vm.card.guide.title}</SectionLabel>
            <Guide guide={vm.card.guide} />
          </View>
        )}
      </BottomSheet>
    </SafeAreaView>
  );
}

// «Prepara tu tarjeta»: the first time, with the editor and the rules of «Para urgencias».
function Setup({ vm }: { vm: EmergencyCardViewModel }) {
  const styles = useStyles();
  const { type } = useTheme();
  return (
    <>
      <Form contentContainerStyle={styles.setup}>
        <Text accessibilityRole="header" style={type.screenTitle}>
          Prepara tu tarjeta
        </Text>
        <Hint>Salen en tu tarjeta de urgencias. Todo es opcional.</Hint>
        <EmergencyEditor vm={vm.editor} />
      </Form>
      <View style={styles.setupFoot}>
        <Button title="Guardar" onPress={vm.setup.save} disabled={!vm.setup.canSave} />
        <Button title="Ver mi tarjeta igual" kind="text" onPress={vm.setup.skip} />
      </View>
    </>
  );
}

function LinkText({ label, onPress }: { label: string; onPress: () => void }) {
  const styles = useStyles();
  return (
    <Pressable accessibilityRole="button" onPress={onPress} hitSlop={4} style={styles.link}>
      <Text style={styles.linkText}>{label}</Text>
    </Pressable>
  );
}

// Filled in Perfil › «Tu porfiria», not in the card's editor (decision 21): empty, they offer «Añadir en Perfil ›».
const IN_PROFILE = ['conditions', 'surgeries', 'specialist'];

function CardView({ card, onGuide, onDrugs, onProfile }: { card: CardModel; onGuide: () => void; onDrugs: (() => void) | null; onProfile: () => void }) {
  const styles = useStyles();
  const { colors, type } = useTheme();
  // The name, the type, the blood type and the allergies are already at the top.
  const TOP = ['name', 'birth', 'type', 'diagnosis', 'blood', 'allergies'];
  return (
    <View style={styles.card}>
      <Text style={styles.who}>{card.headline}</Text>
      <Text accessibilityRole="header" style={styles.diagnosis}>
        {card.title}
      </Text>
      {card.diagnosisLine && <Text style={type.subtitle}>{card.diagnosisLine}</Text>}

      {card.drugNotice && (
        <Pressable
          accessibilityRole={onDrugs ? 'button' : 'text'}
          accessibilityLabel="Consulta cualquier fármaco en la Porphyria Drug List antes de darlo. Abre la lista guardada en el celular"
          disabled={!onDrugs}
          onPress={onDrugs ?? undefined}
          style={styles.notice}>
          <View style={styles.noticeIcon}>
            <AppIcon name="alert-triangle" size={18} color={colors.amberInk} />
          </View>
          <View style={styles.flex}>
            <Text style={styles.noticeText}>Consulta cualquier fármaco en la Porphyria Drug List antes de darlo.</Text>
            {onDrugs && <Text style={styles.noticeLink}>Abre la lista guardada en el celular</Text>}
          </View>
          {onDrugs && <Feather name="chevron-right" size={18} color={colors.amberInk} />}
        </Pressable>
      )}

      {card.guide && (
        <Pressable accessibilityRole="button" accessibilityLabel="Guía para urgencias. Preparación de la hemina" onPress={onGuide} style={styles.guideRow}>
          <AppIcon name="book-open" size={18} color={colors.link} />
          <View style={styles.flex}>
            <Text style={type.question}>Guía para urgencias</Text>
            <Text style={type.hint}>Preparación de la hemina</Text>
          </View>
          <Feather name="chevron-right" size={18} color={colors.muted} />
        </Pressable>
      )}

      <View style={styles.highlights}>
        {[card.allergies, card.bloodType].map((r) => (
          <View key={r.key} accessible accessibilityLabel={`${r.label}: ${r.value ?? MISSING}`} style={styles.highlight}>
            <Text style={type.caption}>{r.label}</Text>
            <Text style={[styles.highlightValue, r.value === null && styles.missing]}>{r.value ?? MISSING}</Text>
          </View>
        ))}
      </View>

      {card.groups.map((group, i) => {
        const rows = group.rows.filter((r) => !TOP.includes(r.key));
        if (!rows.length) return null;
        return (
          <View key={i} style={styles.group}>
            {group.title && <SectionLabel>{group.title}</SectionLabel>}
            {rows.map((r) => (
              <View key={r.key} style={styles.row}>
                <View accessible accessibilityLabel={`${r.label}: ${r.value ?? MISSING}`}>
                  <Text style={type.caption}>{r.label}</Text>
                  <Text style={[styles.rowValue, r.value === null && styles.missing]}>{r.value ?? MISSING}</Text>
                </View>
                {r.value === null && IN_PROFILE.includes(r.key) && <ProfileLink label="Añadir en Perfil" what={r.label} onPress={onProfile} />}
              </View>
            ))}
            {rows.some((r) => r.value !== null && IN_PROFILE.includes(r.key)) && <ProfileLink label="Cambiar en Perfil" what={group.title ?? 'Especialista'} onPress={onProfile} />}
          </View>
        );
      })}
    </View>
  );
}

function ProfileLink({ label, what, onPress }: { label: string; what: string; onPress: () => void }) {
  const styles = useStyles();
  const { colors } = useTheme();
  return (
    <Pressable accessibilityRole="link" accessibilityLabel={`${label}: ${what}`} onPress={onPress} style={styles.profileLink}>
      <Text style={styles.profileLinkText}>{label}</Text>
      <Feather name="chevron-right" size={16} color={colors.link} accessibilityElementsHidden importantForAccessibility="no" />
    </Pressable>
  );
}

function Guide({ guide }: { guide: NonNullable<CardModel['guide']> }) {
  const styles = useStyles();
  const { type } = useTheme();
  return (
    <View style={styles.guide}>
      <Text style={type.body}>{guide.intro}</Text>
      {guide.sections.map((s) => (
        <View key={s.title} style={styles.guideSection}>
          <Text style={type.question}>{s.title}</Text>
          {s.items.map((item) => (
            <View key={item} style={styles.bullet}>
              <Text style={type.body}>•</Text>
              <Text style={[type.body, styles.flex]}>{item}</Text>
            </View>
          ))}
        </View>
      ))}
      <Text style={type.hint}>{guide.source}</Text>
    </View>
  );
}

// The dock (.er-dock): the crimson button, always one tap away, and its links. The confirmation opens inside the
// dock, over the button, without covering the card. Nothing is called nor sent without confirming.
function HelpDock({ help }: { help: EmergencyCardViewModel['help'] }) {
  const styles = useStyles();
  const { colors, type } = useTheme();
  const insets = useSafeAreaInsets();
  const c = help.confirmation;
  return (
    <View style={[styles.dock, { paddingBottom: Math.max(insets.bottom, 12) }]}>
      {c && (
        <View accessibilityLiveRegion="polite" style={styles.confirm}>
          {c.number && (
            <View accessible accessibilityLabel={`${c.number}, ${c.numberLabel}`} style={styles.confirmNumber}>
              <Text style={styles.bigNumber}>{c.number}</Text>
              <Text style={type.subtitle}>{c.numberLabel}</Text>
            </View>
          )}
          {c.recipients && <Text style={type.question}>{c.recipients}</Text>}
          <Text style={type.body}>{c.text}</Text>
          <View style={styles.confirmButtons}>
            <View style={styles.flex}>
              <Button title="Cancelar" kind="secondary" onPress={help.cancel} />
            </View>
            <View style={styles.flex}>
              <Button title={c.confirm} kind="danger" onPress={help.confirm} />
            </View>
          </View>
        </View>
      )}

      {help.stage === 'others' && (
        <View style={styles.confirm}>
          <Text style={type.question}>Otros números</Text>
          {help.others.map((n) => (
            <Pressable key={n.number} accessibilityRole="button" accessibilityLabel={`${n.label} · ${n.number}`} onPress={() => help.ask({ kind: 'call', number: n })} style={styles.otherRow}>
              <AppIcon name="phone" size={16} color={colors.link} />
              <Text style={[type.body, styles.flex]}>
                {n.label} · {n.number}
              </Text>
              <Feather name="chevron-right" size={18} color={colors.muted} />
            </Pressable>
          ))}
          <Button title="Cerrar" kind="text" onPress={help.cancel} />
        </View>
      )}

      <Pressable accessibilityRole="button" accessibilityLabel={help.label} onPress={() => help.ask({ kind: 'call-and-tell' })} style={({ pressed }) => [styles.helpButton, pressed && styles.pressed]}>
        <AppIcon name="phone" size={20} color={colors.onError} />
        <Text style={styles.helpText}>{help.label}</Text>
      </Pressable>
      <View style={styles.dockLinks}>
        {help.links.map((l) => (
          <Pressable key={l.label} accessibilityRole="button" onPress={() => help.ask(l.action)} hitSlop={6} style={styles.dockLink}>
            <Text style={styles.linkText}>{l.label}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const useStyles = makeStyles(({ colors, type }) => ({
  safe: { flex: 1, backgroundColor: colors.soft },
  flex: { flex: 1 },
  nav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12 },
  back: { flexDirection: 'row', alignItems: 'center', gap: 2, minWidth: 80, minHeight: sizes.touch },
  backText: { ...type.control, color: colors.link },
  navTitle: { ...type.sheetTitle, fontSize: 16 },
  loading: { padding: sizes.screenPadding },
  content: { padding: sizes.screenPadding, paddingTop: 8, gap: 16 },
  card: { backgroundColor: colors.surface, borderRadius: radii.card, borderWidth: 1, borderColor: colors.line, padding: 16, gap: 4 },
  who: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18, color: colors.text2 },
  diagnosis: { fontFamily: fonts.displayBold, fontSize: 21, lineHeight: 26, color: colors.title, marginTop: 2 },
  notice: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.amberSoft, borderRadius: radii.control, padding: 12, marginTop: 12, minHeight: sizes.touch },
  noticeIcon: { alignSelf: 'flex-start', paddingTop: 1 },
  noticeText: { fontFamily: fonts.bodySemi, fontSize: 14, lineHeight: 19, color: colors.amberInk },
  noticeLink: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18, color: colors.amberInk, textDecorationLine: 'underline', marginTop: 2 },
  guideRow: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: sizes.listItem, borderBottomWidth: 1, borderBottomColor: colors.line, paddingVertical: 8, marginTop: 4 },
  highlights: { flexDirection: 'row', gap: 12, marginTop: 12 },
  highlight: { flex: 1, backgroundColor: colors.soft, borderRadius: radii.control, padding: 12, gap: 2 },
  highlightValue: { fontFamily: fonts.displayBold, fontSize: 18, lineHeight: 23, color: colors.title },
  group: { marginTop: 16, gap: 2 },
  row: { paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: colors.line, gap: 2 },
  rowValue: { fontFamily: fonts.bodySemi, fontSize: 15, lineHeight: 21, color: colors.text },
  missing: { fontFamily: fonts.body, color: colors.muted },
  profileLink: { minHeight: sizes.touch, flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: 2 },
  profileLinkText: { fontFamily: fonts.bodySemi, fontSize: 14, lineHeight: 19, color: colors.link },
  links: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: 20, rowGap: 0 },
  link: { minHeight: sizes.touch, justifyContent: 'center' },
  linkText: { fontFamily: fonts.bodySemi, fontSize: 14, lineHeight: 19, color: colors.link, textDecorationLine: 'underline' },
  guide: { gap: 12 },
  guideSection: { gap: 4 },
  bullet: { flexDirection: 'row', gap: 8 },
  preview: { backgroundColor: colors.surface, borderRadius: radii.card, borderWidth: 1, borderColor: colors.line, paddingHorizontal: 16, paddingVertical: 4 },
  previewRow: { paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: colors.line, gap: 2 },
  previewGuide: { marginTop: space.section, gap: 8 },
  setup: { padding: sizes.screenPadding, paddingTop: space.screenTop, gap: space.field },
  setupFoot: { paddingHorizontal: sizes.screenPadding, paddingTop: 8, paddingBottom: 16, gap: 4, borderTopWidth: 1, borderTopColor: colors.line, backgroundColor: colors.surface },
  dock: { backgroundColor: colors.surface, borderTopWidth: 1, borderTopColor: colors.line, paddingHorizontal: sizes.screenPadding, paddingTop: 12, gap: 4 },
  confirm: { backgroundColor: colors.soft, borderRadius: radii.card, padding: 14, gap: 8, marginBottom: 8 },
  confirmNumber: { flexDirection: 'row', alignItems: 'baseline', gap: 10 },
  bigNumber: { fontFamily: fonts.displayBold, fontSize: 40, lineHeight: 46, color: colors.crimson },
  confirmButtons: { flexDirection: 'row', gap: 12, marginTop: 4 },
  otherRow: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: sizes.touch },
  helpButton: { minHeight: 56, borderRadius: 16, backgroundColor: colors.error, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingHorizontal: 16, paddingVertical: 8 },
  pressed: { opacity: 0.85 },
  helpText: { fontFamily: fonts.displayBold, fontSize: 16, lineHeight: 21, color: colors.onError, flexShrink: 1, textAlign: 'center' },
  dockLinks: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: 18 },
  dockLink: { minHeight: 44, justifyContent: 'center' },
}));
