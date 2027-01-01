// A button that appears once the page has scrolled 600px, and takes it back to the top.

import { BackToTopFab } from '@sckyzo/cosmos-react';

export const LongPage = () => (
  <>
    <article className="space-y-4">
      {Array.from({ length: 60 }, (_, index) => (
        <p key={index}>Paragraph {index + 1}</p>
      ))}
    </article>
    <BackToTopFab threshold={600} />
  </>
);
