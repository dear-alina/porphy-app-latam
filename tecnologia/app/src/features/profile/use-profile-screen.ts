import { useCallback, useState } from 'react';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { createPatientProfileStore, createProfileStore, useProfileState } from '@/features/access-profile';
import { useEraseRecords, type EraseChoice } from '@/features/daily-log';
import { useServices } from '@/platform/use-services';
import { profileTypeOf, type PatientProfile, type PorphyriaType } from '@/shared/domain/profile';
import { useSnackbar } from '@/shared/ui/snackbar';
import { TYPE_GROUPS, choiceLabel, porphyriaFor } from './change-type';
import { typeLabel } from './type-label';

// «¿Qué hacemos con lo que ya anotaste?», step 2 of the sheet (board «I2 · ajustado a Material 3»).
const RECORDS: readonly { code: EraseChoice; title: string; help: string; danger?: boolean }[] = [
  { code: 'keep', title: 'Conservar todo', help: 'Tus días, síntomas y lesiones quedan como están.' },
  {
    code: 'previous-type',
    title: 'Borrar solo lo de tu tipo anterior',
    help: 'Se borran los síntomas de ese tipo. Tu ánimo, las marcas, los síntomas que agregaste tú y tus lesiones se quedan.',
  },
  {
    code: 'all',
    title: 'Borrar todo y empezar de cero',
    help: 'Tus días, tus lesiones con sus fotos y los síntomas que agregaste tú. No se puede deshacer.',
    danger: true,
  },
];

const DONE: Record<EraseChoice, string> = {
  keep: 'Tipo cambiado · lo anotado se queda',
  'previous-type': 'Tipo cambiado · se borró lo del tipo anterior',
  all: 'Tipo cambiado · se borró lo anotado',
};

export type PanelName = 'about' | 'health' | 'emergency';
// The three folding panels (decision 18 of v1-resto-de-pantallas); «Sobre mí» is always open as a card.
export type FoldName = 'health' | 'emergency' | 'account';

// What each panel's ViewModel gets: the saved profile, whether it is the one being edited, and whether
// another one is (one panel at a time).
export type PanelArgs = {
  readonly profile: PatientProfile;
  readonly uid: string;
  readonly editing: boolean;
  readonly locked: boolean;
  readonly open: () => void;
  readonly close: () => void;
  readonly fold: { readonly open: boolean; readonly onToggle: () => void } | null;
};

// «Mi perfil»: four panels in order (Sobre mí, Mi salud, Para urgencias, App y cuenta), one being edited at
// a time, and the sheet «Cambiar tu tipo» opened from «Mi salud».
export function useProfileScreen() {
  const { session, localDb, keyValue } = useServices();
  const uid = session.current()?.uid ?? null;
  const state = useProfileState(uid);
  const [editing, setEditing] = useState<PanelName | null>(null);
  // One folding panel open at a time; «App y cuenta» opens each time the tab gets the focus.
  const [unfolded, setUnfolded] = useState<FoldName | null>(null);
  // From the emergency card, `?edit=health` opens «Tu porfiria» already editing (decision 21).
  const { edit } = useLocalSearchParams<{ edit?: string }>();
  const router = useRouter();
  useFocusEffect(
    useCallback(() => {
      if (edit === 'health') {
        setUnfolded('health');
        setEditing('health');
        router.setParams({ edit: undefined });
      } else setUnfolded('account'); // «App y cuenta» open on every visit (decision 21)
    }, [edit, router]),
  );
  // While a panel is being edited, no other opens or closes: first save or cancel.
  const toggle = (name: FoldName) => {
    if (editing !== null) return;
    setUnfolded((now) => (now === name ? null : name));
  };
  const fold = (name: FoldName) => ({ open: unfolded === name, onToggle: () => toggle(name) });
  const [signingOut, setSigningOut] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [step, setStep] = useState<1 | 2>(1);
  const [confirming, setConfirming] = useState(false); // the dialog «¿Borrar todo?»
  const [picked, setPicked] = useState<PorphyriaType | null>(null);
  const [choice, setChoice] = useState<EraseChoice>('keep');
  const [busy, setBusy] = useState(false);
  const erase = useEraseRecords();
  const toast = useSnackbar(); // the confirmation leaves by itself: coming back to Perfil shows only the type
  const profile = state.status === 'ready' || state.status === 'terms-outdated' ? state.profile : null;
  const current = profile ? profileTypeOf(profile.porphyria) : null;

  // The type is saved first, on the phone at once; then what she chose to erase. If erasing fails, the new
  // type stays and nothing logged was touched. Home, the log and the light adapt without a restart.
  const save = async () => {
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
  };

  const panel = (name: PanelName) =>
    profile && uid
      ? {
          profile,
          uid,
          editing: editing === name,
          locked: editing !== null && editing !== name,
          open: () => setEditing((now) => now ?? name),
          close: () => setEditing((now) => (now === name ? null : now)),
          fold: name === 'about' ? null : fold(name),
        }
      : null;

  return {
    about: panel('about'),
    health: panel('health'),
    emergency: panel('emergency'),
    account: profile && uid ? { profile, uid, fold: fold('account'), locked: editing !== null } : null,
    name: profile ? `${profile.givenNames} ${profile.familyNames}`.trim() : null,
    type: profile ? typeLabel(profile.porphyria) : null,
    signingOut,
    toast,
    sheetOpen,
    step,
    confirming,
    groups: TYPE_GROUPS.map((g) => ({ title: g.title, items: g.items.map((code) => ({ code, label: choiceLabel(code), on: code === picked })) })),
    pickedLabel: picked ? choiceLabel(picked) : null,
    records: RECORDS.map((r) => ({ ...r, on: r.code === choice })),
    pickRecords: (code: EraseChoice) => setChoice(code),
    canContinue: picked !== null && picked !== current,
    // The main button says what it does; with «Borrar todo y empezar de cero» it turns red.
    main: choice === 'all' ? { title: 'Borrar todo', danger: true } : { title: 'Cambiar tipo', danger: false },
    openSheet: () => {
      setPicked(current);
      setChoice('keep');
      setStep(1);
      setConfirming(false);
      setSheetOpen(true);
    },
    closeSheet: () => setSheetOpen(false),
    pick: (code: PorphyriaType) => setPicked(code),
    next: () => {
      if (picked !== null && picked !== current) setStep(2);
    },
    // «Cambiar» and «Atrás» go back to the list; the system back closes the dialog, then steps back, then closes.
    toList: () => setStep(1),
    back: () => {
      if (confirming) setConfirming(false);
      else if (step === 2) setStep(1);
      else setSheetOpen(false);
    },
    onMain: () => {
      if (busy) return;
      if (choice === 'all') setConfirming(true);
      else void save();
    },
    cancelErase: () => setConfirming(false),
    confirmErase: () => {
      setConfirming(false);
      void save();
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

export type ProfileScreenViewModel = ReturnType<typeof useProfileScreen>;
