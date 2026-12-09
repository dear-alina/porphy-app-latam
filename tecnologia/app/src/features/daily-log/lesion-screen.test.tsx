import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { createMemoryCamera } from '@/platform/camera.memory';
import { ServicesProvider } from '@/platform/services';
import { createMemoryServices, type MemoryServices } from '@/platform/services.memory';
import type { PorphyriaType } from '@/shared/domain/profile';
import { createDayStore } from './day-store';
import type { Lesion } from './lesion';
import { LogScreen } from './log-screen';

const NOW = new Date(2026, 11, 4, 10).getTime(); // viernes 4 de diciembre de 2026
const UID = 'synthetic-patient-01';

function services(type: PorphyriaType, opts: { permission?: 'granted' | 'denied' } = {}) {
  return createMemoryServices({ type, clock: { now: () => NOW }, camera: createMemoryCamera({ permission: opts.permission }) });
}

async function renderLog(s: MemoryServices) {
  await render(
    <ServicesProvider services={s}>
      <LogScreen />
    </ServicesProvider>,
  );
}

const lesion = (over: Partial<Lesion>): Lesion => ({
  id: 'les-1',
  startDate: '2026-12-01',
  place: 'forearms',
  cause: 'sun',
  signs: ['new-blisters'],
  followUps: {},
  photos: [],
  closedDate: null,
  hours: null,
  deletedAt: null,
  createdAt: 1,
  ...over,
});
const seedLesion = (s: MemoryServices, l: Lesion) => s.localDb.seed(`patients/${UID}/lesions/${l.id}`, l);
const lesions = (s: MemoryServices) =>
  new Promise<Lesion[]>((resolve) => s.localDb.observeCollection<Lesion>(`patients/${UID}/lesions`, (docs) => resolve([...docs.values()]), () => {}));
const savedDay = (s: MemoryServices) =>
  new Promise<{ symptoms: string | null } | null>((resolve) =>
    createDayStore(s.localDb, s.keyValue, UID, 'x', () => 1).observeDay('2026-12-04', (d) => resolve(d), () => {}),
  );

const press = (label: string | RegExp) => fireEvent.press(screen.getByLabelText(label));
const pressText = (text: string | RegExp) => fireEvent.press(screen.getByText(text));
const flush = () => act(async () => {});

