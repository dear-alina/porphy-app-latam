import { createMemoryAppInfo } from './app-info.memory';
import { createMemoryBrowser } from './browser.memory';
import { createMemoryDocuments } from './documents.memory';
import { createMemoryKeyValue } from './key-value.memory';
import { createMemoryLocalDb } from './local-db.memory';
import { createMemoryLocalNotifications } from './local-notifications.memory';
import { createMemoryPhone } from './phone.memory';
import { DEFAULT_APP_CONFIG, type AppConfig, type Correction } from './remote-config';
import { CONFIG_KEY, createFirestoreRemoteConfig, readConfig } from './remote-config.firestore';
import { createMemoryServices } from './services.memory';
import { requestWidgetUpdate } from 'react-native-android-widget';
import { createAndroidWidgetBridge, createWidgetTaskHandler, WIDGET_STATE_KEY } from './widget-bridge.android';
import { createMemoryWidgetBridge } from './widget-bridge.memory';

jest.mock('react-native-android-widget', () => {
  const widget = (name: string) => Object.assign(() => null, { __name__: name });
  return {
    requestWidgetUpdate: jest.fn(async () => {}),
    FlexWidget: widget('FlexWidget'),
    OverlapWidget: widget('OverlapWidget'),
    ImageWidget: widget('ImageWidget'),
    SvgWidget: widget('SvgWidget'),
    TextWidget: widget('TextWidget'),
  };
});

describe('local notifications (double)', () => {
  const n = (id: string, at: number) => ({ id, title: 'PorphyApp', body: 'Tienes un recordatorio.', at, route: '/care' });

  it('schedules in time order, replaces the same id and cancels everything', async () => {
    const d = createMemoryLocalNotifications({ permission: 'granted' });
    await d.schedule(n('b', 200));
    await d.schedule(n('a', 100));
    await d.schedule(n('b', 50));
    expect((await d.scheduled()).map((x) => x.id)).toEqual(['b', 'a']);
    await d.cancelAll();
    expect(await d.scheduled()).toEqual([]);
  });

  it('without permission nothing is shown', async () => {
    const d = createMemoryLocalNotifications({ permission: 'denied' });
    await d.showNow({ id: 'x', title: 't', body: 'b' });
    expect(d.shown).toEqual([]);
    expect(await d.requestPermission()).toBe('denied');
  });

  it('asks once, and a tap tells the route', async () => {
    const d = createMemoryLocalNotifications();
    expect(await d.permission()).toBe('undetermined');
    expect(await d.requestPermission()).toBe('granted');
    const routes: string[] = [];
    const off = d.onOpen((r) => routes.push(r));
    d.tap('/care');
    off();
    d.tap('/log');
    expect(routes).toEqual(['/care']);
  });
});

describe('documents, phone, browser, app info and widget (doubles)', () => {
  it('documents keep what was written, shared and mailed, and remove a file', async () => {
    const d = createMemoryDocuments();
    const pdf = await d.htmlToPdf('<p>Tarjeta</p>', 'tarjeta.pdf');
    const zip = await d.writeFile('registro.zip', new Uint8Array([1, 2]));
    expect(await d.share(zip, { mimeType: 'application/zip', title: 'Mi registro' })).toBe('opened');
    expect(await d.mail({ subject: 'Tarjeta', body: 'x', attachments: [pdf] })).toBe('opened');
    expect(d.pdfs).toEqual([{ uri: pdf, html: '<p>Tarjeta</p>' }]);
    expect(d.shared[0]).toMatchObject({ uri: zip, mimeType: 'application/zip' });
    expect(d.mails[0].attachments).toEqual([pdf]);
    await d.remove(zip);
    expect(d.files.has(zip)).toBe(false);
    d.setAvailable(false);
    expect(await d.share(pdf, { mimeType: 'application/pdf', title: 't' })).toBe('unavailable');
    expect(d.shared).toHaveLength(1);
  });

  it('the phone keeps calls and messages in order, and opens nothing when it cannot', async () => {
    const p = createMemoryPhone();
    await p.message(['+51987654321', '+51911111111'], 'Necesito ayuda.');
    await p.call('106');
    expect(p.log).toEqual(['message:+51987654321,+51911111111', 'call:106']);
    p.setAvailable(false);
    expect(await p.call('106')).toBe(false);
    expect(p.calls).toEqual(['106']);
  });

  it('the browser keeps each address as given', async () => {
    const b = createMemoryBrowser();
    await b.open('https://www.porfiria.lat/porfiria');
    expect(b.opened).toEqual(['https://www.porfiria.lat/porfiria']);
  });

  it('app info tells the version and the connection', async () => {
    const a = createMemoryAppInfo({ version: '1.2.0' });
    expect(a.version()).toBe('1.2.0');
    a.setOnline(false);
    expect(await a.isOnline()).toBe(false);
  });

  it('the widget gets each state, and the Android bridge keeps it where the widget reads it', async () => {
    const state = { signedIn: true, loggedToday: true, count: 13, day: '2026-12-14', enabled: true };
    const w = createMemoryWidgetBridge();
    w.refresh({ ...state, loggedToday: false, count: 12 });
    expect(w.states).toEqual([{ ...state, loggedToday: false, count: 12 }]);
    const keyValue = createMemoryKeyValue();
    const bridge = createAndroidWidgetBridge(keyValue);
    bridge.refresh(state);
    bridge.refresh(state); // the same state paints nothing again
    expect(keyValue.get(WIDGET_STATE_KEY)).toEqual(state);
    expect(jest.mocked(requestWidgetUpdate).mock.calls.map(([p]) => p.widgetName)).toEqual(['LogSmall', 'LogWide']);
    // With the app closed, Android's task paints from what was kept.
    const renderWidget = jest.fn();
    await createWidgetTaskHandler(() => keyValue)({ widgetInfo: { widgetName: 'LogWide', widgetId: 1, width: 338, height: 158, screenInfo: {} as never }, widgetAction: 'WIDGET_UPDATE', renderWidget });
    expect(renderWidget.mock.calls[0][0].props).toMatchObject({ wide: true, width: 338, view: { kind: 'count', count: '13' } });
  });

  it('every new service is in the in-memory services', () => {
    const s = createMemoryServices();
    for (const key of ['notifications', 'documents', 'phone', 'browser', 'remoteConfig', 'appInfo', 'widget', 'video'] as const) expect(s[key]).toBeTruthy();
  });
});

