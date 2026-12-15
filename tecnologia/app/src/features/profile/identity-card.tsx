import { Text, View } from 'react-native';
import { Button } from '@/shared/ui/form';
import { fonts, makeStyles, radii } from '@/shared/ui/theme';

// «Sobre mí» folded into an identity card, always open (decision 18 of v1-resto-de-pantallas): the initials in a
// circle (the app asks for no photo), the whole name in bold and «30 años · Femenino · Lima, Lima», with «Editar».
export function IdentityCard({ initials, name, line, locked, onEdit }: { initials: string; name: string; line: string; locked: boolean; onEdit: () => void }) {
  const styles = useStyles();
  return (
    <View style={styles.card} accessibilityLabel="Sobre mí">
      <View style={styles.avatar} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
        <Text style={styles.initials}>{initials}</Text>
      </View>
      <View accessible accessibilityLabel={`Sobre mí. ${name}. ${line}`} style={styles.text}>
        <Text style={styles.name}>{name}</Text>
        <Text style={styles.line}>{line}</Text>
      </View>
      <Button
        kind="text"
        edge="end"
        title="Editar"
        accessibilityLabel="Editar Sobre mí"
        accessibilityHint={locked ? 'Primero guarda o cancela el otro panel.' : undefined}
        disabled={locked}
        onPress={onEdit}
      />
    </View>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    borderRadius: radii.card,
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: colors.surface,
  },
  avatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: colors.lavender, alignItems: 'center', justifyContent: 'center' },
  initials: { fontFamily: fonts.displayBold, fontSize: 18, color: colors.primary },
  text: { flex: 1, gap: 2 },
  name: { fontFamily: fonts.bodyBold, fontSize: 17, lineHeight: 23, color: colors.onSurface },
  line: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18, color: colors.onSurfaceVariant },
}));
