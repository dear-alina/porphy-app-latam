import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, View } from 'react-native';
import { fonts } from './theme';

const PORPHY = require('../../../assets/widget/porphy-point-happy.png');
const PORPHY_MIRROR = require('../../../assets/widget/porphy-point-happy-mirror.png');
const INK = '#221B47';
const UNIT = '#6B5A2A';

// The log widget as it looks on the home screen (canvas C2), drawn inside the app to invite the person to place it
// (decision 21): the cream card, the count, the yellow wave and Porphy. It is always cream, as on the home screen.
// `size`: the small 2×2 square or the wide 4×2, by its width.
export function WidgetPreview({ count, done, wide, width }: { count: number; done: boolean; wide?: boolean; width: number }) {
  const height = wide ? Math.round(width * (158 / 338)) : width;
  const s = width / (wide ? 338 : 160);
  const status = done ? '✓ Registrado hoy' : '○ Registrar hoy';
  return (
    <View
      accessible
      accessibilityLabel={`Widget de Porphy: ${count} ${count === 1 ? 'día registrado' : 'días registrados'}, ${done ? 'registrado hoy' : 'registrar hoy'}`}
      style={[styles.card, { width, height, borderRadius: 22 * s }]}>
      <LinearGradient colors={['#FFFDF7', '#FFF6E6']} style={StyleSheet.absoluteFill} />
      <View style={[styles.band, { height: height * 0.62, bottom: -height * 0.38, borderTopLeftRadius: width, borderTopRightRadius: width }]}>
        <LinearGradient colors={['#FFC905', '#FFA505']} style={StyleSheet.absoluteFill} />
      </View>
      <Image
        source={wide ? PORPHY : PORPHY_MIRROR}
        contentFit="contain"
        style={wide ? { position: 'absolute', left: 16 * s, bottom: 16 * s, height: 130 * s, width: 101 * s } : { position: 'absolute', right: 13 * s, bottom: 30 * s, height: 80 * s, width: 62 * s }}
      />
      <View style={wide ? { position: 'absolute', left: '47%', right: 16 * s, top: 0, bottom: 34 * s, justifyContent: 'center', gap: 4 * s } : { position: 'absolute', left: 16 * s, top: 15 * s, maxWidth: 74 * s, gap: 4 * s }}>
        <Text style={[styles.count, { fontSize: (wide ? 60 : 54) * s, lineHeight: (wide ? 62 : 56) * s }]}>{count}</Text>
        <Text style={[styles.unit, { fontSize: (wide ? 13 : 12) * s, lineHeight: (wide ? 16 : 15) * s }]}>{count === 1 ? 'día registrado' : 'días registrados'}</Text>
      </View>
      <Text style={[styles.status, { position: 'absolute', left: wide ? '47%' : 16 * s, bottom: (wide ? 17 : 12) * s, fontSize: (wide ? 12.5 : 11.5) * s }]}>{status}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { overflow: 'hidden', borderWidth: 1, borderColor: '#E8D9AE' },
  band: { position: 'absolute', left: '-18%', right: '-18%', overflow: 'hidden', transform: [{ rotate: '-1.6deg' }] },
  count: { fontFamily: fonts.bodyBold, color: INK, letterSpacing: -1 },
  unit: { fontFamily: fonts.bodyBold, color: UNIT },
  status: { fontFamily: fonts.bodyBold, color: INK },
});
