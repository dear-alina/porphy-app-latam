import { createContext, createElement, useCallback, useContext, useMemo, useSyncExternalStore, type ReactNode } from 'react';
import { StyleSheet, useColorScheme, type TextStyle, type ViewStyle } from 'react-native';
import type { KeyValue } from '@/platform/key-value';

// The look of the approved prototype (concept-narrative.html, decision of 03-12-2026) with Material 3 since
// 09-12-2026: UPA indigo, Josefin Sans for titles and buttons, Inter for the rest, and the app's own corners
// (12 fields and buttons, 16 cards, 28 sheets and dialogs, pill chips). Two palettes with the same keys, light
// and dark; each key is named for its use, and the Material 3 roles are keys too (decision 4). Text always
// follows the phone's font size setting (RNF-19).
export const lightColors = {
  // Material 3 roles
  surface: '#FFFFFF', // screens
  logSurface: '#FBFAF6', // the log's warm paper (LOG-V2)
  scrim: 'rgba(20,16,40,0.32)', // behind sheets and dialogs (M3: 32 %)
  surfaceContainerLow: '#F5F4FA', // sheets
  surfaceContainer: '#EFEDF7', // tab bar, menus
  surfaceContainerHigh: '#EAE7F5', // dialogs
  onSurface: '#14121F',
  onSurfaceVariant: '#424362',
  outline: '#827C95', // outlines of controls you can tap, 3:1 also on dialogs
  outlineVariant: '#E7E5F0', // dividers, card outlines
  primary: '#352A6F', // indigo: filled buttons, chosen controls, switches, field errors
  onPrimary: '#FFFFFF',
  secondaryContainer: '#E0DBF2', // the tab pill, a chosen chip
  onSecondaryContainer: '#221B47',
  error: '#9C172D', // only what deletes
  onError: '#FFFFFF',
  inverseSurface: '#221B47', // snackbar, tooltip
  inverseOnSurface: '#F2F0FA',
  inversePrimary: '#C4B8F0', // the snackbar's action
  link: '#63499F', // violet: text buttons
  // The app's own names, kept so each screen reads the same as before
  primaryPressed: '#221B47',
  lilac: '#A79BCB',
  lavender: '#E6E3F2',
  chosen: '#EAE7F5',
  soft: '#F5F4FA',
  title: '#221B47',
  text: '#14121F',
  text2: '#424362',
  muted: '#6E6585',
  line: '#E7E5F0', // cards and dividers
  border: '#827C95', // outlines of controls you can tap
  // Today's light (D189): the UV scale of the strip and its legend, and the caution of an old reading.
  uvLow: '#8FAE7E',
  uvMid: '#E2B33C',
  uvHigh: '#B8442F',
  // The soft tint behind an index, and its text color, for each level and for the night.
  uvLowSoft: '#EAF1E5',
  uvMidSoft: '#FBF1D6',
  uvHighSoft: '#F8E4DF',
  nightSoft: '#F1F0F5',
  uvLowInk: '#3F5E33',
  uvMidInk: '#74550A',
  uvHighInk: '#9A3422',
  caution: '#8A5A00',
  // The calendar of the log (RF-19, D201 of the prototype): each level a soft tint with its own ink, Medium and
  // High with an edge too, so no level depends on the fill alone. «Otros síntomas» lavender, «Sin síntomas»
  // a white circle with a grey edge, a day with no entry a dashed edge.
  calLow: '#FFEAB4',
  calLowInk: '#6B4E00',
  calMid: '#FFD78A',
  calMidInk: '#6B3D00',
  calMidEdge: '#A87400',
  calHigh: '#F8DCE1',
  calHighInk: '#9C172D',
  calHighEdge: '#9C172D',
  calOther: '#E6E3F2',
  calClearEdge: '#8C86A0',
  calFuture: '#C9C6D2', // the number of a day still to come
  lineStrong: '#D9D6E2',
  // The 0–10 scale fills up to the chosen number with the step of its level.
  scaleLow: '#FFEAB4',
  scaleMid: '#FFA505',
  scaleHigh: '#9C172D',
  successSoft: '#E3F3EA', // a lesion that is better
  successInk: '#1F6B43',
  crimson: '#9C172D', // ER, hospital and the period mark; «Borrar»
  dangerSoft: '#FBE6E9',
  toast: '#221B47',
  // The prototype's amber box (a warning that is not an error) and the tinted icon squares of each destination.
  amberSoft: '#FBF1DD',
  amberInk: '#3D2A00',
  tintDrug: '#EDE8F7',
  tintDrugInk: '#63499F',
  tintLight: '#FFF2D8',
  tintLightInk: '#8A5A00',
  tintCommunity: '#E4F6FA',
  tintCommunityInk: '#157A91',
  tintType: '#FFF1D9',
  tintTypeInk: '#9A5B00',
  // The emergency card's row on Home (.hm-er).
  erSoft: '#FFF5F6',
  erEdge: '#E8B4BD',
  // A drug's card, tinted by its class; the red one uses the row's above.
  drugSafe: '#F2F8F4',
  drugSafeEdge: '#C9E2D4',
  drugCaution: '#FFF9EA',
  drugCautionEdge: '#EBD9A8',
};

