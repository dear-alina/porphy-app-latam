import { Image } from 'expo-image';
import { Pressable, Text } from 'react-native';
import { fonts, makeStyles, radii, sizes } from './theme';

const GOOGLE_G = require('../../../assets/google-g.svg');

// «Continuar con Google» as the prototype draws it: white, a light border and Google's own «G».
export function GoogleButton({ title, disabled, onPress }: { title: string; disabled?: boolean; onPress: () => void }) {
  const styles = useStyles();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && styles.pressed, disabled && styles.disabled]}>
      <Image source={GOOGLE_G} style={styles.g} accessible={false} />
      <Text style={styles.text}>{title}</Text>
    </Pressable>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  button: {
    minHeight: sizes.button,
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: radii.control,
    borderWidth: 1.5,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  g: { width: 16, height: 16 },
  text: { fontFamily: fonts.bodySemi, fontSize: 14, color: colors.text },
  pressed: { transform: [{ scale: 0.98 }] },
  disabled: { opacity: 0.4 },
}));
