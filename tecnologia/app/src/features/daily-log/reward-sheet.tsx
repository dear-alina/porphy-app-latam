import { Feather } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';
import { BottomSheet, SheetButton } from '@/shared/ui/bottom-sheet';
import { Porphy } from '@/shared/ui/porphy';
import { fonts, makeStyles, radii, useTheme } from '@/shared/ui/theme';
import { MILESTONES, type Reward } from './use-log-screen';

// After saving a day for the first time (LOG-V2 openReward and openHospitalSaved): the days logged, the badge
// reached or the next one; with ER or hospital, «Guardado. Cuídate hoy.» and the row of the ER card, which
// opens it (G6).
// `firstDay`: what the route adds when the first day is saved (the widget's invitation, spec log-widget).
export function RewardSheet({ reward, onClose, onCard, firstDay }: { reward: Reward | null; onClose: () => void; onCard: () => void; firstDay?: ReactNode }) {
  const styles = useStyles();
  const { colors, type } = useTheme();
  if (!reward) return <BottomSheet visible={false} onClose={onClose}>{null}</BottomSheet>;
  const done = <SheetButton title="Listo" onPress={onClose} />;
  const days = `${reward.after} ${reward.after === 1 ? 'día registrado' : 'días registrados'}`;

  if (reward.hospital) {
    return (
      <BottomSheet visible onClose={onClose} footer={done}>
        <Porphy height={120} />
        <Text accessibilityRole="header" style={styles.title}>
          Guardado. Cuídate hoy.
        </Text>
        <Text style={styles.sub}>{days}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Tarjeta de urgencias, para quien te atienda" onPress={onCard} style={styles.er}>
          <View style={styles.erIcon}>
            <Feather name="file" size={18} color={colors.crimson} />
          </View>
          <View style={styles.erText}>
            <Text style={styles.erTitle}>Tarjeta de urgencias</Text>
            <Text style={type.hint}>Para quien te atienda</Text>
          </View>
          <Feather name="chevron-right" size={18} color={colors.crimson} />
        </Pressable>
      </BottomSheet>
    );
  }

  if (reward.badge) {
    return (
      <BottomSheet visible onClose={onClose} footer={done}>
        <View style={styles.badgeArt}>
          <View style={[styles.badge, reward.badge === 365 && styles.badgeGold]}>
            <Text style={[styles.badgeText, reward.badge === 365 && styles.badgeTextGold]}>{reward.badge}</Text>
          </View>
          <View style={styles.party}>
            <Porphy pose="party" height={84} />
          </View>
        </View>
        <Text accessibilityRole="header" style={styles.title}>
          {days}
        </Text>
        <Text style={styles.sub}>Llegó tu insignia de {reward.badge} días.</Text>
        <View style={styles.milestones}>
          {MILESTONES.map((m) => (
            <Text key={m} accessibilityLabel={`${m} días${reward.after >= m ? ', conseguida' : ''}`} style={[styles.ms, reward.after >= m && styles.msGot]}>
              {m}
            </Text>
          ))}
        </View>
      </BottomSheet>
    );
  }

  return (
    <BottomSheet visible onClose={onClose} footer={done}>
      <Porphy height={140} />
      <View accessible accessibilityLabel={days} style={styles.countBox}>
        <Text style={styles.count}>{reward.after}</Text>
        <Text style={type.hint}>{reward.after === 1 ? 'día registrado' : 'días registrados'}</Text>
      </View>
      <Text accessibilityRole="header" style={styles.title}>
        {reward.when === 'hoy' ? 'Guardado por hoy' : `Guardado el ${reward.when}`}
      </Text>
      {reward.next !== null && <Text style={styles.sub}>Próxima insignia a los {reward.next} días</Text>}
      {reward.after === 1 && firstDay}
    </BottomSheet>
  );
}

const useStyles = makeStyles(({ colors, type }) => ({
  title: { fontFamily: fonts.display, fontSize: 20, lineHeight: 25, color: colors.title, textAlign: 'center', marginTop: 8 },
  sub: { ...type.hint, textAlign: 'center' },
  countBox: { alignItems: 'center' },
  count: { fontFamily: fonts.displayBold, fontSize: 44, lineHeight: 50, color: colors.title },
  er: { flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1, borderColor: colors.line, borderRadius: radii.control, padding: 12, marginTop: 8 },
  erIcon: { width: 36, height: 36, borderRadius: 10, backgroundColor: colors.dangerSoft, alignItems: 'center', justifyContent: 'center' },
  erText: { flex: 1 },
  erTitle: { fontFamily: fonts.bodyBold, fontSize: 14, lineHeight: 19, color: colors.title },
  badgeArt: { height: 150, alignItems: 'center', justifyContent: 'center' },
  badge: { width: 100, height: 100, borderRadius: 50, borderWidth: 4, borderColor: '#FFE08A', backgroundColor: '#FFB805', alignItems: 'center', justifyContent: 'center' },
  badgeGold: { backgroundColor: colors.primary },
  badgeText: { fontFamily: fonts.displayBold, fontSize: 36, lineHeight: 42, color: colors.title },
  badgeTextGold: { color: '#FFC905' },
  party: { position: 'absolute', top: 0, right: 40 },
  milestones: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginTop: 4 },
  ms: { ...type.caption, minWidth: 40, textAlign: 'center', paddingVertical: 4, borderRadius: radii.pill, backgroundColor: colors.soft, overflow: 'hidden' },
  msGot: { backgroundColor: colors.primary, color: colors.onPrimary },
}));
