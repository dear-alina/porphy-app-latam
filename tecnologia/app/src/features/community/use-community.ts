import { useState, useSyncExternalStore } from 'react';
import { useProfile, useProfileState } from '@/features/access-profile';
import { useFeature } from '@/features/app-update';
import { NOTICE_PREFS_KEY } from '@/features/care';
import { useServices } from '@/platform/use-services';
import { isFamilyOnly } from '@/shared/domain/content';
import { audienceText, eventIcs, eventWhen, visibleEvents } from './events';
import { SIGNUPS_KEY, type EventSignup } from './signups';
import { useSignups } from './use-signups';

// «Comunidad»: the events the person can see, signing up with what UPA gets shown first, and the way to
// porphyria.lat and to the opinion.
export function useCommunity() {
  const { content, clock, session, keyValue, teamDb, documents, notifications, browser } = useServices();
  const { type } = useProfile();
  const on = useFeature('community');
  const user = session.current();
  const state = useProfileState(user?.uid ?? null);
  const profile = state.status === 'ready' ? state.profile : null;
  const signups = useSignups();
  const links = content.links();
  const pathOf = (eventId: string) => `event-signups/${eventId}_${user?.uid}`;
  const events = visibleEvents(content.events(), type, clock.now());
  const waiting = useSyncExternalStore(teamDb.subscribe, () =>
    events
      .filter((e) => teamDb.isWaiting(pathOf(e.id)))
      .map((e) => e.id)
      .join('|'),
  );

  const [asking, setAsking] = useState<string | null>(null);
  const [shareType, setShareType] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const event = events.find((e) => e.id === asking);
  const email = user?.email ?? null;

  const open = (id: string) => {
    setShareType(false); // always starts unticked
    setError(null);
    setAsking(id);
  };
  const confirm = async () => {
    if (!event || !profile || !user || !email || busy) return;
    setBusy(true);
    setError(null);
    const { uid } = user;
    const delivery = await teamDb.create(pathOf(event.id), {
      uid,
      eventId: event.id,
      givenNames: profile.givenNames,
      familyNames: profile.familyNames,
      email,
      ...(shareType ? { type } : {}),
      signedUpAt: clock.now(),
    });
    setBusy(false);
    if (delivery === 'rejected') return setError('No se pudo enviar. Prueba otra vez.');
    const signup: EventSignup = { uid, eventId: event.id, startsAt: event.startsAt };
    keyValue.set(SIGNUPS_KEY, [...(keyValue.get<EventSignup[]>(SIGNUPS_KEY) ?? []), signup]);
    setAsking(null);
    // The notice an hour before comes from the plan of «Mis avisos»; here only the permission, the first time.
    if (keyValue.get<{ events?: boolean }>(NOTICE_PREFS_KEY)?.events !== false && (await notifications.permission()) === 'undetermined') await notifications.requestPermission();
  };

  return {
    on,
    events: events.map((e) => ({
      id: e.id,
      name: e.name,
      when: eventWhen(e),
      audience: audienceText(e.audience),
      open: e.audience === 'all',
      signedUp: signups.some((s) => s.eventId === e.id),
      waiting: waiting.split('|').includes(e.id),
      signUp: () => open(e.id),
      addToCalendar: async () => {
        const uri = await documents.writeFile('encuentro-upa.ics', eventIcs(e, clock.now()));
        await documents.share(uri, { mimeType: 'text/calendar', title: 'Encuentro UPA' });
      },
    })),
    preview: event
      ? {
          name: event.name,
          when: `${eventWhen(event)} · ${audienceText(event.audience)}`,
          person: profile ? `${profile.givenNames} ${profile.familyNames}`.trim() : '',
          email: email ?? 'Tu cuenta no tiene correo',
          // Only in a group, and only someone who has a type to share.
          type: event.audience !== 'all' && !isFamilyOnly(type) ? { shared: shareType, toggle: setShareType } : null,
          canConfirm: !!email && !!profile && !busy,
          error,
        }
      : null,
    confirm,
    cancel: () => setAsking(null),
    openSpecialists: () => void browser.open(links.specialists),
    openLibrary: () => void browser.open(links.library),
  };
}
