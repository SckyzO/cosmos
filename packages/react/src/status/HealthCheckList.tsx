import { clsx } from 'clsx';
import { ChevronRight } from 'lucide-react';
import { Fragment, useId, useMemo, useState, type CSSProperties } from 'react';
import { RelativeTime } from '../data/RelativeTime';
import { useControllableState } from '../hooks/useControllableState';
import { useLabels } from '../labels/labelsContext';
import { CodeBlock } from '../ui/CodeBlock';
import { Fold } from '../ui/Fold';
import {
  countStatuses,
  countsText,
  flattenChecks,
  formatLatency,
  groupWorst,
  nameParts,
  sortChecks,
  sortGroups,
  type HealthCheck,
  type HealthCheckGroup,
} from './health';
import { HEALTH_STATUS_LABELS } from './labels';
import { StatusBadge, type StatusBadgeProps } from './StatusBadge';
import type { HealthStatus } from './types';

export type HealthCheckListProps = {
  /** Checks outside any group, drawn first. */
  checks?: HealthCheck[];
  /**
   * Groups of checks: database, cache, queue, external APIs. A group nests, so a dependency
   * tree is groups inside groups, one level per dependency. Each header shows the worst status
   * under it and the counts, and collapses.
   */
  groups?: HealthCheckGroup[];
  /**
   * `severity` puts the failing checks first, and the group with the worst check first,
   * inside every level (critical, warning, unknown, info, OK; equals keep their order).
   * `none` keeps the order given. Default `none`.
   */
  sort?: 'none' | 'severity';
  /** `list` is one row per check, `grid` one small card per check, for a wall screen. Default `list`. */
  variant?: 'list' | 'grid';
  /** Ids of the collapsed groups. Controlled. */
  collapsedGroups?: string[];
  /** Ids of the groups collapsed at first, when uncontrolled. Default none: every group is open. */
  defaultCollapsedGroups?: string[];
  /** Called with the ids of the collapsed groups, once one is opened or closed. */
  onCollapsedGroupsChange?: (collapsedGroups: string[]) => void;
  /**
   * The most the name column of a row takes, a CSS length (`14rem`), from 48rem wide. Each row is
   * its own grid, so the column grows to this width whenever there is room, and the message gets
   * what is left: raise it for long identifiers, leave it for short names. Default `10rem`. The
   * name grows to `nameWidth` when the row has room, sharing the free space with the target. A
   * name wider than its column wraps after `_`, `-` and `.`.
   */
  nameWidth?: string;
  /**
   * `true` (default) draws the `list` variant on a card of its own. `false` drops the border, the
   * corners and the background, for a list placed in a card of the host's: the group headers keep
   * their tint, so the host's card brings a `--color-bg-panel` background and corners that clip
   * (`overflow-hidden` with a radius), which the headers' tint and the rows' borders rely on. The
   * `grid` variant has nothing to drop: each check is a card already.
   */
  card?: boolean;
  /** Accessible name of the list. */
  ariaLabel?: string;
  /** Freezes the "last check" texts at this moment. For stories and tests. */
  now?: Date | number;
  className?: string;
};

// The accent edge of a card, and the tint of the ones that need a look.
const CARD_EDGE: Record<HealthStatus, string> = {
  OK: 'border-t-green-500',
  WARN: 'border-t-amber-500 bg-amber-50/50 dark:bg-amber-500/5',
  CRIT: 'border-t-red-500 bg-red-50/50 dark:bg-red-500/5',
  UNKNOWN: 'border-t-gray-500 dark:border-t-gray-400',
  INFO: 'border-t-blue-500',
};

// The disclosure chevron of a check and of a group: it points to the end of the line when closed
// (turned around in right to left) and turns down as the block unfolds.
const Chevron = ({ open }: { open: boolean }) => (
  <ChevronRight
    aria-hidden="true"
    className={clsx(
      'size-4 shrink-0 transition-transform duration-(--cosmos-motion-base) ease-(--cosmos-ease-in-out)',
      open ? 'rotate-90' : 'rtl:rotate-180'
    )}
  />
);

type CheckProps = {
  check: HealthCheck;
  open: boolean;
  onToggle: () => void;
  outputId: string;
  now?: Date | number;
};

