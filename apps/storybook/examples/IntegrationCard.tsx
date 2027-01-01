// A service the app can connect to, with its state and its buttons.

import { useState } from 'react';
import { Webhook } from 'lucide-react';
import { IntegrationCard } from '@sckyzo/cosmos-react';

export function WebhookIntegration() {
  const [connected, setConnected] = useState(false);
  return (
    <IntegrationCard
      logo={<Webhook className="h-6 w-6" aria-hidden />}
      name="Webhook"
      description="Sends each alert to an address of yours."
      category="Alerts"
      status={connected ? 'connected' : 'available'}
      actionLabel={connected ? 'Disconnect' : 'Connect'}
      actionVariant={connected ? 'secondary' : 'primary'}
      onAction={() => setConnected(!connected)}
    />
  );
}
