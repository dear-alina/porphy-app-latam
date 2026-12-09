import { useState } from 'react';
import { createPatientProfileStore, createProfileStore, useProfileState } from '@/features/access-profile';
import { useEraseRecords, type EraseChoice } from '@/features/daily-log';
import { useServices } from '@/platform/use-services';
import { profileTypeOf, type PorphyriaType } from '@/shared/domain/profile';
import { useToast } from '@/shared/ui/toast';
import { TYPE_GROUPS, choiceLabel, porphyriaFor, shortLabel } from './change-type';
import { typeLabel } from './type-label';

const RECORDS: readonly { code: EraseChoice; title: string; help: string; danger?: boolean }[] = [
  { code: 'keep', title: 'Conservar todo', help: 'Sigue en tu calendario y en tus lesiones.' },
  {
    code: 'previous-type',
    title: 'Borrar solo lo del tipo anterior',
    help: 'Se borra lo anotado en los campos de tu tipo anterior. El ánimo, las marcas, tus síntomas propios y tus lesiones se quedan.',
  },
  { code: 'all', title: 'Borrar todo', help: 'Días, lesiones con sus fotos y lo anotado en tus síntomas propios. No se puede deshacer.', danger: true },
];

const DONE: Record<EraseChoice, string> = {
  keep: 'Tipo cambiado · lo anotado se queda',
  'previous-type': 'Tipo cambiado · se borró lo del tipo anterior',
  all: 'Tipo cambiado · se borró lo anotado',
};

// The «Perfil» tab: the name, the type card with «Cambiar», and signing out. The rest of the profile
// editing arrives with G5.
export function useProfileScreen() {
  const { session, localDb, keyValue } = useServices();
  const uid = session.current()?.uid ?? null;
  const state = useProfileState(uid);
  const [signingOut, setSigningOut] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [picked, setPicked] = useState<PorphyriaType | null>(null);
  const [choice, setChoice] = useState<EraseChoice>('keep');
  const [busy, setBusy] = useState(false);
  const erase = useEraseRecords();
  const toast = useToast(); // the confirmation leaves by itself: coming back to Perfil shows only the type
  const profile = state.status === 'ready' || state.status === 'terms-outdated' ? state.profile : null;
  const current = profile ? profileTypeOf(profile.porphyria) : null;

  return {
    name: profile ? `${profile.givenNames} ${profile.familyNames}`.trim() : null,
    type: profile ? typeLabel(profile.porphyria) : null,
    signingOut,
    toast,
    sheetOpen,
    groups: TYPE_GROUPS.map((g) => ({ title: g.title, items: g.items.map((code) => ({ code, short: shortLabel(code), label: choiceLabel(code), on: code === picked })) })),
    pickedLabel: picked ? choiceLabel(picked) : null,
    // «¿Qué hacemos con lo que ya anotaste?» (spec home, option F2-b of the proposals canvas).
    records: RECORDS.map((r) => ({ ...r, on: r.code === choice })),
    pickRecords: (code: EraseChoice) => setChoice(code),
    canSave: picked !== null && picked !== current && !busy,
    openSheet: () => {
      setPicked(current);
      setChoice('keep');
      setSheetOpen(true);
    },
    closeSheet: () => setSheetOpen(false),
    pick: (code: PorphyriaType) => setPicked(code),
    // The type is saved first, on the phone at once; then what she chose to erase. If erasing fails, the new
    // type stays and nothing logged was touched. Home, the log and the light adapt without a restart.
    save: async () => {
      if (!profile || !uid || !picked || !current || picked === current) return;
      setBusy(true);
      createPatientProfileStore(localDb, uid).save({ ...profile, porphyria: porphyriaFor(picked) });
      createProfileStore(keyValue).setType(picked);
      setSheetOpen(false);
      try {
        await erase(choice, current, picked);
        toast.show(DONE[choice]);
      } catch {
        toast.show('Tipo cambiado · no se pudo borrar lo anotado');
      } finally {
        setBusy(false);
      }
    },
    // The data on the phone stays: entering again with the same account finds it. The root guard
    // sends the person to sign-in as soon as the session ends.
    signOut: async () => {
      setSigningOut(true);
      try {
        await session.signOut();
      } finally {
        setSigningOut(false);
      }
    },
  };
}
