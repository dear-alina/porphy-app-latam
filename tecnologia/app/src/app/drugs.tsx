import { DrugLookupScreen } from '@/features/drugs';

// Route only: «Consultar un fármaco», for the acute types. Behind the same guard as the tabs.
export default function DrugsRoute() {
  return <DrugLookupScreen />;
}
