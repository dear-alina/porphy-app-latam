import { Feather } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { BottomSheet, SheetButton } from '@/shared/ui/bottom-sheet';
import { fonts, makeStyles, radii, useTheme, type Colors } from '@/shared/ui/theme';
import { COMPARED, DURATIONS, PLACES, type Compared, type FieldOption, type LesionLog, type PhotoView } from './use-log-screen';

const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

// Chips of options, one or several, with «+ Añadir» for her own words (LOG-V2 lesion sheets).
function OptionChips({
  label,
  options,
  chosen,
  multi,
  placeholder,
  onChange,
}: {
  label: string;
  options: readonly FieldOption[];
  chosen: readonly string[];
  multi?: boolean;
  placeholder: string;
  onChange: (chosen: string[]) => void;
}) {
  const styles = useStyles();
  const { colors } = useTheme();
  const [extra, setExtra] = useState<FieldOption[]>([]);
  const [adding, setAdding] = useState(false);
  const [text, setText] = useState('');
  const all = [...options, ...extra];
  const toggle = (code: string) => {
    const on = chosen.includes(code);
    if (multi) onChange(on ? chosen.filter((c) => c !== code) : [...chosen, code]);
    else onChange(on ? [] : [code]);
  };
  const add = () => {
    const words = text.trim();
    if (!words) return;
    if (!all.some((o) => o.code === words)) setExtra([...extra, { code: words, label: words }]);
    if (!chosen.includes(words)) onChange(multi ? [...chosen, words] : [words]);
    setText('');
    setAdding(false);
  };
  return (
    <View style={styles.group}>
      <Text style={styles.q}>{label}</Text>
      <View accessibilityRole={multi ? undefined : 'radiogroup'} accessibilityLabel={label} style={styles.chips}>
        {all.map((o) => {
          const on = chosen.includes(o.code);
          return (
            <Pressable
              key={o.code}
              accessibilityRole={multi ? 'checkbox' : 'radio'}
              accessibilityState={multi ? { checked: on } : { selected: on }}
              onPress={() => toggle(o.code)}
              style={[styles.chip, on && styles.chipOn]}
            >
              <Text style={[styles.chipText, on && styles.chipTextOn]}>{o.label}</Text>
            </Pressable>
          );
        })}
        {!adding && (
          <Pressable accessibilityRole="button" accessibilityLabel={`Añadir en ${label}`} onPress={() => setAdding(true)} style={[styles.chip, styles.chipAdd]}>
            <Text style={styles.chipAddText}>+ Añadir</Text>
          </Pressable>
        )}
      </View>
      {adding && (
        <View style={styles.addRow}>
          <TextInput
            accessibilityLabel={`Otra opción de ${label}`}
            placeholder={placeholder}
            placeholderTextColor={colors.muted}
            value={text}
            onChangeText={setText}
            onSubmitEditing={add}
            autoFocus
            style={styles.addInput}
          />
          <Pressable accessibilityRole="button" onPress={add} style={styles.addButton}>
            <Text style={styles.addButtonText}>Añadir</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

function Thumb({ photo, size }: { photo: PhotoView | null; size: number }) {
  const styles = useStyles();
  const { colors } = useTheme();
  const box = { width: size, height: size, borderRadius: size / 4 };
  if (!photo) {
    return (
      <View style={[styles.thumbEmpty, box]}>
        <Feather name="camera" size={size / 2.6} color={colors.link} />
      </View>
    );
  }
  if (!photo.uri) {
    return (
      <View accessibilityLabel={photo.loading ? 'Cargando foto' : undefined} style={[styles.thumbEmpty, box]}>
        <Feather name={photo.loading ? 'download-cloud' : 'smartphone'} size={size / 2.8} color={colors.muted} />
      </View>
    );
  }
  return <Image source={{ uri: photo.uri }} accessible={false} contentFit="cover" style={box} />;
}

const tonesOf = (colors: Colors) => ({
  new: { bg: colors.lavender, ink: colors.link },
  todo: { bg: colors.lavender, ink: colors.link },
  better: { bg: colors.successSoft, ink: colors.successInk },
  same: { bg: colors.soft, ink: colors.text2 },
  worse: { bg: colors.dangerSoft, ink: colors.crimson },
  done: { bg: colors.soft, ink: colors.text2 },
});

// The open lesions of the chosen day, always in view under the question (LOG-V2 lesionRow).
export function OpenLesions({ lesions }: { lesions: LesionLog }) {
  const styles = useStyles();
  const { colors, type } = useTheme();
  if (!lesions.words || (lesions.openLesions.length === 0 && !lesions.closedLink)) return null;
  return (
    <View>
      {lesions.openLesions.length > 0 && <Text style={styles.sec}>{capital(lesions.words.plural)} abiertas</Text>}
      {lesions.openLesions.map((l, i) => (
        <Pressable
          key={l.id}
          accessibilityRole="button"
          accessibilityLabel={`${l.place}, ${l.since}, ${l.status.label}${l.thumb && !l.thumb.uri ? ', foto en otro celular' : ''}`}
          onPress={() => lesions.openLesion(l.id)}
          style={[styles.lesRow, i > 0 && styles.lesRowLine]}
        >
          <Thumb photo={l.thumb} size={40} />
          <View style={styles.lesText}>
            <Text numberOfLines={1} style={styles.lesPlace}>
              {l.place}
            </Text>
            <Text style={type.hint}>{l.since}</Text>
          </View>
          <Text style={[styles.status, { backgroundColor: tonesOf(colors)[l.status.tone].bg, color: tonesOf(colors)[l.status.tone].ink }]}>{l.status.label}</Text>
          <Feather name="chevron-right" size={16} color={colors.border} />
        </Pressable>
      ))}
      {lesions.closedLink && (
        <Pressable accessibilityRole="button" onPress={lesions.openClosedList} style={[styles.closedLink, lesions.openLesions.length > 0 && styles.lesRowLine]}>
          <Feather name="clock" size={18} color={colors.link} />
          <Text style={styles.closedLinkText}>{lesions.closedLink}</Text>
          <Feather name="chevron-right" size={16} color={colors.border} />
        </Pressable>
      )}
    </View>
  );
}

// The closed lesions, the newest first (A1). Each opens in read only.
export function ClosedLesionsSheet({ lesions }: { lesions: LesionLog }) {
  const styles = useStyles();
  const { colors, type } = useTheme();
  return (
    <BottomSheet
      visible={lesions.closedListOpen}
      onClose={lesions.closeClosedList}
      title={lesions.closedListTitle}
      subtitle="La más reciente primero"
      footer={<SheetButton title="Cerrar" kind="secondary" onPress={lesions.closeClosedList} />}
    >
      {lesions.closedList.map((l, i) => (
        <Pressable
          key={l.id}
          accessibilityRole="button"
          accessibilityLabel={`${l.place}, ${l.span}, ${l.photos}`}
          onPress={() => lesions.openClosed(l.id)}
          style={[styles.lesRow, i > 0 && styles.lesRowLine]}
        >
          <Thumb photo={l.thumb} size={48} />
          <View style={styles.lesText}>
            <Text numberOfLines={1} style={styles.lesPlace}>
              {l.place}
            </Text>
            <Text style={type.hint}>
              {l.span} · {l.photos}
            </Text>
          </View>
          <Feather name="chevron-right" size={16} color={colors.border} />
        </Pressable>
      ))}
    </BottomSheet>
  );
}

// A closed lesion in read only (as the prototype's closed lesion): its photos, what was noted each day, «Listo»
// and «Borrar esta lesión». Mounted again for each lesion (its key).
export function ClosedLesionSheet({ lesions }: { lesions: LesionLog }) {
  const styles = useStyles();
  const { type } = useTheme();
  const [confirming, setConfirming] = useState(false);
  const lesion = lesions.closedLesion;
  const noun = lesions.words?.noun ?? 'lesión';
  if (!lesion) return <BottomSheet visible={false} onClose={lesions.closeClosed}>{null}</BottomSheet>;
  return (
    <BottomSheet visible onClose={lesions.closeClosed} title={lesion.title} subtitle={lesion.subtitle} footer={<SheetButton title="Listo" onPress={lesions.closeClosed} />}>
      {lesion.photos.length === 0 ? (
        <Text style={type.hint}>Sin fotos.</Text>
      ) : (
        <View style={styles.photos}>
          {lesion.photos.map((p, i) => (
            <Pressable key={p.id} accessibilityRole="button" accessibilityLabel={`Foto del ${p.dateText}${p.uri ? '' : p.loading ? ', cargando foto' : ', en otro celular'}`} onPress={() => lesions.openViewer(lesion.id, i)} style={styles.tile}>
              <Thumb photo={p} size={58} />
              <Text style={styles.tileText}>{p.dateText}</Text>
            </Pressable>
          ))}
        </View>
      )}
      <Text style={styles.sec}>Lo que anotaste</Text>
      <View style={styles.notes}>
        {lesion.notes.map((n) => (
          <Text key={n.date} style={styles.note}>
            {n.text}
          </Text>
        ))}
      </View>
      {confirming ? (
        <View style={styles.confirm}>
          <Text style={styles.confirmTitle}>¿Borrar esta {noun}?</Text>
          <Text style={styles.confirmText}>{lesion.deleteText}</Text>
          <View style={styles.confirmRow}>
            <SheetButton title={`Dejar la ${noun}`} kind="secondary" onPress={() => setConfirming(false)} />
            <SheetButton title={`Borrar ${noun}`} kind="danger" onPress={lesions.deleteClosed} />
          </View>
        </View>
      ) : (
        <Pressable accessibilityRole="button" onPress={() => setConfirming(true)} style={styles.dangerLink}>
          <Text style={styles.dangerText}>Borrar esta {noun}</Text>
        </Pressable>
      )}
    </BottomSheet>
  );
}

// «Lesión nueva» (LOG-V2 openLesionSheet). Mounted again each time it opens (its key).
export function NewLesionSheet({ lesions }: { lesions: LesionLog }) {
  const styles = useStyles();
  const { colors, type } = useTheme();
  const words = lesions.words;
  const [place, setPlace] = useState<string[]>([]);
  const [cause, setCause] = useState<string[]>(lesions.defaultCause ? [lesions.defaultCause] : []);
  const [signs, setSigns] = useState<string[]>([]);
  if (!lesions.newLesionOpen || !words) return <BottomSheet visible={false} onClose={lesions.cancelNewLesion}>{null}</BottomSheet>;
  const n = lesions.newLesionPhotos.length;
  return (
    <BottomSheet
      visible
      onClose={lesions.cancelNewLesion}
      title={lesions.newLesionTitle}
      subtitle={lesions.newLesionSubtitle}
      footer={
        <>
          <SheetButton title="Cancelar" kind="secondary" onPress={lesions.cancelNewLesion} />
          <SheetButton title="Guardar" onPress={() => lesions.saveNewLesion({ place: place[0] ?? null, cause: cause[0] ?? null, signs })} />
        </>
      }
    >
      <View style={styles.group}>
        <View style={styles.photoHead}>
          <Text style={styles.q}>{n === 0 ? 'Fotos' : `Fotos · ${n}`}</Text>
          <Text style={type.hint}>Solo en este celular</Text>
        </View>
        <View style={styles.photos}>
          {lesions.newLesionPhotos.map((p, i) => (
            <View key={p.id} style={styles.pending}>
              <Pressable accessibilityRole="button" accessibilityLabel={`Foto ${i + 1}`} onPress={() => lesions.openNewPhoto(i)}>
                <Thumb photo={p} size={72} />
              </Pressable>
              <Pressable accessibilityRole="button" accessibilityLabel={`Quitar la foto ${i + 1}`} hitSlop={12} onPress={() => lesions.removeNewPhoto(p.id)} style={styles.remove}>
                <Feather name="x" size={14} color="#fff" />
              </Pressable>
            </View>
          ))}
          <Pressable accessibilityRole="button" accessibilityLabel="Añadir foto" onPress={() => lesions.takePhoto({ kind: 'new' })} style={styles.addPhoto}>
            <Feather name="camera" size={20} color={colors.link} />
            <Text style={styles.addPhotoText}>+ Foto</Text>
          </Pressable>
        </View>
      </View>
      <OptionChips label="Dónde" options={PLACES} chosen={place} placeholder="Espalda alta" onChange={setPlace} />
      <OptionChips label="Cómo empezó" options={words.causes} chosen={cause} placeholder="Calor" onChange={setCause} />
      <OptionChips label="Cómo se ve la piel" options={words.signs} chosen={signs} multi placeholder="Picazón" onChange={setSigns} />
    </BottomSheet>
  );
}

// The follow-up of an open lesion (LOG-V2 openLesionFollowUp): photos, how it looks, compared with last
// time, close it or delete it. Mounted again for each lesion (its key).
export function LesionFollowUpSheet({ lesions }: { lesions: LesionLog }) {
  const styles = useStyles();
  const { colors, type } = useTheme();
  const lesion = lesions.lesion;
  const words = lesions.words;
  const [signs, setSigns] = useState<string[]>([...(lesion?.followUp?.signs ?? [])]);
  const [compared, setCompared] = useState<Compared | null>(lesion?.followUp?.compared ?? null);
  const [closing, setClosing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  if (!lesion || !words) return <BottomSheet visible={false} onClose={lesions.closeLesionSheet}>{null}</BottomSheet>;
  const noun = words.noun;

  return (
    <BottomSheet
      visible
      onClose={lesions.closeLesionSheet}
      title={lesion.title}
      subtitle={lesion.subtitle}
      footer={<SheetButton title="Guardar" onPress={() => lesions.saveFollowUp({ signs, compared })} />}
    >
      <View style={styles.photos}>
        {lesion.photos.map((p, i) => (
          <Pressable
            key={p.id}
            accessibilityRole="button"
            accessibilityLabel={`Foto del ${p.dateText}${p.uri ? '' : p.loading ? ', cargando foto' : ', en otro celular'}`}
            onPress={() => lesions.openViewer(lesion.id, i)}
            style={styles.tile}
          >
            <View style={[styles.tileImage, p.isToday && styles.tileToday]}>
              <Thumb photo={p} size={58} />
            </View>
            <Text style={styles.tileText}>{p.dateText}</Text>
          </Pressable>
        ))}
        <Pressable accessibilityRole="button" accessibilityLabel="Añadir la foto de hoy" onPress={() => lesions.takePhoto({ kind: 'lesion', id: lesion.id })} style={styles.tile}>
          <View style={[styles.tileImage, styles.tileAdd]}>
            <Feather name="camera" size={20} color={colors.link} />
          </View>
          <Text style={styles.tileText}>Hoy</Text>
        </Pressable>
      </View>
      {lesion.lastTime && <Text style={type.hint}>{lesion.lastTime}</Text>}
      <OptionChips label="¿Cómo se ve hoy?" options={words.signs} chosen={signs} multi placeholder="Picazón" onChange={setSigns} />
      {!lesion.firstDay && (
        <View style={styles.group}>
          <Text style={styles.q}>¿Cómo está desde la última vez?</Text>
          <View accessibilityRole="radiogroup" accessibilityLabel="¿Cómo está desde la última vez?" style={styles.chips}>
            {COMPARED.map((c) => {
              const on = compared === c.code;
              return (
                <Pressable key={c.code} accessibilityRole="radio" accessibilityState={{ selected: on }} onPress={() => setCompared(on ? null : c.code)} style={[styles.chip, on && styles.chipOn]}>
                  <Text style={[styles.chipText, on && styles.chipTextOn]}>{c.label}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      )}

      {closing ? (
        <View style={styles.group}>
          <Text style={styles.q}>¿Cuánto duró?</Text>
          <View accessibilityRole="radiogroup" accessibilityLabel="¿Cuánto duró?" style={styles.chips}>
            {DURATIONS.map((d) => (
              <Pressable key={d.code} accessibilityRole="radio" accessibilityState={{ selected: false }} onPress={() => lesions.closeLesion(d.code)} style={styles.chip}>
                <Text style={styles.chipText}>{d.label}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      ) : (
        <SheetButton title={`Cerrar esta ${noun}`} kind="secondary" onPress={() => (lesion.firstDay ? setClosing(true) : lesions.closeLesion(null))} />
      )}

      <View style={styles.separator} />
      {confirming ? (
        <View style={styles.confirm}>
          <Text style={styles.confirmTitle}>¿Borrar esta {noun}?</Text>
          <Text style={styles.confirmText}>{lesion.deleteText}</Text>
          <View style={styles.confirmRow}>
            <SheetButton title={`Dejar la ${noun}`} kind="secondary" onPress={() => setConfirming(false)} />
            <SheetButton title={`Borrar ${noun}`} kind="danger" onPress={lesions.deleteLesion} />
          </View>
        </View>
      ) : (
        <Pressable accessibilityRole="button" onPress={() => setConfirming(true)} style={styles.danger}>
          <Text style={styles.dangerText}>Borrar esta {noun}</Text>
        </Pressable>
      )}
    </BottomSheet>
  );
}

const useStyles = makeStyles(({ colors, type }) => ({
  sec: { fontFamily: fonts.bodyBold, fontSize: 11, letterSpacing: 0.8, textTransform: 'uppercase', color: colors.muted, marginTop: 18, marginBottom: 2 },
  lesRow: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 58, paddingVertical: 10 },
  lesRowLine: { borderTopWidth: 1, borderTopColor: colors.line },
  lesText: { flex: 1, minWidth: 0 },
  lesPlace: { fontFamily: fonts.bodyBold, fontSize: 13, lineHeight: 18, color: colors.title },
  status: { ...type.caption, paddingVertical: 2, paddingHorizontal: 7, borderRadius: radii.pill, overflow: 'hidden' },
  thumbEmpty: { backgroundColor: colors.soft, alignItems: 'center', justifyContent: 'center' },
  group: { gap: 8, marginTop: 4 },
  q: { ...type.question },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: { minHeight: 48, justifyContent: 'center', borderWidth: 1.5, borderColor: colors.line, backgroundColor: colors.surface, borderRadius: radii.pill, paddingHorizontal: 13 },
  chipOn: { borderColor: colors.primary, backgroundColor: colors.soft },
  chipText: { fontFamily: fonts.bodySemi, fontSize: 13, color: colors.text2 },
  chipTextOn: { color: colors.primary },
  chipAdd: { borderStyle: 'dashed' },
  chipAddText: { fontFamily: fonts.bodySemi, fontSize: 13, color: colors.link },
  addRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  addInput: { flex: 1, minHeight: 48, borderWidth: 1.5, borderColor: colors.line, borderRadius: radii.control, paddingHorizontal: 12, fontFamily: fonts.body, fontSize: 15, color: colors.text },
  addButton: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 12 },
  addButtonText: { fontFamily: fonts.bodyBold, fontSize: 14, color: colors.link },
  photoHead: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' },
  pending: { position: 'relative' },
  remove: { position: 'absolute', top: -6, right: -6, width: 24, height: 24, borderRadius: 12, backgroundColor: colors.title, alignItems: 'center', justifyContent: 'center' },
  addPhoto: { width: 72, height: 72, borderRadius: 18, borderWidth: 1.5, borderStyle: 'dashed', borderColor: colors.lineStrong, alignItems: 'center', justifyContent: 'center', gap: 2 },
  addPhotoText: { fontFamily: fonts.bodySemi, fontSize: 12, color: colors.link },
  photos: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tile: { alignItems: 'center', gap: 4 },
  tileImage: { width: 62, height: 62, borderRadius: 16, borderWidth: 2, borderColor: 'transparent', alignItems: 'center', justifyContent: 'center' },
  tileToday: { borderColor: colors.primary },
  tileAdd: { borderStyle: 'dashed', borderColor: colors.lineStrong, borderWidth: 1.5 },
  tileText: { ...type.caption },
  separator: { height: 1, backgroundColor: colors.line, marginVertical: 4 },
  closedLink: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 48, paddingVertical: 6 },
  closedLinkText: { flex: 1, fontFamily: fonts.bodySemi, fontSize: 14, color: colors.link },
  notes: { gap: 8 },
  note: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: colors.text },
  dangerLink: { minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  danger: { minHeight: 48, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: colors.crimson, borderRadius: radii.control },
  dangerText: { fontFamily: fonts.bodySemi, fontSize: 14, color: colors.crimson },
  confirm: { backgroundColor: colors.dangerSoft, borderRadius: radii.control, padding: 12, gap: 10 },
  confirmTitle: { fontFamily: fonts.bodyBold, fontSize: 14, color: colors.crimson },
  confirmText: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18, color: colors.crimson },
  confirmRow: { flexDirection: 'row', gap: 8 },
}));
