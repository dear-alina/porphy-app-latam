import { useProfileState } from '@/features/access-profile';
import { AcceptTermsScreen } from '@/features/onboarding';
import { useServices } from '@/platform/use-services';

// Route only: a newer version of the policy or terms must be accepted before going on (RF-48).
export default function RenewTermsRoute() {
  const { session } = useServices();
  const state = useProfileState(session.current()?.uid ?? null);
  if (state.status !== 'terms-outdated' && state.status !== 'ready') return null;
  return <AcceptTermsScreen existing={state.profile} />;
}
