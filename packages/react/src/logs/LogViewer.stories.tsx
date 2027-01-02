import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, spyOn, userEvent, waitFor, within } from 'storybook/test';
import { SplitView } from '../layout/SplitView';
import { Card } from '../ui/Card';
import { Drawer } from '../ui/Drawer';
import {
  bothDirections,
  directionBox,
  expectEdgeFade,
  expectFocusRing,
  expectNoHorizontalOverflow,
  expectReadsLeftToRight,
  mobileViewport,
  portalDocsParams,
} from '../storybook-helpers';
import { InEachDensity, expectDensitySteps } from '../storybook-density';
import { SlowFolds, finishAnimations, rotationOf } from '../storybook-folds';
import { LogEntryDetail } from './LogEntryDetail';
import { LogViewer, type LogViewerProps } from './LogViewer';
import { LogConsole, SOURCES, fakeLine, fakeLines } from './storybook-logs';
import type { LogLevelKey, LogLine } from './types';
import { LabelsProvider } from '../labels/LabelsProvider';

const meta = {
  title: 'Monitoring/Log Viewer',
  component: LogViewer,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  args: { lines: [] },
} satisfies Meta<typeof LogViewer>;

export default meta;
type Story = StoryObj<typeof meta>;

const atEnd = (el: HTMLElement) => el.scrollHeight - el.scrollTop - el.clientHeight < 30;

/** The terminal tone, dark in every theme: the default, with the toolbar wired to it. */
export const Terminal: Story = {
  render: () => <LogConsole count={400} />,
};

/**
 * A live stream from a fake feed: two lines every 400 ms. The viewer follows the end; scroll up to
 * pause it, and "Jump to latest" counts what came meanwhile.
 */
export const LiveStream: Story = {
  tags: ['no-capture'],
  render: () => <LogConsole count={200} feed={2} />,
};

/** Paused: the reader is not at the end, and twelve lines have arrived since. */
export const PausedWithNewLines: Story = {
  render: () => {
    const [lines, setLines] = useState(() => fakeLines(200));
    const [added, setAdded] = useState(false);
    // The twelve lines come right after the first render, so the viewer counts them as waiting.
    if (!added) {
      setAdded(true);
      queueMicrotask(() => setLines((previous) => [...previous, ...fakeLines(12, 201)]));
    }
    return (
      <Card padding="none" className="overflow-hidden">
        <LogViewer
          lines={lines}
          aria-label="Backend logs"
          follow={false}
          onFollowChange={() => {}}
        />
      </Card>
    );
  },
};

/** The "Jump to latest" button has a strip of its own: no line runs under it, at either end. */
export const JumpButtonLeavesRoomUnderTheLines: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div className="flex flex-col gap-4">
      {(['newest-last', 'newest-first'] as const).map((order) => (
        <LogViewer
          key={order}
          lines={fakeLines(200)}
          order={order}
          aria-label={order}
          follow={false}
          onFollowChange={() => {}}
        />
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    for (const order of ['newest-last', 'newest-first']) {
      const log = canvas.getByRole('log', { name: order }).getBoundingClientRect();
      const jump = within(canvas.getByRole('log', { name: order }).parentElement!)
        .getByRole('button', { name: /Jump to latest/ })
        .getBoundingClientRect();
      if (order === 'newest-last') await expect(jump.top).toBeGreaterThanOrEqual(log.bottom);
      else await expect(jump.bottom).toBeLessThanOrEqual(log.top);
    }
  },
};

/** A search for "timeout": every match is highlighted and the active one is stronger. */
export const SearchWithMatches: Story = {
  render: () => <LogConsole count={300} search="timeout" />,
};

/** A row with fields or a stack trace expands in place. */
export const ExpandedRow: Story = {
  render: () => (
    <Card padding="none" className="overflow-hidden">
      <LogViewer
        lines={fakeLines(60)}
        aria-label="Backend logs"
        defaultExpandedIds={[8, 23]}
        lineNumbers
        follow={false}
        onFollowChange={() => {}}
        height={360}
      />
    </Card>
  ),
};

/**
 * Open a row: its details fade in and are revealed from the top in 200 ms, under the row, which
 * stays where it is. They go at once when closed.
 */
export const DetailsGrowIn: Story = {
  parameters: { settleMotion: false },
  render: () => (
    <Card padding="none" className="overflow-hidden">
      <LogViewer
        lines={fakeLines(60)}
        aria-label="Backend logs"
        lineNumbers
        follow={false}
        onFollowChange={() => {}}
        height={360}
      />
    </Card>
  ),
};

/** The surface tone follows the theme: for a card on a dashboard. Comfortable puts the message under its details. */
export const SurfaceComfortable: Story = {
  render: () => (
    <Card padding="none" className="overflow-hidden">
      <LogViewer
        lines={fakeLines(80)}
        aria-label="Backend logs"
        tone="surface"
        density="comfortable"
        height={420}
      />
    </Card>
  ),
};

/** The surface tone, compact, with line numbers and the newest line first. */
export const SurfaceNewestFirst: Story = {
  render: () => (
    <Card padding="none" className="overflow-hidden">
      <LogViewer
        lines={fakeLines(120)}
        aria-label="Backend logs"
        tone="surface"
        order="newest-first"
        lineNumbers
        height={320}
      />
    </Card>
  ),
};

// Every fifth line is long enough to wrap.
const longLines = () =>
  fakeLines(40).map((line, i) =>
    i % 5 === 0
      ? {
          ...line,
          message: `${line.message}: ${'the collector could not reach the target. '.repeat(6)}`,
        }
      : line
  );

/** `wrap` keeps long lines in view instead of scrolling sideways. */
export const Wrapped: Story = {
  render: () => {
    const lines = longLines();
    return (
      <Card padding="none" className="overflow-hidden">
        <LogViewer lines={lines} aria-label="Backend logs" wrap height={360} />
      </Card>
    );
  },
};

/** The widget of a dashboard: the last errors in a card, the surface tone, no toolbar, a fixed height. */
export const RecentErrors: Story = {
  render: () => {
    const errors = fakeLines(400)
      .filter((line) => line.level === 'error')
      .slice(-8);
    return (
      <div className="max-w-md">
        <Card padding="none">
          <Card.Header>
            <h3 className="m-0 text-base font-semibold text-[var(--color-text-primary)]">
              Recent errors
            </h3>
          </Card.Header>
          <LogViewer
            lines={errors}
            aria-label="Recent errors"
            tone="surface"
            columns={['time']}
            height={196}
            className="rounded-b-xl"
            announceErrors
          />
        </Card>
      </div>
    );
  },
};

// The last warnings of a host: two messages longer than their card, one of them on two lines.
const EXCERPT: LogLine[] = [
  {
    id: 1,
    time: Date.parse('2026-01-15T06:12:00.041Z'),
    level: 'warn',
    source: 'kernel',
    message: 'CPU 12 throttled',
  },
  {
    id: 2,
    time: Date.parse('2026-01-15T06:14:09.310Z'),
    level: 'error',
    source: 'slurmd',
    message:
      'error: Node configuration differs from hardware: CPUs=128:256(hw) Boards=1:1(hw) SocketsPerBoard=2:2(hw)',
  },
  {
    id: 3,
    time: Date.parse('2026-01-15T06:15:32.877Z'),
    level: 'error',
    source: 'nfs',
    message:
      'server storage-01 not responding, still trying after 180 seconds\nmount /scratch is stale on this node and on 14 others',
  },
];

/**
 * `truncate` cuts a message at the end of its row with `…`: an excerpt of a few lines in a card,
 * with `height="auto"` and nothing to scroll. `onLineClick` leads to the whole line.
 */
export const Truncated: Story = {
  args: { onLineClick: fn() },
  render: ({ onLineClick }) => (
    <div className="max-w-lg">
      <Card padding="none">
        <Card.Header>
          <h3 className="m-0 text-base font-semibold text-[var(--color-text-primary)]">
            Latest warnings
          </h3>
        </Card.Header>
        <LogViewer
          lines={EXCERPT}
          aria-label="Latest warnings"
          tone="surface"
          order="newest-first"
          columns={['time', 'level']}
          height="auto"
          className="rounded-b-xl"
          onLineClick={onLineClick}
          truncate
        />
      </Card>
    </div>
  ),
};

/** `showZone` writes the zone after each time, so the page does not have to say it elsewhere. */
export const WithTheZone: Story = {
  render: () => (
    <Card padding="none" className="overflow-hidden">
      <LogViewer
        lines={fakeLines(8)}
        aria-label="Backend logs"
        timeZone="UTC"
        height="auto"
        showZone
      />
    </Card>
  ),
};

/** Two viewers split by source, side by side in a `SplitView`. */
export const SplitBySource: Story = {
  parameters: { layout: 'fullscreen' },
  globals: { viewport: { value: 'laptop', isRotated: false } },
  render: () => {
    const lines = fakeLines(300);
    const only = (source: string) => lines.filter((line) => line.source === source);
    return (
      <div style={{ height: 420 }}>
        <SplitView>
          <SplitView.Pane id="api" label="api.http">
            <LogViewer
              lines={only(SOURCES[0]!)}
              aria-label="api.http logs"
              columns={['time', 'level']}
              height="100%"
            />
          </SplitView.Pane>
          <SplitView.Pane id="prom" label="prom.client">
            <LogViewer
              lines={only(SOURCES[1]!)}
              aria-label="prom.client logs"
              columns={['time', 'level']}
              height="100%"
            />
          </SplitView.Pane>
        </SplitView>
      </div>
    );
  },
};

const HOSTILE: LogLine[] = [
  {
    id: 1,
    time: Date.parse('2026-01-15T06:12:00.000Z'),
    level: 'error',
    source: '<b>api</b>',
    message: '<img src=x onerror="window.__pwned = 1"><script>window.__pwned = 2</script>',
    fields: { html: '<a href="javascript:alert(1)">x</a>', note: 'text only' },
  },
  {
    id: 2,
    time: Date.parse('2026-01-15T06:12:01.000Z'),
    level: 'warn',
    message: 'bidi ‮echo txet desrever‬ and ⁦isolate⁩ end',
  },
  {
    id: 3,
    time: Date.parse('2026-01-15T06:12:02.000Z'),
    level: 'info',
    message: `long ${'0123456789'.repeat(500)} end`,
  },
];

/** A hostile line: markup, script tags, bidi control characters and a 5,000-character line, all drawn as text. */
export const HostileLine: Story = {
  render: () => (
    <Card padding="none" className="overflow-hidden">
      <LogViewer lines={HOSTILE} aria-label="Hostile logs" defaultExpandedIds={[1]} height={260} />
    </Card>
  ),
};

/** 50,000 lines: only the rows in view are drawn, so scrolling stays smooth. */
export const LargeBuffer: Story = {
  render: () => <LogConsole count={50000} height={420} />,
};

/**
 * A viewer 375px wide, in a card or a split view, whatever the screen: the row adapts to the width
 * of the viewer itself. The source column goes, and the row stays on one line; the viewer scrolls
 * sideways inside itself.
 */
export const NarrowViewer: Story = {
  render: () => (
    <div style={{ width: 375, maxWidth: '100%' }}>
      <Card padding="none" className="overflow-hidden">
        <LogViewer lines={fakeLines(60)} aria-label="Backend logs" height={300} />
      </Card>
    </div>
  ),
};

/** The same narrow viewer with `wrap`: the message goes on its own line, under the time and the level. */
export const NarrowWrapped: Story = {
  render: () => (
    <div style={{ width: 375, maxWidth: '100%' }}>
      <Card padding="none" className="overflow-hidden">
        <LogViewer lines={longLines()} aria-label="Backend logs" wrap height={360} />
      </Card>
    </div>
  ),
};

/** At 375px the toolbar keeps Live and the search in the bar, and the rest goes into Filters. */
const mobile: Story = {
  globals: mobileViewport,
  render: () => <LogConsole count={200} height={380} />,
};

export const MobileChecks: Story = {
  ...mobile,
  tags: ['!dev', '!autodocs'],
  play: () => expectNoHorizontalOverflow(),
};

/** The lines scroll sideways in the log, and its edges fade where there is more: the log reads left to right. */
export const MobileScrollsWithAnEdgeFadeChecks: Story = {
  ...mobile,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    await expectEdgeFade(canvas.getByRole('log'));
  },
};

