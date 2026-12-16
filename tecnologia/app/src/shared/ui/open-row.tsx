import { Feather } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';
import { fonts, makeStyles, useTheme } from './theme';

// A row of «App y cuenta» that opens another screen: its name, a line under it and the chevron.
export function OpenRow({ title, line, onPress }: { title: string; line: string; onPress: () => void }) {
  const styles = useStyles();
  const { colors } = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={title} accessibilityHint={line} onPress={onPress} style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <View style={styles.flex}>
        <Text style={styles.name}>{title}</Text>
        <Text style={styles.line}>{line}</Text>
      </View>
      <Feather name="chevron-right" size={20} color={colors.onSurfaceVariant} />
    </Pressable>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  flex: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 56, paddingVertical: 8, borderTopWidth: 1, borderTopColor: colors.outlineVariant },
  pressed: { backgroundColor: colors.soft },
  name: { fontFamily: fonts.bodySemi, fontSize: 15, lineHeight: 21, color: colors.onSurface },
  line: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18, color: colors.onSurfaceVariant },
}));
