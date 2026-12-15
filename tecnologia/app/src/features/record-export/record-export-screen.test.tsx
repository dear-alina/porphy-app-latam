import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { strFromU8, unzipSync } from 'fflate';
import { ServicesProvider } from '@/platform/services';
import { createMemoryServices } from '@/platform/services.memory';
import { RecordExportScreen } from './record-export-screen';

const mockBack = jest.fn();
jest.mock('expo-router', () => ({ ...jest.requireActual('expo-router'), useRouter: () => ({ back: mockBack, canGoBack: () => true }) }));

const UID = 'synthetic-patient-01';
const press = (name: string) => act(async () => fireEvent.press(screen.getByRole('button', { name })));

async function open(opts: { photos?: number; days?: number } = {}) {
  const services = createMemoryServices({ type: 'PCT' });
  const { documents } = services;
  for (let i = 0; i < (opts.days ?? 2); i += 1) {
    const date = new Date(2026, 4, 1 + i);
    const id = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    services.localDb.seed(`patients/${UID}/days/${id}`, { entryDate: id, symptoms: 'none', values: {}, mood: 4, erVisit: false, hospitalStay: false, updatedAt: 1, deviceId: 'd' });
  }
  const ids: string[] = [];
  for (let i = 0; i < (opts.photos ?? 1); i += 1) {
    await services.camera.files.put(`ph-${i}`, new Uint8Array([i + 1, 2, 3]));
    ids.push(`ph-${i}`);
  }
  services.localDb.seed(`patients/${UID}/lesions/les-1`, {
    id: 'les-1',
    startDate: '2026-05-01',
    place: null,
    cause: null,
    signs: [],
    followUps: {},
    photos: ids.map((id) => ({ id, date: '2026-05-01' })),
    closedDate: null,
    hours: null,
    deletedAt: null,
    createdAt: 1,
  });
  const view = await render(
    <ServicesProvider services={services}>
      <RecordExportScreen />
    </ServicesProvider>,
  );
  return { documents, services, view };
}
const settle = async (until: () => boolean) => {
  for (let i = 0; i < 400 && !until(); i += 1) await act(async () => new Promise((r) => setTimeout(r, 5)));
};

describe('«Llevarme mi registro»', () => {
  it('makes the .zip on the phone with its three parts and opens the share sheet; leaving clears it', async () => {
    const { documents, view } = await open({ days: 200 });
    expect(screen.getByText('Quien tenga el archivo puede leer todo tu registro.')).toBeTruthy();
    await press('Crear archivo');
    await settle(() => documents.shared.length > 0);

    const { uri, mimeType } = documents.shared[0];
    expect(mimeType).toBe('application/zip');
    const files = unzipSync(documents.files.get(uri) as Uint8Array);
    expect(Object.keys(files)).toEqual(expect.arrayContaining(['registro.csv', 'datos.json', 'fotos/2026-05-01 lesión 1 foto 1.jpg']));
    expect(strFromU8(files['registro.csv']).trim().split('\r\n')).toHaveLength(201);
    expect([...files['fotos/2026-05-01 lesión 1 foto 1.jpg']]).toEqual([1, 2, 3]);

    await act(async () => view.unmount());
    expect(documents.files.size).toBe(0);
  });

  it('«Cancelar» before making it leaves no file', async () => {
    const { documents } = await open();
    await press('Cancelar');
    expect(mockBack).toHaveBeenCalled();
    expect(documents.files.size).toBe(0);
  });

  it('shows the progress, and cancelling halfway leaves no file', async () => {
    const { documents } = await open({ photos: 14 });
    await press('Crear archivo');
    expect(screen.getByRole('progressbar', { name: /^Armando el archivo…/ })).toBeTruthy();
    await press('Cancelar el archivo');
    await act(async () => new Promise((r) => setTimeout(r, 80)));
    expect(documents.files.size).toBe(0);
    expect(documents.shared).toHaveLength(0);
    expect(screen.getByRole('button', { name: 'Crear archivo' })).toBeTruthy();
  });

  it('says it when the phone cannot share', async () => {
    const { documents } = await open();
    documents.setAvailable(false);
    await press('Crear archivo');
    await settle(() => !!screen.queryByText('Este celular no puede compartir archivos.'));
    expect(screen.getByText('Este celular no puede compartir archivos.')).toBeTruthy();
  });
});
