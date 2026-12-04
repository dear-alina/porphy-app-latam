import { Redirect } from 'expo-router';
import { useOnboardingStep } from '@/features/onboarding';

// The terms are a sheet over «Tu porfiria»: a person who left onboarding there comes back to «Tu
// porfiria» with everything filled in, and «Continuar» opens the sheet again.
const ROUTES = {
  'about-you': '/onboarding/about-you',
  'your-porphyria': '/onboarding/your-porphyria',
  terms: '/onboarding/your-porphyria',
} as const;

// Route only: onboarding opens at the step where the person left it.
export default function OnboardingIndex() {
  return <Redirect href={ROUTES[useOnboardingStep()]} />;
}