// ── Tests ────────────────────────────────────────────────────────────────────

/** The test of `LiveStream`, hidden. */
export const FollowStopsWhenTheReaderScrollsUp: Story = {
  ...LiveStream,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const log = canvas.getByRole('log');
    await waitFor(() => expect(atEnd(log)).toBe(true));
    expect(canvas.queryByRole('button', { name: /Jump to latest/ })).toBeNull();

    log.scrollTop = 0;
    const jump = await canvas.findByRole('button', { name: /Jump to latest/ });
    // The feed goes on while the viewer is paused: the button counts the lines waiting.
    await waitFor(() => expect(jump.textContent).toMatch(/\(\d+ new\)/));
    const before = log.scrollTop;
    await new Promise((resolve) => setTimeout(resolve, 900));
    expect(log.scrollTop).toBe(before);

    await userEvent.click(jump);
    await waitFor(() =>
      expect(canvas.queryByRole('button', { name: /Jump to latest/ })).toBeNull()
    );
    await waitFor(() => expect(atEnd(log)).toBe(true));
  },
};

/**
 * The test of `Wrapped`, hidden: a scroll event comes a frame after the scroll, and the text may
 * have grown in between (a font that loads). The position is still the one the viewer set, so the
 * reader did not scroll: it keeps following, and a real scroll still pauses it.
 */
export const WrappedKeepsFollowingWhenTheTextGrows: Story = {
  tags: ['!dev', '!autodocs'],
  args: { lines: longLines(), wrap: true, height: 360, onFollowChange: fn() },
  play: async ({ canvas, args }) => {
    const log = canvas.getByRole('log');
    await waitFor(() => expect(atEnd(log)).toBe(true));

    const position = log.scrollTop;
    firstRow(log).style.paddingBottom = '200px';
    expect(atEnd(log)).toBe(false);
    log.dispatchEvent(new Event('scroll'));
    await waitFor(() => expect(log.scrollTop).toBeGreaterThan(position));
    await waitFor(() => expect(atEnd(log)).toBe(true));
    expect(args.onFollowChange).not.toHaveBeenCalled();
    expect(canvas.queryByRole('button', { name: /Jump to latest/ })).toBeNull();

    log.scrollTop -= 100;
    await canvas.findByRole('button', { name: /Jump to latest/ });
    expect(args.onFollowChange).toHaveBeenLastCalledWith(false);
  },
};

/**
 * The test of a search in a viewer that follows, hidden: going to a match leaves the end, so it
 * pauses, or the next line would take the reader away from the match.
 */
export const GoingToAMatchPausesFollow: Story = {
  tags: ['!dev', '!autodocs'],
  args: {
    lines: fakeLines(200).map((line, i) => (i === 20 ? { ...line, message: 'needle' } : line)),
    height: 300,
    onFollowChange: fn(),
  },
  render: (args) => {
    const [search, setSearch] = useState('');
    return (
      <div>
        <button type="button" onClick={() => setSearch('needle')}>
          Find
        </button>
        <LogViewer {...args} search={search} activeMatch={0} />
      </div>
    );
  },
  play: async ({ canvas, args }) => {
    const log = canvas.getByRole('log');
    await waitFor(() => expect(atEnd(log)).toBe(true));
    await userEvent.click(canvas.getByRole('button', { name: 'Find' }));
    await canvas.findByRole('button', { name: /Jump to latest/ });
    expect(args.onFollowChange).toHaveBeenLastCalledWith(false);
    expect(atEnd(log)).toBe(false);
  },
};

/** Two frames: the one that lays the page out, and the one its scroll events come in. */
const settled = async () => {
  for (let i = 0; i < 2; i++) await new Promise((resolve) => requestAnimationFrame(resolve));
  await new Promise((resolve) => setTimeout(resolve, 50));
};

const fromEnd = (el: HTMLElement) => el.scrollHeight - el.scrollTop - el.clientHeight;

/** A viewer as tall as its box, which the checks below resize, and a button that pauses it. */
const InABox = ({ height = 400, ...props }: LogViewerProps & { height?: number | string }) => {
  const [follow, setFollow] = useState(props.follow ?? true);
  return (
    <div>
      <button type="button" onClick={() => setFollow(false)}>
        Pause
      </button>
      <div data-testid="box" style={{ height }}>
        <LogViewer
          {...props}
          height="100%"
          follow={follow}
          onFollowChange={(next) => {
            props.onFollowChange?.(next);
            setFollow(next);
          }}
        />
      </div>
    </div>
  );
};

/**
 * A viewer that changes height, hidden: the browser brings the position within the new end, which
 * is not the reader scrolling. Paused at its end, it stays paused there, and comes back to the
 * same lines with the same height.
 */
export const PausedStaysPausedWhenItsHeightChangesChecks: Story = {
  tags: ['!dev', '!autodocs'],
  args: { lines: fakeLines(200), onFollowChange: fn() },
  render: (args) => <InABox {...args} />,
  play: async ({ canvas, args }) => {
    const log = canvas.getByRole('log');
    const box = canvas.getByTestId('box');
    await waitFor(() => expect(atEnd(log)).toBe(true));
    await userEvent.click(canvas.getByRole('button', { name: 'Pause' }));
    await canvas.findByRole('button', { name: /Jump to latest/ });
    await settled();
    const position = log.scrollTop;
    const left = fromEnd(log);

    for (const height of [600, 300, 401]) {
      box.style.height = `${height}px`;
      await settled();
      await expect(args.onFollowChange, `${height}px`).not.toHaveBeenCalled();
      await expect(fromEnd(log), `${height}px`).toBeCloseTo(left, 0);
    }
    // Tall enough to show every line: nothing to scroll, and still paused.
    box.style.height = '6000px';
    await settled();
    await expect(log.scrollTop).toBe(0);
    await expect(args.onFollowChange).not.toHaveBeenCalled();
    await expect(canvas.getByRole('button', { name: /Jump to latest/ })).toBeVisible();
    box.style.height = '400px';
    await settled();
    await expect(log.scrollTop).toBeCloseTo(position, 0);

    // The reader still resumes it, by scrolling up and back to the end.
    log.scrollTop = position - 500;
    await settled();
    log.scrollTop = log.scrollHeight;
    await waitFor(() => expect(args.onFollowChange).toHaveBeenLastCalledWith(true));
  },
};

