import { useServices } from '@/platform/use-services';

// Read-only privacy policy and terms (RF-48), from sign-in and from onboarding. Accepting happens at the
// end of onboarding, never here.
export function useLegal() {
  const { content } = useServices();
  return content.legalTexts();
}
