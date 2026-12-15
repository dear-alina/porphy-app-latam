import { useEvent } from 'expo';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useEffect } from 'react';
import type { Video, VideoPlayerProps } from './video';

function Player({ uri, title, onError }: VideoPlayerProps) {
  const player = useVideoPlayer(uri, (p) => {
    p.loop = false;
    p.play();
  });
  const { status } = useEvent(player, 'statusChange', { status: player.status });
  useEffect(() => {
    if (status === 'error') onError?.();
  }, [status, onError]);
  return <VideoView player={player} nativeControls contentFit="contain" accessibilityLabel={`Vídeo: ${title}`} style={{ width: '100%', aspectRatio: 16 / 9, backgroundColor: '#000000' }} />;
}

export function createExpoVideo(): Video {
  return { Player };
}