/** Paused further up, hidden: the first line in view stays the first, whatever the height. */
export const PausedKeepsItsLinesWhenItsHeightChangesChecks: Story = {
  tags: ['!dev', '!autodocs'],
  args: { lines: fakeLines(200), onFollowChange: fn() },
  render: (args) => <InABox {...args} />,
  play: async ({ canvas, args }) => {
    const log = canvas.getByRole('log');
    const box = canvas.getByTestId('box');
    await waitFor(() => expect(atEnd(log)).toBe(true));
    log.scrollTop = 1200;
    await canvas.findByRole('button', { name: /Jump to latest/ });
    await settled();
    await expect(args.onFollowChange).toHaveBeenCalledTimes(1);
    for (const height of [600, 250, 400]) {
      box.style.height = `${height}px`;
      await settled();
      await expect(log.scrollTop, `${height}px`).toBe(1200);
    }
    // Taller than the lines, then back: everything was in view, and the place is found again.
    box.style.height = '6000px';
    await settled();
    await expect(log.scrollTop).toBe(0);
    box.style.height = '400px';
    await settled();
    await expect(log.scrollTop).toBe(1200);
    await expect(args.onFollowChange).toHaveBeenCalledTimes(1);
  },
};

/**
 * The reader leaves the end in the frame a row grows in, hidden: the pause is not rendered yet when
 * the end moves, and the viewer does not take the reader back to it.
 */
export const LeavingTheEndAsItMovesChecks: Story = {
  tags: ['!dev', '!autodocs'],
  args: { lines: longLines(), wrap: true, height: 300, onFollowChange: fn() },
  play: async ({ canvas, args }) => {
    const log = canvas.getByRole('log');
    await waitFor(() => expect(atEnd(log)).toBe(true));
    await settled();
    await new Promise<void>((resolve) =>
      requestAnimationFrame(() => {
        log.scrollTop = 200;
        log.dispatchEvent(new Event('scroll'));
        firstRow(log).style.paddingBottom = '40px';
        resolve();
      })
    );
    await canvas.findByRole('button', { name: /Jump to latest/ });
    await settled();
    await expect(log.scrollTop).toBe(200);
    await expect(args.onFollowChange).toHaveBeenCalledTimes(1);

    // Scrolled again once paused, the button still goes back to the end.
    log.scrollTop = 100;
    await settled();
    await userEvent.click(canvas.getByRole('button', { name: /Jump to latest/ }));
    await waitFor(() => expect(atEnd(log)).toBe(true));
    await expect(canvas.queryByRole('button', { name: /Jump to latest/ })).toBeNull();
  },
};

const numberedLines = () =>
  fakeLines(300).map((line, i) => ({
    ...line,
    message: `record ${i} ${i % 3 === 0 ? 'the collector could not reach the target. '.repeat(5) : ''}`,
  }));
/** The numbers of the records in view, the ones cut by an edge left out, in the order they are drawn. */
const recordsInView = (log: HTMLElement) => {
  const box = log.getBoundingClientRect();
  return [...log.querySelectorAll<HTMLElement>('[data-index]')]
    .filter((row) => {
      const { top, bottom } = row.getBoundingClientRect();
      return !row.closest('[aria-hidden="true"]') && top >= box.top - 1 && bottom <= box.bottom + 1;
    })
    .map((row) => Number(/record (\d+)/.exec(row.textContent)![1]));
};

/** A viewer laid out by its buttons, each in one render: a phone that turns, or the toolbar. */
const LaidOutAgain = (props: LogViewerProps) => {
  const [layout, setLayout] = useState<Partial<LogViewerProps>>({});
  const [follow, setFollow] = useState(props.follow ?? true);
  const change = (name: string, next: Partial<LogViewerProps>) => (
    <button type="button" onClick={() => setLayout((previous) => ({ ...previous, ...next }))}>
      {name}
    </button>
  );
  return (
    <div style={{ width: 420 }}>
      {change('Upright', { order: 'newest-first', height: 'auto', wrap: true })}
      {change('On its side', { order: 'newest-last', height: 300, wrap: false })}
      {change('Newest first', { order: 'newest-first' })}
      {change('Newest last', { order: 'newest-last' })}
      {change('Wrapped', { wrap: true })}
      {change('One line each', { wrap: false })}
      {change('Comfortable', { density: 'comfortable' })}
      {change('Narrow', { className: 'w-72' })}
      {change('Wide', { className: 'w-full' })}
      <LogViewer
        {...props}
        {...layout}
        follow={follow}
        onFollowChange={(next) => {
          props.onFollowChange?.(next);
          setFollow(next);
        }}
      />
    </div>
  );
};

/** Paused on its newest line while a phone turns, hidden: it is still there, at the other end. */
export const TurnedStaysOnTheNewestLineChecks: Story = {
  tags: ['!dev', '!autodocs'],
  args: {
    lines: numberedLines(),
    order: 'newest-first',
    height: 'auto',
    wrap: true,
    follow: false,
    onFollowChange: fn(),
  },
  render: (args) => <LaidOutAgain {...args} />,
  play: async ({ canvas, args }) => {
    const log = canvas.getByRole('log');
    await settled();
    await userEvent.click(canvas.getByRole('button', { name: 'On its side' }));
    await settled();
    await expect(log.scrollHeight).toBeGreaterThan(log.clientHeight);
    await expect(recordsInView(log).at(-1)).toBe(299);
    await userEvent.click(canvas.getByRole('button', { name: 'Newest first' }));
    await settled();
    await expect(recordsInView(log)[0]).toBe(299);
    await expect(args.onFollowChange).not.toHaveBeenCalled();
  },
};

/**
 * Paused further back, hidden: the order, the wrapping, the density or the width changes, not what
 * is read.
 */
