import { useRouter } from 'expo-router';
import { createRef, useMemo, useRef } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFieldJump } from '@/shared/ui/field-jump';
import { Button, LinkRow, MissingLine, Note, Question, RoleCard, Segmented, StepHeader, StickyFooter, TextField, type TextFieldRef } from '@/shared/ui/form';
import { SelectField, type SelectFieldHandle } from '@/shared/ui/select-field';
import { colors, sizes } from '@/shared/ui/theme';
import { useAboutYou } from './use-about-you';

const SEXES = [
  { value: 'female', label: 'Femenino' },
  { value: 'male', label: 'Masculino' },
  { value: 'undisclosed', label: 'Prefiero no decirlo' },
] as const;

// Step 1 of the prototype's «details» screen, adapted to LATAM: the country's divisions instead of a
// state and ZIP code, and no cycle tracking. Names and surnames each have their own row, so compound
// names fit.
export function AboutYouScreen() {
  const vm = useAboutYou(); // the only logic the screen knows
  const router = useRouter();
  const { scrollRef, at, jump } = useFieldJump();
  const givenNamesRef = useRef<TextFieldRef>(null);
  const familyNamesRef = useRef<TextFieldRef>(null);
  const birthDateRef = useRef<TextFieldRef>(null);
  const levelCount = vm.levels.length;
  const levelRefs = useMemo(() => Array.from({ length: levelCount }, () => createRef<SelectFieldHandle>()), [levelCount]);

  // «Falta: …» scrolls to the first missing field; then a text field takes the focus and a list opens.
  const goToMissing = () => {
    const first = vm.missing[0]?.field;
    if (!first) return;
    jump(first);
    const text = first === 'givenNames' ? givenNamesRef : first === 'familyNames' ? familyNamesRef : first === 'birthDate' ? birthDateRef : null;
    text?.current?.focus();
    if (first.startsWith('division-')) levelRefs[Number(first.slice('division-'.length))]?.current?.open();
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'left', 'right']}>
      <ScrollView ref={scrollRef} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <StepHeader step={1} total={2} title="Sobre ti" subtitle="Tu nombre y tu fecha de nacimiento salen en tu tarjeta de urgencias." />

        {vm.signedInAs && <Note done>Entraste con {vm.signedInAs}</Note>}

        <View onLayout={at('role')} accessibilityRole="radiogroup" accessibilityLabel="¿Quién usará la app?" style={styles.field}>
          <Question required>¿Quién usará la app?</Question>
          <RoleCard label="Yo soy el usuario" selected={vm.draft.role === 'patient'} onPress={() => vm.setRole('patient')} />
          <LinkRow label="Alguien que cuido" selected={vm.draft.role === 'caregiver'} onPress={() => vm.setRole('caregiver')} />
        </View>

        {vm.stop === 'caregiver' && (
          <Note>Por ahora es solo para quien tiene porfiria. Pronto podrás usarla como cuidador.</Note>
        )}

        {vm.draft.role === 'patient' && (
          <>
            <View onLayout={at('givenNames')} style={styles.field}>
              <Question required>Nombres</Question>
              <TextField inputRef={givenNamesRef} label="Nombres" value={vm.draft.givenNames} onChangeText={vm.setGivenNames} autoComplete="given-name" textContentType="givenName" />
            </View>
            <View onLayout={at('familyNames')} style={styles.field}>
              <Question required>Apellidos</Question>
              <TextField inputRef={familyNamesRef} label="Apellidos" value={vm.draft.familyNames} onChangeText={vm.setFamilyNames} autoComplete="family-name" textContentType="familyName" />
            </View>

            <View onLayout={at('birthDate')} style={styles.field}>
              <Question required>Fecha de nacimiento</Question>
              <TextField
                inputRef={birthDateRef}
                label="Fecha de nacimiento"
                value={vm.draft.birthDate}
                onChangeText={vm.setBirthDate}
                placeholder="DD/MM/AAAA"
                keyboardType="number-pad"
                autoComplete="birthdate-full"
                maxLength={10}
              />
            </View>
            {vm.stop === 'underage' && <Note>Necesitas tener {vm.adultAge} años o más.</Note>}

            <View onLayout={at('sex')} style={styles.field}>
              <Question required>Sexo asignado al nacer</Question>
              <Segmented label="Sexo asignado al nacer" options={SEXES} value={vm.draft.sex} onChange={vm.setSex} />
            </View>

            {vm.levels.map((level, i) => (
              <View key={level.label} onLayout={at(`division-${i}`)} style={styles.field}>
                <Question required={level.required} optional={!level.required}>
                  {level.label}
                </Question>
                <SelectField
                  controlRef={levelRefs[i]}
                  label={level.label}
                  options={level.options}
                  value={level.value}
                  onChange={(code) => vm.setDivision(i, code)}
                  disabled={!level.enabled}
                />
              </View>
            ))}
          </>
        )}
      </ScrollView>

      {vm.stop !== 'caregiver' && (
        <StickyFooter>
          <MissingLine text={vm.missingLine} onPress={goToMissing} />
          <Button title="Continuar" disabled={!vm.canContinue} onPress={() => vm.continue() && router.push('/onboarding/your-porphyria')} />
        </StickyFooter>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  content: { paddingHorizontal: sizes.screenPadding, paddingTop: 6, paddingBottom: 24, gap: 24 },
  field: { gap: 8 },
});