export type Colors = typeof lightColors;

// The dark palette approved on the canvas (boards F and M5): surfaces told apart by tone, never by shadow.
export const darkColors: Colors = {
  surface: '#14121F',
  logSurface: '#14121F',
  scrim: 'rgba(0,0,0,0.5)',
  surfaceContainerLow: '#1E1A33',
  surfaceContainer: '#231E3B',
  surfaceContainerHigh: '#2A2447',
  onSurface: '#ECEAF5',
  onSurfaceVariant: '#CFCAE3',
  outline: '#7A7399',
  outlineVariant: '#2E2850',
  primary: '#A79BCB',
  onPrimary: '#14121F',
  secondaryContainer: '#3A3366',
  onSecondaryContainer: '#F2F0FA',
  error: '#F08A9B',
  onError: '#14121F',
  inverseSurface: '#ECEAF5',
  inverseOnSurface: '#221B47',
  inversePrimary: '#352A6F',
  link: '#C4B8F0',
  primaryPressed: '#C4B8F0',
  lilac: '#A79BCB',
  lavender: '#2E2850',
  chosen: '#2E2850',
  soft: '#1E1A33',
  title: '#F2F0FA',
  text: '#ECEAF5',
  text2: '#CFCAE3',
  muted: '#A9A3C2',
  line: '#2E2850',
  border: '#7A7399',
  uvLow: '#8FAE7E',
  uvMid: '#E2B33C',
  uvHigh: '#E0705A',
  uvLowSoft: '#22301C',
  uvMidSoft: '#3A3010',
  uvHighSoft: '#3D1C16',
  nightSoft: '#231E3B',
  uvLowInk: '#B9D9A8',
  uvMidInk: '#F0CD6E',
  uvHighInk: '#F4A08E',
  caution: '#F0CD6E',
  calLow: '#4A3D12',
  calLowInk: '#FFE08A',
  calMid: '#5A3A0A',
  calMidInk: '#FFC56B',
  calMidEdge: '#E0A030',
  calHigh: '#4A1A24',
  calHighInk: '#FF9EAE',
  calHighEdge: '#FF9EAE',
  calOther: '#2E2850',
  calClearEdge: '#8C86A0',
  calFuture: '#5A5480',
  lineStrong: '#3A3460',
  scaleLow: '#8A7428',
  scaleMid: '#E0A030',
  scaleHigh: '#FF9EAE',
  successSoft: '#1C3328',
  successInk: '#9FD9B8',
  crimson: '#F08A9B',
  dangerSoft: '#4A1A24',
  toast: '#ECEAF5',
  amberSoft: '#3A2E12',
  amberInk: '#F5DFA8',
  tintDrug: '#2E2850',
  tintDrugInk: '#C4B8F0',
  tintLight: '#3A2E12',
  tintLightInk: '#F0C870',
  tintCommunity: '#12323A',
  tintCommunityInk: '#8AD4E4',
  tintType: '#3A2A12',
  tintTypeInk: '#F0B870',
  erSoft: '#2E1820',
  erEdge: '#7A3A48',
  drugSafe: '#16261E',
  drugSafeEdge: '#2F5240',
  drugCaution: '#2C2410',
  drugCautionEdge: '#5A4A1C',
};

export const fonts = {
  display: 'JosefinSans_600SemiBold',
  displayBold: 'JosefinSans_700Bold',
  body: 'Inter_400Regular',
  bodyMedium: 'Inter_500Medium',
  bodySemi: 'Inter_600SemiBold',
  bodyBold: 'Inter_700Bold',
};

// Type roles of the prototype (size / line height in px), with the palette's colors.
export function makeType(c: Colors) {
  return {
    title: { fontFamily: fonts.displayBold, fontSize: 28, lineHeight: 33, color: c.title },
    screenTitle: { fontFamily: fonts.display, fontSize: 24, lineHeight: 29, color: c.title },
    brand: { fontFamily: fonts.display, fontSize: 21, lineHeight: 25, color: c.title },
    sheetTitle: { fontFamily: fonts.display, fontSize: 18, lineHeight: 23, color: c.title },
    section: { fontFamily: fonts.displayBold, fontSize: 12, lineHeight: 17, letterSpacing: 1.4, textTransform: 'uppercase', color: c.muted },
    button: { fontFamily: fonts.displayBold, fontSize: 14, lineHeight: 17 },
    subtitle: { fontFamily: fonts.body, fontSize: 14, lineHeight: 21, color: c.text2 },
    question: { fontFamily: fonts.bodySemi, fontSize: 14, lineHeight: 19, color: c.title },
    body: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: c.text },
    control: { fontFamily: fonts.bodySemi, fontSize: 14, lineHeight: 17, color: c.text },
    hint: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18, color: c.muted },
    caption: { fontFamily: fonts.bodySemi, fontSize: 12, lineHeight: 16, color: c.muted },
  } satisfies Record<string, TextStyle>;
}

