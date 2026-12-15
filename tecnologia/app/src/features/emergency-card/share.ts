import type { PatientProfile } from '@/shared/domain/profile';
import { MISSING, allRows, fullName, type Card } from './card-rows';

// «Compartir mi tarjeta» (RF-46): the PDF and the mail are written from the same card as the screen and the
// preview, on the phone and without connection.

export const PDF_NAME = 'tarjeta-de-urgencias.pdf';

// «Tarjeta de urgencias · Ana Pérez», and the type only with a confirmed diagnosis.
export function mailSubject(profile: PatientProfile): string {
  const base = `Tarjeta de urgencias · ${fullName(profile)}`;
  return profile.porphyria.diagnosed ? `${base} · ${profile.porphyria.type}` : base;
}

const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const lines = (text: string) => escape(text).replace(/\n/g, '<br/>');

// The guide as plain lines, for the mail's body and to compare with the PDF.
function guideLines(card: Card): string[] {
  const g = card.guide;
  if (!g) return [];
  return [`${g.title} · ${g.subtitle}`, g.intro, ...g.sections.flatMap((s) => [s.title, ...s.items.map((i) => `- ${i}`)]), g.source];
}

// The summary in the mail's body: every row of the card, and the guide when the card has it.
export function mailBody(card: Card): string {
  const groups = card.groups.map((g) => [...(g.title ? [g.title.toUpperCase()] : []), ...g.rows.map((r) => `${r.label}: ${(r.value ?? MISSING).replace(/\n/g, '; ')}`)].join('\n'));
  const notice = card.drugNotice ? ['Consulta cualquier fármaco en la Porphyria Drug List antes de darlo.'] : [];
  return ['TARJETA DE URGENCIAS', ...groups, ...notice, ...(card.guide ? [guideLines(card).join('\n')] : [])].join('\n\n');
}

// The PDF's page: the header, the amber notice, every row and the guide. Plain HTML, no scripts, no remote files.
export function cardHtml(card: Card): string {
  const rows = (group: Card['groups'][number]) =>
    group.rows.map((r) => `<tr><th>${escape(r.label)}</th><td${r.value === null ? ' class="missing"' : ''}>${lines(r.value ?? MISSING)}</td></tr>`).join('');
  const groups = card.groups.map((g) => `${g.title ? `<h2>${escape(g.title)}</h2>` : ''}<table>${rows(g)}</table>`).join('');
  const guide = card.guide
    ? `<section class="guide"><h2>${escape(card.guide.title)}</h2><p class="sub">${escape(card.guide.subtitle)}</p><p>${escape(card.guide.intro)}</p>${card.guide.sections
        .map((s) => `<h3>${escape(s.title)}</h3><ul>${s.items.map((i) => `<li>${escape(i)}</li>`).join('')}</ul>`)
        .join('')}<p class="source">${escape(card.guide.source)}</p></section>`
    : '';
  const notice = card.drugNotice ? '<p class="notice">Consulta cualquier fármaco en la Porphyria Drug List antes de darlo.</p>' : '';
  return `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"/><title>Tarjeta de urgencias</title><style>
body{font-family:Helvetica,Arial,sans-serif;color:#14121F;margin:32px;font-size:13px;line-height:1.45}
.kicker{font-size:11px;letter-spacing:1.4px;text-transform:uppercase;color:#6E6585;margin:0 0 6px}
.who{margin:0;color:#424362}
h1{font-size:24px;margin:4px 0 2px;color:#221B47}
.dx{margin:0 0 14px;color:#424362}
.notice{background:#FBF1DD;color:#3D2A00;padding:10px 12px;border-radius:8px;font-weight:bold}
h2{font-size:12px;letter-spacing:1.2px;text-transform:uppercase;color:#6E6585;margin:20px 0 6px}
h3{font-size:13px;margin:12px 0 4px}
table{width:100%;border-collapse:collapse}
th,td{text-align:left;vertical-align:top;padding:7px 0;border-bottom:1px solid #E7E5F0}
th{width:38%;font-weight:normal;color:#424362}
td{font-weight:bold}
td.missing{font-weight:normal;color:#6E6585}
.guide{page-break-before:always}
.sub,.source{color:#424362}
.source{font-size:11px;margin-top:14px}
ul{margin:0;padding-left:18px}
</style></head><body><p class="kicker">Tarjeta de urgencias</p><p class="who">${escape(card.headline)}</p><h1>${escape(card.title)}</h1>${
    card.diagnosisLine ? `<p class="dx">${escape(card.diagnosisLine)}</p>` : ''
  }${notice}${groups}${guide}</body></html>`;
}

// What the preview lists: exactly the card's rows. The PDF is written from the same list.
export const previewRows = (card: Card) => allRows(card).map((r) => ({ label: r.label, value: r.value ?? MISSING, missing: r.value === null }));