// A name that may wrap after `_`, `-` and `.`: a <wbr> there, and nothing else (the text and the
// accessible name stay the name).
const WrappingName = ({ name }: { name: string }) => (
  <bdi>
    {nameParts(name).map((part, i) => (
      <Fragment key={i}>
        {i > 0 && <wbr />}
        {part}
      </Fragment>
    ))}
  </bdi>
);

// The name of a check, a toggle when it has an output to show.
const CheckName = ({
  check,
  open,
  onToggle,
  outputId,
  className,
}: Omit<CheckProps, 'now'> & { className?: string }) =>
  check.output === undefined ? (
    <span
      className={clsx(
        'min-w-0 font-medium break-words text-[var(--color-text-primary)]',
        className
      )}
    >
      <WrappingName name={check.name} />
    </span>
  ) : (
    <button
      type="button"
      aria-expanded={open}
      aria-controls={outputId}
      onClick={() => onToggle()}
      className={clsx(
        'focus-visible:focus-indicator -mx-1 flex min-w-0 items-center gap-1 rounded-sm px-1 text-start font-medium text-[var(--color-text-primary)] focus-visible:ring-inset',
        className
      )}
    >
      <Chevron open={open} />
      <span className="min-w-0 break-words">
        <WrappingName name={check.name} />
      </span>
    </button>
  );

// The output of a check, unfolding under it. The space above it is inside the fold, so a closed
// output takes none: a row adds it as padding, a card as the gap its flex column would leave
// (`-mt-1.5` takes the gap back while it is folded).
const Output = ({
  check,
  open,
  outputId,
  className,
  inset,
}: Pick<CheckProps, 'check' | 'open' | 'outputId'> & { className?: string; inset: string }) =>
  check.output === undefined ? null : (
    <Fold id={outputId} open={open} lazy className={className}>
      <div className={inset}>
        <CodeBlock code={check.output} />
      </div>
    </Fold>
  );

// A status badge that says the status in full, as the dictionary has it.
const NamedStatus = (props: Omit<StatusBadgeProps, 'label'>) => {
  const names = useLabels('healthStatus', HEALTH_STATUS_LABELS);
  return <StatusBadge {...props} label={names[props.status]} />;
};

const Dash = () => (
  <span aria-hidden="true" className="text-[var(--color-text-muted)] @max-[48rem]:hidden">
    —
  </span>
);

