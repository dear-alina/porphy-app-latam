// «Buenos días, Ana.»: 5–11 h «Buenos días», 12–18 h «Buenas tardes», the rest «Buenas noches». The first name only.
export function greeting(now: Date, givenNames: string | null): string {
  const hour = now.getHours();
  const hello = hour >= 5 && hour < 12 ? 'Buenos días' : hour >= 12 && hour < 19 ? 'Buenas tardes' : 'Buenas noches';
  const first = givenNames?.trim().split(/\s+/)[0];
  return first ? `${hello}, ${first}.` : `${hello}.`;
}

const DAYS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

// «viernes, 4 de diciembre». Written out, without Intl, which not every Android has in Spanish.
export function todayLabel(now: Date): string {
  return `${DAYS[now.getDay()]}, ${now.getDate()} de ${MONTHS[now.getMonth()]}`;
}
