import { Text, View } from 'react-native';
import { Button, InputChip, Question, TextField } from '@/shared/ui/form';
import { FieldError } from '@/shared/ui/notices';
import { PhoneField } from '@/shared/ui/phone-field';
import { AddPill, PillGroup } from '@/shared/ui/pills';
import { fonts, makeStyles, space } from '@/shared/ui/theme';
import type { EmergencyEditorModel } from './use-emergency-editor';

const YES_NO = [
  { value: 'no', label: 'No' },
  { value: 'yes', label: 'Sí' },
] as const;

// What the emergency card shows, as fields: the blood type, the allergies, height and weight, and up to three
// contacts. A component of its own, so the card can ask it the first time it opens (S3-A).
export function EmergencyEditor({ vm }: { vm: EmergencyEditorModel }) {
  const styles = useStyles();
  const d = vm.draft;
  return (
    <View style={styles.editor}>
      <View style={styles.field}>
        <Question optional>Grupo sanguíneo</Question>
        <PillGroup label="Grupo sanguíneo" options={vm.bloodTypes} value={d.bloodType} onChange={vm.setBloodType} columns={4} />
      </View>

      <View style={styles.field}>
        <Question optional>¿Tienes alergias?</Question>
        <PillGroup label="¿Tienes alergias?" columns={2} options={YES_NO} value={d.hasAllergies === null ? null : d.hasAllergies ? 'yes' : 'no'} onChange={(v) => vm.setHasAllergies(v === 'yes')} />
        {d.hasAllergies && (
          <>
            {d.allergies.length > 0 && (
              <View style={styles.chips}>
                {d.allergies.map((a) => (
                  <InputChip key={a} label={a} onRemove={() => vm.removeAllergy(a)} />
                ))}
              </View>
            )}
            {vm.allergyField ? (
              <View style={styles.addRow}>
                <View style={styles.flex}>
                  <TextField label={vm.allergyField} value={d.newAllergy} onChangeText={vm.setNewAllergy} onSubmitEditing={vm.addAllergy} returnKeyType="done" />
                </View>
                <Button kind="secondary" title="Añadir" disabled={!d.newAllergy.trim()} onPress={vm.addAllergy} />
              </View>
            ) : (
              <View style={styles.another}>
                <Text style={styles.anotherText}>¿Tienes otra?</Text>
                <AddPill label="+ Añadir otra alergia" onPress={vm.openAllergyField} />
              </View>
            )}
            {vm.errors.allergies && <FieldError>{vm.errors.allergies}</FieldError>}
          </>
        )}
      </View>

      <View style={styles.addRow}>
        <View style={styles.flex}>
          <TextField label="Talla (cm)" value={d.height} onChangeText={vm.setHeight} keyboardType="number-pad" error={vm.errors.height} />
        </View>
        <View style={styles.flex}>
          <TextField label="Peso (kg)" value={d.weight} onChangeText={vm.setWeight} keyboardType="decimal-pad" error={vm.errors.weight} />
        </View>
      </View>

      <View style={styles.field}>
        <Question optional>Contactos de confianza</Question>
        {d.contacts.map((c, i) => (
          <View key={i} style={styles.contact}>
            <Text style={styles.contactTitle}>Contacto {i + 1}</Text>
            <TextField label="Nombre" value={c.givenNames} onChangeText={(t) => vm.setContactGivenNames(i, t)} error={vm.errors.contacts[i]?.givenNames} />
            <TextField label="Apellido" value={c.familyNames} onChangeText={(t) => vm.setContactFamilyNames(i, t)} />
            <PhoneField
              label="Celular"
              required
              country={vm.contactCountry(i)}
              digits={c.digits}
              countries={vm.phoneCountries}
              onChangeCountry={(country) => vm.setContactCountry(i, country)}
              onChangeDigits={(t) => vm.setContactDigits(i, t)}
              error={vm.errors.contacts[i]?.phone}
            />
            <Button kind="text" title="Quitar" accessibilityLabel={`Quitar el contacto ${i + 1}`} onPress={() => vm.removeContact(i)} />
          </View>
        ))}
        {vm.canAddContact && <Button kind="text" title="+ Añadir otro contacto" onPress={vm.addContact} />}
      </View>
    </View>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  editor: { gap: 24 },
  // 16 from a question to its pills or field (space.aboveField), 12 between fields (space.field).
  field: { gap: space.aboveField },
  flex: { flex: 1 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.pill },
  addRow: { flexDirection: 'row', alignItems: 'flex-start', gap: space.pill },
  another: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space.field },
  anotherText: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: colors.onSurfaceVariant },
  contact: { gap: space.field, borderTopWidth: 1, borderTopColor: colors.outlineVariant, paddingTop: space.field },
  contactTitle: { fontFamily: fonts.bodySemi, fontSize: 14, lineHeight: 20, color: colors.onSurfaceVariant },
}));
