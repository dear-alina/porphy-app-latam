import { Feather } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { StyleSheet, Text, View, type ColorValue } from 'react-native';
import { colors, fonts, type } from '@/shared/ui/theme';

type IconName = keyof typeof Feather.glyphMap;

// The prototype's .tab-bar: a white bar with a top line, 22 px icons and the label in the caption role.
// The active tab is violet, its label bold and a short bar marks it, so it never depends on color alone.
function tab(title: string, icon: IconName) {
  return {
    title,
    tabBarIcon: ({ focused }: { focused: boolean }) => (
      <View style={styles.icon}>
        <View style={[styles.mark, focused && styles.markOn]} />
        <Feather name={icon} size={22} color={focused ? colors.link : colors.muted} />
      </View>
    ),
    tabBarLabel: ({ color, focused }: { color: ColorValue; focused: boolean }) => (
      <Text style={[styles.label, { color }, focused && styles.labelOn]}>{title}</Text>
    ),
  };
}

// Route only: the four tabs. The light opens above them, from the root Stack, with «Volver».
export default function AppTabs() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.link,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: styles.bar,
        tabBarItemStyle: styles.item,
      }}
    >
      <Tabs.Screen name="home" options={tab('Inicio', 'home')} />
      <Tabs.Screen name="log" options={tab('Registro', 'bar-chart-2')} />
      <Tabs.Screen name="care" options={tab('Cuidados', 'heart')} />
      <Tabs.Screen name="profile" options={tab('Perfil', 'user')} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  bar: { backgroundColor: colors.surface, borderTopColor: colors.line, borderTopWidth: 1 },
  item: { minHeight: 48 },
  icon: { alignItems: 'center', gap: 3 },
  mark: { width: 20, height: 3, borderRadius: 2 },
  markOn: { backgroundColor: colors.link },
  label: { ...type.caption, letterSpacing: 0.24 },
  labelOn: { fontFamily: fonts.bodyBold },
});
