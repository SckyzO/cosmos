// The log of a job by step, as a CI shows it, with the step that failed open. The durations are in
// milliseconds.

import { JobLog } from '@sckyzo/cosmos-react';

export const DeployLog = () => (
  <JobLog
    title="Deploy"
    status="failed"
    duration={94_000}
    steps={[
      { id: 'build', name: 'Build', status: 'passed', duration: 62_000, lines: ['Built in 62 s'] },
      {
        id: 'push',
        name: 'Push the image',
        status: 'failed',
        duration: 32_000,
        lines: ['Pushing acme/agent:2.4', 'Error: no space left on device'],
      },
    ]}
  />
);
