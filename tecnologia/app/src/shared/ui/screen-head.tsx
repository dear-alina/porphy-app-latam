import { Text, View } from 'react-native';
import { fonts, makeStyles, radii } from './theme';

// The prototype's head of «Mi porfiria», «Comunidad» and «Tu opinión»: a line in small caps, the big title, a pill
// and a short text.
export function ScreenHead({ kicker, title, chip, text }: { kicker: string; title: string; chip?: string | null; text?: string }) {
  const styles = useStyles();
  return (
    <View style={styles.head}>
      <Text style={styles.kicker}>{kicker}</Text>
      <Text accessibilityRole="header" style={styles.title}>
        {title}
      </Text>
      {chip && (
        <View style={styles.chip}>
          <Text style={styles.chipText}>{chip}</Text>
        </View>
      )}
      {text && <Text style={styles.text}>{text}</Text>}
    </View>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  head: { gap: 8 },
  kicker: { fontFamily: fonts.displayBold, fontSize: 12, lineHeight: 16, letterSpacing: 1.4, textTransform: 'uppercase', color: colors.link },
  title: { fontFamily: fonts.display, fontSize: 28, lineHeight: 33, color: colors.title },
  chip: { alignSelf: 'flex-start', borderRadius: radii.pill, backgroundColor: colors.lavender, paddingHorizontal: 12, paddingVertical: 5 },
  chipText: { fontFamily: fonts.bodySemi, fontSize: 13, lineHeight: 18, color: colors.link },
  text: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: colors.text2 },
}));
