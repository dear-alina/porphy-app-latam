import { Feather } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { fonts, makeStyles, radii, useTheme, type Colors } from '@/shared/ui/theme';
import type { ShownField } from './use-daily-log';
import { URINE, valueText, type FieldValue } from './use-log-screen';

// The prototype's symptom rows (`srow`): a row per field with its value on the right. Yes or no is answered
// in the row; 0–10, a color and the options open under it. Tapping the chosen value again clears it.

type RowProps = { field: ShownField; value: FieldValue | undefined; onChange: (v: FieldValue | null) => void; onOpenOwn?: (code: string) => void };

const SCALE = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const stepColor = (colors: Colors, n: number) => (n <= 2 ? colors.scaleLow : n <= 5 ? colors.scaleMid : colors.scaleHigh);

function Mine({ tag }: { tag: string }) {
  const styles = useStyles();
  return (
    <View style={styles.mine}>
      <Text style={styles.mineText}>{tag}</Text>
    </View>
  );
}

// The name; for her own fields it opens the field's sheet.
function Name({ field, onOpenOwn }: { field: ShownField; onOpenOwn?: (code: string) => void }) {
  const styles = useStyles();
  const body = (
    <View style={styles.nameBox}>
      <View style={styles.nameLine}>
        <Text style={styles.name}>{field.label}</Text>
        {field.own && <Mine tag={field.tag ?? 'Mío'} />}
      </View>
      {field.caption && <Text style={styles.caption}>{field.caption}</Text>}
    </View>
  );
  if (!field.own || !onOpenOwn) return body;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${field.label}, tuyo`} accessibilityHint="Abre su historial y sus opciones" onPress={() => onOpenOwn(field.code)} style={styles.nameBox}>
      {body}
    </Pressable>
  );
}

export function YesNo({ label, value, onChange }: { label: string; value: FieldValue | undefined; onChange: (v: FieldValue | null) => void }) {
  const styles = useStyles();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={styles.seg}>
      {([false, true] as const).map((v) => {
        const on = value === v;
        return (
          <Pressable
            key={String(v)}
            accessibilityRole="radio"
            accessibilityLabel={`${label}: ${v ? 'Sí' : 'No'}`}
            accessibilityState={{ selected: on }}
            onPress={() => onChange(on ? null : v)}
            style={[styles.segButton, on && styles.segOn]}
          >
            <Text style={[styles.segText, on && styles.segTextOn]}>{v ? 'Sí' : 'No'}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function ScaleBar({ label, value, onChange }: { label: string; value: FieldValue | undefined; onChange: (v: number | null) => void }) {
  const styles = useStyles();
  const { colors } = useTheme();
  const v = typeof value === 'number' ? value : null;
  return (
    <View>
      <View accessibilityRole="radiogroup" accessibilityLabel={`${label}, de 0 a 10`} style={styles.scale}>
        {SCALE.map((n) => {
          const filled = v !== null && n >= 1 && n <= v;
          return (
            <Pressable
              key={n}
              accessibilityRole="radio"
              accessibilityLabel={`${label} ${n} de 10`}
              accessibilityState={{ selected: n === v }}
              onPress={() => onChange(n === v ? null : n)}
              style={[styles.step, filled && { backgroundColor: stepColor(colors, v!) }, n === v && styles.stepCur]}
            >
              <Text style={[styles.stepText, filled && v! >= 3 && v! <= 5 && styles.stepTextMid, filled && v! >= 6 && styles.stepTextHigh]}>{n}</Text>
            </Pressable>
          );
        })}
      </View>
      <View style={styles.ends}>
        <Text style={styles.endText}>Nada</Text>
        <Text style={styles.endText}>Lo peor</Text>
      </View>
    </View>
  );
}

export function UrinePicker({ label, value, onChange }: { label: string; value: FieldValue | undefined; onChange: (v: number | null) => void }) {
  const styles = useStyles();
  const current = typeof value === 'number' ? URINE.shade(value) : null;
  const [open, setOpen] = useState<number | null>(current?.family ?? null);
  return (
    <View style={styles.urine}>
      <View accessibilityLabel={`${label}: familias`} style={styles.swatches}>
        {URINE.families.map((f, i) => (
          <Pressable
            key={f.name}
            accessibilityRole="button"
            accessibilityLabel={f.name}
            accessibilityState={{ expanded: open === i, selected: current?.family === i }}
            onPress={() => setOpen(open === i ? null : i)}
            style={[styles.sw, current?.family === i && styles.swOn, open === i && current?.family !== i && styles.swOpen]}
          >
            <View style={[styles.dot, { backgroundColor: f.color }]} />
          </Pressable>
        ))}
      </View>
      {open !== null && (
        <View style={styles.shades}>
          {URINE.shades.map((s, k) => {
            const index = URINE.index(open, k);
            const shade = URINE.shade(index)!;
            const on = current?.index === index;
            return (
              <Pressable
                key={s}
                accessibilityRole="radio"
                accessibilityLabel={shade.name}
                accessibilityState={{ selected: on }}
                onPress={() => onChange(on ? null : index)}
                style={[styles.sw, styles.shade, on && styles.swOn]}
              >
                <View style={[styles.dot, { backgroundColor: shade.color }]} />
                <Text numberOfLines={1} style={[styles.shadeText, on && styles.shadeTextOn]}>
                  {s}
                </Text>
              </Pressable>
            );
          })}
        </View>
      )}
    </View>
  );
}

export function Chips({ label, options, value, onChange }: { label: string; options: NonNullable<ShownField['options']>; value: FieldValue | undefined; onChange: (code: string | null) => void }) {
  const styles = useStyles();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={styles.chips}>
      {options.map((o) => {
        const on = value === o.code;
        return (
          <Pressable key={o.code} accessibilityRole="radio" accessibilityState={{ selected: on }} onPress={() => onChange(on ? null : o.code)} style={[styles.chip, on && styles.chipOn]}>
            <Text style={[styles.chipText, on && styles.chipTextOn]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

// «Luz de hoy»: the options, and «Otro», which takes her own minutes.
export function MinutesPicker({ field, value, onChange }: { field: ShownField; value: FieldValue | undefined; onChange: (v: number | null) => void }) {
  const styles = useStyles();
  const { colors } = useTheme();
  const options = field.options ?? [];
  const minutes = typeof value === 'number' ? value : null;
  const isOther = minutes !== null && !options.some((o) => Number(o.code) === minutes);
  const [typing, setTyping] = useState(false);
  const [text, setText] = useState(isOther ? String(minutes) : '');
  const commit = () => {
    const n = Number.parseInt(text, 10);
    if (Number.isFinite(n) && n >= 0) onChange(n);
    setTyping(false);
  };
  return (
    <View style={styles.chips}>
      {options.map((o) => {
        const on = minutes === Number(o.code);
        return (
          <Pressable
            key={o.code}
            accessibilityRole="radio"
            accessibilityLabel={`${field.label}: ${o.label}`}
            accessibilityState={{ selected: on }}
            onPress={() => onChange(on ? null : Number(o.code))}
            style={[styles.chip, on && styles.chipOn]}
          >
            <Text style={[styles.chipText, on && styles.chipTextOn]}>{o.label}</Text>
          </Pressable>
        );
      })}
      {typing ? (
        <View style={styles.otherRow}>
          <TextInput
            accessibilityLabel="Minutos en la luz"
            autoFocus
            keyboardType="number-pad"
            value={text}
            onChangeText={(t) => setText(t.replace(/[^0-9]/g, ''))}
            onSubmitEditing={commit}
            placeholder="Minutos"
            placeholderTextColor={colors.muted}
            style={styles.otherInput}
          />
          <Pressable accessibilityRole="button" onPress={commit} style={styles.otherOk}>
            <Text style={styles.otherOkText}>Listo</Text>
          </Pressable>
        </View>
      ) : (
        <Pressable accessibilityRole="button" onPress={() => setTyping(true)} style={[styles.chip, isOther ? styles.chipOn : styles.chipAdd]}>
          <Text style={[styles.chipText, isOther ? styles.chipTextOn : styles.chipAddText]}>{isOther ? `${minutes} min` : 'Otro'}</Text>
        </Pressable>
      )}
    </View>
  );
}

export function FieldRow({ field, value, onChange, onOpenOwn }: RowProps) {
  const styles = useStyles();
  const { colors } = useTheme();
  const [open, setOpen] = useState(false);
  if (field.kind === 'yes-no') {
    return (
      <View style={styles.row}>
        <View style={styles.head}>
          <Name field={field} onOpenOwn={onOpenOwn} />
          <YesNo label={field.label} value={value} onChange={onChange} />
        </View>
      </View>
    );
  }
  const shown = valueText(field, value);
  const done = (v: FieldValue | null) => {
    onChange(v);
    if (field.kind !== 'urine' || v !== null) setOpen(false);
  };
  return (
    <View style={styles.row}>
      <View style={styles.head}>
        {field.own && <Name field={field} onOpenOwn={onOpenOwn} />}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${field.label}${shown ? `, ${shown}` : ''}`}
          accessibilityState={{ expanded: open }}
          onPress={() => setOpen(!open)}
          style={[styles.toggle, field.own && styles.toggleOwn]}
        >
          {!field.own && <Name field={field} />}
          <View style={styles.valueBox}>
            {field.kind === 'scale' && typeof value === 'number' && (
              <View style={[styles.pill, value >= 1 && { backgroundColor: stepColor(colors, value) }]}>
                <Text style={[styles.pillText, value >= 6 && styles.pillTextHigh]}>{value}/10</Text>
              </View>
            )}
            {field.kind === 'urine' && typeof value === 'number' && <View style={[styles.valueDot, { backgroundColor: URINE.shade(value)?.color }]} />}
            {field.kind !== 'scale' && shown !== '' && <Text style={styles.value}>{shown}</Text>}
            <Feather name="chevron-right" size={16} color={colors.border} style={open ? styles.chevOpen : undefined} />
          </View>
        </Pressable>
      </View>
      {open && (
        <View style={styles.body}>
          {field.kind === 'scale' && <ScaleBar label={field.label} value={value} onChange={done} />}
          {field.kind === 'urine' && <UrinePicker label={field.label} value={value} onChange={done} />}
          {field.kind === 'pick' && <Chips label={field.label} options={field.options ?? []} value={value} onChange={done} />}
          {field.kind === 'minutes' && <MinutesPicker field={field} value={value} onChange={done} />}
          {field.own && onOpenOwn && (
            <Pressable accessibilityRole="button" onPress={() => onOpenOwn(field.code)} style={styles.ownLink}>
              <Text style={styles.ownLinkText}>Nota, quitar o borrar</Text>
            </Pressable>
          )}
        </View>
      )}
    </View>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  row: { borderTopWidth: 1, borderTopColor: colors.line },
  head: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 54, paddingVertical: 8 },
  toggle: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 48 },
  toggleOwn: { flex: 0, marginLeft: 'auto' },
  nameBox: { flex: 1, minWidth: 0 },
  nameLine: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 6 },
  name: { fontFamily: fonts.bodyMedium, fontSize: 16, lineHeight: 21, color: colors.text, flexShrink: 1 },
  caption: { fontFamily: fonts.bodyMedium, fontSize: 12, lineHeight: 16, color: colors.muted, marginTop: 2 },
  mine: { backgroundColor: colors.lavender, borderRadius: radii.pill, paddingHorizontal: 7, paddingVertical: 2 },
  mineText: { fontFamily: fonts.bodyBold, fontSize: 11, lineHeight: 14, letterSpacing: 0.6, textTransform: 'uppercase', color: colors.link },
  valueBox: { flexDirection: 'row', alignItems: 'center', gap: 6, marginLeft: 'auto' },
  value: { fontFamily: fonts.bodyBold, fontSize: 13, lineHeight: 17, color: colors.text, flexShrink: 1, textAlign: 'right' },
  valueDot: { width: 14, height: 14, borderRadius: 7, borderWidth: 1, borderColor: 'rgba(0,0,0,0.08)' },
  pill: { minWidth: 34, paddingVertical: 3, paddingHorizontal: 8, borderRadius: radii.pill, backgroundColor: colors.nightSoft, alignItems: 'center' },
  pillText: { fontFamily: fonts.bodySemi, fontSize: 12, lineHeight: 16, color: colors.title },
  pillTextHigh: { color: colors.onPrimary },
  chevOpen: { transform: [{ rotate: '90deg' }] },
  ownLink: { minHeight: 48, justifyContent: 'center', alignSelf: 'flex-start' },
  ownLinkText: { fontFamily: fonts.bodySemi, fontSize: 13, color: colors.link, textDecorationLine: 'underline' },
  body: { paddingBottom: 16, paddingTop: 2 },
  seg: { flexDirection: 'row', borderWidth: 1, borderColor: colors.lineStrong, borderRadius: radii.pill, padding: 2 },
  segButton: { minWidth: 50, height: 48, borderRadius: radii.pill, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 10 },
  segOn: { backgroundColor: colors.primary },
  segText: { fontFamily: fonts.bodyBold, fontSize: 13, color: colors.muted },
  segTextOn: { color: colors.onPrimary },
  scale: { flexDirection: 'row', gap: 3 },
  step: { flex: 1, height: 48, borderRadius: 8, backgroundColor: colors.soft, alignItems: 'center', justifyContent: 'center' },
  stepCur: { transform: [{ scaleY: 1.12 }] },
  stepText: { fontFamily: fonts.bodyBold, fontSize: 12, color: colors.text2 },
  stepTextMid: { color: colors.title },
  stepTextHigh: { color: colors.onPrimary },
  ends: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 },
  endText: { fontFamily: fonts.body, fontSize: 11, color: colors.muted },
  urine: { gap: 8 },
  swatches: { flexDirection: 'row', gap: 8 },
  shades: { flexDirection: 'row', gap: 8 },
  sw: { flex: 1, minHeight: 48, borderRadius: 12, borderWidth: 1.5, borderColor: colors.line, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  swOn: { borderColor: colors.primary, borderWidth: 2 },
  swOpen: { borderColor: colors.primary, borderStyle: 'dashed' },
  shade: { minHeight: 56, gap: 3, paddingVertical: 4 },
  dot: { width: 24, height: 24, borderRadius: 12 },
  shadeText: { fontFamily: fonts.bodySemi, fontSize: 11, color: colors.muted, paddingHorizontal: 2 },
  shadeTextOn: { color: colors.primary },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: { minHeight: 48, justifyContent: 'center', borderWidth: 1.5, borderColor: colors.line, backgroundColor: colors.surface, borderRadius: radii.pill, paddingHorizontal: 13 },
  chipOn: { borderColor: colors.primary, backgroundColor: colors.soft },
  chipText: { fontFamily: fonts.bodySemi, fontSize: 13, color: colors.text2 },
  chipTextOn: { color: colors.primary },
  chipAdd: { borderStyle: 'dashed' },
  chipAddText: { color: colors.link },
  otherRow: { flexDirection: 'row', gap: 6, flexBasis: '100%' },
  otherInput: { flex: 1, minHeight: 48, borderWidth: 1.5, borderColor: colors.primary, borderRadius: radii.pill, paddingHorizontal: 14, fontFamily: fonts.body, fontSize: 14, color: colors.text },
  otherOk: { minHeight: 48, borderRadius: radii.pill, backgroundColor: colors.primary, paddingHorizontal: 16, justifyContent: 'center' },
  otherOkText: { fontFamily: fonts.bodyBold, fontSize: 13, color: colors.onPrimary },
}));
