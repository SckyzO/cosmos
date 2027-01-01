// A file to copy, with its name, its line numbers and one line marked. For colors, import the same
// component from `@sckyzo/cosmos-react/code`, which needs `shiki`.

import { CodeBlock } from '@sckyzo/cosmos-react';

const CODE = `services:
  agent:
    image: acme/agent:2.4
    restart: always`;

export const ComposeFile = () => (
  <CodeBlock
    filename="compose.yml"
    language="yaml"
    code={CODE}
    lineNumbers
    highlightLines={[3]}
    showCopy
  />
);