describe('skin lesions on the log', () => {
  it('CEP logs a new lesion with a photo, and the day counts as logged', async () => {
    const s = services('CEP');
    await renderLog(s);
    await pressText('Sí, algunos');
    await pressText('Anotar una lesión nueva');
    expect(screen.getByText('Lesión nueva')).toBeTruthy();
    expect(screen.getByText('Empieza hoy')).toBeTruthy();
    await press('Añadir foto');
    await press('Tomar foto');
    await flush();
    expect(screen.getByText('Las fotos se guardan solo en este celular. Si cambias de celular, no vienen contigo.')).toBeTruthy();
    expect(screen.getByText('Fotos · 1')).toBeTruthy();
    expect(screen.getByText('Solo en este celular')).toBeTruthy();
    await pressText('Manos');
    await pressText('Ampollas nuevas');
    await pressText('Guardar');
    expect(screen.getByLabelText('Manos, día 1 · desde 4 dic, Nueva')).toBeTruthy();
    expect(screen.getByText('Guardado · el día cuenta como registrado')).toBeTruthy();
    const [saved] = await lesions(s);
    expect(saved).toMatchObject({ startDate: '2026-12-04', place: 'hands', signs: ['new-blisters'] });
    expect(saved.photos).toHaveLength(1);
    expect(s.camera.stored.has(saved.photos[0].id)).toBe(true);
    expect((await savedDay(s))?.symptoms).toBe('some');
    expect(screen.getByRole('button', { name: 'Listo por hoy' })).toBeTruthy();
  });

  it('a photo taken for a new lesion can be removed before saving, and its file goes', async () => {
    const s = services('CEP');
    s.keyValue.set('photos.noticeSeen', true);
    await renderLog(s);
    await pressText('Sí, algunos');
    await pressText('Anotar una lesión nueva');
    await press('Añadir foto');
    await flush();
    await press('Tomar foto');
    await flush();
    await press('Añadir foto');
    await flush();
    await press('Tomar foto');
    await flush();
    expect(screen.getByText('Fotos · 2')).toBeTruthy();
    await press('Foto 2');
    expect(screen.getByText('2 de 2')).toBeTruthy();
    await pressText('Cerrar');
    await press('Quitar la foto 1');
    expect(screen.getByText('Fotos · 1')).toBeTruthy();
    expect(s.camera.stored.size).toBe(1);
    await pressText('Guardar');
    const [saved] = await lesions(s);
    expect(saved.photos).toEqual([{ id: 'photo-2', date: '2026-12-04' }]);
  });

  it('EPP with light through glass starts a burning reaction from «Por una ventana»', async () => {
    const s = services('EPP');
    await renderLog(s);
    await press('Tiempo en la luz: 30 min');
    await press('¿Dónde fue la luz?');
    await pressText('Por un vidrio');
    await pressText('Sí, algunos');
    await pressText('Anotar una reacción de ardor nueva');
    expect(screen.getByText('Reacción de ardor nueva')).toBeTruthy();
    expect(screen.getByRole('radio', { name: 'Por una ventana' }).props.accessibilityState.selected).toBe(true);
    expect(screen.queryByText('Ampollas nuevas')).toBeNull();
  });

  it('VP has a «Piel» section with only the lesions, and the acute fields in «Otros síntomas»', async () => {
    await renderLog(services('VP'));
    await pressText('Sí, algunos');
    expect(screen.getByText('Piel')).toBeTruthy();
    expect(screen.getByText('Anotar una lesión nueva')).toBeTruthy();
    expect(screen.queryByText('Dolor en la piel')).toBeNull();
    expect(screen.getByText('Otros síntomas')).toBeTruthy();
    expect(screen.getByText('Dolor abdominal')).toBeTruthy();
  });

  it.each(['AIP', 'ADP', 'hepatic-general'] as const)('%s has no lesions', async (type) => {
    await renderLog(services(type));
    await pressText('Sí, algunos');
    expect(screen.queryByText(/^Anotar una/)).toBeNull();
    expect(screen.queryByText('Piel')).toBeNull();
  });

  it('an open lesion is in view without answering the question', async () => {
    const s = services('CEP');
    seedLesion(s, lesion({}));
    await renderLog(s);
    expect(screen.getByText('Lesiones abiertas')).toBeTruthy();
    expect(screen.getByLabelText('Antebrazos, día 4 · desde 1 dic, Actualizar')).toBeTruthy();
  });

  it('a follow-up says «Peor», and the next day reads it as last time', async () => {
    const s = services('CEP');
    seedLesion(s, lesion({ place: 'hands' }));
    await renderLog(s);
    await press(/^Manos, día 4/);
    expect(screen.getByText('Lesión · día 4 · desde 1 dic')).toBeTruthy();
    expect(screen.getByText('La última vez (1 dic): Ampollas nuevas')).toBeTruthy();
    await pressText('Heridas abiertas');
    await pressText('Peor');
    await pressText('Guardar');
    expect(screen.getByLabelText('Manos, día 4 · desde 1 dic, Peor')).toBeTruthy();
    const [saved] = await lesions(s);
    expect(saved.followUps['2026-12-04']).toEqual({ signs: ['sores'], compared: 'worse' });
  });

  it('closes a lesion of five days', async () => {
    const s = services('PCT');
    seedLesion(s, lesion({ startDate: '2026-11-30' }));
    await renderLog(s);
    await press(/^Antebrazos/);
    await pressText('Cerrar esta lesión');
    expect(screen.getByText('Lesión cerrada · 5 días')).toBeTruthy();
    expect(screen.queryByText('Lesiones abiertas')).toBeNull();
  });

  it('a reaction of one day asks how long it lasted', async () => {
    const s = services('XLP');
    seedLesion(s, lesion({ startDate: '2026-12-04', place: 'face', cause: 'window', signs: ['redness'] }));
    await renderLog(s);
    expect(screen.getByText('Reacciones de ardor abiertas')).toBeTruthy();
    await press(/^Cara/);
    await pressText('Cerrar esta reacción de ardor');
    await pressText('1 a 6 h');
    expect(screen.getByText('Reacción de ardor cerrada · 1 a 6 horas')).toBeTruthy();
    const [saved] = await lesions(s);
    expect(saved).toMatchObject({ closedDate: '2026-12-04', hours: '1-6' });
  });

  it('deletes after confirming, and «Deshacer» brings it back', async () => {
    const s = services('HEP');
    seedLesion(s, lesion({ photos: [{ id: 'photo-x', date: '2026-12-02' }], followUps: { '2026-12-03': { signs: ['sores'], compared: 'same' } } }));
    await renderLog(s);
    await press(/^Antebrazos/);
    await pressText('Borrar esta lesión');
    expect(screen.getByText('¿Borrar esta lesión?')).toBeTruthy();
    expect(screen.getByText('Se borran su foto y lo que anotaste en 2 días. Tus días registrados se quedan.')).toBeTruthy();
    await pressText('Borrar lesión');
    expect(screen.getByText('Lesión borrada')).toBeTruthy();
    expect(screen.queryByText('Lesiones abiertas')).toBeNull();
    await pressText('Deshacer');
    expect(screen.getByText('Lesiones abiertas')).toBeTruthy();
  });

  it('the cutaneous family logs skin reactions with no mention of blisters', async () => {
    await renderLog(services('cutaneous-general'));
    await pressText('Sí, algunos');
    await pressText('Anotar una reacción de la piel nueva');
    expect(screen.getByText('Reacción de la piel nueva')).toBeTruthy();
    expect(screen.queryByText(/ampolla/i)).toBeNull();
  });

  it('without camera permission it says so, and the lesion is saved without a photo', async () => {
    const s = services('CEP', { permission: 'denied' });
    await renderLog(s);
    await pressText('Sí, algunos');
    await pressText('Anotar una lesión nueva');
    await press('Añadir foto');
    await flush();
    expect(screen.getByText('Sin permiso de cámara, la app no puede tomar fotos. La lesión se guarda igual.')).toBeTruthy();
    await pressText('Guardar');
    const [saved] = await lesions(s);
    expect(saved.photos).toEqual([]);
  });

  describe('photo viewer', () => {
    async function withTwoPhotos() {
      const s = services('CEP');
      const a = await s.camera.files.save('memory://a');
      const b = await s.camera.files.save('memory://b');
      seedLesion(s, lesion({ startDate: '2026-11-20', place: 'hands', photos: [{ id: a, date: '2026-11-20' }, { id: b, date: '2026-11-22' }] }));
      await renderLog(s);
      await press(/^Manos/);
      return { s, a, b };
    }

    it('shows the photo with the one before it, and moves between them', async () => {
      await withTwoPhotos();
      await press('Foto del 22 nov');
      expect(screen.getByText('2 de 2')).toBeTruthy();
      expect(screen.getByText('20 nov · antes')).toBeTruthy();
      expect(screen.getByText('22 nov · esta')).toBeTruthy();
      expect(screen.getByText('Manos · día 3')).toBeTruthy();
      expect(screen.getByLabelText('Foto siguiente').props.accessibilityState.disabled).toBe(true);
      await press('Foto anterior');
      expect(screen.getByText('1 de 2')).toBeTruthy();
      expect(screen.queryByText(/· antes$/)).toBeNull();
      await pressText('Cerrar');
      expect(screen.queryByText('1 de 2')).toBeNull();
    });

    it('deletes a photo after confirming, and «Deshacer» brings it back', async () => {
      const { s, b } = await withTwoPhotos();
      await press('Foto del 22 nov');
      await pressText('Borrar esta foto');
      expect(screen.getByText('¿Borrar esta foto?')).toBeTruthy();
      await pressText('Dejarla');
      expect(screen.getByText('2 de 2')).toBeTruthy();
      await pressText('Borrar esta foto');
      await pressText('Borrar');
      expect(screen.getByText('Foto borrada')).toBeTruthy();
      expect(screen.getByText('1 de 1')).toBeTruthy();
      await pressText('Deshacer');
      const [saved] = await lesions(s);
      expect(saved.photos.map((p) => p.id)).toContain(b);
    });

    it('a photo taken on another phone says so', async () => {
      const s = services('CEP');
      seedLesion(s, lesion({ photos: [{ id: 'photo-elsewhere', date: '2026-12-02' }] }));
      await renderLog(s);
      expect(screen.getByLabelText('Antebrazos, día 4 · desde 1 dic, Actualizar, foto en otro celular')).toBeTruthy();
      await press(/^Antebrazos/);
      await press('Foto del 2 dic, en otro celular');
      expect(screen.getByText('Foto en otro celular')).toBeTruthy();
    });

    it('a photo added to a lesion says it is not in the gallery', async () => {
      const s = services('CEP');
      s.keyValue.set('photos.noticeSeen', true);
      seedLesion(s, lesion({}));
      await renderLog(s);
      await press(/^Antebrazos/);
      await press('Añadir la foto de hoy');
      await flush();
      await press('Tomar foto');
      await flush();
      expect(screen.getByText('Foto guardada en la app, no en tu galería')).toBeTruthy();
      const [saved] = await lesions(s);
      expect(saved.photos).toEqual([{ id: 'photo-1', date: '2026-12-04' }]);
    });
  });

  describe('photos in the cloud (spec photo-backup)', () => {
    const consented = (s: MemoryServices) => {
      const path = `patients/${UID}`;
      s.localDb.seed(path, { ...(s.localDb.peek(path) as object), photoConsent: { version: 'fotos-2026-12', at: 1 } });
    };
    async function takePhoto(s: MemoryServices) {
      seedLesion(s, lesion({}));
      await renderLog(s);
      await press(/^Antebrazos/);
      await press('Añadir la foto de hoy');
      await flush();
      await press('Tomar foto');
      await flush();
    }

    it('Sin consentimiento de fotos: the photo stays on the phone, with the first-photo notice', async () => {
      const s = services('CEP');
      await takePhoto(s);
      expect(screen.getByText('Las fotos se guardan solo en este celular. Si cambias de celular, no vienen contigo.')).toBeTruthy();
      expect(s.photoBackup.cloud.size).toBe(0);
      const [saved] = await lesions(s);
      expect(saved.photos).toEqual([{ id: 'photo-1', date: '2026-12-04' }]);
    });

    it('with the consent the photo goes up encrypted, is marked inCloud, and the notice does not say «solo en este celular»', async () => {
      const s = services('CEP');
      consented(s);
      await takePhoto(s);
      expect(screen.queryByText(/solo en este celular/)).toBeNull();
      expect(screen.getByText('Foto guardada en la app, no en tu galería')).toBeTruthy();
      expect([...s.photoBackup.cloud.keys()]).toEqual(['photo-1']);
      const [saved] = await lesions(s);
      expect(saved.photos).toEqual([{ id: 'photo-1', date: '2026-12-04', inCloud: true }]);
    });

    it('Sin red: the photo shows at once and goes up when the connection comes back', async () => {
      const s = services('CEP');
      consented(s);
      s.photoBackup.goOffline();
      await takePhoto(s);
      expect(screen.getByLabelText(/^Foto del (hoy|4 dic)$/)).toBeTruthy();
      expect(s.photoBackup.cloud.size).toBe(0);
      expect(s.keyValue.get('photos.pending')).toEqual([{ op: 'upload', id: 'photo-1' }]);
      s.photoBackup.goOnline();
      await act(async () => s.localDb.goOnline());
      await flush();
      expect([...s.photoBackup.cloud.keys()]).toEqual(['photo-1']);
      expect(s.keyValue.get('photos.pending')).toEqual([]);
    });

    it('Cambia de celular: a photo with a copy comes down, with «Cargando foto» meanwhile', async () => {
      const s = services('CEP');
      consented(s);
      const id = await s.camera.files.save('memory://x');
      await s.photoBackup.ensureKey();
      await s.photoBackup.upload(id);
      s.camera.files.remove(id); // the new phone does not have it
      seedLesion(s, lesion({ photos: [{ id, date: '2026-12-02', inCloud: true }] }));
      await renderLog(s);
      await press(/^Antebrazos/);
      await flush();
      expect(s.camera.files.uriOf(id)).not.toBeNull();
      expect(screen.getByLabelText('Foto del 2 dic')).toBeTruthy();
    });

    it('without a copy it still says «Foto en otro celular»', async () => {
      const s = services('CEP');
      consented(s);
      seedLesion(s, lesion({ photos: [{ id: 'gone', date: '2026-12-02' }] }));
      await renderLog(s);
      await press(/^Antebrazos/);
      await flush();
      expect(screen.getByLabelText('Foto del 2 dic, en otro celular')).toBeTruthy();
    });

    it('Borra una foto con copia: after «Deshacer» had its time, it goes from the phone and the cloud', async () => {
      jest.useFakeTimers();
      try {
        const s = services('CEP');
        consented(s);
        s.keyValue.set('photos.noticeSeen', true);
        const id = await s.camera.files.save('memory://x');
        await s.photoBackup.ensureKey();
        await s.photoBackup.upload(id);
        seedLesion(s, lesion({ photos: [{ id, date: '2026-12-02', inCloud: true }] }));
        await renderLog(s);
        await press(/^Antebrazos/);
        await press('Foto del 2 dic');
        await pressText('Borrar esta foto');
        await pressText('Borrar');
        await act(async () => jest.advanceTimersByTime(5000));
        await flush();
        expect(s.camera.files.uriOf(id)).toBeNull();
        expect(s.photoBackup.cloud.size).toBe(0);
      } finally {
        jest.useRealTimers();
      }
    });
  });

  describe('closed lesions', () => {
    const closed = (over: Partial<Lesion> = {}) =>
      lesion({
        id: 'les-c',
        startDate: '2026-11-20',
        closedDate: '2026-11-25',
        photos: [
          { id: 'a', date: '2026-11-20' },
          { id: 'b', date: '2026-11-22' },
          { id: 'c', date: '2026-11-24' },
        ],
        followUps: { '2026-11-22': { signs: ['sores'], compared: 'worse' } },
        ...over,
      });

    it('the link opens the list, and a lesion opens in read only', async () => {
      const s = services('CEP');
      seedLesion(s, closed());
      await renderLog(s);
      expect(screen.queryByText('Lesiones abiertas')).toBeNull();
      await pressText('Lesiones cerradas (1)');
      expect(screen.getByText('La más reciente primero')).toBeTruthy();
      await press('Antebrazos, 20 al 25 nov · 6 días, 3 fotos');
      expect(screen.getByText('Lesión cerrada · 20 al 25 nov · 6 días')).toBeTruthy();
      expect(screen.getByText('20 nov · Empezó · Sol · Ampollas nuevas')).toBeTruthy();
      expect(screen.getByText('22 nov · Heridas abiertas · Peor')).toBeTruthy();
      expect(screen.getByText('25 nov · Cerrada')).toBeTruthy();
      expect(screen.queryByText('¿Cómo se ve hoy?')).toBeNull(); // nothing to edit
      await press('Foto del 22 nov, en otro celular');
      expect(screen.getByText('2 de 3')).toBeTruthy();
    });

    it('without closed lesions there is no link', async () => {
      const s = services('CEP');
      seedLesion(s, lesion({}));
      await renderLog(s);
      expect(screen.queryByText(/cerradas \(/)).toBeNull();
    });

    it('a reaction of hours says its hours, and has no photos', async () => {
      const s = services('EPP');
      seedLesion(s, closed({ startDate: '2026-11-02', closedDate: '2026-11-02', hours: '1-6', photos: [], followUps: {}, place: 'face', cause: 'window', signs: ['redness'] }));
      await renderLog(s);
      await pressText('Reacciones de ardor cerradas (1)');
      await press('Cara, 2 nov · 1 a 6 horas, sin fotos');
      expect(screen.getByText('Reacción de ardor cerrada · 2 nov · 1 a 6 horas')).toBeTruthy();
      expect(screen.getByText('Sin fotos.')).toBeTruthy();
    });

    it('deletes a closed lesion, and «Deshacer» brings it back', async () => {
      const s = services('PCT');
      seedLesion(s, closed());
      await renderLog(s);
      await pressText('Lesiones cerradas (1)');
      await press(/^Antebrazos, 20 al 25 nov/);
      await pressText('Borrar esta lesión');
      await pressText('Borrar lesión');
      expect(screen.getByText('Lesión borrada')).toBeTruthy();
      expect(screen.queryByText('Lesiones cerradas (1)')).toBeNull();
      await pressText('Deshacer');
      expect(screen.getByText('Lesiones cerradas (1)')).toBeTruthy();
    });
  });
});
