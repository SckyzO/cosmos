// The same component with colors. It is an entry of its own, which needs `shiki`: an app that shows
// no code in color does not ship it.

import { CodeBlock } from '@sckyzo/cosmos-react/code';

export const Query = () => (
  <CodeBlock
    language="sql"
    code="select host, load from nodes where load > 80 order by load desc;"
  />
);
