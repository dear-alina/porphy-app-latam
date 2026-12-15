import { Image } from 'expo-image';
import { StyleSheet } from 'react-native';

// Porphy, the mascot, in place of a logo (decision of 03-12-2026). SVGs from the prototype
// (porphyria-navigator-vista-staging/assets/porphy-svg), shown with expo-image.
const SOURCES = {
  hug: { source: require('../../../assets/porphy/porphy-hug-joy.svg'), ratio: 1029.2 / 1777.7 },
  point: { source: require('../../../assets/porphy/porphy-point-happy.svg'), ratio: 1297.1 / 1668.4 },
  curious: { source: require('../../../assets/porphy/porphy-point-curious.svg'), ratio: 1224.5 / 1668.4 },
  party: { source: require('../../../assets/porphy/porphy-party.svg'), ratio: 1763.4 / 1664.9 },
};

// `width`: sized by its width instead, so it keeps its column whatever the pose.
export function Porphy({ pose = 'hug', height = 120, width }: { pose?: keyof typeof SOURCES; height?: number; width?: number }) {
  const { source, ratio } = SOURCES[pose];
  const size = width ? { width, height: width / ratio } : { height, width: height * ratio };
  return <Image source={source} accessibilityIgnoresInvertColors accessible={false} contentFit="contain" style={[styles.image, size]} />;
}

const styles = StyleSheet.create({ image: { alignSelf: 'center' } });