export const LaidOutAgainKeepsItsLinesChecks: Story = {
  tags: ['!dev', '!autodocs'],
  args: {
    lines: numberedLines(),
    height: 400,
    // Their details are above the lines being read, then under them.
    defaultExpandedIds: numberedLines()
      .slice(0, 40)
      .map((line) => line.id),
    onFollowChange: fn(),
  },
  render: (args) => <LaidOutAgain {...args} />,
  play: async ({ canvas, args }) => {
    const log = canvas.getByRole('log');
    await waitFor(() => expect(atEnd(log)).toBe(true));
    log.scrollTop = log.scrollHeight - 3000;
    await canvas.findByRole('button', { name: /Jump to latest/ });
    await settled();
    const read = recordsInView(log);
    await expect(read.length).toBeGreaterThan(8);

    // The same lines, the other way round, and back to the same place.
    const top = log.scrollTop;
    await userEvent.click(canvas.getByRole('button', { name: 'Newest first' }));
    await settled();
    await expect(recordsInView(log)).toEqual([...read].reverse());
    await userEvent.click(canvas.getByRole('button', { name: 'Newest last' }));
    await settled();
    await expect(recordsInView(log)).toEqual(read);
    await expect(Math.abs(log.scrollTop - top)).toBeLessThanOrEqual(1);

    // The rows get taller or shorter: the line at the start of the view stays there.
    for (const name of ['Wrapped', 'Narrow', 'Wide', 'One line each', 'Comfortable']) {
      await userEvent.click(canvas.getByRole('button', { name }));
      await settled();
      await expect(Math.abs(recordsInView(log)[0]! - read[0]!), name).toBeLessThanOrEqual(1);
    }

    // All at once, as a phone that turns does it, from where the reader has scrolled to.
    await userEvent.click(canvas.getByRole('button', { name: 'Wrapped' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Newest first' }));
    await settled();
    log.scrollTop -= 700;
    await settled();
    const upright = recordsInView(log)[0]!;
    await userEvent.click(canvas.getByRole('button', { name: 'On its side' }));
    await settled();
    await expect(Math.abs(recordsInView(log).at(-1)! - upright)).toBeLessThanOrEqual(1);
    await expect(args.onFollowChange).toHaveBeenCalledTimes(1);
  },
};

/** A viewer that follows, hidden: it stays at its end, shorter or taller. */
export const FollowingKeepsItsEndWhenItsHeightChangesChecks: Story = {
  tags: ['!dev', '!autodocs'],
  args: { lines: fakeLines(200), onFollowChange: fn() },
  render: (args) => <InABox {...args} />,
  play: async ({ canvas, args }) => {
    const log = canvas.getByRole('log');
    const box = canvas.getByTestId('box');
    await waitFor(() => expect(atEnd(log)).toBe(true));
    for (const height of [300, 600, 500]) {
      box.style.height = `${height}px`;
      await settled();
      await expect(fromEnd(log), `${height}px`).toBeLessThanOrEqual(1);
    }
    await expect(args.onFollowChange).not.toHaveBeenCalled();
  },
};

/** From `height="auto"` to a number, hidden: a viewer paused at its end shows its newest lines. */
export const PausedKeepsItsEndFromAutoChecks: Story = {
  tags: ['!dev', '!autodocs'],
  args: { lines: fakeLines(200), onFollowChange: fn() },
  render: (args) => {
    const [height, setHeight] = useState<number | 'auto'>('auto');
    const [follow, setFollow] = useState(true);
    return (
      <div>
        <button type="button" onClick={() => setFollow(false)}>
          Pause
        </button>
        <button type="button" onClick={() => setHeight(400)}>
          Shorter
        </button>
        <LogViewer {...args} height={height} follow={follow} />
      </div>
    );
  },
  play: async ({ canvas, args }) => {
    const log = canvas.getByRole('log');
    await userEvent.click(canvas.getByRole('button', { name: 'Pause' }));
    await settled();
    await userEvent.click(canvas.getByRole('button', { name: 'Shorter' }));
    await settled();
    await expect(log.scrollHeight).toBeGreaterThan(log.clientHeight);
    await expect(fromEnd(log)).toBeLessThan(60);
    await expect(args.onFollowChange).not.toHaveBeenCalled();
  },
};

/** Wrapped and paused, hidden: a wider viewer has fewer rows, which is not a scroll either. */
export const PausedStaysPausedWhenItGetsWiderChecks: Story = {
  tags: ['!dev', '!autodocs'],
  args: { lines: longLines(), wrap: true, onFollowChange: fn() },
  render: (args) => (
    <div data-testid="frame" style={{ width: 360 }}>
      <InABox {...args} />
    </div>
  ),
  play: async ({ canvas, args }) => {
    const log = canvas.getByRole('log');
    await waitFor(() => expect(atEnd(log)).toBe(true));
    await userEvent.click(canvas.getByRole('button', { name: 'Pause' }));
    await settled();
    const before = log.scrollHeight;
    canvas.getByTestId('frame').style.width = '900px';
    await settled();
    await expect(log.scrollHeight).toBeLessThan(before);
    await expect(args.onFollowChange).not.toHaveBeenCalled();
  },
};

const withNeedles = (...at: number[]) =>
  fakeLines(200).map((line, i) => (at.includes(i) ? { ...line, message: 'needle' } : line));

/** A `search` with no `activeMatch`, hidden: the matches are marked, and the viewer follows on. */
export const SearchAloneDoesNotScrollChecks: Story = {
  tags: ['!dev', '!autodocs'],
  args: {
    lines: withNeedles(20, 198),
    height: 300,
    onFollowChange: fn(),
    onMatchCountChange: fn(),
  },
  render: (args) => {
    const [search, setSearch] = useState('');
    return (
      <div>
        <button type="button" onClick={() => setSearch('needle')}>
          Find
        </button>
        <LogViewer {...args} search={search} />
      </div>
    );
  },
  play: async ({ canvas, canvasElement, args }) => {
    const log = canvas.getByRole('log');
    await waitFor(() => expect(atEnd(log)).toBe(true));
    await userEvent.click(canvas.getByRole('button', { name: 'Find' }));
    await settled();
    await expect(args.onMatchCountChange).toHaveBeenLastCalledWith(2);
    await expect(canvasElement.querySelectorAll('mark')).toHaveLength(1);
    await expect(args.onFollowChange).not.toHaveBeenCalled();
    await expect(atEnd(log)).toBe(true);
  },
};

/**
 * A buffer that drops its oldest lines under an active match, hidden: the view went to the match
 * when the search asked for it, and does not go to the next one when that line leaves.
 */
export const LinesThatLeaveDoNotMoveTheViewChecks: Story = {
  tags: ['!dev', '!autodocs'],
  args: { lines: withNeedles(5, 60), height: 300, onFollowChange: fn() },
  render: (args) => {
    const [dropped, setDropped] = useState(0);
    return (
      <div>
        <button type="button" onClick={() => setDropped(10)}>
          Drop
        </button>
        <LogViewer {...args} lines={args.lines.slice(dropped)} search="needle" activeMatch={0} />
      </div>
    );
  },
  play: async ({ canvas, args }) => {
    const log = canvas.getByRole('log');
    await userEvent.click(await canvas.findByRole('button', { name: /Jump to latest/ }));
    await waitFor(() => expect(atEnd(log)).toBe(true));
    await settled();
    await expect(args.onFollowChange).toHaveBeenLastCalledWith(true);
    await userEvent.click(canvas.getByRole('button', { name: 'Drop' }));
    await settled();
    await expect(args.onFollowChange).toHaveBeenLastCalledWith(true);
    await expect(atEnd(log)).toBe(true);
  },
};

/** A search set before the lines are there, hidden: the viewer goes to the match once they come. */
export const SearchWaitsForTheLinesChecks: Story = {
  tags: ['!dev', '!autodocs'],
  args: { lines: withNeedles(20), height: 300, onFollowChange: fn() },
  render: (args) => {
    const [loaded, setLoaded] = useState(false);
    return (
      <div>
        <button type="button" onClick={() => setLoaded(true)}>
          Load
        </button>
        <LogViewer {...args} lines={loaded ? args.lines : []} search="needle" activeMatch={0} />
      </div>
    );
  },
  play: async ({ canvas, canvasElement }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Load' }));
    await canvas.findByRole('button', { name: /Jump to latest/ });
    await waitFor(() => expect(canvasElement.querySelector('mark')).not.toBeNull());
    const match = canvasElement.querySelector('mark')!.getBoundingClientRect();
    const log = canvas.getByRole('log').getBoundingClientRect();
    await expect(match.top).toBeGreaterThanOrEqual(log.top);
    await expect(match.bottom).toBeLessThanOrEqual(log.bottom);
  },
};

/** The test of `SearchWithMatches`, hidden. */
export const SearchMovesBetweenMatches: Story = {
  ...SearchWithMatches,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas, canvasElement }) => {
    const status = await canvas.findByText(/^1 of \d+$/);
    const total = status.textContent!.split(' of ')[1]!;
    expect(Number(total)).toBeGreaterThan(2);
    expect(canvasElement.querySelectorAll('mark').length).toBeGreaterThan(1);

    await userEvent.click(canvas.getByRole('button', { name: 'Next match' }));
    await canvas.findByText(`2 of ${total}`);
    await userEvent.click(canvas.getByRole('button', { name: 'Previous match' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Previous match' }));
    // Before the first match comes the last.
    await canvas.findByText(`${total} of ${total}`);
    await userEvent.click(canvas.getByRole('button', { name: 'Next match' }));
    await canvas.findByText(`1 of ${total}`);
  },
};

/** The test of `HostileLine`, hidden. */
export const HostileLineRendersAsText: Story = {
  ...HostileLine,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const log = canvas.getByRole('log');
    expect(log.querySelector('img, script, a, b')).toBeNull();
    expect((window as unknown as { __pwned?: number }).__pwned).toBeUndefined();
    expect(log.textContent).toContain('<img src=x onerror="window.__pwned = 1">');
    expect(log.textContent).toContain('<b>api</b>');
    expect(log.textContent).toContain('<a href="javascript:alert(1)">x</a>');
    // The bidi characters stay inside their own message.
    const message = [...log.querySelectorAll('span')].find((el) =>
      el.textContent?.includes('bidi')
    );
    expect(getComputedStyle(message!).unicodeBidi).toBe('isolate');
    // The 5,000-character line is drawn whole and the row stays one line tall.
    expect(log.textContent).toContain('0123456789'.repeat(500));
  },
};

/** The test of `Terminal`, hidden: every level is a word. */
export const LevelsAreLabelledByText: Story = {
  render: () => (
    <LogViewer
      lines={[
        ...(['trace', 'debug', 'info', 'warn', 'error', 'fatal'] as const).map((level, i) => ({
          ...fakeLine(i + 1),
          level,
          fields: undefined,
          stack: undefined,
        })),
        { ...fakeLine(7), level: 'notice', fields: undefined, stack: undefined },
      ]}
      aria-label="Levels"
    />
  ),
  tags: ['!dev', '!autodocs'],
  play: ({ canvas }) => {
    for (const word of ['TRACE', 'DEBUG', 'INFO', 'WARN', 'ERROR', 'FATAL', 'UNKNOWN'])
      // The hidden row that measures the others carries a level word too: skip it.
      expect(
        canvas.getAllByText(word).filter((el) => !el.closest('[aria-hidden="true"]'))
      ).toHaveLength(1);
  },
};

/** The test of the errors-only announcement. */
export const AnnouncesOnlyErrors: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => {
    const [lines, setLines] = useState(() => fakeLines(5).filter((l) => l.level !== 'error'));
    const add = (level: string, message: string) =>
      setLines((previous) => [
        ...previous,
        { id: previous.length + 100, time: Date.now(), level, message },
      ]);
    return (
      <div>
        <button type="button" onClick={() => add('info', 'all quiet')}>
          Add info
        </button>
        <button type="button" onClick={() => add('error', 'disk full')}>
          Add error
        </button>
        <LogViewer lines={lines} aria-label="Backend logs" announceErrors height={200} />
      </div>
    );
  },
  play: async ({ canvas }) => {
    const log = canvas.getByRole('log');
    // The log itself announces nothing.
    expect(log).toHaveAttribute('aria-live', 'off');
    const region = canvas.getByRole('status');
    expect(region).toHaveTextContent('');

    await userEvent.click(canvas.getByRole('button', { name: 'Add info' }));
    await canvas.findByText('all quiet');
    expect(region).toHaveTextContent('');

    await userEvent.click(canvas.getByRole('button', { name: 'Add error' }));
    await waitFor(() => expect(region).toHaveTextContent('error: disk full'));
  },
};

/** The test of `ExpandedRow`, hidden: a row expands and collapses with its button. */
export const RowExpandsInPlace: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <LogViewer
      lines={fakeLines(40)}
      aria-label="Backend logs"
      follow={false}
      onFollowChange={() => {}}
    />
  ),
  play: async ({ canvas }) => {
    const [first] = canvas.getAllByRole('button', { name: 'Show details' });
    await userEvent.click(first!);
    const details = await canvas.findByRole('group', { name: /Details of line/ });
    expect(details).toHaveTextContent('request_id');
    await userEvent.click(canvas.getByRole('button', { name: 'Hide details' }));
    await waitFor(() =>
      expect(canvas.queryByRole('group', { name: /Details of line/ })).toBeNull()
    );
  },
};

