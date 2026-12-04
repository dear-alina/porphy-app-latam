import { useCallback, useRef, type ComponentRef } from 'react';
import type { LayoutChangeEvent, ScrollView } from 'react-native';

// «Falta: …» takes the person to the first missing field, whatever its kind: each field reports where it
// sits in the step's ScrollView (`at`), and `jump` scrolls there. Focusing a text field or opening a
// list is up to the screen, after the jump. Destructure the result: `const { scrollRef, at, jump } = …`.
export function useFieldJump() {
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const positions = useRef(new Map<string, number>());
  const at = useCallback(
    (field: string) => (e: LayoutChangeEvent) => {
      positions.current.set(field, e.nativeEvent.layout.y);
    },
    [],
  );
  const jump = useCallback((field: string) => {
    const y = positions.current.get(field);
    if (y !== undefined) scrollRef.current?.scrollTo({ y: Math.max(0, y - 12), animated: true });
  }, []);
  return { scrollRef, at, jump };
}
