import type { Audience, CommunityEvent, ContentLinks, DrugList, HeminGuide, InfoText, Trigger, VideoItem } from '@/shared/domain/content';
import type { PorphyriaType } from '@/shared/domain/profile';

// Stand-in for the signed package (ADR-004): shaped and written like the definitive content, so UPA replaces it
// without touching the app. Every text carries its types, its source and its review date (RF-11).
export const CONTENT_VERSION = '2026-12';
const REVIEWED = '2026-11-15';
const UPA = 'Porfirias Unidas Latinoamérica · porfiria.lat';

const T = {
  drugs: { icon: 'drugs', label: 'Muchos fármacos' },
  fasting: { icon: 'fasting', label: 'Ayuno' },
  hormones: { icon: 'hormones', label: 'Ciclo hormonal' },
  alcohol: { icon: 'alcohol', label: 'Alcohol' },
  stress: { icon: 'stress', label: 'Estrés' },
  smoking: { icon: 'smoking', label: 'Fumar' },
  sun: { icon: 'sun', label: 'Sol' },
  sometimesSun: { icon: 'sun', label: 'A veces el sol' },
  light: { icon: 'light', label: 'Luz visible' },
  reflected: { icon: 'light', label: 'Luz reflejada' },
  iron: { icon: 'iron', label: 'Exceso de hierro' },
  estrogen: { icon: 'hormones', label: 'Estrógenos' },
  hepatitis: { icon: 'hepatitis', label: 'Hepatitis C' },
} satisfies Record<string, Trigger>;

export type TypeHeader = { familyLabel: string; name: string; abbr: string | null; gene: string | null; summary: string; triggers: readonly Trigger[] };

export const TYPE_HEADERS: Record<PorphyriaType, TypeHeader> = {
  AIP: {
    familyLabel: 'Aguda hepática',
    name: 'Porfiria aguda intermitente',
    abbr: 'AIP',
    gene: 'HMBS',
    summary: 'La porfiria aguda hepática más frecuente. Las crisis traen dolor abdominal fuerte y síntomas neurológicos.',
    triggers: [T.drugs, T.fasting, T.hormones, T.alcohol, T.stress, T.smoking],
  },
  VP: {
    familyLabel: 'Aguda y cutánea',
    name: 'Porfiria variegata',
    abbr: 'VP',
    gene: 'PPOX',
    summary: 'Puede dar crisis agudas y también piel sensible al sol, con ampollas.',
    triggers: [T.drugs, T.sun, T.fasting, T.hormones, T.alcohol],
  },
  HCP: {
    familyLabel: 'Aguda y cutánea',
    name: 'Coproporfiria hereditaria',
    abbr: 'HCP',
    gene: 'CPOX',
    summary: 'Una porfiria aguda hepática. En algunas personas también afecta la piel.',
    triggers: [T.drugs, T.fasting, T.hormones, T.alcohol, T.sometimesSun],
  },
  ADP: {
    familyLabel: 'Aguda hepática',
    name: 'Porfiria por déficit de ALA deshidratasa',
    abbr: 'ADP',
    gene: 'ALAD',
    summary: 'Una porfiria aguda muy poco frecuente. Sus crisis se parecen a las de las otras agudas.',
    triggers: [T.drugs, T.fasting, T.alcohol, T.stress],
  },
  PCT: {
    familyLabel: 'Cutánea',
    name: 'Porfiria cutánea tarda',
    abbr: 'PCT',
    gene: 'UROD',
    summary: 'La piel se vuelve frágil y salen ampollas, sobre todo en las manos.',
    triggers: [T.sun, T.iron, T.alcohol, T.estrogen, T.hepatitis, T.smoking],
  },
  CEP: {
    familyLabel: 'Cutánea',
    name: 'Porfiria eritropoyética congénita',
    abbr: 'CEP',
    gene: 'UROS',
    summary: 'Ampollas y piel frágil con la luz, desde los primeros años.',
    triggers: [T.sun, T.light],
  },
  HEP: {
    familyLabel: 'Cutánea',
    name: 'Porfiria hepatoeritropoyética',
    abbr: 'HEP',
    gene: 'UROD',
    summary: 'Ampollas y piel frágil con la luz, desde la primera infancia.',
    triggers: [T.sun, T.light],
  },
  EPP: {
    familyLabel: 'Cutánea',
    name: 'Protoporfiria eritropoyética',
    abbr: 'EPP',
    gene: 'FECH',
    summary: 'Ardor y dolor en la piel con la luz, sin ampollas.',
    triggers: [T.light, T.sun, T.reflected],
  },
  XLP: {
    familyLabel: 'Cutánea',
    name: 'Protoporfiria ligada al cromosoma X',
    abbr: 'XLP',
    gene: 'ALAS2',
    summary: 'Ardor y dolor en la piel con la luz, sin ampollas.',
    triggers: [T.light, T.sun, T.reflected],
  },
  'hepatic-general': {
    familyLabel: 'Aguda hepática',
    name: 'Sobre la porfiria hepática',
    abbr: null,
    gene: null,
    summary: 'Las porfirias agudas hepáticas pueden dar crisis con dolor abdominal fuerte. Solo un especialista confirma el tipo.',
    triggers: [T.drugs, T.fasting, T.hormones, T.alcohol, T.stress],
  },
  'cutaneous-general': {
    familyLabel: 'Cutánea',
    name: 'Sobre la porfiria cutánea',
    abbr: null,
    gene: null,
    summary: 'En las porfirias cutáneas la piel reacciona a la luz. Solo un especialista confirma el tipo.',
    triggers: [T.sun, T.light],
  },
};