const detailsOf = (canvas: ReturnType<typeof within>): HTMLElement[] =>
  canvas.queryAllByRole('group', { name: /Details of line/ });

/**
 * The test of `DetailsGrowIn`, hidden. The details a reader opens play their entrance and, once it
 * is over, are plain again; details open from the start, or drawn again because the window moved
 * (scrolling away and back), are simply there. Nothing the window measures changes while they
 * play: the row below keeps the place it was given. Slowed to 2 s to read the middle.
 */
export const DetailsGrowInWhenOpened: Story = {
  tags: ['!dev', '!autodocs'],
  parameters: { settleMotion: false },
  render: () => (
    <SlowFolds>
      <LogViewer
        lines={fakeLines(60)}
        aria-label="Backend logs"
        defaultExpandedIds={[8]}
        lineNumbers
        follow={false}
        onFollowChange={() => {}}
        height={360}
      />
    </SlowFolds>
  ),
  play: async ({ canvas }) => {
    // Open from the start: there, plain.
    const [started] = detailsOf(canvas);
    await expect(started!.getAnimations()).toHaveLength(0);
    await expect(getComputedStyle(started!).clipPath).toBe('none');
    await expect(
      rotationOf(canvas.getAllByRole('button', { name: 'Hide details' })[0]!.querySelector('svg')!)
    ).toBe('90deg');

    // Opened by the reader: it plays, clipped and fading, and the room it takes stays the same.
    const toggle = canvas.getAllByRole('button', { name: 'Show details' })[0]!;
    await userEvent.click(toggle);
    const opened = detailsOf(canvas).find((group) => group !== started)!;
    await expect(opened.getAnimations().length).toBeGreaterThan(0);
    await expect(getComputedStyle(opened).clipPath).toContain('inset');
    await expect(opened).toHaveTextContent('request_id');
    const box = opened.getBoundingClientRect();
    const below = opened.nextElementSibling!.getBoundingClientRect();
    await finishAnimations(opened);
    await waitFor(() => expect(getComputedStyle(opened).clipPath).toBe('none'));
    await expect(opened.getBoundingClientRect().height).toBe(box.height);
    await expect(opened.getBoundingClientRect().top).toBe(box.top);
    await expect(opened.nextElementSibling!.getBoundingClientRect().top).toBe(below.top);
    await expect(opened.getAnimations()).toHaveLength(0);

    // Scrolled out of the window and back: drawn again, and still plain. The toggle just clicked
    // holds the focus, which keeps its line drawn: let it go first.
    (document.activeElement as HTMLElement).blur();
    const log = canvas.getByRole('log');
    log.scrollTop = log.scrollHeight;
    await waitFor(() => expect(detailsOf(canvas)).toHaveLength(0));
    log.scrollTop = 0;
    await waitFor(() => expect(detailsOf(canvas).length).toBeGreaterThan(0));
    for (const group of detailsOf(canvas)) {
      await expect(group.getAnimations()).toHaveLength(0);
      await expect(getComputedStyle(group).clipPath).toBe('none');
    }
  },
};

/** With the Animations setting on "Reduced", the details are there at once and plain. */
export const ReducedMotionDetailsAtOnce: Story = {
  tags: ['!dev', '!autodocs'],
  parameters: { settleMotion: false },
  globals: { motion: 'reduced' },
  render: () => (
    <LogViewer
      lines={fakeLines(40)}
      aria-label="Backend logs"
      follow={false}
      onFollowChange={() => {}}
    />
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getAllByRole('button', { name: 'Show details' })[0]!);
    const [details] = detailsOf(canvas);
    await expect(details!.getAnimations()).toHaveLength(0);
    await expect(getComputedStyle(details!).opacity).toBe('1');
  },
};

/**
 * The test of `Terminal`, hidden: opening a row's details while the viewer follows the end pauses
 * it, so the row stays where it is and its details open downward, not the row sliding up.
 */
export const OpeningDetailsPausesFollow: Story = {
  ...Terminal,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const log = canvas.getByRole('log');
    await waitFor(() => expect(atEnd(log)).toBe(true));
    expect(canvas.queryByRole('button', { name: /Jump to latest/ })).toBeNull();
    // A row in the middle of the view: following the end would pull it up by the height of its
    // details, and those details still fit in the rows the windowed list draws. The last row drawn
    // is no good: its details can fall past the window and never render.
    const box = log.getBoundingClientRect();
    const middle = box.top + box.height / 2;
    const distance = (button: HTMLElement) => Math.abs(button.getBoundingClientRect().top - middle);
    // The windowed list can still be drawing the rows of the end it has just scrolled to: wait for
    // one that is in view.
    const chevron = await waitFor(() => {
      const found = canvas
        .getAllByRole('button', { name: 'Show details' })
        .filter((button) => {
          const { top, bottom } = button.getBoundingClientRect();
          return top >= box.top && bottom <= box.bottom;
        })
        .sort((a, b) => distance(a) - distance(b))[0];
      expect(found).toBeDefined();
      return found!;
    });
    const before = chevron.getBoundingClientRect().top;
    await userEvent.click(chevron);
    const details = await canvas.findByRole('group', { name: /Details of line/ });
    await canvas.findByRole('button', { name: /Jump to latest/ });
    expect(Math.abs(chevron.getBoundingClientRect().top - before)).toBeLessThanOrEqual(1);
    // The details open below the row.
    expect(details.getBoundingClientRect().top).toBeGreaterThan(before);
  },
};

/** The test of the surface tone, hidden: the level badge, a `Badge` pill, fits inside a compact row. */
export const SurfaceBadgeFitsTheRow: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <LogViewer
      lines={fakeLines(40)}
      aria-label="Backend logs"
      tone="surface"
      follow={false}
      onFollowChange={() => {}}
    />
  ),
  play: ({ canvasElement }) => {
    const rows = canvasElement.querySelectorAll<HTMLElement>('[data-index]');
    expect(rows.length).toBeGreaterThan(10);
    for (const row of rows) {
      const box = row.getBoundingClientRect();
      const badge = row.querySelector('[data-level]')!.getBoundingClientRect();
      expect(badge.height).toBeLessThanOrEqual(box.height);
      expect(badge.top).toBeGreaterThanOrEqual(box.top);
      expect(badge.bottom).toBeLessThanOrEqual(box.bottom);
    }
  },
};

/** The test of `LargeBuffer`, hidden: 50,000 lines draw a few dozen rows. */
export const LargeBufferDrawsTheWindowOnly: Story = {
  ...LargeBuffer,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas, canvasElement }) => {
    const log = canvas.getByRole('log');
    await waitFor(() => expect(atEnd(log)).toBe(true));
    const rows = () => canvasElement.querySelectorAll('[role="log"] [data-level]').length;
    expect(rows()).toBeGreaterThan(10);
    expect(rows()).toBeLessThan(150);
    log.scrollTop = 0;
    await waitFor(() => expect(canvas.getByText('Jump to latest', { exact: false })).toBeVisible());
    expect(rows()).toBeLessThan(150);
  },
};

/**
 * The test of a paused viewer, hidden: a filter that shortens the list makes the browser clamp the
 * scroll position, which lands at the end. That scroll is not the reader's: the viewer stays paused.
 */
export const PausedStaysPausedWhenAFilterChanges: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => {
    const [lines] = useState(() => fakeLines(200));
    const [follow, setFollow] = useState(false);
    const [levels, setLevels] = useState<readonly LogLevelKey[] | undefined>(undefined);
    return (
      <div>
        <button type="button" onClick={() => setLevels(['fatal'])}>
          Fatal only
        </button>
        <p>{follow ? 'Following' : 'Paused'}</p>
        <LogViewer
          lines={lines}
          aria-label="Backend logs"
          follow={follow}
          onFollowChange={setFollow}
          activeLevels={levels}
          height={300}
        />
      </div>
    );
  },
  play: async ({ canvas }) => {
    const log = canvas.getByRole('log');
    log.scrollTop = 1200;
    await waitFor(() => expect(log.scrollTop).toBeGreaterThan(1000));
    const rows = () => log.querySelectorAll('[data-level]').length;
    const before = rows();

    await userEvent.click(canvas.getByRole('button', { name: 'Fatal only' }));
    // The list is a handful of rows now, which the browser clamps the scroll position to.
    await waitFor(() => expect(log.scrollHeight).toBeLessThan(log.clientHeight + 24));
    expect(rows()).toBeLessThan(before);
    await new Promise((resolve) => setTimeout(resolve, 300));
    expect(canvas.getByText('Paused')).toBeVisible();
    expect(canvas.getByRole('button', { name: /Jump to latest/ })).toBeVisible();
  },
};

