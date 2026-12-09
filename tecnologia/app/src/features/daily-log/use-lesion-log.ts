import { useEffect, useRef, useState } from 'react';
import { useServices } from '@/platform/use-services';
import { shortDayLabel } from '@/shared/domain/date-label';
import type { LesionWords } from '@/shared/domain/profile';
import type { SnackbarAction } from '@/shared/ui/snackbar';
import type { FieldValue, LocalDate } from './daily-entry';
import {
  capitalWord,
  closedLesions,
  closedSpan,
  closedText,
  dayNumber,
  deleteText,
  lastTimeText,
  notedDays,
  openLesionsOn,
  placeText,
  sinceText,
  statusOn,
  type Compared,
  type Duration,
  type Lesion,
  type LesionPhoto,
} from './lesion';
import { useLesions } from './use-lesions';
import { usePhotoBackup } from './use-photo-backup';

const NOTICE_KEY = 'photos.noticeSeen';
const UNDO_MS = 5000;
const NEW = 'new'; // the viewer showing the photos of the lesion being created

type CaptureTarget = { kind: 'new' } | { kind: 'lesion'; id: string };

// A photo as the screen draws it: its file on this phone, or null when it is not here. `loading`: it is being
// brought from the cloud («Cargando foto»); otherwise a missing one reads «Foto en otro celular».
export type PhotoView = { id: string; date: LocalDate; dateText: string; uri: string | null; isToday: boolean; loading: boolean };

