// Two plans side by side, the second put forward.

import { Button, PlanCard } from '@sckyzo/cosmos-react';

export const Plans = ({ choose }: { choose?: (plan: string) => void }) => (
  <div className="grid gap-6 md:grid-cols-2">
    <PlanCard
      name="Team"
      description="For one cluster."
      price={29}
      currency="EUR"
      period="/month"
      features={[{ label: '128 hosts' }, { label: 'Single sign-on', included: false }]}
      current
    />
    <PlanCard
      name="Company"
      description="For all of them."
      price={99}
      currency="EUR"
      period="/month"
      highlighted
      highlightLabel="Most popular"
      features={[{ label: 'Any number of hosts' }, { label: 'Single sign-on' }]}
      action={<Button onClick={() => choose?.('company')}>Upgrade</Button>}
    />
  </div>
);
