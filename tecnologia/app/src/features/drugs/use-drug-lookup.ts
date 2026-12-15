import { useMemo, useState } from 'react';
import { useProfile } from '@/features/access-profile';
import { useFeature } from '@/features/app-update';
import { useServices } from '@/platform/use-services';
import { familyOfType } from '@/shared/domain/content';
import { acceptanceOf, isAccepted, PHRASES, searchDrugs, type Accepted } from './search';

export type { DrugHit } from './search';
export const ACCEPTED_KEY = 'drugs.accepted';

// «Consultar un fármaco»: the three phrases first, then the search. What is typed stays in this screen: it is
// neither sent nor kept.
export function useDrugLookup() {
  const { content, keyValue, browser } = useServices();
  const { type } = useProfile();
  const on = useFeature('drugs');
  const list = content.drugList();
  const [accepted, setAccepted] = useState(() => isAccepted(keyValue.get<Accepted>(ACCEPTED_KEY), list));
  const [checked, setChecked] = useState<readonly boolean[]>(PHRASES.map(() => false));
  const [classesOpen, setClassesOpen] = useState(false);
  const [query, setQuery] = useState('');
  const results = useMemo(() => searchDrugs(list, query), [list, query]);
  const all = checked.every(Boolean);
  return {
    allowed: on && familyOfType(type) === 'hepatic', // only the acute types, also from a link
    accepted,
    source: list.source,
    versionLabel: list.versionLabel,
    classes: list.classes,
    classesOpen,
    toggleClasses: () => setClassesOpen((open) => !open),
    phrases: PHRASES.map((text, i) => ({ text, checked: checked[i], toggle: () => setChecked((before) => before.map((v, j) => (j === i ? !v : v))) })),
    canSearch: all,
    accept: () => {
      if (!all) return;
      keyValue.set(ACCEPTED_KEY, acceptanceOf(list));
      setAccepted(true);
    },
    openList: () => void browser.open(list.listUrl),
    query,
    setQuery,
    results, // null: nothing to search yet
  };
}
