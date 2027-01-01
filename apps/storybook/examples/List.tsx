// A list in a text, with a check before each line.

import { List } from '@sckyzo/cosmos-react';

export const PlanFeatures = () => (
  <List marker="check">
    <List.Item>128 hosts</List.Item>
    <List.Item>90 days of history</List.Item>
    <List.Item>Alerts by email and webhook</List.Item>
  </List>
);