const text = (id: string, types: readonly Audience[], title: string, body: string): InfoText => ({ id, types, title, body, source: UPA, reviewedAt: REVIEWED, version: CONTENT_VERSION });
const ACUTE: readonly Audience[] = ['AIP', 'VP', 'HCP', 'ADP'];
const SKIN_BLISTER: readonly Audience[] = ['VP', 'HCP', 'PCT', 'CEP', 'HEP'];
const PROTO: readonly Audience[] = ['EPP', 'XLP'];
const CONFIRM =
  'Solo un especialista puede confirmar qué tipo tienes, con análisis de orina, sangre y heces, y a veces un estudio genético. En porfiria.lat hay un directorio de especialistas.';

// Each text declares the types it is for. The family texts (`hepatic`, `cutaneous`) are the general information a
// person without a diagnosis reads, and the only ones she reads.
export const INFO_TEXTS: readonly InfoText[] = [
  text(
    'acute-what',
    ACUTE,
    'Qué pasa en una crisis',
    'Una crisis suele empezar con dolor abdominal fuerte. Puede venir con náuseas, estreñimiento, orina oscura, debilidad o cambios en el ánimo. Entre una crisis y otra, muchas personas pasan largos periodos sin síntomas.',
  ),
  text(
    'acute-triggers',
    ACUTE,
    'Qué la desencadena',
    'Algunos medicamentos, el ayuno, los cambios hormonales, el alcohol, el estrés y las infecciones pueden desencadenar una crisis. No todos afectan igual a todas las personas.',
  ),
  text(
    'acute-emergency',
    ACUTE,
    'En una emergencia',
    'Lleva tu tarjeta de urgencias. Dice tu diagnóstico y a quién llamar, y sirve para que el equipo que te atienda sepa que tienes porfiria.',
  ),
  text(
    'skin-blister',
    SKIN_BLISTER,
    'Tu piel y la luz',
    'La luz del sol puede dejar la piel frágil y con ampollas, sobre todo en las manos y la cara. Las heridas pueden tardar en cerrar. La ropa que cubre y la sombra ayudan.',
  ),
  text(
    'pct-triggers',
    ['PCT'],
    'Lo que la empeora',
    'El exceso de hierro, el alcohol, los estrógenos, la hepatitis C y fumar pueden empeorar la porfiria cutánea tarda. Tu especialista revisa cuáles cuentan en tu caso.',
  ),
  text(
    'proto-light',
    PROTO,
    'La luz que cuenta',
    'La luz visible, no solo el sol directo, causa ardor y dolor en la piel. Pasa también a través de las ventanas y con la luz reflejada. Un índice UV bajo no quiere decir que no haya riesgo.',
  ),
  text(
    'proto-warning',
    PROTO,
    'El aviso de la piel',
    'Antes del dolor suele llegar un hormigueo, ardor o picazón. Es la señal para salir de la luz. Anotar cuánto tardó en llegar te ayuda a conocer tu límite.',
  ),
  text(
    'hepatic-family',
    ['hepatic'],
    'Las porfirias agudas hepáticas',
    'Son un grupo de porfirias que pueden dar crisis con dolor abdominal fuerte. Algunos medicamentos, el ayuno, los cambios hormonales, el alcohol y el estrés pueden desencadenarlas.',
  ),
  text('hepatic-family-dx', ['hepatic'], 'Confirmar el tipo', CONFIRM),
  text(
    'cutaneous-family',
    ['cutaneous'],
    'Las porfirias cutáneas',
    'En las porfirias cutáneas la piel reacciona a la luz. Según el tipo, cuenta la luz del sol o también la luz visible de interior.',
  ),
  text('cutaneous-family-dx', ['cutaneous'], 'Confirmar el tipo', CONFIRM),
];

