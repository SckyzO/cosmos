// The steps of a form. The app keeps the current one, and shows its content under it.

import { useState } from 'react';
import { Button, Stepper } from '@sckyzo/cosmos-react';

const STEPS = [
  { title: 'Account', description: 'Who you are' },
  { title: 'Cluster', description: 'What you monitor' },
  { title: 'Alerts', description: 'Who is told' },
];

export function Setup() {
  const [step, setStep] = useState(0);
  return (
    <div className="space-y-6">
      <Stepper current={step} clickable onStepClick={setStep}>
        {STEPS.map(({ title, description }) => (
          <Stepper.Step key={title} description={description}>
            {title}
          </Stepper.Step>
        ))}
      </Stepper>
      <p>The fields of “{STEPS[step].title}”.</p>
      <div className="flex justify-between">
        <Button variant="secondary" disabled={step === 0} onClick={() => setStep(step - 1)}>
          Back
        </Button>
        <Button disabled={step === STEPS.length - 1} onClick={() => setStep(step + 1)}>
          Next
        </Button>
      </div>
    </div>
  );
}
