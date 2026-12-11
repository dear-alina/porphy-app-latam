import { View } from 'react-native';
import { BirthDateField } from '@/shared/ui/birth-date-field';
import { Question, TextField } from '@/shared/ui/form';
import { PillGroup } from '@/shared/ui/pills';
import { SelectField } from '@/shared/ui/select-field';
import { space } from '@/shared/ui/theme';
import { Panel, Row } from './panel';
import { useAboutPanel } from './use-about-panel';
import type { PanelArgs } from './use-profile-screen';

// «Sobre mí» (board B1): the personal data, edited with the same fields and rules as onboarding.
export function AboutPanel({ args }: { args: PanelArgs }) {
  const vm = useAboutPanel(args);
  return (
    <Panel
      title="Sobre mí"
      editing={vm.editing}
      locked={vm.locked}
      onEdit={vm.edit}
      onCancel={vm.cancel}
      onSave={vm.save}
      canSave={vm.canSave}
      required
      editor={
        <>
          <TextField required label="Nombres" kind="personName" value={vm.draft.givenNames} onChangeText={vm.setGivenNames} error={vm.errors.givenNames} autoComplete="given-name" />
          <TextField required label="Apellidos" kind="personName" value={vm.draft.familyNames} onChangeText={vm.setFamilyNames} error={vm.errors.familyNames} autoComplete="family-name" />
          <BirthDateField required value={vm.draft.birthDate} onChange={vm.setBirthDate} error={vm.errors.birthDate} />
          <View style={{ gap: space.aboveField }}>
            <Question required>Sexo asignado al nacer</Question>
            <PillGroup label="Sexo asignado al nacer" options={vm.sexes} value={vm.draft.sex} onChange={vm.setSex} columns={2} />
          </View>
          {vm.levels.map((level, i) => (
            <SelectField
              key={level.label}
              required={level.required}
              optional={!level.required}
              supporting={vm.errors.divisions === i ? `Elige tu ${level.label.toLowerCase()}.` : undefined}
              label={level.label}
              options={level.options}
              value={level.value}
              onChange={(code) => vm.setDivision(i, code)}
              disabled={!level.enabled}
            />
          ))}
        </>
      }>
      {vm.rows.map((r) => (
        <Row key={r.label} label={r.label} value={r.value} />
      ))}
    </Panel>
  );
}