/** The test of resuming, hidden: the reader scrolling back to the end follows again. */
export const ScrollingBackToTheEndResumes: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <LogConsole count={200} height={300} paused />,
  play: async ({ canvas }) => {
    const log = canvas.getByRole('log');
    await canvas.findByRole('button', { name: /Jump to latest/ });
    log.scrollTop = log.scrollHeight;
    await waitFor(() =>
      expect(canvas.queryByRole('button', { name: /Jump to latest/ })).toBeNull()
    );
    await waitFor(() => expect(atEnd(log)).toBe(true));
  },
};

// The first row that is drawn, not the hidden one that measures the others.
const firstRow = (log: HTMLElement) =>
  [...log.querySelectorAll<HTMLElement>('[data-level]')].find(
    (row) => !row.closest('[aria-hidden="true"]')
  )!;
const isDrawn = (el: Element) => el.getClientRects().length > 0;

/** The test of `NarrowViewer`, hidden: no source, one line per row, and the page does not scroll. */
export const NarrowViewerScrollsInsideItself: Story = {
  ...NarrowViewer,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const log = canvas.getByRole('log');
    await waitFor(() => expect(log.clientWidth).toBeLessThanOrEqual(375));
    expectNoHorizontalOverflow();
    expect(log.querySelectorAll('[title]')).not.toHaveLength(0);
    for (const source of log.querySelectorAll('[title]')) expect(isDrawn(source)).toBe(false);
    // One line a row (the probe row measures the same), and the viewer scrolls, not the page.
    for (const row of log.querySelectorAll<HTMLElement>('[data-level]'))
      expect(row.offsetHeight).toBeLessThanOrEqual(24);
    expect(log.scrollWidth).toBeGreaterThan(log.clientWidth);
    // The hidden row that measures the others is narrow too: the window counts rows of its height.
    const probe = log.querySelector<HTMLElement>('[aria-hidden="true"]')!;
    expect(probe.offsetHeight).toBe(firstRow(log).offsetHeight);
  },
};

/** The test of `NarrowWrapped`, hidden: the message has the full width, on a line of its own. */
export const NarrowWrappedMessageHasTheFullWidth: Story = {
  ...NarrowWrapped,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const log = canvas.getByRole('log');
    await waitFor(() => expect(log.clientWidth).toBeLessThanOrEqual(375));
    expectNoHorizontalOverflow();
    for (const source of log.querySelectorAll('[title]')) expect(isDrawn(source)).toBe(false);
    expect(log.scrollWidth).toBeLessThanOrEqual(log.clientWidth);
    const row = firstRow(log);
    const message = row.querySelector<HTMLElement>('.whitespace-pre-wrap')!;
    const time = row.querySelector<HTMLElement>('time')!;
    // The message is as wide as the viewer less its padding, not a column of one word.
    expect(message.getBoundingClientRect().width).toBeGreaterThan(log.clientWidth * 0.8);
    // And it sits under the time and the level.
    expect(message.getBoundingClientRect().top).toBeGreaterThanOrEqual(
      time.getBoundingClientRect().bottom
    );
  },
};

/** The test of the wide viewer, hidden: from `md` up the source column is back. */
export const WideViewerKeepsTheSource: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div style={{ width: 720 }}>
      <LogViewer lines={fakeLines(20)} aria-label="Backend logs" height={200} />
    </div>
  ),
  play: async ({ canvas }) => {
    const log = canvas.getByRole('log');
    const sources = [...log.querySelectorAll('[title]')].filter(
      (el) => !el.closest('[aria-hidden="true"]')
    );
    expect(sources.length).toBeGreaterThan(5);
    for (const source of sources) expect(isDrawn(source)).toBe(true);
  },
};

const WithDetails = ({ density }: { density?: 'comfortable' }) => (
  <LogViewer
    lines={fakeLines(40)}
    aria-label="Backend logs"
    density={density}
    wrap
    defaultExpandedIds={[8]}
    follow={false}
    onFollowChange={() => {}}
  />
);

/** A comfortable row and the fields of an expanded one follow the page's `data-density`. */
export const RowsFollowPageDensity: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <InEachDensity>
      <WithDetails density="comfortable" />
    </InEachDensity>
  ),
  play: async ({ canvas }) => {
    // The hidden row that measures the window is a row too: skip it.
    await expectDensitySteps(canvas, (_scope, region) =>
      [...region.querySelectorAll<HTMLElement>('[data-index]')].find(
        (row) => !row.closest('[aria-hidden="true"]')
      )!
    );
    await expectDensitySteps(canvas, (scope) =>
      scope.getByRole('group', { name: 'Details of line 8' })
    );
  },
};

// ── Right to left ───────────────────────────────────────────────────────────

const PausedViewer = () => {
  const [lines, setLines] = useState(() => fakeLines(60));
  const [added, setAdded] = useState(false);
  if (!added) {
    setAdded(true);
    queueMicrotask(() => setLines((previous) => [...previous, ...fakeLines(12, 61)]));
  }
  return (
    <LogViewer
      lines={lines}
      aria-label="Backend logs"
      lineNumbers
      height={200}
      follow={false}
      onFollowChange={() => {}}
    />
  );
};

/**
 * A log is output: its records keep their column order (number, time, level, source, message) and
 * scroll from the left in both directions, while the jump button around it follows the page and
 * its count reads left to right.
 */
export const RecordsKeepTheirOrderInBothDirections: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => bothDirections(() => <PausedViewer />),
  play: async ({ canvasElement }) => {
    const numberStarts: number[] = [];
    for (const dir of ['ltr', 'rtl'] as const) {
      const box = directionBox(canvasElement, dir);
      const log = within(box).getByRole('log');
      expect(getComputedStyle(log).direction, `${dir}: the log`).toBe('ltr');
      // The first row in the page, not the hidden one that measures a row.
      const row = [...log.querySelectorAll<HTMLElement>('[data-index="0"]')].find(
        (candidate) => !candidate.closest('[aria-hidden]')
      )!;
      const number = row.querySelector('.contents')!.firstElementChild!;
      expect(number.textContent, `${dir}: line number`).toBe('1');
      const message = row.lastElementChild!;
      expect(number.getBoundingClientRect().left, `${dir}: number before message`).toBeLessThan(
        message.getBoundingClientRect().left
      );
      numberStarts.push(number.getBoundingClientRect().left - box.getBoundingClientRect().left);
      const jump = await within(box).findByRole('button', { name: /Jump to latest/ });
      await waitFor(() => expect(jump.textContent).toMatch(/\(12 new\)/));
      expectReadsLeftToRight(jump);
    }
    // The gutter is at the same place in both: the log does not mirror.
    expect(numberStarts[1]).toBeCloseTo(numberStarts[0]!, 0);
  },
};

// The button of the line drawn at `drawn` (the toggle is the other one): not the hidden row that
// measures a row.
const drawnRow = (root: HTMLElement, drawn: number) =>
  [...root.querySelectorAll<HTMLElement>(`[data-index="${drawn}"]`)].find(
    (candidate) => !candidate.closest('[aria-hidden]')
  );
const lineButton = (root: HTMLElement, drawn: number) =>
  drawnRow(root, drawn)!.querySelector<HTMLElement>(
    ':is(button, [role="button"]):not([aria-expanded])'
  )!;

/** With `onLineClick`, a line is a button: a click opens its entry in a drawer. */
export const ClickToOpen: Story = {
  parameters: portalDocsParams.lg(),
  render: function Render() {
    const [open, setOpen] = useState(false);
    const [line, setLine] = useState<LogLine>(fakeLine(3));
    return (
      <>
        <Card padding="none" className="overflow-hidden">
          <LogViewer
            lines={fakeLines(60)}
            aria-label="Backend logs"
            follow={false}
            onFollowChange={() => {}}
            height={360}
            onLineClick={(clicked) => {
              setLine(clicked);
              setOpen(true);
            }}
          />
        </Card>
        <Drawer open={open} onClose={() => setOpen(false)} size="lg">
          <Drawer.Header title="Log entry" onClose={() => setOpen(false)} />
          <Drawer.Body>
            <LogEntryDetail line={line} />
          </Drawer.Body>
        </Drawer>
      </>
    );
  },
};

/**
 * The key that opens the drawer does not press what the drawer focuses, its Close button: Enter
 * and Space both leave it open.
 */
