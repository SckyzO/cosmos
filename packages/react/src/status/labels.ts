// The English the status components write, their part of `CosmosLabels` (`englishLabels`).

import { createElement, Fragment, type ReactNode } from 'react';
import type { HealthStatus } from './types';

// Words around a node: a label that holds a time to set apart is handed it as a node.
const sentence = (...parts: ReactNode[]) => createElement(Fragment, null, ...parts);

/**
 * The status in full, keyed by status code, for the name of a cell or a node, a legend, a count:
 * `OK`, `Warning`, `Critical`, `Unknown`, `Info`. One reading for every health component.
 */
export type HealthStatusLabels = Record<HealthStatus, string>;

/**
 * The status as a code, keyed by status code, for the text of a badge and the name of a dot:
 * `OK`, `WARN`, `CRIT`, `UNKNOWN`, `INFO`. Read by `StatusBadge`, `HealthDot` and the counts of
 * `NodeGrid`.
 */
export type StatusBadgeLabels = Record<HealthStatus, string>;

/** The headline of each status, keyed by status code, and the words around the counts. */
export type HealthSummaryLabels = Record<HealthStatus, string> & {
  /** Name of the group when the host gives no `ariaLabel`. Default `System health`. */
  group: string;
  /** The detail with no check at all. Default `No checks`. */
  noChecks: string;
  /** The detail when none needs attention, from the number of checks. Default `12 checks, none need attention`. */
  allClear: (total: number) => string;
  /** The detail when some do. Default `3 of 12 checks need attention`. */
  needAttention: (attention: number, total: number) => string;
  /** The words before the relative time of the last check. Default ` last check `, with its spaces. */
  lastCheck: string;
  /** Read out after the headline when the data is stale. Default `, stale data`. */
  staleNote: string;
};

export type HealthCheckListLabels = {
  /** Read out next to the status of a check of `highlightedChecks`. Default `Highlighted`. */
  highlighted: string;
};

export type HealthMatrixLabels = {
  /** The text of the first header cell when the host gives no `rowHeader`. Default `Service`. */
  rowHeader: string;
  /** Name of the legend. Default `Legend`. */
  legend: string;
  /** Heading of the strip of the rows that need attention. Default `Needs attention`. */
  needsAttention: string;
  /** What the strip says of the rows, from how many need attention. Default `2 of 12 rows`. */
  attentionRows: (attention: number, total: number) => string;
  /**
   * Name of the button of a cell. `status` is the status in full, `null` for a service that does not
   * run there. Default `API on prod: Critical`, `API on prod: no data`, `API on prod: OK, stale`.
   */
  cell: (row: string, column: string, status: string | null, stale: boolean) => string;
  /** Name of the popover of a cell. Default `API on prod`. */
  cellDetail: (row: string, column: string) => string;
  /** The time in the popover, handed the relative time as a node. Default `Checked 4 minutes ago`. */
  checked: (when: ReactNode) => ReactNode;
};

export type NodeGridLabels = {
  /** Name of the grid when the host gives no `ariaLabel`. Default `Node health`. */
  grid: string;
  /** Name of the legend. Default `Legend`. */
  legend: string;
  /** What is said when `show="alerting"` leaves no node to draw. Default `All nodes healthy`. */
  allHealthy: string;
  /** What is said when there is no node at all. Default `No nodes`. */
  noNodes: string;
  /**
   * The name of a node: its label, its state's label or its status in full, its marker's label when
   * it carries one, then its `nameDetail`. Default `node-07, Critical`,
   * `c017, Maintenance, error under maintenance`, `web-01, Critical, last reading 2 h ago`.
   */
  node: (name: string, status: string, marker?: string, nameDetail?: string) => string;
  /** How many nodes a group holds, on its line with `showGroupCounts`. Default `1 node`, `24 nodes`. */
  groupSize: (count: number) => string;
};

export type NodeStateBarLabels = {
  /** One state in the bar's name, from its label and its count. Default `Idle 6`. */
  count: (label: string, count: number) => string;
  /** The bar's name, from the states it draws, in their order. Default `Idle 6, Mixed 4`. */
  summary: (parts: string[]) => string;
  /** The bar's name when no state has a node. Default `No nodes`. */
  empty: string;
};

export type StaleBadgeLabels = {
  /** The mark of stale data, handed the relative time as a node. Default `Stale · 4 minutes ago`. */
  stale: (since: ReactNode) => ReactNode;
  /** The mark of data still coming in, handed the relative time as a node. Default `Updated 12 seconds ago`. */
  fresh: (since: ReactNode) => ReactNode;
  /** The mark of a source that never answered. Default `No data yet`. */
  never: string;
};

export const HEALTH_STATUS_LABELS: HealthStatusLabels = {
  OK: 'OK',
  WARN: 'Warning',
  CRIT: 'Critical',
  UNKNOWN: 'Unknown',
  INFO: 'Info',
};

export const HEALTH_CHECK_LIST_LABELS: HealthCheckListLabels = {
  highlighted: 'Highlighted',
};

export const STATUS_BADGE_LABELS: StatusBadgeLabels = {
  OK: 'OK',
  WARN: 'WARN',
  CRIT: 'CRIT',
  UNKNOWN: 'UNKNOWN',
  INFO: 'INFO',
};

export const HEALTH_SUMMARY_LABELS: HealthSummaryLabels = {
  OK: 'All systems operational',
  WARN: 'Degraded performance',
  CRIT: 'Major outage',
  UNKNOWN: 'Status unknown',
  INFO: 'Operational, with notices',
  group: 'System health',
  noChecks: 'No checks',
  allClear: (total) => `${total} ${total === 1 ? 'check' : 'checks'}, none need attention`,
  needAttention: (attention, total) =>
    `${attention} of ${total} ${total === 1 ? 'check needs' : 'checks need'} attention`,
  lastCheck: ' last check ',
  staleNote: ', stale data',
};

export const HEALTH_MATRIX_LABELS: HealthMatrixLabels = {
  rowHeader: 'Service',
  legend: 'Legend',
  needsAttention: 'Needs attention',
  attentionRows: (attention, total) => `${attention} of ${total} ${total === 1 ? 'row' : 'rows'}`,
  cell: (row, column, status, stale) =>
    `${row} on ${column}: ${status ?? 'no data'}${stale ? ', stale' : ''}`,
  cellDetail: (row, column) => `${row} on ${column}`,
  checked: (when) => sentence('Checked ', when),
};

export const NODE_GRID_LABELS: NodeGridLabels = {
  grid: 'Node health',
  legend: 'Legend',
  allHealthy: 'All nodes healthy',
  noNodes: 'No nodes',
  node: (name, status, marker, nameDetail) =>
    [name, status, marker, nameDetail].filter((part) => part !== undefined).join(', '),
  groupSize: (count) => `${count} ${count === 1 ? 'node' : 'nodes'}`,
};

export const NODE_STATE_BAR_LABELS: NodeStateBarLabels = {
  count: (label, count) => `${label} ${count}`,
  summary: (parts) => parts.join(', '),
  empty: 'No nodes',
};

export const STALE_BADGE_LABELS: StaleBadgeLabels = {
  stale: (since) => sentence('Stale · ', since),
  fresh: (since) => sentence('Updated ', since),
  never: 'No data yet',
};
