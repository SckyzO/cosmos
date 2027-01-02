import { clsx } from 'clsx';
import { ArrowDown, ArrowUp, ChevronRight } from 'lucide-react';
import {
  Fragment,
  useCallback,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { TimeLabel, TimePlaceholder } from '../data/TimeLabel';
import { formatDateTime, toTimestamp } from '../data/time';
import { useControllableState } from '../hooks/useControllableState';
import { useIsClient } from '../hooks/useIsClient';
import { useScrollFade } from '../hooks/useScrollFade';
import { useVirtualWindow } from '../hooks/useVirtualWindow';
import { Button } from '../ui/Button';
import { mergeRefs } from '../ui/mergeRefs';
import { LOG_MESSAGE_CLASS, LogLevelBadge, type LogTone } from './LogLevelBadge';
import {
  announceErrors,
  compileLogSearch,
  filterLogLines,
  findLogMatches,
  formatLogField,
  newLinesSince,
  parseLogLevel,
  splitLogMatches,
} from './log-lines';
import { GROW_IN } from './growIn';
import { type LogViewerLabels } from './labels';
import { useFollowEnd, type LaidOutLines, type LineBox } from './useFollowEnd';
import { LogViewerLabelsContext, useLogViewerLabels } from './useLogLabels';
import {
  detailSlots,
  lineAt,
  lineWindow,
  slotOf,
  totalSlots,
  type ExpandedBlock,
  type LineWindow,
} from './log-window';
import type { LogColumn, LogLevelKey, LogLine, LogLineId, LogOrder } from './types';

export type LogDensity = 'compact' | 'comfortable';

export type LogViewerProps = {
  /**
   * The lines of the buffer, oldest first, whatever the `order` they are drawn in. The host
   * fetches, streams and trims them; each `id` is unique and stays the same from one render to
   * the next.
   */
  lines: readonly LogLine[];
  /** Accessible name of the log. Default `Log`. Name it, or point `aria-labelledby` at a heading. */
  'aria-label'?: string;
  /** Id of an element that names the log, instead of `aria-label`. */
  'aria-labelledby'?: string;
  /**
   * `terminal` (default) is a dark panel in every theme, as a console is. `surface` follows the
   * theme: for a card on a dashboard.
   */
  tone?: LogTone;
  /** `compact` (default) is one line per record; `comfortable` puts the message under its details. */
  density?: LogDensity;
  /**
   * Wrap the long lines (`true`), or keep each on one line and scroll sideways (`false`, default).
   * Wrapped lines have no fixed height, so they are all drawn, not windowed: keep the buffer to a
   * few thousand lines, or leave `wrap` off for a larger one.
   */
  wrap?: boolean;
  /**
   * Cut a message at the end of its row with `…`, instead of scrolling sideways: for an excerpt of
   * a few lines in a card, with `height="auto"`. The whole message stays in the page, for a screen
   * reader and in a `title`; give a keyboard a way to it with `onLineClick`. A `search` match
   * past the cut is counted but not seen. `wrap` wins over it.
   * Default `false`.
   */
  truncate?: boolean;
  /** Where the newest line sits: last, like a tail (`newest-last`, default), or first. */
  order?: LogOrder;
  /** The parts of a row to draw, besides the message. Default all of them. */
  columns?: readonly LogColumn[];
  /** Number the lines, from 1, in the order of `lines` (a trimmed buffer renumbers). Default `false`. */
  lineNumbers?: boolean;
  /**
   * Stay at the end while lines arrive (`true`), at the newest line: the bottom for `newest-last`,
   * the top for `newest-first`. Scrolling away from the end pauses it, and scrolling back to the
   * end, or the "Jump to latest" button, resumes it. Controlled; defaults to `defaultFollow`.
   */
  follow?: boolean;
  /** Initial `follow` while uncontrolled. Default `true`. */
  defaultFollow?: boolean;
  /** Called with the state to move to when the reader scrolls away from the end or back to it. */
  onFollowChange?: (follow: boolean) => void;
  /**
   * The levels to show. Left out, all of them; an empty list shows nothing. Pair it with the
   * toolbar's `activeLevels`.
   */
  activeLevels?: readonly LogLevelKey[];
  /** The sources to show. Left out or empty, all of them. Pair it with the toolbar's `activeSources`. */
  activeSources?: readonly string[];
  /**
   * The text to find in the messages and sources, highlighted in every line. Case-insensitive.
   * Empty or left out, no search.
   */
  search?: string;
  /** Read `search` as a regular expression. A pattern that does not compile finds nothing. Default `false`. */
  searchRegex?: boolean;
  /**
   * Which match is the active one, counted from 0 among the lines that match: it is drawn
   * stronger, and scrolled into view when this or the search changes, which pauses a viewer that
   * follows. Held by the host (`LogToolbar` moves it with previous and next, wrapping around);
   * clamped to the matches there are. Left out, the matches are highlighted and nothing scrolls.
   */
  activeMatch?: number;
  /** Called with the number of lines that match, whenever it changes (also to 0). */
  onMatchCountChange?: (count: number) => void;
  /** Ids of the expanded lines, when controlled. */
  expandedIds?: readonly LogLineId[];
  /** Ids of the lines expanded at first, when uncontrolled. None by default. */
  defaultExpandedIds?: readonly LogLineId[];
  /** Called with the ids to move to when a line is expanded or collapsed. */
  onExpandedIdsChange?: (ids: readonly LogLineId[]) => void;
  /**
   * Adds an "Open details" button to an expanded line, called with it: open a `LogEntryDetail` in
   * a drawer or a side panel.
   */
  onOpenLine?: (line: LogLine) => void;
  /**
   * Makes each line a button (`role="button"`, not a `<button>`, so its text stays selectable): a
   * click, Enter or Space calls this with the line, to open its details or jump to its host. A
   * click that ends a text selection in the line, or reaches into it, does not call it. Copy a
   * clickable line by dragging over its text: a double-click selects a word, and opens the line.
   * The expand toggle stays apart and does not call it. Every drawn line is a tab stop, about forty
   * in a window.
   */
  onLineClick?: (line: LogLine) => void;
  /** The line to mark as the one in focus (`aria-current`), as in the context of an entry. */
  currentId?: LogLineId;
  /**
   * Announce the error and fatal lines that arrive to screen readers, in a polite live region of
   * their own: up to three, then the count of the rest. Off by default, as is every other line: a
   * stream read aloud line by line cannot be followed.
   */
  announceErrors?: boolean;
  /** The texts it and its parts write, over `LabelsProvider`'s `logViewer` and the English defaults. */
  labels?: Partial<LogViewerLabels>;
  /** BCP 47 tag for the times (`fr-FR`). Default: the browser's language. */
  locale?: string;
  /** IANA zone for the times (`Asia/Tokyo`). Default: the browser's zone. */
  timeZone?: string;
  /** Adds the zone's short name ("UTC", "GMT+9") after each time, as on `DateTime`. Default `false`. */
  showZone?: boolean;
  /** The height of the viewer: a CSS length, or a number of px. Default `24rem`. */
  height?: number | string;
  className?: string;
  /** Ref to the scrolling element (`role="log"`). */
  ref?: Ref<HTMLDivElement>;
};

const DEFAULT_COLUMNS: readonly LogColumn[] = ['time', 'level', 'source'];
const NONE: readonly never[] = [];
const OVERSCAN = 8;
// What the first render assumes for a row, before the real one is measured, in px.
const ESTIMATE: Record<LogDensity, number> = { compact: 20, comfortable: 52 };
export const TIME_OPTIONS: Intl.DateTimeFormatOptions = {
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  fractionalSecondDigits: 3,
  hourCycle: 'h23',
};

export const TONE = {
  terminal: {
    root: 'bg-slate-950 text-slate-300',
    muted: 'text-slate-400',
    source: 'text-sky-300',
    hover: 'hover:bg-white/5',
    expanded: 'bg-slate-900',
    current: 'bg-sky-500/15',
    activeMatch: 'bg-amber-500/10',
    mark: 'bg-amber-500/40 text-white',
    markActive: 'bg-amber-300 text-slate-950',
    divider: 'border-slate-800',
    button: 'text-slate-400 hover:bg-white/10 hover:text-white',
  },
  surface: {
    root: 'bg-white text-gray-800 dark:bg-gray-900 dark:text-gray-200',
    muted: 'text-gray-600 dark:text-gray-400',
    source: 'text-gray-700 dark:text-gray-300',
    hover: 'hover:bg-gray-50 dark:hover:bg-white/5',
    expanded: 'bg-gray-50 dark:bg-white/5',
    current: 'bg-brand-500/10',
    activeMatch: 'bg-amber-500/10',
    mark: 'bg-yellow-200 text-gray-900 dark:bg-yellow-400/30 dark:text-yellow-50',
    markActive: 'bg-amber-400 text-gray-950',
    divider: 'border-gray-100 dark:border-gray-800',
    button:
      'text-gray-500 hover:bg-gray-100 hover:text-gray-800 dark:hover:bg-white/10 dark:hover:text-white',
  },
} as const;

// The lines whose Space is down: a keyup calls only for the line whose keydown it follows.
const SPACE_DOWN = new WeakSet<Element>();

const hasDetails = (line: LogLine) =>
  (line.fields !== undefined && Object.keys(line.fields).length > 0) || !!line.stack;

/** Text with the matches of the search drawn as `<mark>`s. Only ever text nodes: nothing is parsed as HTML. */
const Highlighted = ({
  text,
  expression,
  active,
  tone,
}: {
  text: string;
  expression: RegExp | null;
  active: boolean;
  tone: LogTone;
}) => {
  if (expression === null) return text;
  const segments = splitLogMatches(text, expression);
  if (segments.length === 1 && !segments[0]!.match) return text;
  return segments.map((segment, index) =>
    segment.match ? (
      <mark
        key={index}
        className={clsx('rounded-xs', active ? TONE[tone].markActive : TONE[tone].mark)}
      >
        {segment.text}
      </mark>
    ) : (
      <Fragment key={index}>{segment.text}</Fragment>
    )
  );
};

type RowProps = {
  line: LogLine;
  /** Position in the drawn order, for the line number and `data-index`. */
  index: number;
  number: number | null;
  tone: LogTone;
  density: LogDensity;
  wrap: boolean;
  truncate: boolean;
  columns: readonly LogColumn[];
  expression: RegExp | null;
  matchState: 'none' | 'match' | 'active';
  current: boolean;
  expanded: boolean;
  detailsId: string;
  onToggle: (() => void) | null;
  /** Makes the parts of the row one button (`role="button"`): its click and its keys. */
  onClickLine: ((event: MouseEvent<HTMLElement>) => void) | null;
  onKeyLine: ((event: KeyboardEvent<HTMLElement>) => void) | null;
  /** Focus entered or left the row: the viewer keeps the line that holds it drawn. */
  onFocusRow?: () => void;
  onBlurRow?: (to: EventTarget | null, row: HTMLElement) => void;
  isClient: boolean;
  locale?: string;
  timeZone?: string;
  showZone: boolean;
  height?: number;
};

/** One record. Also drawn by the hidden probe that measures a row. */
const LogRow = ({
  line,
  index,
  number,
  tone,
  density,
  wrap,
  truncate,
  columns,
  expression,
  matchState,
  current,
  expanded,
  detailsId,
  onToggle,
  onClickLine,
  onKeyLine,
  onFocusRow,
  onBlurRow,
  isClient,
  locale,
  timeZone,
  showZone,
  height,
}: RowProps) => {
  const labels = useLogViewerLabels();
  const level = parseLogLevel(line.level);
  const palette = TONE[tone];
  // The row is as wide as the viewer, not as its message.
  const fits = wrap || truncate;
  const comfortable = density === 'comfortable';
  const active = matchState === 'active';
  const timestamp = toTimestamp(line.time);
  const showTime = columns.includes('time');
  const showLevel = columns.includes('level');
  const showSource = columns.includes('source') && line.source !== undefined;

  const toggle = onToggle ? (
    <button
      type="button"
      onClick={() => onToggle()}
      aria-expanded={expanded}
      aria-controls={expanded ? detailsId : undefined}
      aria-label={expanded ? labels.hideDetails : labels.showDetails}
      className={clsx(
        'focus-visible:focus-indicator flex h-5 w-4 shrink-0 items-center justify-center rounded-sm focus-visible:ring-inset',
        palette.button
      )}
    >
      <ChevronRight
        aria-hidden
        className={clsx(
          'h-3.5 w-3.5 transition-transform duration-(--cosmos-motion-base) ease-(--cosmos-ease-in-out)',
          expanded && 'rotate-90'
        )}
      />
    </button>
  ) : (
    <span aria-hidden className="w-4 shrink-0" />
  );

  const parts = (
    <>
      {number !== null && (
        <span
          aria-hidden
          className={clsx('min-w-[6ch] shrink-0 text-end tabular-nums select-none', palette.muted)}
        >
          {number}
        </span>
      )}
      {showTime &&
        (isClient ? (
          <TimeLabel
            timestamp={timestamp}
            text={formatDateTime(timestamp, TIME_OPTIONS, locale, timeZone, { showZone })}
            tooltip={false}
            className={clsx('shrink-0 tabular-nums', palette.muted)}
          />
        ) : (
          <TimePlaceholder width={showZone ? '18ch' : '12ch'} className="shrink-0" />
        ))}
      {showLevel && <LogLevelBadge level={line.level} tone={tone} className="self-center" />}
      {showSource && (
        <span
          title={line.source}
          className={clsx(
            // Below 28rem of viewer the source goes: the message needs the room.
            'shrink-0 truncate @max-md:hidden',
            comfortable ? 'max-w-[16rem]' : 'w-28',
            palette.source
          )}
        >
          <Highlighted text={line.source!} expression={expression} active={active} tone={tone} />
        </span>
      )}
    </>
  );
  const message = (
    <span
      title={truncate ? line.message : undefined}
      className={clsx(
        'min-w-0 [unicode-bidi:isolate]',
        // Narrow and wrapped, a compact row breaks after the time and the level: the message takes
        // a line of its own, as wide as the row less the toggle.
        wrap
          ? 'flex-1 break-words whitespace-pre-wrap'
          : truncate
            ? 'flex-1 truncate'
            : 'whitespace-pre',
        // As a button it starts after the toggle already, so the message has no offset to make.
        wrap &&
          !comfortable &&
          (onClickLine ? '@max-md:basis-full' : '@max-md:ms-6 @max-md:basis-[calc(100%-1.5rem)]'),
        LOG_MESSAGE_CLASS[tone][level]
      )}
    >
      <Highlighted text={line.message} expression={expression} active={active} tone={tone} />
    </span>
  );

  const tinted = current || active || expanded;
  const clickable = onClickLine !== null;
  return (
    <div
      data-index={index}
      data-level={level}
      aria-current={current ? 'true' : undefined}
      onFocus={onFocusRow ? () => onFocusRow() : undefined}
      onBlur={onBlurRow ? (e) => onBlurRow(e.relatedTarget, e.currentTarget) : undefined}
      style={height === undefined ? undefined : { height }}
      className={clsx(
        'flex gap-x-2 px-3 font-mono text-xs leading-5',
        fits ? 'w-full' : 'w-max min-w-full',
        // A button takes the wrapping of the parts in its place: the row keeps the toggle beside it.
        wrap && !comfortable && !clickable && '@max-md:flex-wrap',
        comfortable ? 'py-row-6 items-start' : wrap ? 'items-start' : 'items-center',
        comfortable && clsx('border-b', palette.divider),
        // A wrapped row is as tall as its text, so the browser may skip those out of view.
        wrap && '[contain-intrinsic-size:auto_1.25rem] [content-visibility:auto]',
        current
          ? palette.current
          : active
            ? palette.activeMatch
            : expanded
              ? palette.expanded
              : palette.hover
      )}
    >
      {toggle}
      {clickable ? (
        // Not a <button>: the browsers do not start a text selection inside one, and the reader
        // must be able to copy the line. The toggle is its sibling, so nothing nests.
        <div
          role="button"
          tabIndex={0}
          onClick={onClickLine ?? undefined}
          onKeyDown={onKeyLine ?? undefined}
          onKeyUp={onKeyLine ?? undefined}
          onBlur={(event) => SPACE_DOWN.delete(event.currentTarget)}
          className={clsx(
            // It fills the row to its end and, comfortable, over the row's padding, so no part of
            // the row is dead.
            'focus-visible:focus-indicator -ms-1 -me-3 flex min-w-0 cursor-pointer ps-1 pe-3 text-start focus-visible:ring-inset',
            fits ? 'flex-1' : 'grow',
            comfortable ? '-my-row-6 py-row-6 flex-col' : 'gap-x-2',
            comfortable ? 'items-start' : wrap ? 'items-start' : 'items-center',
            wrap && !comfortable && '@max-md:flex-wrap',
            // The row tints itself when idle; a tinted one gives no hover of its own.
            tinted && palette.hover
          )}
        >
          {comfortable ? (
            <>
              <span className="flex items-center gap-x-3">{parts}</span>
              <span className={clsx('flex', truncate && 'w-full')}>{message}</span>
            </>
          ) : (
            <>
              <span className="contents">{parts}</span>
              {message}
            </>
          )}
        </div>
      ) : comfortable ? (
        <div className={clsx('flex min-w-0 flex-col', fits ? 'flex-1' : 'w-max')}>
          <div className="flex items-center gap-x-3">{parts}</div>
          <div className="flex">{message}</div>
        </div>
      ) : (
        <>
          <div className="contents">{parts}</div>
          {message}
        </>
      )}
    </div>
  );
};

/** The fields and the stack of an expanded line. */
const LogDetails = ({
  line,
  id,
  tone,
  style,
  fixed,
  number,
  arrives,
  onArrived,
  onOpen,
}: {
  line: LogLine;
  id: string;
  tone: LogTone;
  style?: CSSProperties;
  /** Fixed height (windowed): it scrolls, so a keyboard has to reach it. */
  fixed: boolean;
  number: number | null;
  /** The details have just been opened: they fade in and are revealed from the top. */
  arrives: boolean;
  /** Called when that has played. */
  onArrived: () => void;
  onOpen: (() => void) | null;
}) => {
  const labels = useLogViewerLabels();
  const palette = TONE[tone];
  const fields = line.fields ? Object.entries(line.fields) : [];
  return (
    <div
      id={id}
      role="group"
      aria-label={labels.detailsOfLine(String(number ?? line.id))}
      tabIndex={fixed ? 0 : undefined}
      style={style}
      onTransitionEnd={(e) => {
        if (e.target === e.currentTarget) onArrived();
      }}
      className={clsx(
        'focus-visible:focus-indicator w-full font-mono text-xs leading-5 focus-visible:ring-inset',
        fixed && 'overflow-auto',
        palette.expanded,
        arrives && GROW_IN
      )}
    >
      <div className="py-row-4 ps-9 pe-3">
        {fields.length > 0 && (
          <dl className="grid grid-cols-[minmax(6rem,max-content)_minmax(0,1fr)] gap-x-4">
            {fields.map(([key, value]) => (
              <Fragment key={key}>
                <dt className={palette.muted}>{key}</dt>
                <dd className="m-0 break-words whitespace-pre-wrap [unicode-bidi:isolate]">
                  {formatLogField(value)}
                </dd>
              </Fragment>
            ))}
          </dl>
        )}
        {line.stack && (
          <pre
            className={clsx(
              'm-0 break-words whitespace-pre-wrap [unicode-bidi:isolate]',
              fields.length > 0 && 'mt-1',
              LOG_MESSAGE_CLASS[tone].error
            )}
          >
            {line.stack}
          </pre>
        )}
        {onOpen && (
          <button
            type="button"
            onClick={() => onOpen()}
            className={clsx(
              'focus-visible:focus-indicator mt-1 rounded-sm underline underline-offset-2',
              tone === 'terminal' ? 'text-sky-300' : 'text-brand-600 dark:text-brand-400'
            )}
          >
            {labels.openDetails}
          </button>
        )}
      </div>
    </div>
  );
};

/**
 * LogViewer — the live tail of a log: one monospace row per record, with its time, level, source
 * and message. It stays at the end while lines arrive and pauses when the reader scrolls away,
 * with a "Jump to latest" button that counts what came meanwhile. It highlights a search with an
 * active match, expands a row in place to show its fields and stack trace, and is windowed, so
 * tens of thousands of lines stay smooth in the default mode (see `wrap` for the limit).
 *
 * The host owns the data (fetching, streaming, trimming the buffer) and the filters: it passes
 * `lines` and what to show. Messages, sources, fields and stacks are text, never HTML. The log
 * does not announce new lines (`aria-live="off"`); `announceErrors` reads the error ones.
 */
export const LogViewer = ({
  lines,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  tone = 'terminal',
  density = 'compact',
  wrap = false,
  truncate: truncateProp = false,
  order = 'newest-last',
  columns = DEFAULT_COLUMNS,
  lineNumbers = false,
  follow: followProp,
  defaultFollow = true,
  onFollowChange,
  activeLevels,
  activeSources,
  search = '',
  searchRegex = false,
  activeMatch,
  onMatchCountChange,
  expandedIds: expandedProp,
  defaultExpandedIds = NONE,
  onExpandedIdsChange,
  onOpenLine,
  onLineClick,
  currentId,
  announceErrors: announce = false,
  labels: ownLabels,
  locale,
  timeZone,
  showZone = false,
  height = '24rem',
  className,
  ref,
}: LogViewerProps) => {
  const labels = useLogViewerLabels(ownLabels);
  const uid = useId();
  const isClient = useIsClient();
  const palette = TONE[tone];
  const truncate = truncateProp && !wrap;
  const scrollerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const probeRef = useRef<HTMLDivElement>(null);
  const mergedRef = useMemo(() => mergeRefs(scrollerRef, ref), [ref]);
  const fade = useScrollFade(scrollerRef);

  const [follow, setFollow] = useControllableState({
    value: followProp,
    defaultValue: defaultFollow,
    onChange: onFollowChange,
    name: 'LogViewer.follow',
  });
  const [expandedIds, setExpandedIds] = useControllableState<readonly LogLine['id'][]>({
    value: expandedProp,
    defaultValue: defaultExpandedIds,
    onChange: onExpandedIdsChange,
    name: 'LogViewer.expandedIds',
  });

  // ── What is drawn ─────────────────────────────────────────────────────────
  const visible = useMemo(
    () => filterLogLines(lines, activeLevels, activeSources),
    [lines, activeLevels, activeSources]
  );
  const count = visible.length;
  const newest = order === 'newest-last';
  // Position `d` in the drawn order, and the other way round.
  const lineAtDrawn = useCallback(
    (d: number) => (newest ? visible[d]! : visible[count - 1 - d]!),
    [visible, count, newest]
  );
  const drawnOf = useCallback((i: number) => (newest ? i : count - 1 - i), [count, newest]);

  const expression = useMemo(
    () => compileLogSearch(search, { regex: searchRegex }),
    [search, searchRegex]
  );
  const matches = useMemo(() => findLogMatches(visible, expression), [visible, expression]);
  const matchCount = matches.length;
  const active =
    activeMatch !== undefined && matchCount > 0
      ? Math.min(Math.max(0, Math.trunc(activeMatch)), matchCount - 1)
      : -1;
  const activeIndex = active >= 0 ? matches[active]! : -1;
  const matchSet = useMemo(() => new Set(matches), [matches]);

  useLayoutEffect(() => {
    onMatchCountChange?.(matchCount);
  }, [matchCount, onMatchCountChange]);

  // The expanded lines that have details, in the drawn order, with the room their details take.
  const expandedSet = useMemo(() => new Set(expandedIds), [expandedIds]);
  const blocks = useMemo<ExpandedBlock[]>(() => {
    if (wrap || expandedIds.length === 0) return [];
    const found: ExpandedBlock[] = [];
    visible.forEach((line, i) => {
      if (expandedSet.has(line.id) && hasDetails(line))
        found.push({ index: drawnOf(i), extra: detailSlots(line) });
    });
    return found.sort((a, b) => a.index - b.index);
  }, [wrap, expandedIds.length, expandedSet, visible, drawnOf]);

  // ── The window ────────────────────────────────────────────────────────────
  const [rowHeight, setRowHeight] = useState(ESTIMATE[density]);
  const slots = totalSlots(count, blocks);
  const slice = useVirtualWindow({
    scrollerRef,
    count: slots,
    rowHeight,
    overscan: OVERSCAN,
    enabled: !wrap,
  });
  // The line that holds the focus (its toggle or its button) is drawn wherever the scroll is, or
  // scrolling would unmount it and drop the focus on the page.
  const [focusedId, setFocusedId] = useState<LogLineId | null>(null);
  const pinned = useMemo(() => {
    if (wrap || focusedId === null) return null;
    const at = visible.findIndex((line) => line.id === focusedId);
    return at < 0 ? null : drawnOf(at);
  }, [wrap, focusedId, visible, drawnOf]);
  const shown: LineWindow = wrap
    ? { first: 0, last: count - 1, before: 0, after: 0 }
    : lineWindow(slice.start, slice.end, count, blocks, pinned);

  // The height of a row follows the text size, so it is measured on a hidden row, not guessed.
  useLayoutEffect(() => {
    const probe = probeRef.current;
    if (!probe) return;
    const measure = () => {
      const measured = probe.getBoundingClientRect().height;
      if (measured > 0)
        setRowHeight((prev) => (Math.abs(prev - measured) < 0.01 ? prev : measured));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(probe);
    return () => observer.disconnect();
  }, [density, columns, lineNumbers, tone]);

  // ── Following the end ─────────────────────────────────────────────────────
  // Where the lines are. Windowed, most of them are not drawn: their place is worked out. Wrapped,
  // they all are, each with a height of its own.
  const boxAtDrawn = (d: number): LineBox | null => {
    const content = contentRef.current;
    if (!content) return null;
    if (!wrap) {
      const top = content.offsetTop + slotOf(d, blocks) * rowHeight;
      const extra = blocks.find((block) => block.index === d)?.extra ?? 0;
      return { top, bottom: top + (1 + extra) * rowHeight };
    }
    const topOf = (index: number) =>
      content.querySelector<HTMLElement>(`[data-index="${index}"]`)?.offsetTop;
    const top = topOf(d);
    if (top === undefined) return null;
    return { top, bottom: topOf(d + 1) ?? content.offsetTop + content.offsetHeight };
  };
  const laidOut: LaidOutLines = {
    at: (top) => {
      const content = contentRef.current;
      if (!content || count === 0) return null;
      let d: number;
      if (wrap) {
        // The last of the rows and details that starts at `top` or above it.
        const parts = content.children;
        let first = 0;
        let last = parts.length - 1;
        while (first < last) {
          const middle = Math.ceil((first + last) / 2);
          if ((parts[middle] as HTMLElement).offsetTop <= top) first = middle;
          else last = middle - 1;
        }
        const part = parts[first] as HTMLElement;
        // Details come right after their row.
        const row = part.dataset.index ? part : (part.previousElementSibling as HTMLElement);
        d = Number(row.dataset.index);
      } else {
        d = lineAt(Math.floor((top - content.offsetTop) / rowHeight), count, blocks);
      }
      const box = boxAtDrawn(d);
      return box && { id: lineAtDrawn(d).id, box };
    },
    boxOf: (id) => {
      const i = visible.findIndex((line) => line.id === id);
      return i < 0 ? null : boxAtDrawn(drawnOf(i));
    },
  };
  const { sync, settle, goTo, onScroll } = useFollowEnd({
    scrollerRef,
    contentRef,
    follow,
    onFollow: setFollow,
    bottom: newest,
    rowHeight,
    wrap,
    lines: laidOut,
  });
  useLayoutEffect(() => {
    sync();
  }, [sync, visible, slots, rowHeight, wrap]);

  // Paused: remember the newest line, to count the ones that arrive after it.
  const newestId = count > 0 ? visible[count - 1]!.id : null;
  const [pausedAt, setPausedAt] = useState<{ id: LogLine['id'] | null } | null>(null);
  if (follow && pausedAt !== null) setPausedAt(null);
  else if (!follow && pausedAt === null) setPausedAt({ id: newestId });
  const waiting = useMemo(
    () =>
      follow || pausedAt === null
        ? 0
        : filterLogLines(newLinesSince(lines, pausedAt.id), activeLevels, activeSources).length,
    [follow, pausedAt, lines, activeLevels, activeSources]
  );

  // Newest first and paused: the lines that arrive push the ones being read down; keep them put.
  // Not in the render that turned the order, which has found its line already.
  const lastSeen = useRef({ id: newestId, lines: visible, newest });
  useLayoutEffect(() => {
    const el = scrollerRef.current;
    const before = lastSeen.current;
    lastSeen.current = { id: newestId, lines: visible, newest };
    if (!el || newest || before.newest || follow || wrap) return;
    if (before.id === null || before.id === newestId) return;
    const added = newLinesSince(visible, before.id).length;
    if (added > 0 && added < visible.length) {
      el.scrollTop += added * rowHeight;
      settle();
    }
  }, [visible, newestId, newest, follow, wrap, rowHeight, settle]);

  // ── The active match ──────────────────────────────────────────────────────
  // Scrolled into view when the caller asks for one (another match, another search), not when the
  // lines move under it: one that leaves a full buffer makes another line the first match. A search
  // that is there before the lines waits for them. The effect reads the latest state through a ref.
  const latest = useRef({ activeIndex, drawnOf, blocks, rowHeight, wrap, follow, goTo });
  useLayoutEffect(() => {
    latest.current = { activeIndex, drawnOf, blocks, rowHeight, wrap, follow, goTo };
  });
  const empty = count === 0;
  useLayoutEffect(() => {
    const el = scrollerRef.current;
    const state = latest.current;
    if (!el || empty || state.activeIndex < 0) return;
    const drawn = state.drawnOf(state.activeIndex);
    let top: number;
    if (state.wrap) {
      const row = el.querySelector<HTMLElement>(`[data-index="${drawn}"]`);
      if (!row) return;
      top = row.offsetTop - (el.clientHeight - row.offsetHeight) / 2;
    } else {
      top = slotOf(drawn, state.blocks) * state.rowHeight - (el.clientHeight - state.rowHeight) / 2;
    }
    const atEnd = state.goTo(top);
    if (state.follow && !atEnd) setFollow(false);
  }, [activeMatch, expression, empty, setFollow]);

  // ── Announcing the errors ─────────────────────────────────────────────────
  const [announced, setAnnounced] = useState<{ last: LogLine['id'] | null; text: string }>({
    last: newestId,
    text: '',
  });
  if (announced.last !== newestId) {
    setAnnounced({
      last: newestId,
      text: announce ? announceErrors(visible, announced.last, undefined, labels.moreErrors) : '',
    });
  }

  // ── Rows ──────────────────────────────────────────────────────────────────
  // The row whose details the reader has just opened: they grow in. Details drawn again because
  // the window moved, or open from the start, are simply there.
  const [arriving, setArriving] = useState<LogLine['id'] | null>(null);
  const arrived = useCallback(() => setArriving(null), []);
  const toggle = (line: LogLine) => {
    // Opening a row is leaving the end: the viewer stops following, so the row stays where it is
    // and its details open under it, not the end pulling the whole list up.
    if (!expandedSet.has(line.id)) {
      setFollow(false);
      setArriving(line.id);
    }
    setExpandedIds((ids) =>
      ids.includes(line.id) ? ids.filter((id) => id !== line.id) : [...ids, line.id]
    );
  };
  // Focus that moves inside the row (toggle to button) keeps it; leaving it lets it go.
  const leaveRow = (id: LogLineId, to: EventTarget | null, row: HTMLElement) => {
    if (to instanceof Node && row.contains(to)) return;
    setFocusedId((prev) => (prev === id ? null : prev));
  };
  // A click that ends a selection in the line, or one that reaches into it, was the reader copying.
  const openLine = (event: MouseEvent<HTMLElement>, line: LogLine) => {
    const selection = document.getSelection();
    if (
      selection &&
      !selection.isCollapsed &&
      selection.rangeCount > 0 &&
      selection.getRangeAt(0).intersectsNode(event.currentTarget)
    )
      return;
    onLineClick?.(line);
  };
  // Keys as a native button takes them: Enter on keydown; Space on keyup, its keydown only
  // holding the page still. Not with a modifier, not repeated. Enter's own effect is prevented:
  // it would press what the click just focused, the Close button of a drawer that opens.
  const keyLine = (event: KeyboardEvent<HTMLElement>, line: LogLine) => {
    if (event.target !== event.currentTarget) return;
    if (event.ctrlKey || event.altKey || event.metaKey || event.shiftKey) return;
    if (event.key === 'Enter' && event.type === 'keydown') {
      event.preventDefault();
      if (!event.repeat) onLineClick?.(line);
    } else if (event.key === ' ') {
      if (event.type === 'keydown') {
        event.preventDefault();
        SPACE_DOWN.add(event.currentTarget);
      } else if (SPACE_DOWN.delete(event.currentTarget)) {
        onLineClick?.(line);
      }
    }
  };
  const rowFor = (d: number, fixed: boolean) => {
    const line = lineAtDrawn(d);
    const i = newest ? d : count - 1 - d;
    const expandable = hasDetails(line);
    const expanded = expandable && expandedSet.has(line.id);
    const detailsId = `${uid}-details-${d}`;
    const number = lineNumbers ? i + 1 : null;
    const extra = expanded && fixed ? detailSlots(line) : 0;
    return (
      <Fragment key={`line:${line.id}`}>
        <LogRow
          line={line}
          index={d}
          number={number}
          tone={tone}
          density={density}
          wrap={wrap}
          truncate={truncate}
          columns={columns}
          expression={expression === 'invalid' ? null : expression}
          matchState={i === activeIndex ? 'active' : matchSet.has(i) ? 'match' : 'none'}
          current={currentId !== undefined && line.id === currentId}
          expanded={expanded}
          detailsId={detailsId}
          onToggle={expandable ? () => toggle(line) : null}
          onClickLine={onLineClick ? (event) => openLine(event, line) : null}
          onKeyLine={onLineClick ? (event) => keyLine(event, line) : null}
          onFocusRow={wrap ? undefined : () => setFocusedId(line.id)}
          onBlurRow={wrap ? undefined : (to, row) => leaveRow(line.id, to, row)}
          isClient={isClient}
          locale={locale}
          timeZone={timeZone}
          showZone={showZone}
          height={fixed ? rowHeight : undefined}
        />
        {expanded && (
          <LogDetails
            line={line}
            id={detailsId}
            tone={tone}
            fixed={fixed}
            number={number}
            style={extra > 0 ? { height: extra * rowHeight } : undefined}
            arrives={arriving === line.id}
            onArrived={arrived}
            onOpen={onOpenLine ? () => onOpenLine(line) : null}
          />
        )}
      </Fragment>
    );
  };

  // One flat list of keyed parts: the pinned line keeps its place among them when the window
  // reaches it, so it is not remounted and keeps the focus.
  // Their keys share the list with the lines' (`line:` and the host's id): a prefix on each side.
  const spacer = (key: string, slots: number) =>
    slots > 0 ? (
      <div key={`spacer:${key}`} aria-hidden style={{ height: slots * rowHeight }} />
    ) : null;
  const rows: ReactNode[] = [spacer('before', shown.before)];
  if (shown.pin && shown.pin.index < shown.first) {
    rows.push(rowFor(shown.pin.index, !wrap), spacer('gap-above', shown.pin.gap));
  }
  for (let d = shown.first; d <= shown.last; d++) rows.push(rowFor(d, !wrap));
  if (shown.pin && shown.pin.index > shown.last) {
    rows.push(spacer('gap-below', shown.pin.gap), rowFor(shown.pin.index, !wrap));
  }
  rows.push(spacer('after', shown.after));

  // The button has a strip of its own at the end the log is read from, so no line runs under it.
  const jump = (
    <div
      className={clsx(
        'absolute inset-x-0 flex h-12 items-center justify-center',
        newest ? 'bottom-0' : 'top-0'
      )}
    >
      <Button
        size="sm"
        shape="pill"
        icon={newest ? ArrowDown : ArrowUp}
        className="shadow-lg"
        onClick={() => setFollow(true)}
      >
        <bdi>
          {waiting > 0
            ? labels.jumpToLatestNew(waiting.toLocaleString('en-US'))
            : labels.jumpToLatest}
        </bdi>
      </Button>
    </div>
  );

  const probeLine: LogLine = { id: '', time: 0, level: 'info', source: 'a', message: '0' };
  return (
    <LogViewerLabelsContext value={ownLabels}>
      <div
        style={{ height }}
        className={clsx('@container relative min-h-0 overflow-hidden', palette.root, className)}
      >
        <div
          ref={mergedRef}
          role="log"
          aria-live="off"
          aria-label={ariaLabel ?? (ariaLabelledBy ? undefined : labels.log)}
          aria-labelledby={ariaLabelledBy}
          tabIndex={0}
          onScroll={() => onScroll()}
          // A log is output: its records keep their column order and scroll from the left,
          // whatever the page reads. The toolbar and the jump button around it follow the page.
          dir="ltr"
          style={fade}
          className={clsx(
            'focus-visible:focus-indicator relative overflow-auto py-2 [overflow-anchor:none] focus-visible:ring-inset',
            // Paused: the strip of the "Jump to latest" button is taken off the log's height.
            follow ? 'h-full' : newest ? 'h-[calc(100%-3rem)]' : 'mt-12 h-[calc(100%-3rem)]'
          )}
        >
          {/* Measures a row, so the window knows how tall one is at this text size. */}
          <div
            ref={probeRef}
            aria-hidden
            dir="ltr"
            className="inset-s-0 pointer-events-none invisible absolute top-0"
          >
            <LogRow
              line={probeLine}
              index={0}
              number={lineNumbers ? 0 : null}
              tone={tone}
              density={density}
              wrap={false}
              truncate={false}
              columns={columns}
              expression={null}
              matchState="none"
              current={false}
              expanded={false}
              detailsId=""
              onToggle={null}
              onClickLine={null}
              onKeyLine={null}
              isClient={false}
              showZone={showZone}
              height={undefined}
            />
          </div>
          <div ref={contentRef}>
            {count === 0 ? (
              <p dir="auto" className={clsx('m-0 px-3 py-2 font-sans text-sm', palette.muted)}>
                {labels.noLines}
              </p>
            ) : (
              rows
            )}
          </div>
        </div>
        {!follow && jump}
        <span role="status" aria-live="polite" className="sr-only">
          {announced.text}
        </span>
      </div>
    </LogViewerLabelsContext>
  );
};
