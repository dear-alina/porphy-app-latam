import { Feather } from '@expo/vector-icons';
import { Redirect, useRouter } from 'expo-router';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { InfoBox, SectionLabel } from '@/shared/ui/blocks';
import { ScreenNav } from '@/shared/ui/screen-nav';
import { fonts, makeStyles, radii, sizes, space, useTheme, type Colors } from '@/shared/ui/theme';
import { useDrugLookup, type DrugHit } from './use-drug-lookup';

type Lookup = ReturnType<typeof useDrugLookup>;

// The drug lookup with the prototype's look (canvas A2, decision 20): «Antes de buscar» until the three phrases are
// accepted, and then the search.
export function DrugLookupScreen() {
  const styles = useStyles();
  const vm = useDrugLookup();
  const router = useRouter();
  if (!vm.allowed) return <Redirect href="/home" />;
  return (
    <SafeAreaView style={styles.safe}>
      <ScreenNav title={vm.accepted ? 'Consultar un fármaco' : 'Antes de buscar'} onBack={() => (router.canGoBack() ? router.back() : router.replace('/home'))} />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {vm.accepted ? <Search vm={vm} /> : <Before vm={vm} />}
      </ScrollView>
    </SafeAreaView>
  );
}

function Classes({ vm }: { vm: Lookup }) {
  const styles = useStyles();
  const { colors } = useTheme();
  return (
    <View style={styles.box}>
      <Pressable accessibilityRole="button" accessibilityLabel="Qué significan las clases" accessibilityState={{ expanded: vm.classesOpen }} onPress={vm.toggleClasses} style={styles.linkRow}>
        <Feather name="info" size={16} color={colors.link} />
        <Text style={[styles.linkText, styles.strong]}>Qué significan las clases</Text>
        <Feather name={vm.classesOpen ? 'chevron-up' : 'chevron-down'} size={16} color={colors.muted} />
      </Pressable>
      {vm.classesOpen &&
        vm.classes.map((c) => (
          <View key={c.code} accessible style={styles.class}>
            <Text style={[styles.badge, { color: toneOf(colors, c.tone).ink, backgroundColor: toneOf(colors, c.tone).badge }]}>{c.name}</Text>
            <Text style={styles.classText}>{c.explanation}</Text>
          </View>
        ))}
    </View>
  );
}

function Before({ vm }: { vm: Lookup }) {
  const styles = useStyles();
  const { colors } = useTheme();
  return (
    <>
      <Classes vm={vm} />
      <SectionLabel>Marca las tres</SectionLabel>
      <View style={styles.phrases}>
        {vm.phrases.map((p) => (
          <Pressable
            key={p.text}
            accessibilityRole="checkbox"
            accessibilityLabel={p.text}
            accessibilityState={{ checked: p.checked }}
            onPress={p.toggle}
            style={[styles.phrase, p.checked && styles.phraseOn]}>
            <View style={[styles.check, p.checked && styles.checkOn]}>{p.checked && <Feather name="check" size={14} color={colors.onPrimary} />}</View>
            <Text style={styles.phraseText}>{p.text}</Text>
          </Pressable>
        ))}
      </View>
      <View style={styles.box}>
        <Pressable accessibilityRole="link" accessibilityLabel={`${vm.source}. Ver la lista completa`} onPress={vm.openList} style={styles.linkRow}>
          <Text style={styles.linkText}>{vm.source} · Ver la lista completa</Text>
          <Feather name="chevron-right" size={16} color={colors.muted} />
        </Pressable>
      </View>
      <View style={styles.go}>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: !vm.canSearch }}
          disabled={!vm.canSearch}
          onPress={vm.accept}
          style={({ pressed }) => [styles.cta, !vm.canSearch && styles.ctaOff, pressed && styles.pressed]}>
          <Text style={[styles.ctaText, !vm.canSearch && styles.ctaTextOff]}>Buscar en la lista</Text>
        </Pressable>
        {!vm.canSearch && <Text style={styles.missing}>Marca las tres para seguir.</Text>}
      </View>
    </>
  );
}

function Search({ vm }: { vm: Lookup }) {
  const styles = useStyles();
  const { colors } = useTheme();
  return (
    <>
      <View style={styles.search}>
        <Feather name="search" size={18} color={colors.text2} />
        <TextInput
          accessibilityLabel="Nombre del medicamento"
          placeholder="Principio activo o marca"
          placeholderTextColor={colors.text2}
          value={vm.query}
          onChangeText={vm.setQuery}
          maxLength={60}
          autoFocus
          autoCorrect={false}
          returnKeyType="search"
          style={styles.input}
        />
        {vm.query !== '' && (
          <Pressable accessibilityRole="button" accessibilityLabel="Borrar" onPress={() => vm.setQuery('')} style={styles.clear}>
            <View style={styles.clearDot}>
              <Feather name="x" size={14} color={colors.text2} />
            </View>
          </Pressable>
        )}
      </View>
      <View style={styles.offline}>
        <View style={styles.greenDot} />
        <Text style={styles.offlineText}>Guardada en tu celular · funciona sin señal · lista de {vm.versionLabel}</Text>
      </View>
      <InfoBox>Esta lista es para las porfirias agudas (AIP, VP, HCP y ADP). No sirve para los tipos cutáneos.</InfoBox>
      {vm.results?.map((hit) => (
        <Result key={hit.name} hit={hit} source={vm.source} version={vm.versionLabel} />
      ))}
      {vm.results?.length === 0 && (
        <View accessibilityLiveRegion="polite" style={styles.empty}>
          <Text style={styles.emptyText}>No está en la lista. Eso no quiere decir que sea seguro: pregúntale a tu especialista.</Text>
        </View>
      )}
      <InfoBox tone="amber" title="No estar en la lista no es lo mismo que ser seguro.">
        Si no encuentras un medicamento, búscalo por su principio activo y no por la marca de la caja, y pregúntale a tu especialista antes de tomarlo.
      </InfoBox>
    </>
  );
}

