// The stages of a process with their counts, and the share that goes on to the next. A click picks
// one, a second click on it clears the choice.

import { useState } from 'react';
import { PipelineStages } from '@sckyzo/cosmos-react';

export function JobStages() {
  const [stage, setStage] = useState<string | null>(null);
  return (
    <PipelineStages
      stages={[
        { id: 'queued', label: 'Queued', count: 420 },
        { id: 'running', label: 'Running', count: 312 },
        { id: 'done', label: 'Done', count: 287, intent: 'success' },
      ]}
      showConversion
      clearable
      selectedId={stage}
      onSelectedChange={setStage}
    />
  );
}
