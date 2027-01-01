// The app in French: the texts the components write, and the way they write dates and numbers.
// `frenchLabels` has them all; give only some keys to change a few words.

import { DateTime, LabelsProvider, Pagination } from '@sckyzo/cosmos-react';
import { frenchLabels } from '@sckyzo/cosmos-react/locales/fr';

export const App = () => (
  <LabelsProvider labels={frenchLabels} locale="fr-FR">
    <DateTime value="2027-01-01T10:32:00Z" timeZone="Europe/Paris" />
    <Pagination totalPages={12} />
  </LabelsProvider>
);
