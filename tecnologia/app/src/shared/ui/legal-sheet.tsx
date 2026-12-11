import { useRef, type ReactNode } from 'react';
import { ScrollView, Text, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { fonts, makeStyles, sizes, useTheme } from './theme';

// The prototype's «Privacy policy and Terms» sheet: title, version, both texts, and actions below.
// `onReachEnd` fires once the person scrolled to within 8 px of the end (or the text fits on screen).
export function LegalSheet({
  version,
  privacy,
  terms,
  hint,
  notice,
  afterEnd,
  pinned,
  actions,
  onReachEnd,
  fullScreen,
}: {
  version: string;
  privacy: string;
  terms: string;
  hint: string;
  notice?: ReactNode;
  afterEnd?: ReactNode;
  // Always in view, between the texts and the actions (the copy in the cloud), whatever the texts' length.
  pinned?: ReactNode;
  actions: ReactNode;
  onReachEnd?: () => void;
  // Shown as a whole screen (renewing the terms) instead of a sheet: it also clears the status bar.
  fullScreen?: boolean;
}) {
  const styles = useStyles();
  const { type } = useTheme();
  const size = useRef({ viewport: 0, content: 0 });
  const check = (offset: number) => {
    const { viewport, content } = size.current;
    if (onReachEnd && viewport > 0 && content > 0 && offset + viewport >= content - 8) onReachEnd();
  };
  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { contentOffset, layoutMeasurement, contentSize } = e.nativeEvent;
    size.current = { viewport: layoutMeasurement.height, content: contentSize.height };
    check(contentOffset.y);
  };

  return (
    <SafeAreaView style={styles.sheet} edges={fullScreen ? ['top', 'bottom', 'left', 'right'] : ['bottom', 'left', 'right']}>
      <View style={styles.header}>
        <Text accessibilityRole="header" style={type.sheetTitle}>
          Política de privacidad y términos
        </Text>
        <Text style={styles.subtitle}>
          Versión {version} · {hint}
        </Text>
      </View>
      <ScrollView
        testID="legal-texts"
        contentContainerStyle={styles.content}
        onScroll={onScroll}
        scrollEventThrottle={64}
        onLayout={(e) => {
          size.current.viewport = e.nativeEvent.layout.height;
          check(0);
        }}
        onContentSizeChange={(_w, h) => {
          size.current.content = h;
          check(0);
        }}>
        {notice}
        <Text style={styles.heading}>Política de privacidad</Text>
        <Text style={styles.body}>{privacy}</Text>
        <Text style={styles.heading}>Términos de uso</Text>
        <Text style={styles.body}>{terms}</Text>
        {afterEnd}
      </ScrollView>
      {pinned && <View style={styles.pinned}>{pinned}</View>}
      <View style={styles.actions}>{actions}</View>
    </SafeAreaView>
  );
}

const useStyles = makeStyles(({ colors, type }) => ({
  sheet: { flex: 1, backgroundColor: colors.surface },
  header: { paddingTop: 16, paddingHorizontal: sizes.screenPadding, paddingBottom: 8, gap: 4 },
  subtitle: { fontFamily: fonts.body, fontSize: 12, lineHeight: 17, color: colors.text2 },
  content: { paddingHorizontal: sizes.screenPadding, paddingBottom: 16, gap: 8 },
  heading: { fontFamily: fonts.bodyBold, fontSize: 14, lineHeight: 19, color: colors.text, marginTop: 8 },
  body: { ...type.body, color: colors.text2 },
  pinned: { paddingHorizontal: sizes.screenPadding, paddingTop: 12, gap: 8, borderTopWidth: 1, borderTopColor: colors.line },
  actions: { flexDirection: 'row', gap: 8, paddingHorizontal: sizes.screenPadding, paddingTop: 12, paddingBottom: 16, minHeight: sizes.sheetButton },
}));
