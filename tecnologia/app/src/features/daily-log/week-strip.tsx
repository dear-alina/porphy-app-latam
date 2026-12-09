import { Feather } from '@expo/vector-icons';
import { useRef, useState } from 'react';
import { FlatList, Pressable, Text, View, useWindowDimensions, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { fonts, makeStyles, sizes, useTheme } from '@/shared/ui/theme';
import { DayCircle } from './day-circle';
import { WEEK_PAGES, daysOfPage, pageOf, type DaySummary, type LocalDate } from './use-log-screen';

const ARROW = 16; // narrow, as the prototype; its hitSlop makes the touch area 48 dp
const SIDE = 6; // the strip reaches 6 px into the screen's padding on each side
const HIT = { top: 4, bottom: 4, left: 16, right: 16 };
const PAGES = Array.from({ length: WEEK_PAGES }, (_, i) => i);

// The prototype's week strip: 53 pages of seven days, the last one ending today, swiped with the finger or
// moved with the arrows. Choosing a day on another page (the month, «Volver a hoy») brings its page.
export function WeekStrip({
  today,
  selected,
  summaryOf,
  onSelect,
}: {
  today: LocalDate;
  selected: LocalDate;
  summaryOf: (date: LocalDate) => DaySummary;
  onSelect: (date: LocalDate) => void;
}) {
  const styles = useStyles();
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const pageWidth = Math.max(1, width - sizes.screenPadding * 2 + SIDE * 2 - ARROW * 2);
  const list = useRef<FlatList<number>>(null);
  // The page of the chosen day. When the choice moves to another page (the month, «Volver a hoy») the list
  // opens again on it; swiping and the arrows only move `page`, so a swipe is never fought.
  const target = pageOf(selected, today);
  const [shown, setShown] = useState({ target, page: target });
  const page = shown.target === target ? shown.page : target;
  const setPage = (p: number) => setShown({ target, page: p });

  const go = (next: number) => {
    const to = Math.max(0, Math.min(WEEK_PAGES - 1, next));
    setPage(to);
    list.current?.scrollToIndex({ index: to, animated: true });
  };

  const onScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => setPage(Math.round(e.nativeEvent.contentOffset.x / pageWidth));

  return (
    <View style={styles.week}>
      <Pressable accessibilityRole="button" accessibilityLabel="Semana anterior" accessibilityState={{ disabled: page <= 0 }} disabled={page <= 0} onPress={() => go(page - 1)} hitSlop={HIT} style={[styles.arrow, page <= 0 && styles.arrowOff]}>
        <Feather name="chevron-left" size={14} color={colors.primary} />
      </Pressable>
      <FlatList
        key={`${today}:${target}`}
        ref={list}
        data={PAGES}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(p) => String(p)}
        getItemLayout={(_, index) => ({ length: pageWidth, offset: pageWidth * index, index })}
        initialScrollIndex={target}
        initialNumToRender={1}
        windowSize={3}
        onMomentumScrollEnd={onScrollEnd}
        style={{ width: pageWidth }}
        renderItem={({ item: p }) => (
          <View style={[styles.page, { width: pageWidth }]}>
            {daysOfPage(p, today).map(({ date, day, initial, today: isToday }) => {
              const s = summaryOf(date);
              const on = date === selected;
              return (
                <Pressable
                  key={date}
                  accessibilityRole="button"
                  accessibilityLabel={s.spoken}
                  accessibilityState={{ selected: on }}
                  onPress={() => onSelect(date)}
                  style={styles.day}
                >
                  <Text style={styles.dow}>{initial}</Text>
                  <DayCircle day={day} level={s.level} er={s.er} hospital={s.hospital} selected={on} bold={isToday} />
                </Pressable>
              );
            })}
          </View>
        )}
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Semana siguiente"
        accessibilityState={{ disabled: page >= WEEK_PAGES - 1 }}
        disabled={page >= WEEK_PAGES - 1}
        onPress={() => go(page + 1)}
        hitSlop={HIT}
        style={[styles.arrow, page >= WEEK_PAGES - 1 && styles.arrowOff]}
      >
        <Feather name="chevron-right" size={14} color={colors.primary} />
      </Pressable>
    </View>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  // The prototype's .week, .wk-page, .wd and .wk-arrow (L11446).
  week: { flexDirection: 'row', alignItems: 'center', marginHorizontal: -SIDE, marginTop: 2 },
  arrow: { width: ARROW, height: 48, alignItems: 'center', justifyContent: 'center', marginTop: 12 },
  arrowOff: { opacity: 0.25 },
  page: { flexDirection: 'row', gap: 2, paddingTop: 2, paddingHorizontal: 4, paddingBottom: 4 },
  day: { flex: 1, alignItems: 'center', gap: 5, paddingTop: 6, paddingBottom: 8, minHeight: 48 },
  dow: { fontFamily: fonts.bodySemi, fontSize: 12, lineHeight: 16, color: colors.muted },
}));