// The videos are served from the project's Hosting, with no parameters (RF-44). Today there is one file and every
// type lists it (owner, 14-12-2026): each type has its own entry, so a type's video is replaced without touching
// the rest.
const VIDEO_BASE = 'https://porphyapp-latam.web.app/contenido/videos';
const VIDEO_AUDIENCES: readonly Audience[] = ['AIP', 'VP', 'HCP', 'ADP', 'PCT', 'CEP', 'HEP', 'EPP', 'XLP', 'hepatic', 'cutaneous'];
export const VIDEOS: readonly VideoItem[] = VIDEO_AUDIENCES.map((audience) => ({
  id: `desconocimiento-y-estigma-${audience.toLowerCase()}`,
  title: 'Porfiria: entre el desconocimiento médico y el estigma social',
  durationSeconds: 416,
  url: `${VIDEO_BASE}/porfiria-desconocimiento-y-estigma.mp4`,
  posterUrl: null,
  captionsUrl: null,
  types: [audience],
  source: UPA,
}));

// The published preparation of hemin, for the medical team. It says nothing about whether to give it (RNF-07).
export const HEMIN_GUIDE: HeminGuide = {
  title: 'Guía para urgencias',
  subtitle: 'Preparación de la hemina, para el equipo médico.',
  intro: 'Si un médico decide dar hemina en una crisis de porfiria aguda, así se prepara y se administra la hemina para inyección. Consulte a un especialista en porfiria.',
  sections: [
    {
      title: 'Dosis',
      items: ['Dosis habitual: 3 a 4 mg/kg una vez al día, por lo general durante 4 días.', 'Rango de la ficha técnica: 1 a 4 mg/kg al día durante 3 a 14 días. No más de 6 mg/kg en 24 horas.'],
    },
    {
      title: 'Preparación',
      items: [
        'Reconstituir justo antes de usar: añadir 48 mL de agua estéril para inyección al vial y agitar de 2 a 3 minutos (unos 7 mg/mL).',
        'Desechar lo que quede después de la primera extracción.',
        'Muchos centros la reconstituyen con albúmina humana en lugar de agua, que mantiene estable el hemo y cuida las venas. Es un uso fuera de ficha técnica: siga el protocolo de su farmacia.',
      ],
    },
    {
      title: 'Administración',
      items: [
        'Filtrar con un filtro estéril de 0,45 µm o menor.',
        'Infundir en al menos 30 minutos por una vía separada, en una vena grande del brazo o una vía central, para limitar la flebitis.',
        'Lavar la vía después con 100 mL de cloruro de sodio al 0,9 %.',
      ],
    },
  ],
  source:
    'Fuentes: ficha técnica de Panhematin (Recordati Rare Diseases, DailyMed, marzo de 2026). Wang B, Bonkovsky HL, Lim JK, Balwani M. AGA Clinical Practice Update on Diagnosis and Management of Acute Hepatic Porphyrias. Gastroenterology 2023;164:484–491. Preparado por Porfirias Unidas Latinoamérica · porfiria.lat',
  reviewedAt: REVIEWED,
  version: CONTENT_VERSION,
};

const entry = (name: string, brands: string, group: string, classCode: string) => ({ name, brands: brands.split(' · '), group, classCode });

