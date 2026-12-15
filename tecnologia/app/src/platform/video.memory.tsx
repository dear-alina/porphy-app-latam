import { Text, View } from 'react-native';
import type { Video, VideoPlayerProps } from './video';

export type MemoryVideo = Video & { readonly played: readonly string[] };

// Test and demo double: a box with the title; the address it was given is kept to look at.
export function createMemoryVideo(): MemoryVideo {
  const played: string[] = [];
  function Player({ uri, title }: VideoPlayerProps) {
    if (played.at(-1) !== uri) played.push(uri);
    return (
      <View accessible accessibilityLabel={`Vídeo: ${title}`} style={{ aspectRatio: 16 / 9, alignItems: 'center', justifyContent: 'center', backgroundColor: '#14121F' }}>
        <Text style={{ color: '#FFFFFF' }}>{title}</Text>
      </View>
    );
  }
  return { played, Player };
}
