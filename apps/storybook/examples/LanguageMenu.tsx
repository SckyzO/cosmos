// The language of the app. `LabelsProvider` gives its texts to every component under it; the French
// ones load when they are needed.

import { useState } from 'react';
import { LabelsProvider, LanguageMenu, Pagination, type CosmosLabels } from '@sckyzo/cosmos-react';

export function LanguageSetting() {
  const [language, setLanguage] = useState('en');
  const [labels, setLabels] = useState<Partial<CosmosLabels>>({});
  const change = async (next: string) => {
    setLabels(next === 'fr' ? (await import('@sckyzo/cosmos-react/locales/fr')).frenchLabels : {});
    setLanguage(next);
  };
  return (
    <LabelsProvider labels={labels}>
      <LanguageMenu value={language} languages={['en', 'fr']} onChange={change} />
      <Pagination totalPages={12} />
    </LabelsProvider>
  );
}