const CheckRow = ({ check, open, onToggle, outputId, now }: CheckProps) => (
  <li
    className={clsx(
      'py-row-12 border-b border-[var(--color-border)] px-4 text-sm text-[var(--color-text-secondary)] last:border-b-0',
      (check.status === 'WARN' || check.status === 'CRIT') && 'bg-gray-50/60 dark:bg-white/[0.02]'
    )}
  >
    {/* Three layouts, by the list's own width. Under 30rem the parts stack. From 30rem to 48rem
        two lines: the badge, the name, the latency and the last check; then the target and the
        message under the name. From 48rem one row of columns: the name and the message keep at
        least 6rem and 12rem; the name and the target then grow to their widths and the message
        takes the rest, so in a tight row the target gives way first. */}
    <div className="flex flex-col gap-1.5 @min-[30rem]:@max-[48rem]:grid @min-[30rem]:@max-[48rem]:grid-cols-[6.5rem_minmax(0,1fr)_auto_auto] @min-[30rem]:@max-[48rem]:items-center @min-[30rem]:@max-[48rem]:gap-3 @min-[48rem]:grid @min-[48rem]:grid-cols-[6.5rem_minmax(6rem,var(--cosmos-check-name-width,10rem))_minmax(0,12rem)_minmax(12rem,1fr)_5rem_7rem] @min-[48rem]:items-center @min-[48rem]:gap-3">
      <span className="@min-[30rem]:@max-[48rem]:col-start-1 @min-[30rem]:@max-[48rem]:row-start-1">
        <NamedStatus status={check.status} />
      </span>
      <CheckName
        check={check}
        open={open}
        onToggle={onToggle}
        outputId={outputId}
        className="@min-[30rem]:@max-[48rem]:col-start-2 @min-[30rem]:@max-[48rem]:row-start-1"
      />
      {/* The target and the message: stacked under 30rem, one wrapping line under the name at the
          middle width, and the columns of the row from 48rem (the wrapper steps aside). */}
      <div className="flex min-w-0 flex-col gap-1.5 @min-[30rem]:@max-[48rem]:col-span-3 @min-[30rem]:@max-[48rem]:col-start-2 @min-[30rem]:@max-[48rem]:row-start-2 @min-[30rem]:@max-[48rem]:block @min-[48rem]:contents">
        {check.target ? (
          <span className="font-mono text-xs break-all text-[var(--color-text-secondary)] @min-[30rem]:@max-[48rem]:me-2 @min-[48rem]:truncate">
            <bdi>{check.target}</bdi>
          </span>
        ) : (
          <Dash />
        )}
        {check.message ? (
          <span className="min-w-0 break-words">
            <bdi>{check.message}</bdi>
          </span>
        ) : (
          <Dash />
        )}
      </div>
      {check.latency !== undefined ? (
        <span className="tabular-nums @min-[30rem]:@max-[48rem]:col-start-3 @min-[30rem]:@max-[48rem]:row-start-1 @min-[48rem]:text-end">
          <bdi>{formatLatency(check.latency)}</bdi>
        </span>
      ) : (
        <Dash />
      )}
      {check.checkedAt !== undefined ? (
        <span className="text-[var(--color-text-secondary)] tabular-nums @min-[30rem]:@max-[48rem]:col-start-4 @min-[30rem]:@max-[48rem]:row-start-1 @min-[48rem]:text-end">
          <RelativeTime value={check.checkedAt} now={now} />
        </span>
      ) : (
        <Dash />
      )}
    </div>
    <Output
      check={check}
      open={open}
      outputId={outputId}
      className="@min-[30rem]:@max-[48rem]:ms-[7.25rem] @min-[48rem]:ms-[7.25rem]"
      inset="pt-3"
    />
  </li>
);

const CheckCard = ({ check, open, onToggle, outputId, now }: CheckProps) => (
  <li
    className={clsx(
      'flex min-w-0 flex-col gap-1.5 rounded-xl border border-t-4 border-[var(--color-border)] bg-[var(--color-bg-panel)] p-3.5 text-sm',
      CARD_EDGE[check.status]
    )}
  >
    <div className="flex items-start gap-2">
      <div className="min-w-0 flex-1">
        <CheckName check={check} open={open} onToggle={onToggle} outputId={outputId} />
      </div>
      <NamedStatus status={check.status} size="sm" />
    </div>
    {check.target && (
      <span className="font-mono text-xs break-all text-[var(--color-text-secondary)]">
        <bdi>{check.target}</bdi>
      </span>
    )}
    {check.message && (
      <p className="m-0 break-words text-[var(--color-text-secondary)]">
        <bdi>{check.message}</bdi>
      </p>
    )}
    <Output check={check} open={open} outputId={outputId} className="-mt-1.5" inset="pt-1.5" />
    {(check.latency !== undefined || check.checkedAt !== undefined) && (
      <div className="mt-auto flex justify-between gap-2 pt-1 text-xs text-[var(--color-text-secondary)]">
        <span className="tabular-nums">
          {check.latency !== undefined ? <bdi>{formatLatency(check.latency)}</bdi> : ''}
        </span>
        {check.checkedAt !== undefined && <RelativeTime value={check.checkedAt} now={now} />}
      </div>
    )}
  </li>
);

/**
 * HealthCheckList — the checks of a system, as rows or as cards, in groups that collapse.
 *
 * Every row says its status in words (a badge), then the name, target, message, latency and
 * time of the last check. A check with an `output` has a toggle on its name that shows the raw
 * output in a code block. `sort="severity"` puts the failing checks, and the groups holding
 * them, first. Groups nest: use one level per dependency to read a dependency tree.
 */
