import { CONDITION_COLORS } from '@/features/daily-log/condition';
import { darkColors, lightColors, type Colors } from './theme';

// WCAG relative luminance and contrast ratio.
function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

type Key = keyof Colors;
const TEXT: Key[] = ['onSurface', 'onSurfaceVariant', 'title', 'text', 'text2', 'muted', 'link', 'primary', 'crimson', 'error', 'caution'];
// Text on the screen and on the sheets.
const TEXT_BACKGROUNDS: Key[] = ['surface', 'surfaceContainerLow'];
// Text pairs: the color on its own background.
const PAIRS: [Key, Key][] = [
  ['onPrimary', 'primary'],
  ['onError', 'error'],
  ['onSecondaryContainer', 'secondaryContainer'],
  ['inverseOnSurface', 'inverseSurface'],
  ['inversePrimary', 'inverseSurface'],
  ['onSurface', 'surfaceContainerHigh'],
  ['onSurfaceVariant', 'surfaceContainerHigh'],
  ['link', 'surfaceContainerHigh'],
  ['onSurface', 'surfaceContainer'],
  ['onSurfaceVariant', 'surfaceContainer'],
  ['uvLowInk', 'uvLowSoft'],
  ['uvMidInk', 'uvMidSoft'],
  ['uvHighInk', 'uvHighSoft'],
  ['calLowInk', 'calLow'],
  ['calMidInk', 'calMid'],
  ['calHighInk', 'calHigh'],
  ['onSecondaryContainer', 'chosen'],
  ['amberInk', 'amberSoft'],
  ['successInk', 'successSoft'],
  ['crimson', 'dangerSoft'],
  ['crimson', 'erSoft'],
  ['title', 'erSoft'],
  ['text2', 'erSoft'],
  ['text2', 'drugSafe'],
  ['text2', 'drugCaution'],
  ['text2', 'lavender'],
  ['link', 'lavender'],
  ['text', 'soft'],
];
// The icons in their tinted squares: 3:1.
const ICONS: [Key, Key][] = [
  ['tintDrugInk', 'tintDrug'],
  ['tintLightInk', 'tintLight'],
  ['tintCommunityInk', 'tintCommunity'],
  ['tintTypeInk', 'tintType'],
  ['crimson', 'surface'],
];
// Borders of what you can tap, and the marks that carry a meaning: 3:1 on the screen and on dialogs.
const BORDERS: Key[] = ['outline', 'border', 'primary'];
const BORDER_BACKGROUNDS: Key[] = ['surface', 'surfaceContainerLow', 'surfaceContainerHigh'];
// The edges of the calendar days. The UV strip's fills are not checked: each level carries its name beside it.
const MARKS: Key[] = ['calMidEdge', 'calHighEdge', 'calClearEdge'];

describe.each([
  ['light', lightColors],
  ['dark', darkColors],
])('the %s palette', (_name, c) => {
  it.each(TEXT.flatMap((t) => TEXT_BACKGROUNDS.map((b) => [t, b] as const)))('%s on %s reaches 4.5:1', (text, bg) => {
    expect(contrast(c[text], c[bg])).toBeGreaterThanOrEqual(4.5);
  });

  it.each(PAIRS)('%s on %s reaches 4.5:1', (text, bg) => {
    expect(contrast(c[text], c[bg])).toBeGreaterThanOrEqual(4.5);
  });

  it.each(BORDERS.flatMap((t) => BORDER_BACKGROUNDS.map((b) => [t, b] as const)))('%s on %s reaches 3:1', (border, bg) => {
    expect(contrast(c[border], c[bg])).toBeGreaterThanOrEqual(3);
  });

  it.each(ICONS)('the icon %s on %s reaches 3:1', (icon, bg) => {
    expect(contrast(c[icon], c[bg])).toBeGreaterThanOrEqual(3);
  });

  it.each(MARKS)('%s on the screen reaches 3:1', (mark) => {
    expect(contrast(c[mark], c.surface)).toBeGreaterThanOrEqual(3);
  });

  it.each(CONDITION_COLORS.map((color) => [color.label, color.dot]))('the condition color %s reaches 3:1', (_label, dot) => {
    expect(contrast(dot, c.surface)).toBeGreaterThanOrEqual(3);
    expect(contrast(dot, c.surfaceContainerLow)).toBeGreaterThanOrEqual(3);
  });
});

it('both palettes have the same keys', () => {
  expect(Object.keys(darkColors).sort()).toEqual(Object.keys(lightColors).sort());
});
