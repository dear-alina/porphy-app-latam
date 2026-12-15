import { Feather } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';
import { IconButton, ListItem } from '@/shared/ui/controls';
import { Button, Question, TextField } from '@/shared/ui/form';
import { FormStep, useAdvance } from '@/shared/ui/keyboard-form';
import { FieldError } from '@/shared/ui/notices';
import { PhoneField } from '@/shared/ui/phone-field';
import { AddPill, Pill, PillChecks } from '@/shared/ui/pills';
import { SelectField } from '@/shared/ui/select-field';
import { fonts, makeStyles, radii, sizes, space, useTheme } from '@/shared/ui/theme';
import { ConditionSheet } from './condition-sheet';
import { healthSummary } from './summaries';
import { Empty, Group, Panel, Row } from './panel';
import { useConditionsPanel } from './use-conditions-panel';
import { useHealthPanel } from './use-health-panel';
import type { PanelArgs } from './use-profile-screen';

const HOSPITAL_HELP = 'Sale de tu registro, cuando marcas que te quedaste en el hospital.';

// «Mi salud» (board B2): the porphyria with «Cambiar», the other conditions as list items, the medical
// history and the specialist. The editor changes how the diagnosis was confirmed, the surgeries and the
// specialist; the last hospital stay comes from the log and is never edited here.
export function HealthPanel({ args, onChangeType, say }: { args: PanelArgs; onChangeType: () => void; say: (text: string) => void }) {
  const styles = useStyles();
  const { colors } = useTheme();
  const vm = useHealthPanel(args);
  const conditions = useConditionsPanel(say);
  const advance = useAdvance();
  return (
    <>
      <Panel
        title="Mi salud"
        editing={vm.editing}
        locked={vm.locked}
        onEdit={vm.edit}
        onCancel={vm.cancel}
        onSave={vm.save}
        canSave={vm.canSave}
        blocked={vm.blocked}
        accordion={args.fold ? { ...args.fold, summary: healthSummary(args.profile.porphyria, conditions.active.length) } : undefined}
        editor={
          <>
            {vm.diagnosed && (
              <>
                <View>
                  <View style={styles.yearRow}>
                    <View style={styles.yearField}>
                      <TextField
                        required
                        label="Año del diagnóstico"
                        value={vm.draft.year}
                        onChangeText={vm.setYear}
                        onBlur={vm.leaveYear}
                        kind="year"
                        editable={!vm.draft.yearUnknown}
                        error={vm.yearError}
                        showErrorText={false}
                      />
                    </View>
                    <Pill
                      label="No recuerdo"
                      on={vm.draft.yearUnknown}
                      onPress={() => {
                        vm.setYearUnknown(!vm.draft.yearUnknown);
                        if (!vm.draft.yearUnknown) advance('tests'); // nothing to type: on to how it was confirmed
                      }}
                    />
                  </View>
                  {vm.yearError && <FieldError>{vm.yearError}</FieldError>}
                </View>
                <FormStep name="tests" style={styles.field}>
                  <Question required hint="Puedes elegir las dos.">
                    ¿Cómo se confirmó?
                  </Question>
                  <View>
                    <PillChecks label="¿Cómo se confirmó?" options={vm.tests} value={vm.draft.tests} onChange={vm.setTests} columns={2} />
                    {vm.testsMissing && <FieldError>Falta: cómo se confirmó</FieldError>}
                  </View>
                </FormStep>
              </>
            )}
            <Group title="Cirugías previas">
              <View style={styles.list}>
                {vm.draft.surgeries.map((s, i) => (
                  <View key={i} style={styles.item}>
                    <View style={styles.itemHead}>
                      <Text style={styles.itemTitle}>Cirugía {i + 1}</Text>
                      <IconButton icon="trash-2" label={`Quitar ${s.name.trim() || `la cirugía ${i + 1}`}`} onPress={() => vm.removeSurgery(i)} />
                    </View>
                    <TextField label="Nombre" value={s.name} onChangeText={(t) => vm.setSurgeryName(i, t)} error={vm.surgeryErrors[i]?.name} kind="surgeryName" />
                    <View style={styles.pair}>
                      <View style={styles.flex}>
                        <SelectField label="Mes" optional raised options={vm.months} value={s.month === null ? null : String(s.month)} onChange={(code) => vm.setSurgeryMonth(i, code)} />
                      </View>
                      <View style={styles.flex}>
                        <TextField label="Año" value={s.year} onChangeText={(t) => vm.setSurgeryYear(i, t)} onBlur={() => vm.leaveSurgeryYear(i)} kind="year" error={vm.surgeryErrors[i]?.year} />
                      </View>
                    </View>
                  </View>
                ))}
                <AddPill label="+ Añadir una cirugía" onPress={vm.addSurgery} />
              </View>
            </Group>
            <Group title="Especialista">
              {vm.draft.specialist ? (
                <View style={styles.item}>
                  <View style={styles.itemHead}>
                    <Text style={styles.itemTitle}>Especialista</Text>
                    <IconButton icon="trash-2" label="Quitar especialista" onPress={vm.removeSpecialist} />
                  </View>
                  <TextField label="Nombre" kind="personName" value={vm.draft.specialistName} onChangeText={vm.setSpecialistName} autoComplete="name" />
                  <TextField label="Especialidad" optional kind="shortName" value={vm.draft.specialistSpecialty} onChangeText={vm.setSpecialistSpecialty} autoCapitalize="sentences" />
                  <PhoneField
                    label="Celular"
                    country={vm.specialistCountry}
                    digits={vm.draft.specialistDigits}
                    countries={vm.specialistCountries}
                    onChangeCountry={vm.setSpecialistCountry}
                    onChangeDigits={vm.setSpecialistDigits}
                    error={vm.specialistPhoneError}
                  />
                </View>
              ) : (
                <AddPill label="+ Añadir especialista" onPress={vm.addSpecialist} />
              )}
            </Group>
          </>
        }>
        <View style={styles.porphyria}>
          <View accessible accessibilityLabel={`${vm.porphyria.name}. ${vm.porphyria.detail}`} style={styles.flex}>
            <Text style={styles.typeName}>{vm.porphyria.name}</Text>
            <Text style={styles.typeDetail}>{vm.porphyria.detail}</Text>
          </View>
          <Button kind="text" edge="end" title="Cambiar" onPress={onChangeType} />
        </View>

        <Group title="Otras enfermedades">
          {conditions.active.map((c) => (
            <ListItem
              key={c.id}
              title={c.name}
              supporting={c.color}
              leading={<View style={[styles.dot, { backgroundColor: c.dot }]} />}
              accessibilityHint="Abre Editar enfermedad"
              onPress={() => conditions.openEdit(c.id)}
              menu={[{ label: 'Archivar', onPress: () => conditions.archive(c.id) }]}
            />
          ))}
          {conditions.active.length === 0 && (
            <View style={styles.none}>
              <Empty />
            </View>
          )}
          <Button kind="text" title="+ Añadir una enfermedad" onPress={conditions.openAdd} />
          {conditions.archived.length > 0 && (
            <>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Archivadas (${conditions.archived.length})`}
                accessibilityState={{ expanded: conditions.showArchived }}
                onPress={conditions.toggleArchived}
                style={({ pressed }) => [styles.fold, pressed && styles.foldPressed]}>
                <Text style={styles.foldText}>Archivadas ({conditions.archived.length})</Text>
                <Feather name={conditions.showArchived ? 'chevron-up' : 'chevron-down'} size={20} color={colors.onSurfaceVariant} />
              </Pressable>
              {conditions.showArchived &&
                conditions.archived.map((c) => (
                  <ListItem
                    key={c.id}
                    title={c.name}
                    supporting={`${c.color} · archivada`}
                    leading={<View style={[styles.dot, styles.dotArchived, { backgroundColor: c.dot }]} />}
                    menu={[{ label: 'Restaurar', onPress: () => conditions.restore(c.id) }]}
                  />
                ))}
            </>
          )}
        </Group>

        <Group title="Historia médica">
          <Row label="Cirugías previas" value={vm.surgeriesText} />
          <Row label="Última hospitalización" value={vm.lastStay} help={HOSPITAL_HELP} />
        </Group>

        <Group title="Especialista">
          {vm.specialistRows.map((r) => (
            <Row key={r.label} label={r.label} value={r.value} />
          ))}
        </Group>
      </Panel>
      <ConditionSheet vm={conditions} />
    </>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  flex: { flex: 1 },
  field: { gap: space.aboveField }, // a question and its pills
  // The year and «No recuerdo» share the row; with a very large font the pill goes to the next line.
  yearRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space.field },
  // Small basis: inside the card «No recuerdo» still fits beside it (decision 23).
  yearField: { flexGrow: 1, flexBasis: 110 },
  pair: { flexDirection: 'row', alignItems: 'flex-start', gap: space.field },
  list: { gap: space.field },
  // Each surgery and the specialist in their own box, with the trash at the top right.
  item: { gap: space.field, borderWidth: 1, borderColor: colors.outlineVariant, borderRadius: radii.control, paddingHorizontal: 12, paddingTop: 4, paddingBottom: 12 },
  itemHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginRight: -12, marginBottom: space.aboveField - space.field },
  itemTitle: { fontFamily: fonts.bodySemi, fontSize: 14, lineHeight: 20, color: colors.onSurface },
  porphyria: { flexDirection: 'row', alignItems: 'center', gap: 12, borderTopWidth: 1, borderTopColor: colors.outlineVariant, paddingVertical: 12 },
  typeName: { fontFamily: fonts.bodyBold, fontSize: 16, lineHeight: 22, color: colors.onSurface },
  typeDetail: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: colors.onSurfaceVariant },
  dot: { width: 12, height: 12, borderRadius: 6 },
  none: { alignItems: 'flex-start', paddingVertical: 8 },
  dotArchived: { opacity: 0.45 },
  fold: { minHeight: sizes.touch, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: colors.outlineVariant, borderRadius: radii.control },
  foldPressed: { backgroundColor: colors.surfaceContainer },
  foldText: { fontFamily: fonts.bodySemi, fontSize: 14, lineHeight: 20, color: colors.onSurfaceVariant },
}));
