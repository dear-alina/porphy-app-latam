import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import type { Camera, CameraPermission, CaptureViewProps } from './camera';

export type MemoryCamera = Camera & {
  setPermission(permission: CameraPermission): void;
  readonly stored: ReadonlySet<string>; // the ids of the photos kept
  readonly contents: ReadonlyMap<string, Uint8Array>; // the bytes of each photo
  wipe(): void; // deletes every photo, as deleting the photos folder does
};

// Test and demo double: «Tomar foto» gives a made-up file at once; the photos live in memory.
export function createMemoryCamera(opts: { permission?: CameraPermission } = {}): MemoryCamera {
  let permission = opts.permission ?? 'granted';
  let shots = 0;
  let saved = 0;
  const stored = new Set<string>();
  const contents = new Map<string, Uint8Array>();
  // Every synthetic photo has its own bytes, to check what is encrypted and brought back.
  const fakeBytes = (id: string) => Uint8Array.from(`foto sintética ${id}`, (c) => c.charCodeAt(0) % 256);

  function CaptureView({ visible, onPhoto, onClose }: CaptureViewProps) {
    return (
      <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
        <View style={styles.screen}>
          <Text style={styles.text}>Cámara de prueba</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Tomar foto" onPress={() => onPhoto(`memory://shot-${(shots += 1)}`)} style={styles.button}>
            <Text style={styles.text}>Tomar foto</Text>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={onClose} style={styles.button}>
            <Text style={styles.text}>Cerrar</Text>
          </Pressable>
        </View>
      </Modal>
    );
  }

  return {
    setPermission: (next) => (permission = next),
    wipe: () => {
      stored.clear();
      contents.clear();
    },
    contents,
    get stored() {
      return stored;
    },
    requestPermission: async () => permission,
    CaptureView,
    files: {
      async save() {
        const id = `photo-${(saved += 1)}`;
        stored.add(id);
        contents.set(id, fakeBytes(id));
        return id;
      },
      uriOf: (id) => (stored.has(id) ? `memory://${id}` : null),
      remove: (id) => {
        stored.delete(id);
        contents.delete(id);
      },
      bytesOf: async (id) => contents.get(id) ?? null,
      put: async (id, bytes) => {
        stored.add(id);
        contents.set(id, bytes);
      },
    },
  };
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#111', alignItems: 'center', justifyContent: 'center', gap: 16 },
  button: { minHeight: 48, paddingHorizontal: 24, justifyContent: 'center', borderRadius: 24, borderWidth: 1, borderColor: '#fff' },
  text: { color: '#fff', fontSize: 16 },
});
