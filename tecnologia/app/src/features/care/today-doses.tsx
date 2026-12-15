import { View } from 'react-native';
import { SectionLabel } from '@/shared/ui/blocks';
import { makeStyles, radii } from '@/shared/ui/theme';
import { DoseQuestionRow, FreeDoseRow } from './dose-rows';
import { useDayDoses } from './use-day-doses';

// «Tratamientos de hoy» in the log (spec daily-log, «Tomas de hoy en el registro»): the doses of the chosen day,
// the same ones as in «Cuidados». The route hands it to the log. Without active treatments there is nothing here.
export function TodayDoses({ date }: { date: string }) {
  const styles = useStyles();
  const { isToday, questions, free } = useDayDoses(date);
  if (questions.length === 0 && free.length === 0) return null;
  return (
    <View style={styles.block}>
      <SectionLabel>{isToday ? 'Tratamientos de hoy' : 'Tratamientos de ese día'}</SectionLabel>
      <View style={styles.card}>
        {questions.map((q) => (
          <DoseQuestionRow key={q.key} dose={q} named />
        ))}
        {free.map((f) => (
          <FreeDoseRow key={f.key} dose={f} named />
        ))}
      </View>
    </View>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  block: { gap: 8, marginTop: 8 },
  card: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: radii.card, padding: 16, gap: 16 },
}));
