import { Text, View } from 'react-native';
import { Button, ChoiceChips, InputChip, Note, Question, TextField } from '@/shared/ui/form';
import { fonts, makeStyles } from '@/shared/ui/theme';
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
        <ChoiceChips label="Grupo sanguíneo" options={vm.bloodTypes} value={d.bloodType} onChange={vm.setBloodType} />
      </View>

      <View style={styles.field}>
        <Question optional>¿Tienes alergias?</Question>
        <ChoiceChips label="¿Tienes alergias?" options={YES_NO} value={d.hasAllergies === null ? null : d.hasAllergies ? 'yes' : 'no'} onChange={(v) => vm.setHasAllergies(v === 'yes')} />
        {d.hasAllergies && (
          <>
            <View style={styles.chips}>
              {d.allergies.map((a) => (
                <InputChip key={a} label={a} onRemove={() => vm.removeAllergy(a)} />
              ))}
            </View>
            <View style={styles.addRow}>
              <View style={styles.flex}>
                <TextField label="Añadir otra alergia" value={d.newAllergy} onChangeText={vm.setNewAllergy} onSubmitEditing={vm.addAllergy} returnKeyType="done" />
              </View>
              <Button kind="secondary" title="Añadir" disabled={!d.newAllergy.trim()} onPress={vm.addAllergy} />
            </View>
            {vm.errors.allergies && <Note>{vm.errors.allergies}</Note>}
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
            <TextField label="Celular" value={c.phone} onChangeText={(t) => vm.setContactPhone(i, t)} keyboardType="phone-pad" error={vm.errors.contacts[i]?.phone} />
            <Button kind="text" title="Quitar" accessibilityLabel={`Quitar el contacto ${i + 1}`} onPress={() => vm.removeContact(i)} />
          </View>
        ))}
        {vm.canAddContact && <Button kind="text" title="+ Añadir otro contacto" onPress={vm.addContact} />}
      </View>
    </View>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  editor: { gap: 20 },
  field: { gap: 8 },
  flex: { flex: 1 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  addRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  contact: { gap: 8, borderTopWidth: 1, borderTopColor: colors.outlineVariant, paddingTop: 8 },
  contactTitle: { fontFamily: fonts.bodySemi, fontSize: 14, lineHeight: 20, color: colors.onSurfaceVariant },
}));
