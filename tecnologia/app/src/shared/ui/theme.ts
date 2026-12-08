import type { TextStyle, ViewStyle } from 'react-native';

// The look of the approved prototype (concept-narrative.html, decision of 03-12-2026): UPA indigo,
// Josefin Sans for titles and buttons, Inter for the rest, and the prototype's exact sizes. Each change
// adds only the tokens its screens use. Text always follows the phone's font size setting (RNF-19).
export const colors = {
  // Brand
  primary: '#352A6F', // indigo: primary buttons, chosen controls
  primaryPressed: '#221B47',
  link: '#63499F', // violet: links and text actions
  lilac: '#A79BCB',
  onPrimary: '#FFFFFF',
  // Surfaces
  surface: '#FFFFFF',
  lavender: '#E6E3F2',
  chosen: '#EAE7F5',
  soft: '#F5F4FA',
  // Text
  title: '#221B47',
  text: '#14121F',
  text2: '#424362',
  muted: '#6E6585',
  // Lines
  line: '#E7E5F0', // cards and dividers
  border: '#8F8AA0', // outlines of controls you can tap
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
  lineStrong: '#D9D6E2',
  // The 0–10 scale fills up to the chosen number with the step of its level.
  scaleLow: '#FFEAB4',
  scaleMid: '#FFA505',
  scaleHigh: '#9C172D',
  crimson: '#9C172D', // ER, hospital and the period mark; «Borrar»
  dangerSoft: '#FBE6E9',
  toast: '#221B47',
};

export const fonts = {
  display: 'JosefinSans_600SemiBold',
  displayBold: 'JosefinSans_700Bold',
  body: 'Inter_400Regular',
  bodyMedium: 'Inter_500Medium',
  bodySemi: 'Inter_600SemiBold',
  bodyBold: 'Inter_700Bold',
};

// Type roles of the prototype (size / line height in px).
export const type = {
  title: { fontFamily: fonts.displayBold, fontSize: 28, lineHeight: 33, color: colors.title },
  screenTitle: { fontFamily: fonts.display, fontSize: 24, lineHeight: 29, color: colors.title },
  brand: { fontFamily: fonts.display, fontSize: 21, lineHeight: 25, color: colors.title },
  sheetTitle: { fontFamily: fonts.display, fontSize: 18, lineHeight: 23, color: colors.title },
  section: { fontFamily: fonts.displayBold, fontSize: 12, lineHeight: 17, letterSpacing: 1.4, textTransform: 'uppercase', color: colors.muted },
  button: { fontFamily: fonts.displayBold, fontSize: 14, lineHeight: 17 },
  subtitle: { fontFamily: fonts.body, fontSize: 14, lineHeight: 21, color: colors.text2 },
  question: { fontFamily: fonts.bodySemi, fontSize: 14, lineHeight: 19, color: colors.title },
  body: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: colors.text },
  control: { fontFamily: fonts.bodySemi, fontSize: 14, lineHeight: 17, color: colors.text },
  hint: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18, color: colors.muted },
  caption: { fontFamily: fonts.bodySemi, fontSize: 12, lineHeight: 16, color: colors.muted },
} satisfies Record<string, TextStyle>;

export const radii = { control: 12, card: 16, pill: 999 };

export const sizes = { button: 44, sheetButton: 48, field: 48, roleCard: 56, screenPadding: 20 };

export const shadow = {
  primary: {
    shadowColor: '#352A6F',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 4,
  },
  sheet: {
    shadowColor: '#20162E',
    shadowOffset: { width: 0, height: -8 },
    shadowOpacity: 0.16,
    shadowRadius: 14,
    elevation: 12,
  },
} satisfies Record<string, ViewStyle>;
