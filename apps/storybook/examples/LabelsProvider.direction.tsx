// An app in Arabic, from right to left. `dir` on `<html>` mirrors every component, and the dictionary
// translates the texts they write; the keys left out stay in English.

import { useEffect } from 'react';
import { ErrorState, LabelsProvider, type LabelsInput } from '@sckyzo/cosmos-react';

const ar: LabelsInput = { errorState: { retry: 'أعد المحاولة' } };

export function ArabicApp({ reload }: { reload?: () => void }) {
  useEffect(() => {
    document.documentElement.lang = 'ar';
    document.documentElement.dir = 'rtl';
  }, []);
  return (
    <LabelsProvider labels={ar} locale="ar">
      <ErrorState title="تعذر تحميل البيانات" onRetry={() => reload?.()} />
    </LabelsProvider>
  );
}
