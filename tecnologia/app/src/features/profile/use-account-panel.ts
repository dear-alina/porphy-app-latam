import { useCallback, useEffect, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { createPatientProfileStore } from '@/features/access-profile';
import { hasPhotoConsent, useLesions, usePhotoBackup } from '@/features/daily-log';
import { AccountServiceError } from '@/platform/account-service';
import { sortDevices, type Device } from '@/platform/devices';
import { useServices } from '@/platform/use-services';
import type { PatientProfile } from '@/shared/domain/profile';
import type { SnackbarAction } from '@/shared/ui/snackbar';
import { useAppearance, type Appearance } from '@/shared/ui/theme';
import { MONTHS, shortDate } from './profile-rules';
import { useSyncState } from './use-sync-state';

// The version of the consent text of «Fotos en la nube», saved with its date when the person accepts.
export const PHOTO_CONSENT_VERSION = 'fotos-2026-12';

export const APPEARANCES: readonly { value: Appearance; label: string }[] = [
  { value: 'system', label: 'Sistema' },
  { value: 'light', label: 'Claro' },
  { value: 'dark', label: 'Oscuro' },
];

type Dialog = 'cloud-off' | 'photos-off' | { closeDevice: string } | 'delete' | 'deleting' | 'delete-failed' | null;

const MINUTE = 60 * 1000;
const isoOf = (ms: number) => {
  const d = new Date(ms);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

// «11 de diciembre de 2026», the whole date (decision 26).
const longDate = (ms: number) => {
  const d = new Date(ms);
  return `${d.getDate()} de ${MONTHS[d.getMonth()]} de ${d.getFullYear()}`;
};

// «Activo ahora» within five minutes; otherwise the day, without the year when it is this year.
export function activeText(lastActiveAt: number | null, now: number): string {
  if (lastActiveAt === null) return 'Sin datos de actividad';
  if (now - lastActiveAt < 5 * MINUTE) return 'Activo ahora';
  const date = shortDate(isoOf(lastActiveAt));
  const sameYear = new Date(lastActiveAt).getFullYear() === new Date(now).getFullYear();
  return `Activo por última vez el ${sameYear ? date.slice(0, date.lastIndexOf(' ')) : date}`;
}

// «App y cuenta»: the appearance, the copy in the cloud, the photos in the cloud, the phones with the session,
// the privacy and terms, signing out and deleting the account (spec account, photo-backup, appearance).
export function useAccountPanel({ profile, uid, say }: { profile: PatientProfile; uid: string; say: (text: string, action?: SnackbarAction | null) => void }) {
  const { cloudSync, localDb, clock, devices, account, session, content } = useServices();
  const [appearance, setAppearance] = useAppearance();
  const [cloudOn, setCloudOn] = useState(cloudSync.isEnabled());
  const { pending } = useSyncState();
  const [phones, setPhones] = useState<Device[]>([]);
  const [dialog, setDialog] = useState<Dialog>(null);
  const [consentOpen, setConsentOpen] = useState(false);
  const [legalOpen, setLegalOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  // «Más opciones de la cuenta» folds again when the person leaves Perfil, so it is never left open by accident.
  useFocusEffect(useCallback(() => () => setMoreOpen(false), []));
  const backup = usePhotoBackup();
  const { lesions } = useLesions();
  const profiles = createPatientProfileStore(localDb, uid);
  const photosOn = hasPhotoConsent(profile, cloudOn);

  useEffect(() => devices.observeAll((list) => setPhones(sortDevices(list)), () => setPhones([])), [devices]);

  const closeDevice = async (id: string) => {
    setDialog(null);
    try {
      await account.closeDevices(id);
      say('Se cerrará la sesión en ese celular.');
    } catch (e) {
      const offline = e instanceof AccountServiceError && (e.reason === 'offline' || e.reason === 'timeout');
      say(offline ? 'Necesitas conexión para cerrar la sesión en otro celular.' : 'No pudimos cerrar esa sesión. Intenta otra vez.', {
        label: 'Reintentar',
        onPress: () => void closeDevice(id),
      });
    }
  };

  const deleteAccount = async () => {
    setDialog('deleting');
    try {
      await account.deleteAccount();
    } catch (e) {
      if (e instanceof AccountServiceError && e.reason === 'offline') {
        setDialog(null);
        say('Necesitas conexión para borrar tu cuenta.', { label: 'Reintentar', onPress: () => void deleteAccount() });
      } else setDialog('delete-failed');
      return;
    }
    // The server finished: now the phone's own data, and the access says «Tu cuenta se borró.».
    await session.deleteLocalData('deleted');
  };

  const legal = content.legalTexts();
  const closing = dialog && typeof dialog === 'object' ? phones.find((p) => p.id === dialog.closeDevice) ?? null : null;

  return {
    // Apariencia (RF-37)
    appearance,
    appearances: APPEARANCES,
    setAppearance,

    // Copia en la nube
    cloudOn,
    cloudLine: !cloudOn ? 'Apagada · tus datos están solo en este celular' : pending ? 'Encendida · se sube con conexión' : 'Encendida · al día',
    // On: the authorization with its date is saved first, then what is on the phone goes up. Off: asked first.
    setCloud: async (next: boolean) => {
      if (!next) {
        setDialog('cloud-off');
        return;
      }
      profiles.save({ ...profile, cloudCopyAuthorizedAt: clock.now() });
      try {
        await cloudSync.enable();
        setCloudOn(true);
      } catch {
        say('No se pudo encender la copia. Intenta otra vez.');
      }
    },
    confirmCloudOff: async () => {
      setDialog(null);
      await cloudSync.disable();
      setCloudOn(false);
    },

    // Fotos en la nube
    photosOn,
    photosEnabled: cloudOn,
    photosLine: !cloudOn
      ? 'Primero enciende la copia en la nube.'
      : photosOn
        ? 'Encendido · tus fotos suben cifradas'
        : 'Apagado · tus fotos están solo en este celular. Si cambias de celular, no vienen contigo.',
    // The switch never turns on by itself: only «Acepto» in the sheet does.
    setPhotos: (next: boolean) => (next ? setConsentOpen(true) : setDialog('photos-off')),
    consentOpen,
    acceptPhotos: () => {
      const now = clock.now();
      profiles.save({ ...profile, photoConsent: { version: PHOTO_CONSENT_VERSION, at: now }, photoConsentRevokedAt: null });
      setConsentOpen(false);
      backup.uploadAll((lesions ?? []).filter((l) => l.deletedAt === null).flatMap((l) => l.photos));
    },
    notNowPhotos: () => setConsentOpen(false),
    confirmPhotosOff: () => {
      setDialog(null);
      profiles.save({ ...profile, photoConsentRevokedAt: clock.now() });
      backup.revoke();
    },

    // Celulares
    // Only the phones with the session open (decision 24): a closed one stays on the server, for the lost phone to
    // wipe itself, but is not listed, so a phone that was closed and signed in again shows once.
    phones: phones.filter((p) => !p.closed).map((p) => ({
      id: p.id,
      name: p.name,
      line: p.isThisPhone ? 'Este celular' : activeText(p.lastActiveAt, clock.now()),
      canClose: !p.isThisPhone,
    })),
    askCloseDevice: (id: string) => setDialog({ closeDevice: id }),
    closingName: closing?.name ?? null,
    confirmCloseDevice: () => {
      if (dialog && typeof dialog === 'object') void closeDevice(dialog.closeDevice);
    },

    // Privacidad y términos
    termsVersion: `Versión ${legal.versionLabel}`,
    termsLine: `Los aceptaste el ${longDate(profile.termsAccepted.at)}`,
    legal,
    legalOpen,
    openLegal: () => setLegalOpen(true),
    closeLegal: () => setLegalOpen(false),

    // Borrar mi cuenta, folded in «Más opciones de la cuenta» (decision 25)
    moreOpen,
    toggleMore: () => setMoreOpen((v) => !v),
    askDelete: () => setDialog('delete'),
    confirmDelete: () => void deleteAccount(),

    dialog: typeof dialog === 'object' && dialog !== null ? 'close-device' : dialog,
    closeDialog: () => setDialog((d) => (d === 'deleting' ? d : null)), // «Borrando…» does not close
  };
}

export type AccountPanelViewModel = ReturnType<typeof useAccountPanel>;
