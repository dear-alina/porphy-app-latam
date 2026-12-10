import { Text, View } from 'react-native';
import { IconButton, ListItem, Tooltip } from '@/shared/ui/controls';
import { Button, Question, TextField } from '@/shared/ui/form';
import { FieldError } from '@/shared/ui/notices';
import { PhoneField } from '@/shared/ui/phone-field';
import { AddPill, Pill, PillGroup } from '@/shared/ui/pills';
import { SelectField } from '@/shared/ui/select-field';
import { fonts, makeStyles, radii, space } from '@/shared/ui/theme';
import { ConditionSheet } from './condition-sheet';
import { Group, Panel, Row } from './panel';
import { useConditionsPanel } from './use-conditions-panel';
import { useHealthPanel } from './use-health-panel';
import type { PanelArgs } from './use-profile-screen';

const HOSPITAL_HELP = 'Sale de tu registro, cuando marcas que te quedaste en el hospital.';

// «Mi salud» (board B2): the porphyria with «Cambiar», the other conditions as list items, the medical
// history and the specialist. The editor changes how the diagnosis was confirmed, the surgeries and the
// specialist; the last hospital stay comes from the log and is never edited here.
export function HealthPanel({ args, onChangeType, say }: { args: PanelArgs; onChangeType: () => void; say: (text: string) => void }) {
  const styles = useStyles();
  const vm = useHealthPanel(args);
  const conditions = useConditionsPanel(say);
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
        editor={
          <>
            {vm.diagnosed && (
              <>
                <View style={styles.field}>
                  <Question required>¿Cómo se confirmó?</Question>
                  <PillGroup label="¿Cómo se confirmó?" options={vm.tests} value={vm.draft.tests} onChange={vm.setTests} columns={3} />
                  {vm.testsMissing && <FieldError>Falta: cómo se confirmó</FieldError>}
                </View>
                <View>
                  <View style={styles.yearRow}>
                    <View style={styles.yearField}>
                      <TextField
                        required
                        label="Año del diagnóstico"
                        value={vm.draft.year}
                        onChangeText={vm.setYear}
                        keyboardType="number-pad"
                        maxLength={4}
                        editable={!vm.draft.yearUnknown}
                        error={vm.yearError}
                        showErrorText={false}
                      />
                    </View>
                    <Pill label="No lo recuerdo" on={vm.draft.yearUnknown} onPress={() => vm.setYearUnknown(!vm.draft.yearUnknown)} />
                  </View>
                  {vm.yearError && <FieldError>{vm.yearError}</FieldError>}
                </View>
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
                    <TextField label="Nombre" value={s.name} onChangeText={(t) => vm.setSurgeryName(i, t)} error={vm.surgeryErrors[i]?.name} maxLength={80} />
                    <View style={styles.pair}>
                      <View style={styles.flex}>
                        <SelectField label="Mes (opcional)" options={vm.months} value={s.month === null ? null : String(s.month)} onChange={(code) => vm.setSurgeryMonth(i, code)} />
                      </View>
                      <View style={styles.flex}>
                        <TextField label="Año" value={s.year} onChangeText={(t) => vm.setSurgeryYear(i, t)} keyboardType="number-pad" maxLength={4} error={vm.surgeryErrors[i]?.year} />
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
                  <View style={styles.itemHeadEnd}>
                    <IconButton icon="trash-2" label="Quitar especialista" onPress={vm.removeSpecialist} />
                  </View>
                  <TextField label="Nombre" value={vm.draft.specialistName} onChangeText={vm.setSpecialistName} autoComplete="name" />
                  <PhoneField
                    label="Teléfono"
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
          <Button kind="secondary" title="Cambiar" onPress={onChangeType} />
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
          {conditions.active.length === 0 && <Text style={styles.none}>Sin añadir</Text>}
          <Button kind="text" title="+ Añadir una enfermedad" onPress={conditions.openAdd} />
          {conditions.archived.length > 0 && (
            <View style={styles.archived}>
              <Text accessibilityRole="header" style={styles.archivedTitle}>
                Archivadas
              </Text>
              {conditions.archived.map((c) => (
                <View key={c.id} style={styles.archivedRow}>
                  <Text style={[styles.flex, styles.archivedName]}>{c.name}</Text>
                  <Button kind="text" title="Restaurar" accessibilityLabel={`Restaurar «${c.name}»`} onPress={() => conditions.restore(c.id)} />
                </View>
              ))}
            </View>
          )}
        </Group>

        <Group title="Historia médica">
          <Row label="Cirugías previas" value={vm.surgeriesText} />
          <Row label="Última hospitalización" value={vm.lastStay} trailing={<Tooltip label="Sobre la última hospitalización" text={HOSPITAL_HELP} />} />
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
  // The year and «No lo recuerdo» share the row; with a very large font the pill goes to the next line.
  yearRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space.field },
  yearField: { flexGrow: 1, flexBasis: 170 },
  pair: { flexDirection: 'row', alignItems: 'flex-start', gap: space.field },
  list: { gap: space.field },
  // Each surgery and the specialist in their own box, with the trash at the top right.
  item: { gap: space.field, borderWidth: 1, borderColor: colors.outlineVariant, borderRadius: radii.control, paddingHorizontal: 12, paddingTop: 4, paddingBottom: 12 },
  itemHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginRight: -12, marginBottom: space.aboveField - space.field },
  itemHeadEnd: { flexDirection: 'row', justifyContent: 'flex-end', marginRight: -12, marginBottom: -8 },
  itemTitle: { fontFamily: fonts.bodySemi, fontSize: 14, lineHeight: 20, color: colors.onSurface },
  porphyria: { flexDirection: 'row', alignItems: 'center', gap: 12, borderTopWidth: 1, borderTopColor: colors.outlineVariant, paddingVertical: 12 },
  typeName: { fontFamily: fonts.bodyBold, fontSize: 16, lineHeight: 22, color: colors.onSurface },
  typeDetail: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: colors.onSurfaceVariant },
  dot: { width: 12, height: 12, borderRadius: 6 },
  none: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: colors.onSurfaceVariant, paddingVertical: 8 },
  archived: { marginTop: 4 },
  archivedTitle: { fontFamily: fonts.bodySemi, fontSize: 13, lineHeight: 18, color: colors.onSurfaceVariant, paddingVertical: 4 },
  archivedRow: { flexDirection: 'row', alignItems: 'center', minHeight: 48 },
  archivedName: { fontFamily: fonts.body, fontSize: 15, lineHeight: 21, color: colors.onSurface },
}));
