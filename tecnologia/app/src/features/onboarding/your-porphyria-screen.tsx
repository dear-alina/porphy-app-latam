import { useRouter } from 'expo-router';
import { useRef } from 'react';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, MissingLine, Question, RequiredNote, StepHeader, StickyFooter, TextField, type TextFieldRef } from '@/shared/ui/form';
import { Form, useForm } from '@/shared/ui/keyboard-form';
import { FieldError, Hint } from '@/shared/ui/notices';
import { Pill, PillChecks, PillGroup } from '@/shared/ui/pills';
import { SelectField, type SelectFieldHandle } from '@/shared/ui/select-field';
import { makeStyles, sizes, space } from '@/shared/ui/theme';
import { useYourPorphyria } from './use-your-porphyria';

const YES_NOT_YET = [
  { value: 'yes', label: 'Sí' },
  { value: 'no', label: 'Todavía no' },
] as const;

// «Sí» always first, in every yes-or-no question.
const YES_NO = [
  { value: 'yes', label: 'Sí' },
  { value: 'no', label: 'No' },
] as const;

// The nine types, grouped as the prototype does, with the names of the glossary (docs/00-contexto/02-glosario.md).
const TYPES = [
  { code: 'AIP', name: 'AIP · Porfiria aguda intermitente', group: 'Agudas (hepáticas)' },
  { code: 'VP', name: 'VP · Porfiria variegata', group: 'Agudas (hepáticas)' },
  { code: 'HCP', name: 'HCP · Coproporfiria hereditaria', group: 'Agudas (hepáticas)' },
  { code: 'ADP', name: 'ADP · Porfiria por déficit de ALA deshidratasa', group: 'Agudas (hepáticas)' },
  { code: 'PCT', name: 'PCT · Porfiria cutánea tarda', group: 'Cutáneas' },
  { code: 'CEP', name: 'CEP · Porfiria eritropoyética congénita', group: 'Cutáneas' },
  { code: 'HEP', name: 'HEP · Porfiria hepatoeritropoyética', group: 'Cutáneas' },
  { code: 'EPP', name: 'EPP · Protoporfiria eritropoyética', group: 'Cutáneas' },
  { code: 'XLP', name: 'XLP · Protoporfiria ligada al cromosoma X', group: 'Cutáneas' },
] as const;

const TESTS = [
  { value: 'biochemical', label: 'Bioquímica' },
  { value: 'genetic', label: 'Genética' },
] as const;

const FAMILIES = [
  { value: 'hepatic', label: 'Aguda (hepática)' },
  { value: 'cutaneous', label: 'Cutánea' },
] as const;