export const KeysLeaveTheDrawerOpenChecks: Story = {
  ...ClickToOpen,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const log = await canvas.findByRole('log', { name: 'Backend logs' });
    for (const key of ['{Enter}', ' ']) {
      lineButton(log, 2).focus();
      await userEvent.keyboard(key);
      // Long enough for the same key to have pressed what the drawer focuses, and closed it.
      await new Promise((resolve) => setTimeout(resolve, 100));
      const drawer = within(document.body).queryByRole('dialog', { name: 'Log entry' });
      await expect(drawer, `the drawer, after "${key}"`).not.toBeNull();
      await expect(within(drawer!).getByRole('button', { name: 'Close drawer' })).toHaveFocus();
      await userEvent.keyboard('{Escape}');
      // The closed drawer stays in the page, hidden.
      await waitFor(() => expect(within(document.body).queryByRole('dialog')).toBeNull());
    }
    // A key held down calls nothing, and does not go on to the page either.
    const held = new KeyboardEvent('keydown', {
      key: 'Enter',
      repeat: true,
      bubbles: true,
      cancelable: true,
    });
    lineButton(log, 2).dispatchEvent(held);
    await expect(held.defaultPrevented).toBe(true);
    await expect(within(document.body).queryByRole('dialog')).toBeNull();
  },
};

/** The test of the click, hidden: the line calls `onLineClick`, a selection and the toggle do not. */
export const ClickToOpenChecks: Story = {
  tags: ['!dev', '!autodocs'],
  args: { lines: fakeLines(60), onLineClick: fn() },
  render: (args) => (
    <Card padding="none" className="overflow-hidden">
      <LogViewer
        {...args}
        aria-label="Backend logs"
        follow={false}
        onFollowChange={() => {}}
        height={360}
      />
    </Card>
  ),
  play: async ({ args, canvas }) => {
    const onLineClick = args.onLineClick as ReturnType<typeof fn>;
    const log = await canvas.findByRole('log', { name: 'Backend logs' });
    const button = lineButton(log, 2);
    const line = fakeLine(3);

    // A click on the text of the line calls it with that line.
    await userEvent.click(button.lastElementChild as HTMLElement);
    expect(onLineClick).toHaveBeenCalledTimes(1);
    expect(onLineClick).toHaveBeenLastCalledWith(line);

    // Enter and Space on the focused button do too.
    onLineClick.mockClear();
    button.focus();
    await userEvent.keyboard('{Enter}');
    expect(onLineClick).toHaveBeenLastCalledWith(line);
    await userEvent.keyboard(' ');
    expect(onLineClick).toHaveBeenCalledTimes(2);
    // Space does not scroll the log: its keydown is cancelled, as a native button's is.
    const spaceDown = new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true });
    button.dispatchEvent(spaceDown);
    expect(spaceDown.defaultPrevented).toBe(true);
    button.dispatchEvent(new KeyboardEvent('keyup', { key: ' ', bubbles: true }));
    expect(onLineClick).toHaveBeenCalledTimes(3);
    // A modifier or a held key calls nothing, and nor does a Space whose keydown focus left.
    onLineClick.mockClear();
    await userEvent.keyboard('{Shift>}{Enter}{/Shift}');
    button.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', repeat: true, bubbles: true })
    );
    button.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
    button.blur();
    button.focus();
    button.dispatchEvent(new KeyboardEvent('keyup', { key: ' ', bubbles: true }));
    expect(onLineClick).not.toHaveBeenCalled();

    // A selection inside the line, then a click: the reader was copying.
    onLineClick.mockClear();
    const range = document.createRange();
    range.selectNodeContents(button.lastElementChild!);
    const selection = document.getSelection()!;
    selection.removeAllRanges();
    selection.addRange(range);
    button.click();
    expect(onLineClick).not.toHaveBeenCalled();
    // A selection that reaches into the line from the one above (a Shift+click) is one too.
    const reaching = document.createRange();
    reaching.setStart(lineButton(log, 1).lastElementChild!.firstChild!, 2);
    reaching.setEnd(button.lastElementChild!.firstChild!, 3);
    selection.removeAllRanges();
    selection.addRange(reaching);
    button.click();
    expect(onLineClick).not.toHaveBeenCalled();
    selection.removeAllRanges();
    button.click();
    expect(onLineClick).toHaveBeenCalledTimes(1);

    // The toggle expands its line and calls nothing: it is the button's sibling, not inside it.
    onLineClick.mockClear();
    const toggle = log.querySelector<HTMLButtonElement>('button[aria-expanded="false"]')!;
    const toggled = toggle.parentElement!.querySelector<HTMLElement>(
      ':is(button, [role="button"]):not([aria-expanded])'
    )!;
    expect(toggled.contains(toggle)).toBe(false);
    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(onLineClick).not.toHaveBeenCalled();

    // No control sits in another: axe's `nested-interactive`, which the gate runs too.
    expect(button).toHaveAttribute('role', 'button');
    expect(button).toHaveAttribute('tabindex', '0');
    expect(
      log.querySelectorAll(
        '[role="button"] :is(button, a, input, [tabindex], [role="button"]), button :is(button, a, [tabindex])'
      )
    ).toHaveLength(0);

    // The line that holds the focus stays drawn, in its place, when the window moves far away.
    button.focus();
    expect(button).toHaveFocus();
    log.scrollTop = log.scrollHeight;
    await waitFor(() => expect(drawnRow(log, 59)).toBeDefined());
    expect(drawnRow(log, 5)).toBeUndefined();
    expect(button.isConnected).toBe(true);
    expect(button).toHaveFocus();
    expect(lineButton(log, 2)).toBe(button);
    expect(log.querySelectorAll('[data-index]').length).toBeLessThan(45);
    // Focus on a line in view: the first one is no longer kept, and goes away.
    const inView = lineButton(log, 59);
    inView.focus();
    await waitFor(() => expect(button.isConnected).toBe(false));
    expect(inView).toHaveFocus();
  },
};

/** The line shows a focus ring that is inset, and does not paint under its first glyph. */
export const ClickToOpenFocusRing: Story = {
  ...ClickToOpenChecks,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const log = await canvas.findByRole('log', { name: 'Backend logs' });
    const line = lineButton(log, 2);
    await expectFocusRing(line, { inset: true });
    expect(getComputedStyle(line).cursor).toBe('pointer');
    // The ring is 2px inside the box: the text starts after it.
    expect(parseFloat(getComputedStyle(line).paddingInlineStart)).toBeGreaterThanOrEqual(4);
    const first = line.querySelector<HTMLElement>('time')!;
    expect(
      first.getBoundingClientRect().left - line.getBoundingClientRect().left
    ).toBeGreaterThanOrEqual(4);
  },
};

/**
 * The test of the pin across the window, hidden: a focused line drawn above the window and then
 * below it is not moved in the DOM, which would drop the focus.
 */
export const FocusedLineSurvivesTheWindowPassingIt: Story = {
  tags: ['!dev', '!autodocs'],
  args: { lines: fakeLines(300), onLineClick: fn() },
  render: ClickToOpenChecks.render,
  play: async ({ canvas }) => {
    const log = await canvas.findByRole('log', { name: 'Backend logs' });
    log.scrollTop = log.scrollHeight / 3;
    await waitFor(() => expect(drawnRow(log, 120)).toBeDefined());
    const line = lineButton(log, 120);
    line.focus();
    expect(line).toHaveFocus();
    // The pin goes above the window, then below it, then above again.
    for (const [top, far, gone] of [
      [log.scrollHeight, 299, 60],
      [0, 0, 299],
      [log.scrollHeight, 299, 60],
    ] as const) {
      log.scrollTop = top;
      await waitFor(() => expect(drawnRow(log, far)).toBeDefined());
      expect(drawnRow(log, gone)).toBeUndefined();
      expect(line.isConnected).toBe(true);
      expect(lineButton(log, 120)).toBe(line);
      expect(line).toHaveFocus();
    }
  },
};

/**
 * Ids of the host that read like the viewer's own spacers (`before`, `after`, `gap-above`) are
 * still keys of their own: React finds no two children with one key.
 */
export const LineIdsLikeSpacersDoNotCollide: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <LogViewer
      lines={fakeLines(300).map((line, i) =>
        i === 120
          ? { ...line, id: 'spacer:before' }
          : i === 121
            ? { ...line, id: 'spacer:after' }
            : i === 119
              ? { ...line, id: 'before' }
              : i === 122
                ? { ...line, id: 'spacer:gap-above' }
                : line
      )}
      aria-label="Backend logs"
      follow={false}
      onFollowChange={() => {}}
      onLineClick={() => {}}
      height={360}
    />
  ),
  play: async ({ canvas }) => {
    const errors = spyOn(console, 'error');
    const log = await canvas.findByRole('log', { name: 'Backend logs' });
    log.scrollTop = log.scrollHeight / 3;
    await waitFor(() => expect(drawnRow(log, 121)).toBeDefined());
    lineButton(log, 120).focus();
    log.scrollTop = log.scrollHeight;
    await waitFor(() => expect(drawnRow(log, 299)).toBeDefined());
    expect(lineButton(log, 120)).toHaveFocus();
    const duplicates = errors.mock.calls.filter((call) =>
      /same key|unique "key"/.test(String(call[0]))
    );
    expect(duplicates).toHaveLength(0);
    for (let d = 119; d < 123; d++)
      expect(log.querySelectorAll(`[data-index="${d}"]`).length).toBeLessThanOrEqual(1);
    errors.mockRestore();
  },
};

