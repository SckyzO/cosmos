// A reload now, and one every so often: the menu beside the button picks the interval.
// `useAutoRefresh` runs the timer, and remembers the interval under the key you give it.

import { useState } from 'react';
import { RefreshButton, useAutoRefresh } from '@sckyzo/cosmos-react';

export function AlertsRefresh({ load = async () => {} }: { load?: () => Promise<void> }) {
  const [refreshing, setRefreshing] = useState(false);
  const refresh = () => {
    setRefreshing(true);
    return load().finally(() => setRefreshing(false));
  };
  const { autoRefreshMs, onIntervalChange } = useAutoRefresh('alerts', refresh);
  return (
    <RefreshButton
      refreshing={refreshing}
      onRefresh={refresh}
      autoRefreshMs={autoRefreshMs}
      onIntervalChange={onIntervalChange}
    />
  );
}