describe('remote config', () => {
  const setup = () => {
    const db = createMemoryLocalDb();
    const keyValue = createMemoryKeyValue();
    return { db, keyValue, config: createFirestoreRemoteConfig(db, keyValue) };
  };

  it('without a configuration everything is on and no version is required', () => {
    const { config } = setup();
    const seen: AppConfig[] = [];
    config.observeConfig((c) => seen.push(c));
    expect(seen.at(-1)).toEqual(DEFAULT_APP_CONFIG);
  });

  it('a field missing in the console falls back to on', () => {
    expect(readConfig({ minVersion: '1.3.0', features: { community: false } })).toEqual({
      minVersion: '1.3.0',
      reason: null,
      installUrl: null,
      features: { videos: true, community: false, widget: true, drugs: true },
    });
  });

  it('keeps the last copy on the phone and uses it before the server answers', () => {
    const { db, keyValue, config } = setup();
    db.seed('app-config/current', { minVersion: '1.3.0', reason: 'la guía tenía un error', installUrl: 'https://example.org/app', features: { community: false } });
    config.observeConfig(() => {})();
    expect(keyValue.get(CONFIG_KEY)).toMatchObject({ minVersion: '1.3.0' });
    // Another start, with nothing readable from the server: a refused read.
    const offline = createFirestoreRemoteConfig({ ...db, observeDoc: (_p, _l, onError) => (onError(new Error('permission-denied')), () => {}) }, keyValue);
    const seen: AppConfig[] = [];
    offline.observeConfig((c) => seen.push(c));
    expect(seen).toHaveLength(1);
    expect(seen[0]).toMatchObject({ minVersion: '1.3.0', features: { community: false, videos: true } });
  });

  it('a refused read with no copy leaves everything on', () => {
    const { db, keyValue } = setup();
    const refused = createFirestoreRemoteConfig({ ...db, observeDoc: (_p, _l, onError) => (onError(new Error('permission-denied')), () => {}) }, keyValue);
    const seen: AppConfig[] = [];
    refused.observeConfig((c) => seen.push(c));
    expect(seen).toEqual([DEFAULT_APP_CONFIG]);
  });

  it('corrections come with their id, oldest first', () => {
    const { db, config } = setup();
    db.seed('corrections/c2', { types: ['AIP'], title: 'Guía de la hemina', whatChanged: 'La dosis.', correctedAt: '2026-12-02', contentVersion: '2' });
    db.seed('corrections/c1', { types: ['hepatic'], title: 'Fármacos', whatChanged: 'Una clase.', correctedAt: '2026-11-20', contentVersion: '2' });
    let list: readonly Correction[] = [];
    config.observeCorrections((l) => (list = l));
    expect(list.map((c) => c.id)).toEqual(['c1', 'c2']);
  });
});