/** The same pin for the expand toggle, with no `onLineClick`: every viewer has it. */
export const FocusedToggleStaysDrawn: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <LogViewer
      lines={fakeLines(60)}
      aria-label="Backend logs"
      follow={false}
      onFollowChange={() => {}}
      height={240}
    />
  ),
  play: async ({ canvas }) => {
    const log = await canvas.findByRole('log', { name: 'Backend logs' });
    const toggle = log.querySelector<HTMLButtonElement>('button[aria-expanded]')!;
    const drawn = Number(toggle.closest('[data-index]')!.getAttribute('data-index'));
    toggle.focus();
    expect(toggle).toHaveFocus();
    log.scrollTop = log.scrollHeight;
    await waitFor(() => expect(drawnRow(log, 59)).toBeDefined());
    expect(drawnRow(log, drawn + 10)).toBeUndefined();
    expect(toggle.isConnected).toBe(true);
    expect(toggle).toHaveFocus();
    // Focus on another row: the first toggle is no longer kept.
    const other = [...log.querySelectorAll<HTMLButtonElement>('button[aria-expanded]')].at(-1)!;
    other.focus();
    await waitFor(() => expect(toggle.isConnected).toBe(false));
    expect(other).toHaveFocus();
  },
};

/** With `onLineClick`, comfortable and wrapped on a phone width: no overflow, and axe passes. */
export const ClickableLinesComfortableNarrow: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div style={{ width: 375, maxWidth: '100%' }}>
      <Card padding="none" className="overflow-hidden">
        <LogViewer
          lines={longLines()}
          aria-label="Backend logs"
          density="comfortable"
          wrap
          height={360}
          onLineClick={() => {}}
        />
      </Card>
    </div>
  ),
  play: async ({ canvas }) => {
    const log = await canvas.findByRole('log', { name: 'Backend logs' });
    await waitFor(() => expect(log.clientWidth).toBeLessThanOrEqual(375));
    expectNoHorizontalOverflow();
    expect(log.scrollWidth).toBeLessThanOrEqual(log.clientWidth);
    expect(log.querySelectorAll('[role="button"]').length).toBeGreaterThan(0);
  },
};

/** Without `onLineClick` nothing changes: no button of the line, no pointer. */
export const NoLineClickLeavesLinesPlain: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <LogViewer lines={fakeLines(30)} aria-label="Backend logs" follow={false} height={240} />
  ),
  play: async ({ canvas }) => {
    const log = await canvas.findByRole('log', { name: 'Backend logs' });
    expect(log.querySelectorAll('[role="button"]')).toHaveLength(0);
    // The only buttons are the toggles of the lines with details.
    const buttons = [...log.querySelectorAll(':is(button, [role="button"])')];
    expect(buttons.length).toBeGreaterThan(0);
    for (const button of buttons) expect(button).toHaveAttribute('aria-expanded');
    // No part of a line takes a pointer, nor a tab stop beyond the log's and the toggles'.
    const row = drawnRow(log, 2)!;
    for (const part of row.querySelectorAll<HTMLElement>('time, span')) {
      expect(getComputedStyle(part).cursor).not.toBe('pointer');
    }
    expect(row.querySelectorAll('[tabindex]')).toHaveLength(0);
  },
};

/** In right to left the log still reads left to right: the toggle stays the first control of its row. */
export const ClickToOpenRtlChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: () =>
    bothDirections(() => (
      <LogViewer
        lines={fakeLines(12)}
        aria-label="Backend logs"
        follow={false}
        onFollowChange={() => {}}
        height={200}
        onLineClick={() => {}}
      />
    )),
  play: async ({ canvasElement }) => {
    for (const dir of ['ltr', 'rtl'] as const) {
      const log = within(directionBox(canvasElement, dir)).getByRole('log');
      const button = lineButton(log, 0);
      const row = button.parentElement!;
      const toggle = row.querySelector<HTMLButtonElement>('button[aria-expanded]')!;
      expect(row.querySelector('button'), `${dir}: first control`).toBe(toggle);
      expect(toggle.getBoundingClientRect().left, `${dir}: toggle before the line`).toBeLessThan(
        button.getBoundingClientRect().left
      );
    }
  },
};

/** The provider writes the viewer's texts, and the viewer's own `labels` win over it. */
export const TranslatedByLabels: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => {
    const lines = [
      {
        id: 1,
        time: 1768460530000,
        level: 'error',
        source: 'api',
        message: 'Disque plein',
        fields: { host: 'a01' },
        stack: 'Error: boom',
      },
    ];
    return (
      <LabelsProvider
        labels={{
          logViewer: {
            log: 'Journal',
            noLines: 'Aucune ligne.',
            showDetails: 'Afficher les détails',
            hideDetails: 'Masquer les détails',
            detailsOfLine: (line) => `Détails de la ligne ${line}`,
            error: 'ERREUR',
          },
        }}
      >
        <LogViewer lines={lines} height="12rem" />
        <LogViewer lines={[]} aria-label="Vide" height="6rem" />
        <LogViewer lines={[]} aria-label="Autre" height="6rem" labels={{ noLines: 'Rien' }} />
      </LabelsProvider>
    );
  },
  play: async ({ canvas }) => {
    const log = within(canvas.getByRole('log', { name: 'Journal' }));
    await expect(log.getByText('ERREUR')).toBeVisible();
    await userEvent.click(await log.findByRole('button', { name: 'Afficher les détails' }));
    await expect(await log.findByRole('group', { name: 'Détails de la ligne 1' })).toBeVisible();
    await expect(
      within(canvas.getByRole('log', { name: 'Vide' })).getByText('Aucune ligne.')
    ).toBeVisible();
    await expect(
      within(canvas.getByRole('log', { name: 'Autre' })).getByText('Rien')
    ).toBeVisible();
  },
};

/**
 * Every row is as wide as the viewer and its message ends in an ellipsis, in both densities, as a
 * button or not, in a card narrower than the message; the whole text stays reachable.
 */
export const TruncateCutsTheMessages: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div style={{ width: 375, maxWidth: '100%' }}>
      {(['compact', 'comfortable'] as const).flatMap((density) =>
        [false, true].map((clickable) => (
          <LogViewer
            key={`${density}-${clickable}`}
            aria-label={`${density}${clickable ? ' clickable' : ''}`}
            lines={EXCERPT}
            density={density}
            height="auto"
            timeZone="UTC"
            onLineClick={clickable ? () => {} : undefined}
            showZone
            truncate
          />
        ))
      )}
    </div>
  ),
  play: async ({ canvas }) => {
    const logs = canvas.getAllByRole('log');
    await expect(logs).toHaveLength(4);
    for (const log of logs) {
      const name = log.getAttribute('aria-label')!;
      expect(log.scrollWidth, `${name}: sideways`).toBe(log.clientWidth);
      expect(log.scrollHeight, `${name}: down`).toBe(log.clientHeight);
      const long = within(log).getByText(/^error: Node configuration/);
      expect(getComputedStyle(long).textOverflow, name).toBe('ellipsis');
      expect(long.scrollWidth, `${name}: cut`).toBeGreaterThan(long.clientWidth);
      expect(long.clientWidth, `${name}: has room`).toBeGreaterThan(40);
      expect(long).toHaveAttribute('title', EXCERPT[1]!.message);
      // A message on two lines takes one.
      const twoLines = within(log).getByText(/^server storage-01/);
      expect(twoLines.clientHeight, `${name}: one line`).toBe(long.clientHeight);
    }
  },
};

/** `wrap` wins over `truncate`: the message is whole, on several lines, with no `title`. */
export const WrapWinsOverTruncate: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div style={{ width: 375, maxWidth: '100%' }}>
      <LogViewer lines={EXCERPT} height="auto" wrap truncate />
    </div>
  ),
  play: ({ canvas }) => {
    const long = canvas.getByText(/^error: Node configuration/);
    expect(getComputedStyle(long).whiteSpace).toBe('pre-wrap');
    expect(long.clientHeight).toBeGreaterThan(30);
    expect(long).not.toHaveAttribute('title');
  },
};

/** The zone follows each time with `showZone`, and is not there without it. */
export const ZoneChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <>
      <LogViewer
        aria-label="utc"
        lines={EXCERPT}
        height="auto"
        locale="en"
        timeZone="UTC"
        showZone
      />
      <LogViewer
        aria-label="tokyo"
        lines={EXCERPT}
        height="auto"
        locale="en"
        timeZone="Asia/Tokyo"
        showZone
      />
      <LogViewer aria-label="none" lines={EXCERPT} height="auto" locale="en" timeZone="UTC" />
    </>
  ),
  play: ({ canvas }) => {
    const first = (name: string) => within(canvas.getByRole('log', { name }));
    expect(first('utc').getByText('06:12:00.041 UTC')).toBeVisible();
    expect(first('tokyo').getByText('15:12:00.041 GMT+9')).toBeVisible();
    expect(first('none').getByText('06:12:00.041')).toBeVisible();
  },
};
