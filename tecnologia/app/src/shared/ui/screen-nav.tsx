import { Feather } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';
import { fonts, makeStyles, sizes, useTheme } from './theme';

// The bar of a screen above the tabs: «Volver», its title in the middle and, at the end, one action at most.
export function ScreenNav({ title, onBack, trailing }: { title?: string; onBack: () => void; trailing?: ReactNode }) {
  const styles = useStyles();
  const { colors } = useTheme();
  return (
    <View style={styles.nav}>
      <View style={styles.side}>
        <Pressable accessibilityRole="button" accessibilityLabel="Volver" onPress={onBack} hitSlop={8} style={styles.back}>
          <Feather name="chevron-left" size={20} color={colors.link} />
          <Text style={styles.backText}>Volver</Text>
        </Pressable>
      </View>
      {title ? (
        <Text accessibilityRole="header" numberOfLines={2} style={styles.title}>
          {title}
        </Text>
      ) : (
        <View style={styles.flex} />
      )}
      <View style={[styles.side, styles.end]}>{trailing}</View>
    </View>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  nav: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: sizes.screenPadding - 4, minHeight: 56 },
  side: { minWidth: 76, alignItems: 'flex-start' },
  flex: { flex: 1 },
  end: { alignItems: 'flex-end' },
  back: { minHeight: sizes.touch, flexDirection: 'row', alignItems: 'center' },
  backText: { fontFamily: fonts.bodySemi, fontSize: 15, lineHeight: 20, color: colors.link },
  title: { flex: 1, textAlign: 'center', fontFamily: fonts.display, fontSize: 18, lineHeight: 23, color: colors.title },
}));
