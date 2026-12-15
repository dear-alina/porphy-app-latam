import { useRouter } from 'expo-router';
import { createRef, useMemo, useRef } from 'react';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BirthDateField } from '@/shared/ui/birth-date-field';
import { Button, LinkRow, MissingLine, Question, RequiredNote, RoleCard, StepHeader, StickyFooter, TextField, type TextFieldRef } from '@/shared/ui/form';
import { Form, useForm } from '@/shared/ui/keyboard-form';
import { Banner, Hint } from '@/shared/ui/notices';
import { PillGroup } from '@/shared/ui/pills';
import { SelectField, type SelectFieldHandle } from '@/shared/ui/select-field';
import { makeStyles, sizes, space } from '@/shared/ui/theme';
import { useAboutYou } from './use-about-you';

const SEXES = [
  { value: 'female', label: 'Femenino' },
  { value: 'male', label: 'Masculino' },
] as const;

// Step 1 of the prototype's «details» screen, adapted to LATAM: the country's divisions instead of a
// state and ZIP code, and no cycle tracking. Names and surnames each have their own row, so compound
// names fit.
export function AboutYouScreen() {
  const styles = useStyles();
  const vm = useAboutYou(); // the only logic the screen knows
  const router = useRouter();
  const form = useForm();
  const { at, jump } = form;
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
      <Form form={form} contentContainerStyle={styles.content}>
        <StepHeader step={1} total={2} title="Sobre ti" subtitle="Tu nombre y tu fecha de nacimiento salen en tu tarjeta de urgencias." />
        <RequiredNote />

        {vm.signedInAs && <Hint done>Entraste con {vm.signedInAs}</Hint>}

        <View onLayout={at('role')} accessibilityRole="radiogroup" accessibilityLabel="¿Quién usará la app?" style={styles.field}>
          <Question required>¿Quién usará la app?</Question>
          <RoleCard label="Yo soy el usuario" selected={vm.draft.role === 'patient'} onPress={() => vm.setRole('patient')} />
          <LinkRow label="Alguien que cuido" selected={vm.draft.role === 'caregiver'} onPress={() => vm.setRole('caregiver')} />
        </View>

        {vm.stop === 'caregiver' && <Banner text="Por ahora es solo para quien tiene porfiria. Pronto podrás usarla como cuidador." icon="info" />}

        {vm.draft.role === 'patient' && (
          <>
            <View onLayout={at('givenNames')} style={styles.field}>
              <TextField
                inputRef={givenNamesRef}
                required
                label="Nombres"
                kind="personName"
                value={vm.draft.givenNames}
                onChangeText={vm.setGivenNames}
                autoComplete="given-name"
                textContentType="givenName"
              />
            </View>
            <View onLayout={at('familyNames')} style={[styles.field, styles.nextName]}>
              <TextField
                inputRef={familyNamesRef}
                required
                label="Apellidos"
                kind="personName"
                value={vm.draft.familyNames}
                onChangeText={vm.setFamilyNames}
                autoComplete="family-name"
                textContentType="familyName"
              />
            </View>

            <View onLayout={at('birthDate')} style={styles.field}>
              <BirthDateField
                inputRef={birthDateRef}
                required
                value={vm.draft.birthDate}
                onChange={vm.setBirthDate}
                error={vm.stop === 'underage' ? `Necesitas tener ${vm.adultAge} años o más.` : null}
              />
            </View>

            <View onLayout={at('sex')} style={styles.field}>
              <Question required>Sexo asignado al nacer</Question>
              <PillGroup
                label="Sexo asignado al nacer"
                options={SEXES}
                value={vm.draft.sex}
                onChange={(sex) => {
                  vm.setSex(sex);
                  form.advance('division-0');
                }}
                columns={2}
              />
            </View>

            {vm.levels.map((level, i) => (
              <View key={level.label} onLayout={at(`division-${i}`)} style={styles.field}>
                <SelectField
                  controlRef={levelRefs[i]}
                  required={level.required}
                  optional={!level.required}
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
      </Form>

      {vm.stop !== 'caregiver' && (
        <StickyFooter>
          <MissingLine text={vm.missingLine} onPress={goToMissing} />
          <Button title="Continuar" disabled={!vm.canContinue} onPress={() => vm.continue() && router.push('/onboarding/your-porphyria')} />
        </StickyFooter>
      )}
    </SafeAreaView>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  screen: { flex: 1, backgroundColor: colors.surface },
  // Nombres and Apellidos go together: 12 between them, not the 24 between sections (decision 28).
  nextName: { marginTop: space.field - space.section },
  content: { paddingHorizontal: sizes.screenPadding, paddingTop: space.screenTop * 2 /* no «Volver» bar above: 32 */, paddingBottom: 24, gap: space.section },
  field: { gap: space.aboveField }, // a question and its field or pills
}));
