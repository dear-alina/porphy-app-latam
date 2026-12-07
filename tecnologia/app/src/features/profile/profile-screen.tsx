import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, radii, sizes, type } from '@/shared/ui/theme';
import { useProfileScreen } from './use-profile-screen';

export function ProfileScreen() {
  const vm = useProfileScreen();
  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text accessibilityRole="header" style={type.screenTitle}>
          Perfil
        </Text>
        <View style={styles.card}>
          {vm.name && <Text style={type.question}>{vm.name}</Text>}
          {vm.type && <Text style={[type.hint, styles.type]}>{vm.type}</Text>}
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: vm.signingOut }}
          disabled={vm.signingOut}
          onPress={vm.signOut}
          style={({ pressed }) => [styles.signOut, pressed && styles.pressed]}
        >
          <Text style={[type.button, styles.signOutText]}>Cerrar sesión</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surface },
  content: { padding: sizes.screenPadding, paddingTop: 12, gap: 16 },
  card: { borderWidth: 1, borderColor: colors.line, borderRadius: radii.card, padding: 16, gap: 4 },
  type: { color: colors.text2 },
  signOut: {
    minHeight: sizes.button,
    borderRadius: radii.control,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  pressed: { backgroundColor: colors.soft },
  signOutText: { color: colors.primary },
});
