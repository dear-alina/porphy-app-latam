import { createPatientProfileStore } from '@/features/access-profile';
import { useServices } from '@/platform/use-services';
import { shownPhone } from '@/shared/domain/phone';
import { bloodLabel } from './profile-rules';
import { EMPTY_EMERGENCY, useEmergencyEditor } from './use-emergency-editor';
import type { PanelArgs } from './use-profile-screen';

// «Para urgencias»: what the emergency card shows, all optional in this version (RF-10). Saved on the phone
// first, even without a connection; it goes up with the copy in the cloud when it is on.
export function useEmergencyPanel(args: PanelArgs) {
  const { profile, uid, editing, locked, open, close } = args;
  const { localDb } = useServices();
  const editor = useEmergencyEditor();
  const e = profile.emergency ?? EMPTY_EMERGENCY;
  const allergies = e.hasAllergies === null ? null : e.hasAllergies ? e.allergies.join(', ') : 'No';

  return {
    editing,
    locked,
    rows: [
      { label: 'Grupo sanguíneo', value: e.bloodType ? bloodLabel(e.bloodType) : null },
      { label: 'Alergias', value: allergies },
      { label: 'Talla', value: e.heightCm === null ? null : `${e.heightCm} cm` },
      { label: 'Peso', value: e.weightKg === null ? null : `${String(e.weightKg).replace('.', ',')} kg` },
      ...(e.contacts.length
        ? e.contacts.map((c, i) => ({ label: `Contacto ${i + 1}`, value: `${`${c.givenNames} ${c.familyNames}`.trim()} · ${shownPhone(c.phone, profile.country)}` }))
        : [{ label: 'Contactos de confianza', value: null }]),
    ],
    editor,
    canSave: editing && editor.valid && editor.changed,
    edit: () => {
      if (locked) return;
      editor.start(e, profile.country);
      open();
    },
    cancel: close,
    save: () => {
      if (!editor.valid) return;
      createPatientProfileStore(localDb, uid).save({ ...profile, emergency: editor.result() });
      close();
    },
  };
}

export type EmergencyPanelViewModel = ReturnType<typeof useEmergencyPanel>;
