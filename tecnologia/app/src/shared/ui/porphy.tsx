import { Image } from 'expo-image';
import { StyleSheet } from 'react-native';

// Porphy, the mascot, in place of a logo (decision of 03-12-2026). SVGs from the prototype
// (porphyria-navigator-vista-staging/assets/porphy-svg), shown with expo-image.
const SOURCES = {
  hug: { source: require('../../../assets/porphy/porphy-hug-joy.svg'), ratio: 1029.2 / 1777.7 },
  point: { source: require('../../../assets/porphy/porphy-point-happy.svg'), ratio: 1297.1 / 1668.4 },
  party: { source: require('../../../assets/porphy/porphy-party.svg'), ratio: 1763.4 / 1664.9 },
};

export function Porphy({ pose = 'hug', height = 120 }: { pose?: keyof typeof SOURCES; height?: number }) {
  const { source, ratio } = SOURCES[pose];
  return <Image source={source} accessibilityIgnoresInvertColors accessible={false} contentFit="contain" style={[styles.image, { height, width: height * ratio }]} />;
}

const styles = StyleSheet.create({ image: { alignSelf: 'center' } });