// The card takes the tint of its class, and always says the class with its own name.
function Result({ hit, source, version }: { hit: DrugHit; source: string; version: string }) {
  const styles = useStyles();
  const { colors } = useTheme();
  const tone = toneOf(colors, hit.class.tone);
  return (
    <View accessible style={[styles.result, { backgroundColor: tone.card, borderColor: tone.edge }]}>
      <Text style={[styles.badge, { color: tone.ink, backgroundColor: tone.badge }]}>{hit.class.name}</Text>
      <Text style={styles.drug}>{hit.name}</Text>
      {hit.brands.length > 0 && <Text style={styles.brands}>{hit.brands.join(' · ')}</Text>}
      <Text style={styles.group}>{hit.group}</Text>
      <Text style={styles.explanation}>{hit.class.explanation}</Text>
      <Text style={styles.group}>
        Clasificación: {source} · {hit.class.code} · lista de {version}
      </Text>
    </View>
  );
}

const toneOf = (c: Colors, tone: DrugHit['class']['tone']) =>
  ({
    safe: { card: c.drugSafe, edge: c.drugSafeEdge, badge: c.successSoft, ink: c.successInk },
    caution: { card: c.drugCaution, edge: c.drugCautionEdge, badge: c.calLow, ink: c.calLowInk },
    unsafe: { card: c.erSoft, edge: c.erEdge, badge: c.dangerSoft, ink: c.crimson },
  })[tone];

const useStyles = makeStyles(({ colors }) => ({
  safe: { flex: 1, backgroundColor: colors.surface },
  content: { padding: sizes.screenPadding, gap: 12 },
  box: { borderWidth: 1, borderColor: colors.line, borderRadius: radii.control, paddingHorizontal: 14 },
  linkRow: { minHeight: sizes.touch, flexDirection: 'row', alignItems: 'center', gap: 8 },
  linkText: { flex: 1, fontFamily: fonts.bodyMedium, fontSize: 14, lineHeight: 19, color: colors.link },
  strong: { fontFamily: fonts.bodySemi },
  class: { paddingVertical: 8, gap: 4, borderTopWidth: 1, borderTopColor: colors.line },
  classText: { fontFamily: fonts.body, fontSize: 13, lineHeight: 19, color: colors.text2 },
  badge: {
    alignSelf: 'flex-start',
    borderRadius: 6,
    overflow: 'hidden',
    paddingHorizontal: 8,
    paddingVertical: 3,
    fontFamily: fonts.bodyBold,
    fontSize: 11,
    lineHeight: 15,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  phrases: { gap: space.pill },
  phrase: { minHeight: sizes.listItem, flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1, borderColor: colors.line, borderRadius: radii.control, padding: 14 },
  phraseOn: { borderColor: colors.link, backgroundColor: colors.soft },
  phraseText: { flex: 1, fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: colors.text },
  check: { width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: colors.muted, alignItems: 'center', justifyContent: 'center' },
  checkOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  go: { gap: 8, marginTop: 4 },
  cta: { minHeight: sizes.touch, borderRadius: radii.control, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  ctaOff: { backgroundColor: colors.lavender },
  ctaText: { fontFamily: fonts.displayBold, fontSize: 14, lineHeight: 18, letterSpacing: 1, textTransform: 'uppercase', color: colors.onPrimary },
  ctaTextOff: { color: colors.muted },
  pressed: { opacity: 0.85 },
  missing: { textAlign: 'center', fontFamily: fonts.body, fontSize: 13, lineHeight: 18, color: colors.text2 },
  search: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: sizes.touch, borderRadius: 24, backgroundColor: colors.lavender, paddingLeft: 14 },
  input: { flex: 1, minHeight: sizes.touch, fontFamily: fonts.body, fontSize: 15, color: colors.text },
  clear: { width: sizes.touch, height: sizes.touch, alignItems: 'center', justifyContent: 'center' },
  clearDot: { width: 22, height: 22, borderRadius: 11, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  offline: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  greenDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.successInk },
  offlineText: { flex: 1, fontFamily: fonts.body, fontSize: 12, lineHeight: 17, color: colors.text2 },
  result: { borderWidth: 1, borderRadius: radii.card, paddingHorizontal: 16, paddingVertical: 14, gap: 7 },
  drug: { fontFamily: fonts.display, fontSize: 22, lineHeight: 27, color: colors.title },
  brands: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18, color: colors.text2 },
  group: { fontFamily: fonts.body, fontSize: 12, lineHeight: 17, color: colors.text2 },
  explanation: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: colors.text },
  empty: { borderRadius: radii.card, backgroundColor: colors.soft, paddingHorizontal: 14, paddingVertical: 13 },
  emptyText: { fontFamily: fonts.bodySemi, fontSize: 14, lineHeight: 20, color: colors.text },
}));