export const HealthCheckList = ({
  checks = [],
  groups = [],
  sort = 'none',
  variant = 'list',
  collapsedGroups,
  defaultCollapsedGroups = [],
  onCollapsedGroupsChange,
  nameWidth,
  card = true,
  ariaLabel,
  now,
  className,
}: HealthCheckListProps) => {
  const names = useLabels('healthStatus', HEALTH_STATUS_LABELS);
  const uid = useId();
  const [collapsed, setCollapsed] = useControllableState<string[]>({
    value: collapsedGroups,
    defaultValue: defaultCollapsedGroups,
    onChange: onCollapsedGroupsChange,
    name: 'HealthCheckList.collapsedGroups',
  });
  const [expanded, setExpanded] = useState<string[]>([]);
  const shownChecks = useMemo(
    () => (sort === 'severity' ? sortChecks(checks) : checks),
    [checks, sort]
  );
  const shownGroups = useMemo(
    () => (sort === 'severity' ? sortGroups(groups) : groups),
    [groups, sort]
  );

  const toggleOutput = (id: string) =>
    setExpanded((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));
  const toggleGroup = (id: string) =>
    setCollapsed((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));

  const renderChecks = (list: HealthCheck[], scope: string) => {
    if (list.length === 0) return null;
    const Item = variant === 'grid' ? CheckCard : CheckRow;
    return (
      <ul
        className={clsx(
          'm-0 list-none p-0',
          variant === 'grid' &&
            'grid grid-cols-[repeat(auto-fill,minmax(min(100%,13rem),1fr))] gap-3 p-4'
        )}
      >
        {list.map((check) => {
          const key = `${scope}-${check.id}`;
          return (
            <Item
              key={check.id}
              check={check}
              open={expanded.includes(key)}
              onToggle={() => toggleOutput(key)}
              outputId={`${uid}-out-${key}`}
              now={now}
            />
          );
        })}
      </ul>
    );
  };

  const renderGroup = (group: HealthCheckGroup, path: string, depth: number) => {
    const panelId = `${uid}-group-${path}`;
    const isCollapsed = collapsed.includes(group.id);
    const everything = flattenChecks([group]);
    const counts = countStatuses(everything);
    return (
      <div
        key={group.id}
        className={clsx(
          depth > 0 && 'border-t border-[var(--color-border)]',
          depth === 0 &&
            variant === 'grid' &&
            'overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-panel)]'
        )}
      >
        <button
          type="button"
          aria-expanded={!isCollapsed}
          aria-controls={panelId}
          onClick={() => toggleGroup(group.id)}
          style={{ paddingInlineStart: `${1 + depth * 1.25}rem` }}
          className="focus-visible:focus-indicator min-h-ctrl-44 flex w-full flex-wrap items-center gap-x-2.5 gap-y-1 border-b border-[var(--color-border)] bg-gray-50 py-2 pe-4 text-start text-sm font-semibold text-[var(--color-text-primary)] focus-visible:ring-inset dark:bg-black/20"
        >
          <Chevron open={!isCollapsed} />
          <span className="min-w-0 break-words">
            <bdi>{group.name}</bdi>
          </span>
          <NamedStatus status={groupWorst(group)} />
          <span className="text-xs font-normal text-[var(--color-text-secondary)]">
            <bdi>{countsText(counts, names)}</bdi>
          </span>
        </button>
        <Fold id={panelId} open={!isCollapsed}>
          {renderChecks(group.checks ?? [], path)}
          {(group.groups ?? []).map((child, i) => renderGroup(child, `${path}-${i}`, depth + 1))}
        </Fold>
      </div>
    );
  };

  return (
    <div
      role={ariaLabel ? 'group' : undefined}
      aria-label={ariaLabel}
      style={
        nameWidth === undefined
          ? undefined
          : ({ '--cosmos-check-name-width': nameWidth } as CSSProperties)
      }
      className={clsx(
        // The rows lay their columns out from the list's own width, not the screen's: in a card the
        // list is narrower than the screen, and a grid of fixed columns left the message nothing.
        variant === 'list' && '@container overflow-hidden',
        variant === 'list' &&
          card &&
          'rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-panel)]',
        variant === 'grid' && 'flex flex-col gap-4',
        className
      )}
    >
      {renderChecks(shownChecks, 'top')}
      {shownGroups.map((group, i) => renderGroup(group, String(i), 0))}
    </div>
  );
};
