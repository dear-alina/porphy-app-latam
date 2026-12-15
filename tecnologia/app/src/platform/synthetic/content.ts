import type { LesionWords, LogField, PorphyriaType, TypeLog } from '@/shared/domain/profile';

// Synthetic content, shaped like the signed package. Never real clinical text (RNF-10). The fields follow
// RF-16 and the prototype's log (LOG-V2); the codes are stable, because the days store them.
const ABDOMINAL_PAIN: LogField = { code: 'abdominal-pain', label: 'Dolor abdominal', kind: 'scale', pain: true };
const URINE_COLOR: LogField = { code: 'urine-color', label: 'Color de la orina', kind: 'urine' };
const FATIGUE: LogField = { code: 'fatigue', label: 'Cansancio', kind: 'yes-no' };
const BURN: LogField = { code: 'burn-intensity', label: 'Cuánto ardor', kind: 'scale' };
const WARNING_SIGNS: LogField = {
  code: 'warning-signs',
  label: 'Tiempo hasta el hormigueo',
  caption: 'Tiempo en la luz antes del hormigueo, el ardor o la picazón',
  kind: 'pick',
  options: [
    { code: 'lt5', label: 'Menos de 5 min' },
    { code: '5-15', label: '5 a 15 min' },
    { code: '15-30', label: '15 a 30 min' },
    { code: 'gt30', label: 'Más de 30 min' },
  ],
};
const SKIN_PAIN: LogField = { code: 'skin-pain', label: 'Dolor en la piel', kind: 'scale', pain: true };

// «Luz de hoy»: the minutes are the option's code; «Otro» takes her own number.
const LIGHT_MINUTES: LogField = {
  code: 'light-minutes',
  label: 'Tiempo en la luz',
  kind: 'minutes',
  options: [
    { code: '0', label: 'Nada' },
    { code: '15', label: '15 min' },
    { code: '30', label: '30 min' },
    { code: '60', label: '1 h' },
    { code: '120', label: '2 h' },
  ],
};
const PROTECTION: LogField = { code: 'light-protection', label: '¿Te protegiste?', kind: 'yes-no' };
const LIGHT_WHERE: LogField = {
  code: 'light-where',
  label: '¿Dónde fue la luz?',
  caption: 'Las ventanas dejan pasar la luz',
  kind: 'pick',
  options: [
    { code: 'direct', label: 'Directa' },
    { code: 'glass', label: 'Por un vidrio' },
    { code: 'both', label: 'Las dos' },
  ],
};

const ANXIETY: LogField = { code: 'anxiety', label: 'Ansiedad', kind: 'scale' };

// The skin's words (RF-23): with blisters for VP, HCP, CEP, HEP and PCT; never «Ampollas nuevas» for EPP and
// XLP; and no mention of blisters for the cutaneous family without a diagnosis.
const opt = (code: string, label: string) => ({ code, label });
const REDNESS = opt('redness', 'Enrojecimiento');
const FRAGILE = opt('fragile-skin', 'Piel frágil');
const TEAR = opt('skin-tear', 'Piel rota');
const SORES = opt('sores', 'Heridas abiertas');
const BLISTER_CAUSES = [opt('sun', 'Sol'), opt('friction', 'Roce'), opt('knock', 'Golpe'), opt('unsure', 'No sé')];
const LESION_BLISTER: LesionWords = { noun: 'lesión', plural: 'lesiones', signs: [opt('new-blisters', 'Ampollas nuevas'), REDNESS, FRAGILE, TEAR, SORES], causes: BLISTER_CAUSES };
const LESION_BURN: LesionWords = {
  noun: 'reacción de ardor',
  plural: 'reacciones de ardor',
  signs: [REDNESS, opt('swelling', 'Hinchazón'), opt('tightness', 'Piel tirante')],
  causes: [opt('sun', 'Sol'), opt('window', 'Por una ventana'), opt('indoor-light', 'Luz de interior'), opt('unsure', 'No sé')],
};
const LESION_SKIN: LesionWords = { noun: 'reacción de la piel', plural: 'reacciones de la piel', signs: [opt('new-reaction', 'Reacción nueva en la piel'), REDNESS, FRAGILE, TEAR, SORES], causes: BLISTER_CAUSES };

const ACUTE: TypeLog = {
  light: null,
  skin: [],
  symptoms: [ABDOMINAL_PAIN, URINE_COLOR, FATIGUE],
  suggestions: [],
  mood: [ANXIETY],
  pain: { code: ABDOMINAL_PAIN.code, label: ABDOMINAL_PAIN.label },
  lesion: null,
};

// VP and HCP: the acute fields under «Otros síntomas», and a «Piel» section with only the lesions.
const ACUTE_WITH_SKIN: TypeLog = {
  ...ACUTE,
  lesion: LESION_BLISTER,
  suggestions: [
    { code: 'limb-pain', label: 'Dolor de espalda, brazos o piernas', kind: 'scale', pain: true },
    { code: 'headache', label: 'Dolor de cabeza', kind: 'scale', pain: true },
  ],
};

const PROTOPORPHYRIA: TypeLog = {
  light: [LIGHT_MINUTES, PROTECTION, LIGHT_WHERE],
  skin: [BURN, WARNING_SIGNS],
  symptoms: [],
  suggestions: [{ code: 'itch', label: 'Picazón', kind: 'yes-no' }],
  mood: [ANXIETY],
  pain: { code: BURN.code, label: BURN.label },
  lesion: LESION_BURN,
};

const BLISTERING: TypeLog = {
  light: [LIGHT_MINUTES, PROTECTION],
  skin: [SKIN_PAIN],
  symptoms: [],
  suggestions: [URINE_COLOR, { code: 'itch-burn', label: 'Picazón o ardor', kind: 'yes-no' }, FATIGUE],
  mood: [ANXIETY],
  pain: { code: SKIN_PAIN.code, label: SKIN_PAIN.label },
  lesion: LESION_BLISTER,
};

const CUTANEOUS_FAMILY: TypeLog = { ...BLISTERING, lesion: LESION_SKIN };

export const SYNTHETIC_LOGS: Record<PorphyriaType, TypeLog> = {
  AIP: ACUTE,
  ADP: ACUTE,
  'hepatic-general': ACUTE,
  VP: ACUTE_WITH_SKIN,
  HCP: ACUTE_WITH_SKIN,
  EPP: PROTOPORPHYRIA,
  XLP: PROTOPORPHYRIA,
  CEP: BLISTERING,
  PCT: BLISTERING,
  HEP: BLISTERING,
  'cutaneous-general': CUTANEOUS_FAMILY,
};
