import { useState } from 'react';
import { useProfile } from '@/features/access-profile';
import { useFeature } from '@/features/app-update';
import { useServices } from '@/platform/use-services';
import { familyOfType, isFamilyOnly } from '@/shared/domain/content';

export const FEEDBACK_CHIPS = ['Me gustó una pantalla', 'Algo no se entiende', 'Me falta algo', 'Es demasiado'] as const;

// «Tu opinión» (RF-34): it goes without a name, an email or an id, and with the type only when it is ticked.
export function useFeedback() {
  const { teamDb, clock } = useServices();
  const { type } = useProfile();
  const on = useFeature('community');
  const [chips, setChips] = useState<string[]>([]);
  const [text, setText] = useState('');
  const [share, setShare] = useState(false);
  const [busy, setBusy] = useState(false);
  const [answer, setAnswer] = useState<{ ok: boolean; text: string } | null>(null);
  const general = isFamilyOnly(type);
  const family = familyOfType(type);
  const canSend = (chips.length > 0 || text.trim() !== '') && !busy;
  return {
    on,
    chips: {
      options: FEEDBACK_CHIPS.map((c) => ({ value: c as string, label: c as string })),
      value: chips,
      set: (next: string[]) => {
        setAnswer(null);
        setChips(next);
      },
    },
    text,
    setText: (next: string) => {
      setAnswer(null);
      setText(next);
    },
    share: {
      label: general ? `Enviar mi familia (${family === 'hepatic' ? 'hepática' : 'cutánea'}), no un tipo confirmado` : `Enviar mi tipo de porfiria (${type})`,
      on: share,
      set: setShare,
    },
    canSend,
    send: async () => {
      if (!canSend) return;
      setBusy(true);
      // The id is only chance: nothing in it leads back to the person.
      const id = Array.from({ length: 4 }, () => Math.random().toString(36).slice(2, 8)).join('');
      const delivery = await teamDb.create(`feedback/${id}`, { chips, text: text.trim(), ...(share ? (general ? { family } : { type }) : {}), sentAt: clock.now() });
      setBusy(false);
      if (delivery === 'rejected') return setAnswer({ ok: false, text: 'No se pudo enviar. Prueba otra vez.' });
      setAnswer({ ok: true, text: delivery === 'sent' ? 'Gracias. Le llegó a UPA.' : 'Gracias. Se envía cuando tengas conexión.' });
      setChips([]);
      setText('');
      setShare(false);
    },
    answer,
  };
}
