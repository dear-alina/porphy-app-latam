import { useState } from 'react';
import { useProfile } from '@/features/access-profile';
import { useFeature } from '@/features/app-update';
import { useServices } from '@/platform/use-services';
import { dayMonthLabel } from '@/shared/domain/date-label';

const duration = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

// «Mi porfiria» (RF-11, RF-33, RF-44): only what the content declares for the person's type, or for the family
// without a diagnosis. The addresses are the content's, opened as they are.
export function useMyPorphyria() {
  const { content, browser, appInfo, video } = useServices();
  const { type } = useProfile();
  const videosOn = useFeature('videos');
  const info = content.typeInfo(type);
  const links = content.links();
  const [playing, setPlaying] = useState<string | null>(null);
  const [offline, setOffline] = useState<string | null>(null);
  return {
    kicker: info.familyLabel,
    title: info.name,
    chip: info.abbr ? `${info.abbr} · gen ${info.gene}` : null,
    summary: info.summary,
    general: info.general ? 'Información general de la familia' : null,
    triggers: info.triggers,
    texts: info.texts.map((t) => ({ id: t.id, title: t.title, body: t.body, source: t.source, reviewed: `Revisado el ${dayMonthLabel(t.reviewedAt)} de ${t.reviewedAt.slice(0, 4)}` })),
    openSite: () => void browser.open(links.byType[type]),
    openLibrary: () => void browser.open(links.library),
    openSpecialists: () => void browser.open(links.specialists),
    Player: video.Player,
    videos: (videosOn ? content.videos(type) : []).map((v) => ({
      id: v.id,
      title: v.title,
      line: `${duration(v.durationSeconds)} · ${v.captionsUrl ? 'Con subtítulos · ' : ''}Necesita conexión.`,
      url: v.url,
      posterUrl: v.posterUrl,
      captionsUrl: v.captionsUrl,
      playing: playing === v.id,
      offline: offline === v.id,
      play: async () => {
        const online = await appInfo.isOnline();
        setPlaying(online ? v.id : null);
        setOffline(online ? null : v.id);
      },
      failed: () => {
        setPlaying(null);
        setOffline(v.id);
      },
    })),
    version: `Versión del contenido: ${info.version}`,
  };
}
