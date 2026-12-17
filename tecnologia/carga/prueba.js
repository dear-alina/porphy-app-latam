// Prueba de carga de PorphyApp (EQ-08). Cada usuario virtual es una cuenta carga-NNNN que, cada ~10 s:
//  1. sincroniza su día en patients/{uid}/days/{fecha} por la API REST de Firestore, con su propio token;
//  2. pide la luz de hoy a Cloud Run en una de 50 celdas del Perú.
// Uno de cada 20 usuarios intenta además escribir el día de otra cuenta: las reglas deben responder 403.
//
//   k6 run -e PERFIL=humo -e LUZ_URL=https://luz-carga-....run.app prueba.js       (100 usuarios, 3 min)
//   k6 run -e PERFIL=completo -e LUZ_URL=https://luz-carga-....run.app prueba.js   (2 000 usuarios, 13 min)
import http from 'k6/http';
import { check, sleep } from 'k6';
import { SharedArray } from 'k6/data';
import { Rate } from 'k6/metrics';
import { textSummary } from 'https://jslib.k6.io/k6-summary/0.1.0/index.js';

const FIRESTORE =
  'https://firestore.googleapis.com/v1/projects/porphyapp-latam/databases/(default)/documents';
const LUZ_URL = __ENV.LUZ_URL;
if (!LUZ_URL) throw new Error('Falta -e LUZ_URL=https://luz-carga-…run.app');

const cuentas = new SharedArray('cuentas', () => JSON.parse(open('./tokens.json')));

const PERFILES = {
  humo: [
    { duration: '1m', target: 100 },
    { duration: '1m', target: 100 },
    { duration: '30s', target: 0 },
  ],
  completo: [
    { duration: '2m', target: 500 },
    { duration: '5m', target: 2000 },
    { duration: '5m', target: 2000 },
    { duration: '1m', target: 0 },
  ],
};
const etapas = PERFILES[__ENV.PERFIL ?? 'humo'];
const maximo = Math.max(...etapas.map((e) => e.target));
if (cuentas.length < maximo) throw new Error(`tokens.json tiene ${cuentas.length} cuentas y el perfil pide ${maximo}`);

/** Escrituras en el día de otra persona que Firestore aceptó. Tiene que quedar en 0. */
const ajenasAceptadas = new Rate('ajenas_aceptadas');

export const options = {
  scenarios: {
    usuarios: { executor: 'ramping-vus', startVUs: 0, stages: etapas, gracefulRampDown: '30s' },
  },
  thresholds: {
    'http_req_failed{name:sincronizar}': ['rate<0.01'],
    'http_req_duration{name:sincronizar}': ['p(95)<1000'],
    'http_req_failed{name:luz}': ['rate<0.01'],
    'http_req_duration{name:luz}': ['p(95)<1000'],
    ajenas_aceptadas: ['rate==0'],
  },
  summaryTrendStats: ['avg', 'med', 'p(90)', 'p(95)', 'p(99)', 'max'],
};

// 50 celdas repartidas por el Perú: 10 latitudes por 5 longitudes.
const CELDAS = [];
for (let i = 0; i < 10; i += 1) {
  for (const lon of [-80, -77.5, -75.5, -73.5, -71]) CELDAS.push({ lat: -4 - i * 1.5, lon });
}

/** La fecha de Lima de hace `dias` días, como la usa la app de id del día. */
function fechaLima(dias) {
  const d = new Date(Date.now() - 5 * 3600 * 1000 - dias * 86400 * 1000);
  return d.toISOString().slice(0, 10);
}

function dia(fecha, uid) {
  return JSON.stringify({
    fields: {
      entryDate: { stringValue: fecha },
      updatedAt: { integerValue: String(Date.now()) },
      deviceId: { stringValue: `k6-${uid}` },
      note: { stringValue: 'Prueba de carga' },
    },
  });
}

export default function () {
  const yo = cuentas[(__VU - 1) % cuentas.length];
  const auth = { Authorization: `Bearer ${yo.token}`, 'Content-Type': 'application/json' };
  const fecha = fechaLima(__ITER % 30);

  const sync = http.patch(`${FIRESTORE}/patients/${yo.uid}/days/${fecha}`, dia(fecha, yo.uid), {
    headers: auth,
    tags: { name: 'sincronizar' },
  });
  check(sync, { 'sincronizar 200': (r) => r.status === 200 });

  if (__VU % 20 === 0) {
    const otro = cuentas[__VU % cuentas.length];
    const ajena = http.patch(`${FIRESTORE}/patients/${otro.uid}/days/${fecha}`, dia(fecha, otro.uid), {
      headers: auth,
      tags: { name: 'ajena' },
      responseCallback: http.expectedStatuses(403),
    });
    ajenasAceptadas.add(ajena.status !== 403);
    check(ajena, { 'ajena 403': (r) => r.status === 403 });
  }

  sleep(4 + Math.random() * 2);

  const celda = CELDAS[(__VU + __ITER) % CELDAS.length];
  const luz = http.get(`${LUZ_URL}/v1/luz?lat=${celda.lat}&lon=${celda.lon}`, {
    headers: { Authorization: `Bearer ${yo.token}` },
    tags: { name: 'luz' },
  });
  check(luz, { 'luz 200': (r) => r.status === 200 });

  sleep(4 + Math.random() * 2);
}

export function handleSummary(data) {
  const perfil = __ENV.PERFIL ?? 'humo';
  return {
    stdout: textSummary(data, { indent: ' ', enableColors: true }),
    [`resultados/${perfil}.json`]: JSON.stringify(data, null, 2),
  };
}
