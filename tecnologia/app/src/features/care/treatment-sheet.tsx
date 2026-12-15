import { Feather } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';
import { BottomSheet, SheetButton } from '@/shared/ui/bottom-sheet';
import { DateField } from '@/shared/ui/birth-date-field';
import { Question, TextField } from '@/shared/ui/form';
import { Hint } from '@/shared/ui/notices';
import { AddPill, Pill, PillGroup } from '@/shared/ui/pills';
import { SelectField } from '@/shared/ui/select-field';
import { makeStyles, fonts, sizes, space, useTheme } from '@/shared/ui/theme';
import { TimeField } from '@/shared/ui/time-field';
import { IconButton, SwitchRow } from '@/shared/ui/controls';
import type { TreatmentFormModel } from './use-treatment-form';

// «Añadir tratamiento» and «Editar tratamiento», as the prototype's sheet (wireTxSheet): the name, what it is for,
// when it is taken and the dose in view; the rest folded in «Más detalles».
export function TreatmentSheet({ vm }: { vm: TreatmentFormModel }) {
  const styles = useStyles();
  const { colors } = useTheme();
  const d = vm.draft;
  return (
    <BottomSheet
      visible={vm.visible}
      onClose={vm.close}
      title={vm.title}
      footer={
        <>
          <SheetButton title="Cancelar" kind="secondary" onPress={vm.close} />
          <SheetButton title={vm.saveTitle} disabled={!vm.canSave} onPress={vm.save} />
        </>
      }>
      {d && (
        <View style={styles.form}>
          <TextField label="Nombre" required kind="shortName" value={d.name} onChangeText={(name) => vm.set({ name })} />

          {vm.forOptions && (
            <View style={styles.block}>
              <Question required>Para</Question>
              <PillGroup label="Para" options={vm.forOptions} value={vm.forValue} onChange={vm.setFor} />
            </View>
          )}

          {!vm.isNew && (
            <View style={styles.block}>
              <Question>Estado</Question>
              <PillGroup label="Estado" options={vm.statuses} value={d.status} onChange={(status) => vm.set({ status })} />
              {d.status === 'stopped' && <DateField label="Dejé el" required value={d.stoppedOn} onChange={(stoppedOn) => vm.set({ stoppedOn })} />}
            </View>
          )}

          <View style={styles.block}>
            <Question required>¿Cuándo lo tienes?</Question>
            <PillGroup label="¿Cuándo lo tienes?" options={vm.when} value={d.when} onChange={(when) => vm.set({ when })} />
            {d.when === 'ongoing' && <Hint>Algo que tienes siempre, como un implante. No pide tomas.</Hint>}
          </View>
          {d.when === 'regular' && <Regular vm={vm} />}

          <View style={styles.row}>
            <View style={styles.half}>
              <TextField label="Dosis" optional kind="doseAmount" value={d.amount} onChangeText={(amount) => vm.set({ amount })} />
            </View>
            <View style={styles.half}>
              <SelectField label="Unidad" raised options={vm.units} value={d.unit} onChange={(code) => vm.set({ unit: code as typeof d.unit })} />
            </View>
          </View>

          <Pressable accessibilityRole="button" accessibilityLabel="Más detalles" accessibilityState={{ expanded: vm.details.open }} onPress={vm.details.toggle} style={styles.more}>
            <Text style={styles.moreText}>Más detalles</Text>
            <Feather name={vm.details.open ? 'chevron-up' : 'chevron-down'} size={20} color={colors.link} />
          </Pressable>
          {vm.details.open && (
            <>
              <DateField label="Empecé el" value={d.startedOn} onChange={(startedOn) => vm.set({ startedOn })} />
              <View style={styles.block}>
                <Question>Clase</Question>
                <PillGroup label="Clase" options={vm.kinds} value={d.kind} onChange={(kind) => vm.set({ kind })} />
              </View>
              <SelectField label="Vía" optional raised options={vm.routes} value={vm.routeValue} onChange={vm.setRoute} />
              <TextField label="Indicaciones" optional kind="note" multiline value={d.instructions} onChangeText={(instructions) => vm.set({ instructions })} />
            </>
          )}
          {vm.missing && <Hint>{vm.missing}</Hint>}
        </View>
      )}
    </BottomSheet>
  );
}

// The four schedules of «Regularmente», with «Recordarme».
function Regular({ vm }: { vm: TreatmentFormModel }) {
  const styles = useStyles();
  const d = vm.draft!;
  return (
    <>
      <SelectField label="Pauta" raised options={vm.plans} value={d.plan} onChange={(code) => vm.set({ plan: code as typeof d.plan })} />
      {d.plan === 'every' && (
        <>
          <View style={styles.row}>
            <View style={styles.half}>
              <TextField label="Cada" accessibilityLabel="Cada cuántos" value={d.every} keyboardType="number-pad" maxLength={2} onChangeText={(t) => vm.set({ every: t.replace(/\D/g, '') })} />
            </View>
            <View style={styles.half}>
              <SelectField label="Periodo" raised options={vm.everyUnits} value={d.everyUnit} onChange={(code) => vm.set({ everyUnit: code as typeof d.everyUnit })} />
            </View>
          </View>
          <DateField label="Última vez" value={d.lastDate} onChange={(lastDate) => vm.set({ lastDate })} />
          <TimeField label="Hora" value={d.lastHour} onChange={(lastHour) => vm.set({ lastHour })} />
        </>
      )}
      {d.plan === 'days' && (
        <View accessibilityLabel="Días de la semana" style={styles.days}>
          {vm.weekdays.map((w) => {
            const on = d.weekdays.includes(Number(w.value));
            return <Pill key={w.value} label={w.label} accessibilityLabel={w.name} on={on} onPress={() => vm.set({ weekdays: on ? d.weekdays.filter((x) => x !== Number(w.value)) : [...d.weekdays, Number(w.value)] })} />;
          })}
        </View>
      )}
      {d.plan === 'course' && (
        <>
          <DateField label="Desde" future value={d.from} onChange={(from) => vm.set({ from })} />
          <DateField label="Hasta" future value={d.to} onChange={(to) => vm.set({ to })} error={vm.courseError} />
        </>
      )}
      {d.plan !== 'every' && (
        <View style={styles.block}>
          {d.times.map((time, i) => (
            <View key={i} style={styles.row}>
              <View style={styles.grow}>
                <TimeField label={d.times.length > 1 ? `Hora ${i + 1}` : 'Hora'} value={time} onChange={(typed) => vm.setTime(i, typed)} />
              </View>
              {d.times.length > 1 && <IconButton icon="x" label={`Quitar la hora ${i + 1}`} onPress={() => vm.removeTime(i)} />}
            </View>
          ))}
          {vm.canAddTime && <AddPill label="+ Añadir otra hora" onPress={vm.addTime} />}
        </View>
      )}
      <SwitchRow label="Recordarme" value={d.remind} onChange={(remind) => vm.set({ remind })} />
    </>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  form: { gap: space.aboveField, paddingTop: 8 },
  block: { gap: space.field },
  row: { flexDirection: 'row', gap: space.field, alignItems: 'flex-start' },
  half: { flex: 1 },
  grow: { flex: 1 },
  days: { flexDirection: 'row', flexWrap: 'wrap', gap: space.pill },
  more: { minHeight: sizes.touch, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  moreText: { fontFamily: fonts.bodySemi, fontSize: 15, lineHeight: 20, color: colors.link },
}));