// Everything about the skin lesions on the log (RF-14, RF-22, RF-23): the open ones of the chosen day, the
// new-lesion sheet, the follow-up sheet, the camera and the photo viewer. Part of the log's ViewModel.
export function useLesionLog(args: {
  selected: LocalDate;
  today: LocalDate;
  words: LesionWords | null;
  values: Readonly<Record<string, FieldValue>>;
  saveDayQuietly: () => boolean; // true when the day was saved for the first time
  toast: { show: (text: string, action?: SnackbarAction | null) => void };
  onFirstSave: (date: LocalDate) => void;
}) {
  const { selected, today, words, values, saveDayQuietly, toast, onFirstSave } = args;
  const { camera, keyValue, clock } = useServices();
  const { store, lesions } = useLesions();
  const backup = usePhotoBackup();
  // Photos asked to the cloud: 'loading' while they come, 'done' afterwards (found or not), so each is asked once.
  const [fetched, setFetched] = useState<ReadonlyMap<string, 'loading' | 'done'>>(new Map());
  const [newOpen, setNewOpen] = useState(false);
  const [pending, setPending] = useState<readonly string[]>([]); // photos of the lesion being created
  const [openId, setOpenId] = useState<string | null>(null);
  const [capture, setCapture] = useState<CaptureTarget | null>(null);
  const [viewer, setViewer] = useState<{ lesionId: string; index: number } | null>(null);
  const [closedListOpen, setClosedListOpen] = useState(false);
  const [closedId, setClosedId] = useState<string | null>(null); // the closed lesion open in read only
  const purgeTimers = useRef(new Map<string, ReturnType<typeof setTimeout>>());

  const all = lesions ?? [];
  const purge = (lesion: Lesion) => {
    for (const p of lesion.photos) {
      camera.files.remove(p.id);
      backup.photoRemoved(p);
    }
    store.purge(lesion);
  };
  // A lesion deleted while the app was closed, past its «Deshacer», is purged when the log opens.
  useEffect(() => {
    for (const l of all) if (l.deletedAt !== null && clock.now() - l.deletedAt > UNDO_MS && !purgeTimers.current.has(l.id)) purge(l);
  }, [all]); // eslint-disable-line react-hooks/exhaustive-deps -- only when the list changes
  useEffect(() => {
    const timers = purgeTimers.current;
    return () => timers.forEach((t) => clearTimeout(t));
  }, []);

  const photoView = (p: { id: string; date: LocalDate }): PhotoView => ({
    id: p.id,
    date: p.date,
    dateText: shortDayLabel(p.date, today),
    uri: camera.files.uriOf(p.id),
    isToday: p.date === selected,
    loading: fetched.get(p.id) === 'loading',
  });

  const noun = words?.noun ?? 'lesión';
  const counted = () => {
    const first = saveDayQuietly();
    if (first) onFirstSave(selected);
    return first;
  };

  // The first photo ever says where photos live, when they do not go to the cloud; the next ones say they
  // are not in the gallery.
  const photoSaved = () => {
    if (!backup.consented && keyValue.get<boolean>(NOTICE_KEY) !== true) {
      keyValue.set(NOTICE_KEY, true);
      toast.show('Las fotos se guardan solo en este celular. Si cambias de celular, no vienen contigo.');
    } else toast.show('Foto guardada en la app, no en tu galería');
  };

  // «Borrar esta lesión», open or closed: hidden at once, purged after its «Deshacer».
  const removeWithUndo = (lesion: Lesion) => {
    const gone = store.remove(lesion);
    const timer = setTimeout(() => {
      purgeTimers.current.delete(gone.id);
      purge(gone);
    }, UNDO_MS);
    purgeTimers.current.set(gone.id, timer);
    toast.show(`${capitalWord(noun)} borrada`, {
      label: 'Deshacer',
      onPress: () => {
        clearTimeout(timer);
        purgeTimers.current.delete(gone.id);
        store.restore(gone);
      },
    });
  };
  const closed = words ? closedLesions(all) : [];
  const closedOne = closedId ? closed.find((l) => l.id === closedId) ?? null : null;

  const open = openId ? all.find((l) => l.id === openId && l.deletedAt === null) ?? null : null;
  const viewing = viewer ? all.find((l) => l.id === viewer.lesionId) ?? null : null;

  // Opening a lesion whose photos are not on this phone brings the ones with a copy in the cloud.
  const shown = [open, viewing, closedOne].flatMap((l) => l?.photos ?? []);
  const toBring = shown.filter((p) => p.inCloud && backup.consented && !camera.files.uriOf(p.id) && !fetched.has(p.id));
  useEffect(() => {
    const mark = (id: string, state: 'loading' | 'done') => setFetched((m) => new Map(m).set(id, state));
    for (const p of toBring) {
      void Promise.resolve()
        .then(() => mark(p.id, 'loading'))
        .then(() => backup.download(p))
        .finally(() => mark(p.id, 'done'));
    }
  }, [toBring.map((p) => p.id).join(',')]); // eslint-disable-line react-hooks/exhaustive-deps -- only when other photos are missing
  const light = values['light-minutes'];
  const sunToday = typeof light === 'number' && light > 0;
  const defaultCause = !sunToday ? null : values['light-where'] === 'glass' && words?.causes.some((c) => c.code === 'window') ? 'window' : 'sun';

  return {
    words,
    // Lesions started or followed on the chosen day: they count as answers for the save button's ring.
    activity: all.filter((l) => l.deletedAt === null && (l.startDate === selected || l.followUps[selected] !== undefined)).length,
    openLesions: words
      ? openLesionsOn(all, selected).map((l) => ({
          id: l.id,
          place: placeText(l),
          since: sinceText(l, selected),
          status: statusOn(l, selected),
          thumb: l.photos.length > 0 ? photoView(l.photos[0]) : null,
        }))
      : [],

    // «Lesión nueva»
    newLesionOpen: newOpen,
    newLesionTitle: `${capitalWord(noun)} nueva`,
    newLesionSubtitle: selected === today ? 'Empieza hoy' : `Empieza el ${shortDayLabel(selected, today)}`,
    // The photos of the lesion being created, as thumbnails (B1): «×» removes one and deletes its file.
    newLesionPhotos: pending.map((id) => photoView({ id, date: selected })),
    removeNewPhoto: (id: string) => {
      camera.files.remove(id);
      setPending((p) => p.filter((x) => x !== id));
    },
    defaultCause,
    openNewLesion: () => {
      setPending([]);
      setNewOpen(true);
    },
    cancelNewLesion: () => {
      for (const id of pending) camera.files.remove(id);
      setPending([]);
      setNewOpen(false);
    },
    saveNewLesion: (input: { place: string | null; cause: string | null; signs: readonly string[] }) => {
      store.add({ startDate: selected, ...input, photos: pending.map((id) => ({ id, date: selected })) });
      for (const id of pending) backup.photoSaved(id);
      setPending([]);
      setNewOpen(false);
      toast.show(counted() ? 'Guardado · el día cuenta como registrado' : 'Guardado');
    },

    // The follow-up sheet
    lesion: open
      ? {
          id: open.id,
          title: placeText(open),
          subtitle: `${capitalWord(noun)} · día ${dayNumber(open, selected)} · desde ${shortDayLabel(open.startDate, today)}`,
          photos: open.photos.filter((p) => p.date <= selected).map(photoView),
          lastTime: words ? lastTimeText(open, selected, words) : null,
          followUp: open.followUps[selected] ?? null,
          firstDay: dayNumber(open, selected) === 1,
          deleteText: deleteText(open),
        }
      : null,
    openLesion: (id: string) => setOpenId(id),
    closeLesionSheet: () => setOpenId(null),
    saveFollowUp: (followUp: { signs: readonly string[]; compared: Compared | null }) => {
      if (!open) return;
      store.followUp(open, selected, followUp);
      setOpenId(null);
      toast.show(counted() ? 'Guardado · el día cuenta como registrado' : 'Guardado');
    },
    closeLesion: (hours: Duration | null) => {
      if (!open || !words) return;
      store.close(open, selected, hours);
      setOpenId(null);
      toast.show(closedText(open, selected, hours, words));
    },
    deleteLesion: () => {
      if (!open) return;
      setOpenId(null);
      removeWithUndo(open);
    },

    // The closed ones (A1): a link under the open ones, their list, and each one in read only.
    closedLink: closed.length > 0 && words ? `${capitalWord(words.plural)} cerradas (${closed.length})` : null,
    closedListOpen,
    closedListTitle: words ? `${capitalWord(words.plural)} cerradas` : '',
    closedList: closed.map((l) => ({
      id: l.id,
      place: placeText(l),
      span: closedSpan(l),
      photos: l.photos.length === 0 ? 'sin fotos' : l.photos.length === 1 ? '1 foto' : `${l.photos.length} fotos`,
      thumb: l.photos.length > 0 ? photoView(l.photos[0]) : null,
    })),
    openClosedList: () => setClosedListOpen(true),
    closeClosedList: () => setClosedListOpen(false),
    closedLesion:
      closedOne && words
        ? {
            id: closedOne.id,
            title: placeText(closedOne),
            subtitle: `${capitalWord(noun)} cerrada · ${closedSpan(closedOne)}`,
            photos: closedOne.photos.map(photoView),
            notes: notedDays(closedOne, words),
            deleteText: deleteText(closedOne),
          }
        : null,
    openClosed: (id: string) => setClosedId(id),
    closeClosed: () => setClosedId(null),
    deleteClosed: () => {
      if (!closedOne) return;
      setClosedId(null);
      removeWithUndo(closedOne);
    },

    // The camera inside the app (RF-22)
    CaptureView: camera.CaptureView,
    captureOpen: capture !== null,
    takePhoto: async (target: CaptureTarget) => {
      if ((await camera.requestPermission()) !== 'granted') {
        toast.show('Sin permiso de cámara, la app no puede tomar fotos. La lesión se guarda igual.');
        return;
      }
      setCapture(target);
    },
    closeCapture: () => setCapture(null),
    photoTaken: async (tempUri: string) => {
      const target = capture;
      setCapture(null);
      if (!target) return;
      const id = await camera.files.save(tempUri);
      if (target.kind === 'new') setPending((p) => [...p, id]);
      else {
        const lesion = all.find((l) => l.id === target.id);
        if (lesion) {
          store.addPhoto(lesion, { id, date: selected });
          backup.photoSaved(id);
        }
      }
      photoSaved();
    },

    // The photo viewer
    viewer:
      viewer?.lesionId === NEW && pending.length > 0
        ? {
            photos: pending.map((id) => photoView({ id, date: selected })),
            index: Math.min(viewer.index, pending.length - 1),
            place: 'Nueva',
            dayOf: () => 'día 1',
          }
        : viewing && viewer
          ? {
              photos: viewing.photos.map(photoView),
              index: Math.min(viewer.index, viewing.photos.length - 1),
              place: placeText(viewing),
              dayOf: (date: LocalDate) => `día ${dayNumber(viewing, date)}`,
            }
          : null,
    openNewPhoto: (index: number) => setViewer({ lesionId: NEW, index }),
    openViewer: (lesionId: string, index: number) => setViewer({ lesionId, index }),
    moveViewer: (index: number) => setViewer((v) => (v ? { ...v, index } : v)),
    closeViewer: () => setViewer(null),
    deletePhoto: () => {
      if (viewer?.lesionId === NEW) {
        const id = pending[viewer.index];
        if (!id) return;
        camera.files.remove(id);
        const left = pending.filter((x) => x !== id);
        setPending(left);
        setViewer(left.length === 0 ? null : { lesionId: NEW, index: Math.min(viewer.index, left.length - 1) });
        toast.show('Foto borrada');
        return;
      }
      if (!viewing || !viewer) return;
      const photo = viewing.photos[viewer.index];
      if (!photo) return;
      const after = store.removePhoto(viewing, photo.id);
      if (after.photos.length === 0) setViewer(null);
      else setViewer({ ...viewer, index: Math.min(viewer.index, after.photos.length - 1) });
      const timer = setTimeout(() => {
        camera.files.remove(photo.id);
        backup.photoRemoved(photo as LesionPhoto);
      }, UNDO_MS);
      toast.show('Foto borrada', {
        label: 'Deshacer',
        onPress: () => {
          clearTimeout(timer);
          store.addPhoto(after, photo);
        },
      });
    },
  };
}

export type LesionLog = ReturnType<typeof useLesionLog>;