export type TypeRoles = ReturnType<typeof makeType>;

export const radii = { control: 12, card: 16, sheet: 28, pill: 999 };

// Material 3 sizes: 48 dp touch targets everywhere, 40 dp visible buttons, 56 dp fields and list items.
export const sizes = { button: 40, touch: 48, sheetButton: 48, field: 56, listItem: 56, roleCard: 56, screenPadding: 20 };

// The standard spacing (decision 17 of v1-perfil-y-cuenta), so no screen sets it by hand:
// - aboveField: between a text and an outlined field below it (the field's label rises 8 dp over its border);
// - field: between fields, and between a field and a pill in the same row;
// - pill: between pills;
// - error: between a field or a group and its line «Falta: …»;
// - screenTop: above the first thing of every screen, under the status bar (decision 28);
// - section: between the sections of a screen or a sheet.
export const space = { aboveField: 16, field: 12, pill: 8, error: 4, screenTop: 16, section: 24 };

// Only the light sheets keep a soft shadow; in dark, surfaces are told apart by tone. The filled button has none.
function makeShadow(scheme: Scheme) {
  return {
    sheet:
      scheme === 'dark'
        ? ({} as ViewStyle)
        : ({
            shadowColor: '#20162E',
            shadowOffset: { width: 0, height: -8 },
            shadowOpacity: 0.16,
            shadowRadius: 14,
            elevation: 12,
          } satisfies ViewStyle),
  };
}

export type Scheme = 'light' | 'dark';
export type Appearance = 'system' | 'light' | 'dark';
export const APPEARANCE_KEY = 'appearance';

export type Theme = { scheme: Scheme; colors: Colors; type: TypeRoles; shadow: ReturnType<typeof makeShadow> };

const buildTheme = (scheme: Scheme): Theme => {
  const colors = scheme === 'dark' ? darkColors : lightColors;
  return { scheme, colors, type: makeType(colors), shadow: makeShadow(scheme) };
};
export const lightTheme = buildTheme('light');
export const darkTheme = buildTheme('dark');

// «Sistema» follows the phone; «Claro» and «Oscuro» win over it.
export function resolveScheme(choice: Appearance, system: string | null | undefined): Scheme {
  if (choice === 'light' || choice === 'dark') return choice;
  return system === 'dark' ? 'dark' : 'light';
}

type ThemeContextValue = { theme: Theme; appearance: Appearance; setAppearance: (next: Appearance) => void };

// Without a provider (a component tested alone), the light theme and a choice that changes nothing.
const ThemeContext = createContext<ThemeContextValue>({ theme: lightTheme, appearance: 'system', setAppearance: () => {} });

const isAppearance = (value: unknown): value is Appearance => value === 'system' || value === 'light' || value === 'dark';

// Reads and keeps the choice in the phone's KeyValue, so the first screen already comes out in its mode.
export function ThemeProvider({ keyValue, children }: { keyValue: KeyValue; children: ReactNode }) {
  const system = useColorScheme();
  const subscribe = useCallback((listener: () => void) => keyValue.subscribe(APPEARANCE_KEY, listener), [keyValue]);
  const stored = useSyncExternalStore(subscribe, () => keyValue.get<string>(APPEARANCE_KEY));
  const appearance: Appearance = isAppearance(stored) ? stored : 'system';
  const scheme = resolveScheme(appearance, system);
  const value = useMemo<ThemeContextValue>(
    () => ({
      theme: scheme === 'dark' ? darkTheme : lightTheme,
      appearance,
      setAppearance: (next) => keyValue.set(APPEARANCE_KEY, next),
    }),
    [scheme, appearance, keyValue],
  );
  return createElement(ThemeContext.Provider, { value }, children);
}

export function useTheme(): Theme {
  return useContext(ThemeContext).theme;
}

export function useAppearance(): [Appearance, (next: Appearance) => void] {
  const { appearance, setAppearance } = useContext(ThemeContext);
  return [appearance, setAppearance];
}

// StyleSheet.create once per theme: `const useStyles = makeStyles((t) => ({ … }))`, then `useStyles()` inside
// the component.
// The same constraint as StyleSheet.create, so 'row' stays 'row' and not a plain string.
type Styles = Parameters<typeof StyleSheet.create>[0];
export function makeStyles<T extends Styles>(build: (theme: Theme) => T & Styles): () => Readonly<T> {
  const cache = new Map<Scheme, Readonly<T>>();
  return function useStyles() {
    const theme = useTheme();
    let styles = cache.get(theme.scheme);
    if (!styles) {
      styles = StyleSheet.create(build(theme));
      cache.set(theme.scheme, styles);
    }
    return styles;
  };
}
