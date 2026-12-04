import { useLocalSearchParams } from 'expo-router';
import { CompleteSignInScreen } from '@/features/sign-in';

// Route only: +native-intent leaves the email sign-in link in the sign-in mailbox and comes here.
// `link` is read only as a fallback for older links that carried it in the URL.
export default function SignInCompleteRoute() {
  const { link } = useLocalSearchParams<{ link?: string }>();
  return <CompleteSignInScreen fallbackLink={typeof link === 'string' ? link : ''} />;
}
