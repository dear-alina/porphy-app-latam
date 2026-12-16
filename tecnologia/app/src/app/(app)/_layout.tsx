import { Image } from 'expo-image';
import { Tabs } from 'expo-router';
import { useThisPhone } from '@/features/profile';
import { Text, View } from 'react-native';
import { fonts, makeStyles, useTheme } from '@/shared/ui/theme';

// The prototype's four tab icons (its `.tab-bar`): a house, three bars, a stethoscope and a person, 22 px with a 2
// stroke, drawn in black and tinted (decision 21; there is no react-native-svg).
const ICONS = {
  home: require('../../../assets/tabs/home.svg'),
  log: require('../../../assets/tabs/log.svg'),
  care: require('../../../assets/tabs/care.svg'),
  profile: require('../../../assets/tabs/profile.svg'),
};
type IconName = keyof typeof ICONS;

function TabIcon({ icon, focused }: { icon: IconName; focused: boolean }) {
  const styles = useStyles();
  const { colors } = useTheme();
  return (
    <View style={[styles.pill, focused && styles.pillOn]}>
      <Image testID={`tab-icon-${icon}`} source={ICONS[icon]} tintColor={focused ? colors.onSecondaryContainer : colors.onSurfaceVariant} style={styles.icon} accessibilityElementsHidden importantForAccessibility="no" />
    </View>
  );
}

function TabLabel({ title, focused }: { title: string; focused: boolean }) {
  const styles = useStyles();
  return <Text style={[styles.label, focused && styles.labelOn]}>{title}</Text>;
}

// Material 3 navigation bar: each tab with its icon and its name, and the active one with a pill behind
// the icon and its name in bold, so it never depends on color alone.
function tab(title: string, icon: IconName) {
  return {
    title,
    tabBarIcon: ({ focused }: { focused: boolean }) => <TabIcon icon={icon} focused={focused} />,
    tabBarLabel: ({ focused }: { focused: boolean }) => <TabLabel title={title} focused={focused} />,
  };
}

// Route only: the four tabs. The light opens above them, from the root Stack, with «Volver».
export default function AppTabs() {
  useThisPhone();
  const styles = useStyles();
  const { colors } = useTheme();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.onSurface,
        tabBarInactiveTintColor: colors.onSurfaceVariant,
        tabBarStyle: styles.bar,
        tabBarItemStyle: styles.item,
        tabBarLabelPosition: 'below-icon', // also on a wide screen
        sceneStyle: { backgroundColor: colors.surface },
      }}
    >
      <Tabs.Screen name="home" options={tab('Inicio', 'home')} />
      <Tabs.Screen name="log" options={tab('Registro', 'log')} />
      <Tabs.Screen name="care" options={tab('Cuidados', 'care')} />
      <Tabs.Screen name="profile" options={tab('Perfil', 'profile')} />
    </Tabs>
  );
}

const useStyles = makeStyles(({ colors, type }) => ({
  // No fixed height: the navigator adds the phone's bottom inset to it.
  // 6 above the pill, as much air as under the labels (the phone's own bottom inset aside).
  bar: { backgroundColor: colors.surfaceContainer, borderTopWidth: 0, paddingTop: 6, minHeight: 74 },
  item: { minHeight: 48 },
  pill: { width: 64, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  pillOn: { backgroundColor: colors.secondaryContainer },
  icon: { width: 22, height: 22 },
  label: { ...type.caption, color: colors.onSurfaceVariant, letterSpacing: 0.24, marginTop: 4 },
  labelOn: { fontFamily: fonts.bodyBold, color: colors.onSurface },
}));
