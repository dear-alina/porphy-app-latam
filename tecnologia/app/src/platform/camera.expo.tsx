import { Feather } from '@expo/vector-icons';
import { Camera as ExpoCamera, CameraView, type CameraType } from 'expo-camera';
import { Directory, File, Paths } from 'expo-file-system';
import { useRef, useState, type ComponentRef } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { Camera, CaptureViewProps } from './camera';

// The photos live in the app's documents folder (Paths.document/photos): never the gallery, never the cloud
// (RF-22). Without media-library permissions nothing can reach the gallery.
const folder = () => new Directory(Paths.document, 'photos');
const fileOf = (id: string) => new File(folder(), `${id}.jpg`);

function CaptureView({ visible, onPhoto, onClose }: CaptureViewProps) {
  const camera = useRef<ComponentRef<typeof CameraView>>(null);
  const [facing, setFacing] = useState<CameraType>('back');
  const [busy, setBusy] = useState(false);

  const take = async () => {
    if (!camera.current || busy) return;
    setBusy(true);
    try {
      const photo = await camera.current.takePictureAsync({ quality: 0.7 });
      if (photo?.uri) onPhoto(photo.uri);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <View style={styles.screen}>
        {visible && <CameraView ref={camera} style={StyleSheet.absoluteFill} facing={facing} mode="picture" />}
        <SafeAreaView style={styles.overlay}>
          <View style={styles.top}>
            <Pressable accessibilityRole="button" onPress={onClose} style={styles.pill}>
              <Text style={styles.pillText}>Cerrar</Text>
            </Pressable>
          </View>
          <View style={styles.bottom}>
            <View style={styles.side} />
            <Pressable accessibilityRole="button" accessibilityLabel="Tomar foto" accessibilityState={{ busy }} onPress={take} style={styles.shutter}>
              <View style={styles.shutterInner} />
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel="Cambiar de cámara" onPress={() => setFacing(facing === 'back' ? 'front' : 'back')} style={styles.side}>
              <Feather name="refresh-cw" size={22} color="#fff" />
            </Pressable>
          </View>
        </SafeAreaView>
      </View>
    </Modal>
  );
}

export function createExpoCamera(): Camera {
  return {
    async requestPermission() {
      const answer = await ExpoCamera.requestCameraPermissionsAsync();
      return answer.granted ? 'granted' : 'denied';
    },
    CaptureView,
    files: {
      async save(tempUri) {
        folder().create({ intermediates: true, idempotent: true });
        const id = `photo-${Date.now()}-${Math.round(Math.random() * 1e6)}`;
        const temp = new File(tempUri);
        await temp.copy(fileOf(id));
        if (temp.exists) temp.delete();
        return id;
      },
      uriOf(id) {
        const file = fileOf(id);
        return file.exists ? file.uri : null;
      },
      remove(id) {
        const file = fileOf(id);
        if (file.exists) file.delete();
      },
      async bytesOf(id) {
        const file = fileOf(id);
        return file.exists ? file.bytes() : null;
      },
      async put(id, bytes) {
        folder().create({ intermediates: true, idempotent: true });
        const file = fileOf(id);
        if (!file.exists) file.create();
        await file.write(bytes);
      },
    },
  };
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#000' },
  overlay: { flex: 1, justifyContent: 'space-between' },
  top: { flexDirection: 'row', padding: 16 },
  pill: { minHeight: 44, paddingHorizontal: 16, borderRadius: 22, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center' },
  pillText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  bottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', paddingBottom: 32 },
  side: { width: 56, height: 56, alignItems: 'center', justifyContent: 'center' },
  shutter: { width: 76, height: 76, borderRadius: 38, borderWidth: 4, borderColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  shutterInner: { width: 60, height: 60, borderRadius: 30, backgroundColor: '#fff' },
});
