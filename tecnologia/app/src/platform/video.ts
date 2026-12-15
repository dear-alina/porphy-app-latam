import type { ComponentType } from 'react';

// The video player inside the app (RF-44): a native view, like the camera. `uri` is opened as it is given, with
// no data of the person. `onError`: the video could not be played (no connection).
export type VideoPlayerProps = { uri: string; title: string; captionsUri?: string | null; onError?: () => void };

export type Video = { Player: ComponentType<VideoPlayerProps> };
