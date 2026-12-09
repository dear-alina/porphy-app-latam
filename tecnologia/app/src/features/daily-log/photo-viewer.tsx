import { Feather } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useRef, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { LesionLog, PhotoView } from './use-log-screen';

// The photo viewer (LOG-V2 pnPhotoViewer, D207): dark, over the whole screen; the photo with the one before it
// beside it to compare; swipe or the arrows to move; delete with «Deshacer». No sharing, no gallery (RF-22).
function Photo({ photo, style }: { photo: PhotoView; style: object }) {
  if (!photo.uri) {
    return (
      <View style={[style, styles.missing]}>
        <Feather name={photo.loading ? 'download-cloud' : 'smartphone'} size={28} color="#bbb" />
        <Text style={styles.missingText}>{photo.loading ? 'Cargando foto' : 'Foto en otro celular'}</Text>
      </View>
    );
  }
  return <Image source={{ uri: photo.uri }} accessibilityLabel={`Foto del ${photo.dateText}`} contentFit="contain" style={style} />;
}

export function PhotoViewer({ lesions }: { lesions: LesionLog }) {
  const viewer = lesions.viewer;
  const [confirming, setConfirming] = useState(false);
  const startX = useRef<number | null>(null);
  if (!viewer) return null;
  const { photos, index } = viewer;
  const photo = photos[index];
  const before = index > 0 ? photos[index - 1] : null;
  const go = (to: number) => {
    setConfirming(false);
    if (to >= 0 && to < photos.length) lesions.moveViewer(to);
  };

  return (
    <Modal visible animationType="fade" onRequestClose={lesions.closeViewer} statusBarTranslucent>
      <SafeAreaView style={styles.screen}>
        <View style={styles.top}>
          <Pressable accessibilityRole="button" onPress={lesions.closeViewer} style={styles.pill}>
            <Text style={styles.pillText}>Cerrar</Text>
          </Pressable>
          <Text style={styles.count}>
            {index + 1} de {photos.length}
          </Text>
        </View>

        <View
          style={styles.stage}
          onTouchStart={(e) => (startX.current = e.nativeEvent.pageX)}
          onTouchEnd={(e) => {
            if (startX.current === null) return;
            const dx = e.nativeEvent.pageX - startX.current;
            startX.current = null;
            if (dx > 50) go(index - 1);
            else if (dx < -50) go(index + 1);
          }}
        >
          {before ? (
            <View style={styles.pair}>
              <View style={styles.half}>
                <Photo photo={before} style={styles.image} />
                <Text style={styles.caption}>{before.dateText} · antes</Text>
              </View>
              <View style={styles.half}>
                <Photo photo={photo} style={[styles.image, styles.chosen]} />
                <Text style={styles.caption}>{photo.dateText} · esta</Text>
              </View>
            </View>
          ) : (
            <View style={styles.single}>
              <Photo photo={photo} style={styles.image} />
              <Text style={styles.caption}>{photo.dateText}</Text>
            </View>
          )}
        </View>

        <Text style={styles.place}>
          {viewer.place} · {viewer.dayOf(photo.date)}
        </Text>
        <View style={styles.nav}>
          <Pressable accessibilityRole="button" accessibilityLabel="Foto anterior" accessibilityState={{ disabled: index === 0 }} disabled={index === 0} onPress={() => go(index - 1)} style={[styles.arrow, index === 0 && styles.off]}>
            <Feather name="chevron-left" size={24} color="#fff" />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Foto siguiente"
            accessibilityState={{ disabled: index === photos.length - 1 }}
            disabled={index === photos.length - 1}
            onPress={() => go(index + 1)}
            style={[styles.arrow, index === photos.length - 1 && styles.off]}
          >
            <Feather name="chevron-right" size={24} color="#fff" />
          </Pressable>
        </View>

        {confirming ? (
          <View style={styles.confirm}>
            <Text style={styles.confirmText}>¿Borrar esta foto?</Text>
            <View style={styles.confirmRow}>
              <Pressable accessibilityRole="button" onPress={() => setConfirming(false)} style={styles.pill}>
                <Text style={styles.pillText}>Dejarla</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={() => {
                  setConfirming(false);
                  lesions.deletePhoto();
                }}
                style={[styles.pill, styles.delete]}
              >
                <Text style={styles.pillText}>Borrar</Text>
              </Pressable>
            </View>
          </View>
        ) : (
          <Pressable accessibilityRole="button" onPress={() => setConfirming(true)} style={styles.deleteLink}>
            <Text style={styles.deleteText}>Borrar esta foto</Text>
          </Pressable>
        )}
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#0E0B1F', paddingHorizontal: 16, paddingBottom: 16 },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 8 },
  pill: { minHeight: 48, paddingHorizontal: 16, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.12)', justifyContent: 'center' },
  pillText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  count: { color: '#ddd', fontSize: 14, fontWeight: '600' },
  stage: { flex: 1, justifyContent: 'center' },
  pair: { flexDirection: 'row', gap: 8 },
  half: { flex: 1, gap: 6 },
  single: { gap: 6 },
  image: { width: '100%', aspectRatio: 3 / 4, borderRadius: 12, backgroundColor: '#1d1933' },
  chosen: { borderWidth: 2, borderColor: '#FFC905' },
  caption: { color: '#ddd', fontSize: 13, textAlign: 'center' },
  missing: { alignItems: 'center', justifyContent: 'center', gap: 8 },
  missingText: { color: '#bbb', fontSize: 13 },
  place: { color: '#fff', fontSize: 15, fontWeight: '600', textAlign: 'center', marginTop: 8 },
  nav: { flexDirection: 'row', justifyContent: 'center', gap: 32, marginVertical: 8 },
  arrow: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  off: { opacity: 0.3 },
  confirm: { alignItems: 'center', gap: 10 },
  confirmText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  confirmRow: { flexDirection: 'row', gap: 12 },
  delete: { backgroundColor: '#9C172D' },
  deleteLink: { minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  deleteText: { color: '#FF9DAE', fontSize: 14, fontWeight: '600' },
});