// Step 2 of the prototype's «details» screen: the porphyria, or the family without a diagnosis, and other
// conditions. «Continuar» opens the policy and terms sheet.
export function YourPorphyriaScreen() {
  const styles = useStyles();
  const vm = useYourPorphyria(); // the only logic the screen knows
  const router = useRouter();
  const yearInput = useRef<TextFieldRef>(null);
  const typeField = useRef<SelectFieldHandle>(null);
  const form = useForm();
  const { at, jump } = form;
  // «Falta: …» scrolls to the first missing field; the year takes the focus and the type list opens.
  const goToMissing = () => {
    const first = vm.missing[0]?.field;
    if (!first) return;
    jump(first);
    if (first === 'year') yearInput.current?.focus();
    if (first === 'type') typeField.current?.open();
  };
  const diagnosed = vm.draft.diagnosed === null ? null : vm.draft.diagnosed ? 'yes' : 'no';
  const others = vm.draft.hasOtherConditions === null ? null : vm.draft.hasOtherConditions ? 'yes' : 'no';
  const subtitle = vm.draft.diagnosed === false ? 'Verás información general hasta que tu médico confirme tu tipo.' : 'Sale en tu tarjeta de urgencias.';

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'left', 'right']}>
      <Form form={form} contentContainerStyle={styles.content}>
        <StepHeader step={2} total={2} title="Tu porfiria" subtitle={subtitle} />
        <RequiredNote />

        <View onLayout={at('diagnosed')} style={styles.field}>
          <Question required>¿Tienes un diagnóstico?</Question>
          <PillGroup
            label="¿Tienes un diagnóstico?"
            options={YES_NOT_YET}
            value={diagnosed}
            onChange={(v) => {
              vm.setDiagnosed(v === 'yes');
              form.advance(v === 'yes' ? 'type' : 'family');
            }}
            columns={2}
          />
        </View>

        {vm.draft.diagnosed === true && (
          <>
            <View onLayout={at('type')} style={styles.field}>
              <SelectField
                controlRef={typeField}
                required
                label="Tipo de porfiria"
                placeholder="Elige tu tipo"
                supporting="Si tienes dudas, pregúntale a tu médico."
                options={TYPES}
                value={vm.draft.type}
                onChange={(code) => {
                  vm.setType(code as (typeof TYPES)[number]['code']);
                  form.advance('year', vm.draft.yearUnknown ? undefined : yearInput);
                }}
              />
            </View>
            <View onLayout={at('year')}>
              <View style={styles.yearRow}>
                <View style={styles.year}>
                  <TextField
                    inputRef={yearInput}
                    required
                    label="Año del diagnóstico"
                    value={vm.draft.year}
                    onChangeText={vm.setYear}
                    onBlur={vm.leaveYear}
                    kind="year"
                    placeholder="Año"
                    editable={!vm.draft.yearUnknown}
                    error={vm.yearError}
                    showErrorText={false}
                  />
                </View>
                <Pill label="No recuerdo" on={vm.draft.yearUnknown} onPress={() => vm.setYearUnknown(!vm.draft.yearUnknown)} />
              </View>
              {vm.yearError && <FieldError>{vm.yearError}</FieldError>}
            </View>
            <View onLayout={at('tests')} style={styles.field}>
              <Question required hint="Puedes elegir las dos.">
                ¿Cómo se confirmó?
              </Question>
              <PillChecks label="¿Cómo se confirmó?" options={TESTS} value={vm.draft.tests} onChange={vm.setTests} columns={2} />
            </View>
          </>
        )}

        {vm.draft.diagnosed === false && (
          <View onLayout={at('family')} style={styles.field}>
            <Question required hint="Cuando tengas el diagnóstico, actualízalo en Mi perfil.">
              ¿Cómo son tus síntomas?
            </Question>
            <PillGroup
              label="¿Cómo son tus síntomas?"
              options={FAMILIES}
              value={vm.draft.family}
              onChange={(family) => {
                vm.setFamily(family);
                form.advance('others');
              }}
              columns={2}
            />
            <Hint>Verás información general. No es un diagnóstico.</Hint>
          </View>
        )}

        {vm.draft.diagnosed !== null && (
          <View onLayout={at('others')} style={styles.field}>
            <Question optional hint="Salen en tu tarjeta de urgencias.">
              ¿Tienes otras enfermedades?
            </Question>
            <PillGroup label="¿Tienes otras enfermedades?" options={YES_NO} value={others} onChange={(v) => vm.setHasOtherConditions(v === 'yes')} columns={2} />
            {vm.draft.hasOtherConditions &&
              vm.conditions.map((name, i) => (
                <TextField key={i} label={`Enfermedad ${i + 1}`} kind="shortName" value={name} onChangeText={(t) => vm.setCondition(i, t)} placeholder="Por ejemplo, asma" />
              ))}
            {vm.draft.hasOtherConditions && <Button kind="text" title="Agregar otra" onPress={vm.addCondition} />}
          </View>
        )}
      </Form>

      <StickyFooter>
        <MissingLine text={vm.missingLine} onPress={goToMissing} />
        <View style={styles.actions}>
          <View style={styles.action}>
            <Button
              kind="secondary"
              title="Atrás"
              onPress={() => {
                vm.back();
                // Retaking onboarding at this step leaves nothing behind: then the previous step replaces it.
                if (router.canGoBack()) router.back();
                else router.replace('/onboarding/about-you');
              }}
            />
          </View>
          <View style={styles.action}>
            <Button title="Continuar" disabled={!vm.canContinue} onPress={() => vm.continue() && router.push('/onboarding/terms')} />
          </View>
        </View>
      </StickyFooter>
    </SafeAreaView>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  screen: { flex: 1, backgroundColor: colors.surface },
  content: { paddingHorizontal: sizes.screenPadding, paddingTop: space.screenTop * 2 /* no «Volver» bar above: 32 */, paddingBottom: 24, gap: space.section },
  field: { gap: space.aboveField }, // a question and its field or pills
  yearRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space.field },
  year: { flexGrow: 1, flexBasis: 160 },
  actions: { flexDirection: 'row', gap: space.pill },
  action: { flex: 1 },
}));