// The list's classes with their own names and explanations, as the list publishes them. Nothing is grouped,
// renamed or re-ranked by the app.
export const DRUG_LIST: DrugList = {
  version: '2026-12',
  versionLabel: 'diciembre de 2026',
  phrasesVersion: '1',
  source: 'Porphyria Drug List',
  listUrl: 'https://www.porfiria.lat/seguridad-medicamentos-pha',
  classes: [
    { code: 'NP', name: 'No porfirinogénico', tone: 'safe', explanation: 'Se usa como primera opción. No pide precauciones.' },
    { code: 'PNP', name: 'Probablemente no porfirinogénico', tone: 'safe', explanation: 'Se usa como primera opción. No pide precauciones.' },
    { code: 'PSP', name: 'Posiblemente porfirinogénico', tone: 'caution', explanation: 'Solo se usa cuando no hay una opción más segura. Pide precauciones en pacientes vulnerables.' },
    { code: 'PRP', name: 'Probablemente porfirinogénico', tone: 'unsafe', explanation: 'Se receta solo con una indicación fuerte o urgente. Pide precauciones en todos los pacientes.' },
    { code: 'P', name: 'Porfirinogénico', tone: 'unsafe', explanation: 'Se receta solo con una indicación urgente. Pide precauciones en todos los pacientes.' },
    {
      code: 'NC',
      name: 'Aún sin clasificar',
      tone: 'caution',
      explanation: 'No está clasificado como seguro y conviene evitarlo. Se receta solo con una indicación fuerte y sin una opción más segura, con el consejo de un especialista en porfiria.',
    },
  ],
  entries: [
    entry('Paracetamol', 'Panadol · Tylenol', 'Analgésico', 'NP'),
    entry('Morfina', 'MS Contin', 'Opioide', 'NP'),
    entry('Gabapentina', 'Neurontin', 'Anticonvulsivo', 'NP'),
    entry('Ondansetrón', 'Zofran', 'Antiemético', 'NP'),
    entry('Insulina', 'Humulin · Novolin', 'Hormona', 'NP'),
    entry('Penicilina', 'Pen-V · Bicillin', 'Antibiótico', 'NP'),
    entry('Amoxicilina', 'Amoxil · Velamox', 'Antibiótico', 'NP'),
    entry('Cetirizina', 'Zyrtec', 'Antihistamínico', 'NP'),
    entry('Loratadina', 'Clarityne', 'Antihistamínico', 'NP'),
    entry('Metformina', 'Glucophage', 'Antidiabético', 'NP'),
    entry('Omeprazol', 'Losec · Prilosec', 'Protector gástrico', 'NP'),
    entry('Lorazepam', 'Ativan', 'Benzodiacepina', 'PNP'),
    entry('Furosemida', 'Lasix', 'Diurético', 'PNP'),
    entry('Ibuprofeno', 'Advil · Brufen · Motrin', 'Antiinflamatorio', 'PNP'),
    entry('Ácido acetilsalicílico', 'Aspirina · Bufferin', 'Antiinflamatorio', 'PNP'),
    entry('Diclofenaco', 'Voltaren · Cataflam', 'Antiinflamatorio', 'PNP'),
    entry('Tramadol', 'Tramal · Ultram', 'Opioide', 'PNP'),
    entry('Codeína', 'Codipront', 'Opioide', 'PNP'),
    entry('Hidrocortisona', 'Cortef · Solu-Cortef', 'Corticoide', 'PNP'),
    entry('Diazepam', 'Valium', 'Benzodiacepina', 'PSP'),
    entry('Atorvastatina', 'Lipitor', 'Estatina', 'PSP'),
    entry('Eritromicina', 'Erythrocin · Pantomicina', 'Antibiótico', 'PRP'),
    entry('Sulfametoxazol', 'Bactrim · Septra', 'Antibiótico', 'P'),
    entry('Fenobarbital', 'Luminal', 'Barbitúrico', 'P'),
    entry('Fenitoína', 'Epamin · Dilantin', 'Anticonvulsivo', 'P'),
    entry('Carbamazepina', 'Tegretol', 'Anticonvulsivo', 'P'),
    entry('Rifampicina', 'Rifadin · Rimactane', 'Antibiótico', 'P'),
    entry('Metildopa', 'Aldomet', 'Antihipertensivo', 'P'),
    entry('Griseofulvina', 'Grifulvin', 'Antifúngico', 'P'),
  ],
};

// UPA's next meetings, in Lima's time (UTC−5).
const event = (id: string, name: string, startsAt: string, audience: CommunityEvent['audience']): CommunityEvent => ({ id, name, startsAt, durationMinutes: 60, online: true, audience });
export const EVENTS: readonly CommunityEvent[] = [
  event('abierto-2026-12', 'Encuentro abierto de diciembre', '2026-12-16T18:00:00-05:00', 'all'),
  event('agudas-2026-12', 'Grupo de porfirias agudas', '2026-12-17T19:00:00-05:00', 'hepatic'),
  event('cutaneas-2026-12', 'Grupo de porfirias cutáneas', '2026-12-18T19:00:00-05:00', 'cutaneous'),
  event('abierto-2027-01', 'Encuentro abierto de enero', '2027-01-20T18:00:00-05:00', 'all'),
  event('aip-2027-01', 'Grupo de AIP', '2027-01-21T19:00:00-05:00', 'AIP'),
  event('epp-2027-01', 'Grupo de EPP', '2027-01-22T19:00:00-05:00', 'EPP'),
  event('abierto-2027-02', 'Encuentro abierto de febrero', '2027-02-17T18:00:00-05:00', 'all'),
];

// The pages of porfiria.lat, the site of Porfirias Unidas Latinoamérica (checked on 15-12-2026). The families have no
// page of their own: they open the general one.
const SITE = 'https://www.porfiria.lat';
export const LINKS: ContentLinks = {
  library: `${SITE}/porfiria`,
  specialists: `${SITE}/app`,
  site: SITE,
  byType: {
    AIP: `${SITE}/pai`,
    VP: `${SITE}/variegata`,
    HCP: `${SITE}/cph`,
    ADP: `${SITE}/adp`,
    PCT: `${SITE}/pct`,
    CEP: `${SITE}/pec`,
    HEP: `${SITE}/phe`,
    EPP: `${SITE}/ppe-xlp`,
    XLP: `${SITE}/ppe-xlp`,
    'hepatic-general': `${SITE}/porfiria`,
    'cutaneous-general': `${SITE}/porfiria`,
  },
};
