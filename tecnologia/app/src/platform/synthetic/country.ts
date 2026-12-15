import type { CountryProfile, LegalTexts } from '@/shared/domain/country';
import { PERU_DIVISIONS } from './peru-ubigeo';

// Peru, the first country (owner decision 02-12-2026). Full legal capacity at 18 (Código Civil del Perú,
// art. 42). Shaped like the country profile of the content package.
export const PERU: CountryProfile = {
  code: 'PE',
  name: 'Perú',
  adultAge: 18,
  levels: ['Departamento', 'Provincia', 'Distrito'],
  requiredLevels: 2, // the district is optional (decision of 03-12-2026)
  divisions: PERU_DIVISIONS,
  // SAMU 106, Bomberos 116 and Policía 105.
  emergency: {
    medical: { label: 'Emergencias médicas', number: '106' },
    others: [
      { label: 'Bomberos', number: '116' },
      { label: 'Policía', number: '105' },
    ],
  },
};

// Placeholder texts so onboarding can be built and tested. They are NOT the real policy or terms: those
// depend on the legal review for Peru (Ley N.º 29733). The version says so, and so does the text.
const PROVISIONAL_NOTICE = 'Texto provisional, pendiente de revisión legal. No es la política ni los términos definitivos de PorphyApp.';

export const PROVISIONAL_LEGAL_TEXTS: LegalTexts = {
  version: '0-provisional-2026-12-02',
  versionLabel: 'provisional · diciembre de 2026',
  privacy: `${PROVISIONAL_NOTICE}\n\nPorphyApp guarda tus datos en tu teléfono. Solo envía una copia a la nube si lo autorizas, y puedes desactivarla cuando quieras. Nadie más puede leer tu registro.`,
  terms: `${PROVISIONAL_NOTICE}\n\nPorphyApp te acompaña en el registro de tu porfiria. No diagnostica, no interpreta síntomas ni recomienda tratamientos.`,
};
