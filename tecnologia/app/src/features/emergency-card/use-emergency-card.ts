import { useCallback, useMemo, useState, useSyncExternalStore } from 'react';
import { createPatientProfileStore, useProfileState } from '@/features/access-profile';
import { todayLocal, useConditions, useLoggedDays, useOwnFields } from '@/features/daily-log';
import { EMPTY_EMERGENCY, useEmergencyEditor } from '@/features/profile';
import { useServices } from '@/platform/use-services';
import { familyOfType } from '@/shared/domain/content';
import { profileTypeOf } from '@/shared/domain/profile';
import { buildCard, needsSetup, type CardDose, type CardField } from './card-rows';
import { HELP_MESSAGE, confirmationOf, helpButtonLabel, helpLinks, stepsOf, type HelpAction } from './help';
import { PDF_NAME, cardHtml, mailBody, mailSubject, previewRows } from './share';

// The first-time form is for the screen; the editor is the one of «Para urgencias» in Perfil.
export { EmergencyEditor } from '@/features/profile';

export const SETUP_SKIPPED_KEY = 'emergencyCard.setupSkipped';

type HelpStage = { kind: 'idle' } | { kind: 'others' } | { kind: 'confirm'; action: HelpAction };
export type ShareKind = 'pdf' | 'mail';

// The emergency card (RF-27, RF-29, RF-46): everything comes from what the phone keeps, so it opens the same
// without connection. `doses`: the last dose of each active treatment, from Cuidados.
export function useEmergencyCard(doses: readonly CardDose[] = []) {
  const { session, content, keyValue, localDb, clock, phone, documents } = useServices();
  const uid = session.uid();
  const state = useProfileState(uid);
  const profile = state.status === 'ready' || state.status === 'terms-outdated' ? state.profile : null;
  const days = useLoggedDays();
  const { fields: ownFields } = useOwnFields();
  const { conditions } = useConditions();

  const subscribe = useCallback((listener: () => void) => keyValue.subscribe(SETUP_SKIPPED_KEY, listener), [keyValue]);
  const skipped = useSyncExternalStore(subscribe, () => keyValue.get<boolean>(SETUP_SKIPPED_KEY) === true);

  const card = useMemo(() => {
    if (!profile) return null;
    const type = profileTypeOf(profile.porphyria);
    const log = content.logFor(type);
    // The symptom fields the card may name: the type's and the person's own, never the mood's.
    const own: CardField[] = (ownFields ?? []).filter((f) => f.block !== 'mood').map((f) => ({ code: f.code, label: f.label, kind: f.kind }));
    return buildCard({
      profile,
      typeName: profile.porphyria.diagnosed ? content.typeInfo(type).name : null,
      acute: familyOfType(type) === 'hepatic',
      guide: content.heminGuide(type),
      today: todayLocal(new Date(clock.now())),
      days: days ?? [],
      fields: [...log.skin, ...log.symptoms, ...log.suggestions, ...own],
      conditions: conditions ?? [],
      doses,
    });
  }, [profile, content, clock, days, ownFields, conditions, doses]);

  // The editor of «Para urgencias»: the first-time form and «Editar mis datos» use the same one.
  const editor = useEmergencyEditor();
  const [editing, setEditing] = useState(false);
  const [setupStarted, setSetupStarted] = useState(false);
  const setupVisible = !!card && needsSetup(card, skipped);
  const startEditor = () => {
    if (profile) editor.start(profile.emergency ?? EMPTY_EMERGENCY, profile.country);
  };
  // The first-time form starts from what is saved, once, when it shows.
  if (setupVisible && !setupStarted && profile) {
    setSetupStarted(true);
    startEditor();
  }
  const saveEditor = () => {
    if (!profile || !editor.valid) return false;
    createPatientProfileStore(localDb, uid).save({ ...profile, emergency: editor.result() });
    return true;
  };

  const country = content.country();
  const medical = country.emergency.medical;
  const contacts = profile?.emergency?.contacts ?? [];
  const [stage, setStage] = useState<HelpStage>({ kind: 'idle' });
  const confirmHelp = async () => {
    if (stage.kind !== 'confirm') return;
    const steps = stepsOf(stage.action, medical, contacts);
    setStage({ kind: 'idle' });
    // The message first, then the call, so the call stays in front (decision 4).
    if (steps.message) await phone.message(steps.message, HELP_MESSAGE);
    if (steps.call) await phone.call(steps.call);
  };

  const [sharing, setSharing] = useState<ShareKind | null>(null);
  const [busy, setBusy] = useState(false);
  const [shareError, setShareError] = useState<string | null>(null);
  const confirmShare = async () => {
    if (!card || !profile || !sharing || busy) return;
    setBusy(true);
    setShareError(null);
    try {
      const uri = await documents.htmlToPdf(cardHtml(card), PDF_NAME);
      const outcome =
        sharing === 'pdf'
          ? await documents.share(uri, { mimeType: 'application/pdf', title: 'Tarjeta de urgencias' })
          : await documents.mail({ subject: mailSubject(profile), body: mailBody(card), attachments: [uri] });
      if (outcome === 'unavailable') setShareError(sharing === 'pdf' ? 'No se pudo abrir el PDF. Prueba otra vez.' : 'No hay una app de correo en este celular.');
      else setSharing(null);
    } catch {
      setShareError('No se pudo crear el PDF. Prueba otra vez.');
    } finally {
      setBusy(false);
    }
  };

  return {
    card, // null while the profile is being read
    editor,
    setup: {
      visible: setupVisible,
      canSave: editor.valid,
      // «Guardar» shows the card, even when something was left without an answer.
      save: () => {
        if (saveEditor()) keyValue.set(SETUP_SKIPPED_KEY, true);
      },
      // «Ver mi tarjeta igual»: nothing is saved, and the form is not asked again by itself.
      skip: () => keyValue.set(SETUP_SKIPPED_KEY, true),
    },
    edit: {
      visible: editing,
      canSave: editor.valid && editor.changed,
      open: () => {
        startEditor();
        setEditing(true);
      },
      cancel: () => setEditing(false),
      save: () => {
        if (saveEditor()) setEditing(false);
      },
    },
    help: {
      label: helpButtonLabel(medical, contacts),
      links: helpLinks(medical, country.emergency.others, contacts),
      others: country.emergency.others,
      stage: stage.kind,
      confirmation: stage.kind === 'confirm' ? confirmationOf(stage.action, medical, contacts) : null,
      ask: (action: HelpAction | 'others') => setStage(action === 'others' ? { kind: 'others' } : { kind: 'confirm', action }),
      cancel: () => setStage({ kind: 'idle' }),
      confirm: confirmHelp,
    },
    share: {
      kind: sharing,
      rows: card ? previewRows(card) : [],
      busy,
      error: shareError,
      open: (kind: ShareKind) => {
        setShareError(null);
        setSharing(kind);
      },
      close: () => setSharing(null),
      confirm: confirmShare,
    },
  };
}

export type EmergencyCardViewModel = ReturnType<typeof useEmergencyCard>;
