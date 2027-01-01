# Status: labels

<!-- Written by `make api-docs` from the TypeScript sources. Do not edit. -->

The texts the components of the Status group write, to translate or to reword: give them to `LabelsProvider` (`ChartLabelsProvider` for a chart) or to the `labels` of a component. [The props](../status.md).

## StatusBadgeLabels (type)

The status as a code, keyed by status code, for the text of a badge and the name of a dot:
`OK`, `WARN`, `CRIT`, `UNKNOWN`, `INFO`. Read by `StatusBadge`, `HealthDot` and the counts of
`NodeGrid`.

```ts
type StatusBadgeLabels = Record<HealthStatus, string>;
```

## StaleBadgeLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `stale` | `(since: ReactNode) => ReactNode` | `Stale · 4 minutes ago` | The mark of stale data, handed the relative time as a node. Default `Stale · 4 minutes ago`. |
| `fresh` | `(since: ReactNode) => ReactNode` | `Updated 12 seconds ago` | The mark of data still coming in, handed the relative time as a node. Default `Updated 12 seconds ago`. |
| `never` | `string` | `'No data yet'` | The mark of a source that never answered. Default `No data yet`. |
