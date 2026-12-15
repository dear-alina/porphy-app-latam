import { useRouter } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GroupCard, InfoBox } from '@/shared/ui/blocks';
import { ScreenNav } from '@/shared/ui/screen-nav';
import { fonts, makeStyles, sizes, useTheme } from '@/shared/ui/theme';
import { useNotices } from './use-notices';

// «Lo programado»: the next seven days, by day and hour, each with its kind and never with a name.
export function ScheduledScreen() {
  const styles = useStyles();
  const { type } = useTheme();
  const { days } = useNotices();
  const router = useRouter();
  return (
    <SafeAreaView style={styles.safe}>
      <ScreenNav title="Lo programado" onBack={() => (router.canGoBack() ? router.back() : router.replace('/notifications'))} />
      <ScrollView contentContainerStyle={styles.content}>
        {days.length === 0 && <InfoBox>No hay avisos en los próximos 7 días.</InfoBox>}
        {days.map((day) => (
          <View key={day.date} style={styles.day}>
            <Text accessibilityRole="header" style={type.question}>
              {day.title}
            </Text>
            <GroupCard>
              {day.items.map((n) => (
                <View key={n.id} accessible accessibilityLabel={`${day.title}, ${n.time}: ${n.label}`} style={styles.item}>
                  <Text style={styles.time}>{n.time}</Text>
                  <Text style={styles.label}>{n.label}</Text>
                </View>
              ))}
            </GroupCard>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  safe: { flex: 1, backgroundColor: colors.surface },
  content: { padding: sizes.screenPadding, gap: 16 },
  day: { gap: 8 },
  item: { minHeight: sizes.touch, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16 },
  time: { minWidth: 48, fontFamily: fonts.bodySemi, fontSize: 14, lineHeight: 19, color: colors.link },
  label: { flex: 1, fontFamily: fonts.body, fontSize: 14, lineHeight: 19, color: colors.text },
}));
