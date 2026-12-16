import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { useFeature } from '@/features/app-update';
import { useLoggedCount } from '@/features/daily-log';
import { useServices } from '@/platform/use-services';

// The home's notice is shown once: «Ahora no» or placing the widget keep it away (spec log-widget).
export const HOME_INVITE_KEY = 'widget.invite.home';
export type InvitePlace = 'home' | 'reward' | 'screen';

// Whether to invite the person to place the widget, and the button that asks Android to (decision 21). Only on a
// phone that has the widget, with the widget turned on, and while it is not on the home screen yet.
export function useWidgetInvite(place: InvitePlace) {
  const { widget, keyValue } = useServices();
  const enabled = useFeature('widget');
  const count = useLoggedCount() ?? 0;
  const [placed, setPlaced] = useState<boolean | null>(null);
  useEffect(() => {
    let live = true;
    void widget.isPlaced().then((p) => live && setPlaced(p));
    return () => {
      live = false;
    };
  }, [widget]);
  const subscribe = useCallback((listener: () => void) => keyValue.subscribe(HOME_INVITE_KEY, listener), [keyValue]);
  const dismissed = useSyncExternalStore(subscribe, () => keyValue.get<boolean>(HOME_INVITE_KEY) === true);
  const available = widget.supported() && enabled;
  return {
    shown: available && (place === 'screen' || (placed === false && (place !== 'home' || !dismissed))),
    placed: placed === true,
    count,
    add: async () => {
      keyValue.set(HOME_INVITE_KEY, true);
      await widget.pin();
    },
    dismiss: () => keyValue.set(HOME_INVITE_KEY, true),
  };
}
