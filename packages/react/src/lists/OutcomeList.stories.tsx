import type { Meta, StoryObj } from '@storybook/react-vite';
import { useEffect, useRef, useState } from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';
import { LabelsProvider } from '../labels/LabelsProvider';
import {
  bothDirections,
  endOffset,
  expectMirrored,
  expectNoHorizontalOverflow,
  expectTextContrast,
  inEachTheme,
  mobileViewport,
  startOffset,
} from '../storybook-helpers';
import { SectionCard } from '../templates/SectionCard';
import { Button } from '../ui/Button';
import { ProgressBar } from '../ui/ProgressBar';
import { OutcomeList, type OutcomeListItem } from './OutcomeList';

const retry = (name: string) => (
  <Button variant="secondary" size="xs" aria-label={`Retry ${name}`}>
    Retry
  </Button>
);

// A restart sent to five servers, seen halfway.
const ITEMS: OutcomeListItem[] = [
  { id: 'web-01', name: 'web-01', status: 'done', detail: 'Back in 42 s' },
  {
    id: 'web-02',
    name: 'web-02',
    status: 'failed',
    detail: 'No answer after 5 minutes',
    action: retry('web-02'),
  },
  { id: 'web-03', name: 'web-03', status: 'running', detail: 'Restarting' },
  { id: 'cache-01', name: 'cache-01', status: 'pending', detail: 'Batch 2 of 2, at 14:05' },
  { id: 'cache-02', name: 'cache-02', status: 'pending', detail: 'Batch 2 of 2, at 14:05' },
];

const meta = {
  title: 'Lists/Outcome List',
  component: OutcomeList,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <div className="max-w-xl">
        <Story />
      </div>
    ),
  ],
  args: { items: ITEMS },
} satisfies Meta<typeof OutcomeList>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The four states: done, failed with its Retry, running, and waiting for its turn. */
export const Default: Story = {};

/** The name and the mark say enough when there is nothing to add. */
export const WithoutDetail: Story = {
  args: { items: ITEMS.map(({ id, name, status }) => ({ id, name, status })) },
};

/** Long names share the width with the details, and the marks stay in one column. */
export const LongNames: Story = {
  args: {
    items: [
      {
        id: 'a',
        name: 'Quarterly report, final version for the board',
        status: 'done',
        detail: 'Sent to 14 people',
      },
      {
        id: 'b',
        name: 'Price list',
        status: 'failed',
        detail: 'Two addresses were refused: they belong to a domain that no longer exists',
        action: retry('Price list'),
      },
    ],
  },
};

/** The layout follows the width of the list: in a narrow column, the detail goes under the name. */
export const InANarrowColumn: Story = {
  render: (args) => (
    <div className="w-72">
      <OutcomeList {...args} />
    </div>
  ),
};

// The next state of a restart: the server running ends, then the next one starts.
const FAILS = 'web-02';
const next = (items: OutcomeListItem[], retried: boolean): OutcomeListItem[] => {
  const at = items.findIndex(({ status }) => status === 'running' || status === 'pending');
  return items.map((item, i) => {
    if (i !== at) return item;
    if (item.status === 'pending') return { ...item, status: 'running', detail: 'Restarting' };
    return item.id === FAILS && !retried
      ? { ...item, status: 'failed', detail: 'No answer after 5 minutes' }
      : { ...item, status: 'done', detail: 'Back in 42 s' };
  });
};

const START: OutcomeListItem[] = ['web-01', 'web-02', 'web-03'].map((id) => ({
  id,
  name: id,
  status: 'pending',
}));

const Restart = ({ auto, onRetry }: { auto: boolean; onRetry?: (id: string) => void }) => {
  const [items, setItems] = useState(START);
  const [retried, setRetried] = useState(false);
  const title = useRef<HTMLParagraphElement>(null);
  const done = items.filter(({ status }) => status === 'done').length;
  const ended = items.every(({ status }) => status === 'done' || status === 'failed');
  const tally = `${done} of ${items.length} done`;

  useEffect(() => {
    if (!auto || ended) return;
    const timer = setInterval(() => setItems((now) => next(now, retried)), 1200);
    return () => clearInterval(timer);
  }, [auto, ended, retried]);

  return (
    <SectionCard title="Restart 3 servers">
      <div className="space-y-3">
        <ProgressBar value={done} max={items.length} intent="success" size="sm" aria-label="Done" />
        <p
          ref={title}
          tabIndex={-1}
          className="focus-visible:focus-indicator rounded-sm text-sm text-(--color-text-secondary)"
        >
          {tally}
        </p>
        <OutcomeList
          aria-label="Servers"
          items={items.map((item) =>
            // A retry starts the row again: it is offered once every row has ended.
            ended && item.status === 'failed'
              ? {
                  ...item,
                  action: (
                    <Button
                      variant="secondary"
                      size="xs"
                      aria-label={`Retry ${item.id}`}
                      onClick={() => {
                        setRetried(true);
                        setItems((now) =>
                          now.map((i) =>
                            i.id === item.id ? { ...i, status: 'pending', detail: undefined } : i
                          )
                        );
                        // The button leaves with the click: the focus goes to the tally.
                        title.current?.focus();
                        onRetry?.(item.id);
                      }}
                    >
                      Retry
                    </Button>
                  ),
                }
              : item
          )}
        />
        {/* Said once, when nothing is left to wait for. */}
        <p role="status" className="sr-only">
          {ended ? tally : ''}
        </p>
        {!auto && (
          <Button size="sm" onClick={() => setItems((now) => next(now, retried))}>
            Step
          </Button>
        )}
      </div>
    </SectionCard>
  );
};

/**
 * Under a `ProgressBar`, as the rows end one by one. The tally is announced once, at the end, and
 * Retry comes then too.
 */
export const RunningThrough: Story = {
  render: () => <Restart auto />,
  tags: ['no-capture'],
};

// ── Interaction tests ────────────────────────────────────────────────────────

const rowsOf = (list: HTMLElement) => within(list).getAllByRole('listitem');
const rect = (el: Element) => el.getBoundingClientRect();
const markOf = (row: Element) => row.querySelector('svg, .animate-spin')!;

export const DefaultChecks: Story = {
  ...Default,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas, canvasElement }) => {
    const list = canvas.getByRole('list', { name: 'Results' });
    // The state in words before the detail: the mark only draws it.
    await expect(rowsOf(list).map((row) => row.textContent)).toEqual([
      'web-01Done: Back in 42 s',
      'web-02Failed: No answer after 5 minutesRetry',
      'web-03Running: Restarting',
      'cache-01Waiting: Batch 2 of 2, at 14:05',
      'cache-02Waiting: Batch 2 of 2, at 14:05',
    ]);
    await expect(rowsOf(list).map((row) => row.dataset.status)).toEqual([
      'done',
      'failed',
      'running',
      'pending',
      'pending',
    ]);
    // Nothing is announced, and nothing is hidden but the marks.
    await expect(canvas.queryByRole('status')).toBeNull();
    for (const row of rowsOf(list)) {
      await expect(markOf(row)).toHaveAttribute('aria-hidden', 'true');
    }
    // The marks are one column, whatever the length of the names.
    const starts = rowsOf(list).map((row) => {
      const cell = markOf(row).parentElement!;
      return Math.round(startOffset(cell, canvasElement));
    });
    await expect(new Set(starts).size).toBe(1);
    // The details turn red on a failure, and read in every theme.
    const failed = canvas.getByText('No answer after 5 minutes');
    const done = canvas.getByText('Back in 42 s');
    await expect(getComputedStyle(failed).color).not.toBe(getComputedStyle(done).color);
    inEachTheme(() => {
      expectTextContrast(failed);
      expectTextContrast(done);
      // The mark is the one thing seen of the state: 3:1, as WCAG 1.4.11 asks of a graphic.
      for (const row of rowsOf(list)) {
        const mark = markOf(row);
        if (mark.tagName === 'svg') expectTextContrast(mark, 3);
      }
    });
  },
};

export const WithoutDetailChecks: Story = {
  ...WithoutDetail,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const rows = rowsOf(canvas.getByRole('list', { name: 'Results' }));
    await expect(rows.map((row) => row.textContent)).toEqual([
      'web-01Done',
      'web-02Failed',
      'web-03Running',
      'cache-01Waiting',
      'cache-02Waiting',
    ]);
  },
};

const retriedWith = fn();

/** The rows end one by one; the tally is said once; Retry runs the failed one again. */
export const RetriesFromTheKeyboard: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <Restart auto={false} onRetry={retriedWith} />,
  play: async ({ canvas }) => {
    retriedWith.mockClear();
    const list = canvas.getByRole('list', { name: 'Servers' });
    const step = canvas.getByRole('button', { name: 'Step' });
    const live = canvas.getByRole('status');
    const states = () => rowsOf(list).map((row) => row.dataset.status);
    for (let i = 0; i < 5; i++) await userEvent.click(step);
    await expect(states()).toEqual(['done', 'failed', 'running']);
    await expect(live).toBeEmptyDOMElement();
    await expect(canvas.queryByRole('button', { name: 'Retry web-02' })).toBeNull();
    await userEvent.click(step);
    await expect(live).toHaveTextContent('2 of 3 done');
    // Back from the Step button: Retry is the one stop of the list.
    await userEvent.tab({ shift: true });
    await expect(canvas.getByRole('button', { name: 'Retry web-02' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(retriedWith).toHaveBeenCalledWith('web-02');
    await expect(states()).toEqual(['done', 'pending', 'done']);
    // The same list, with the row worked on in place.
    await expect(list).toBeInTheDocument();
    await userEvent.click(step);
    await userEvent.click(step);
    await expect(live).toHaveTextContent('3 of 3 done');
  },
};

/** The detail is beside the name in a wide list and under it in a narrow one; the action ends the row. */
export const DetailFollowsTheWidth: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <>
      <div data-testid="wide" className="w-[30rem]">
        <OutcomeList items={ITEMS} aria-label="Wide" />
      </div>
      <div data-testid="narrow" className="w-72">
        <OutcomeList items={ITEMS} aria-label="Narrow" />
      </div>
    </>
  ),
  play: async ({ canvas }) => {
    const at = (id: string) => {
      const box = within(canvas.getByTestId(id));
      const name = box.getByText('web-02');
      return {
        name,
        detail: box.getByText('No answer after 5 minutes'),
        button: box.getByRole('button', { name: 'Retry web-02' }),
        row: name.closest('li')!,
      };
    };
    const wide = at('wide');
    await expect(rect(wide.detail).top).toBeLessThan(rect(wide.name).bottom);
    await expect(endOffset(wide.button, wide.row)).toBeCloseTo(0, 0);
    const narrow = at('narrow');
    await expect(rect(narrow.detail).top).toBeGreaterThanOrEqual(rect(narrow.name).bottom);
    await expect(startOffset(narrow.detail, narrow.row)).toBeCloseTo(0, 0);
    await expect(endOffset(narrow.button, narrow.row)).toBeCloseTo(0, 0);
    await expect(rect(narrow.button).top).toBeLessThan(rect(narrow.name).bottom);
  },
};

/** A name of the host's own words for a state, a list named by the page, and no list for no item. */
export const OwnWordsAndName: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <>
      <h2 id="outcome-heading">Import</h2>
      <OutcomeList
        aria-labelledby="outcome-heading"
        items={[
          {
            id: 'a',
            name: 'Ana Ruiz',
            status: 'done',
            statusLabel: 'Skipped',
            detail: 'Already there',
          },
        ]}
      />
      <div data-testid="empty">
        <OutcomeList items={[]} />
      </div>
    </>
  ),
  play: async ({ canvas }) => {
    const [row] = rowsOf(canvas.getByRole('list', { name: 'Import' }));
    await expect(row).toHaveTextContent('Ana RuizSkipped: Already there');
    await expect(canvas.getByTestId('empty')).toBeEmptyDOMElement();
  },
};

/** A long name stops at 40% of a wide list, so the detail keeps its room, and the marks line up. */
export const LongNamesChecks: Story = {
  ...LongNames,
  tags: ['!dev', '!autodocs'],
  render: (args) => (
    <div className="w-[36rem]">
      <OutcomeList {...args} />
    </div>
  ),
  play: async ({ canvas }) => {
    const list = canvas.getByRole('list', { name: 'Results' });
    const [long, short] = rowsOf(list);
    const nameCell = (row: Element) => row.firstElementChild!;
    await expect(rect(nameCell(long)).width).toBeLessThanOrEqual(rect(list).width * 0.4 + 1);
    await expect(rect(nameCell(long)).height).toBeGreaterThan(rect(nameCell(short)).height);
    await expect(startOffset(markOf(long), list)).toBeCloseTo(startOffset(markOf(short), list), 0);
  },
};

/** The words hidden in each row stay in it: a long list adds nothing to what is around its scroller. */
export const LongListInAScroller: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div data-testid="panel" className="relative h-60 overflow-auto">
      <div className="h-60 overflow-y-auto" tabIndex={0} role="region" aria-label="Rows">
        <OutcomeList
          items={Array.from({ length: 60 }, (_, i) => ({
            id: String(i),
            name: `web-${i}`,
            status: 'done' as const,
          }))}
        />
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    const panel = canvas.getByTestId('panel');
    await expect(rowsOf(canvas.getByRole('list'))).toHaveLength(60);
    await expect(panel.scrollHeight).toBe(panel.clientHeight);
  },
};

export const FitsAPhone: Story = {
  tags: ['!dev', '!autodocs'],
  globals: mobileViewport,
  render: () => {
    const url = `https://tickets.example.com/browse/${'restart'.repeat(20)}`;
    return (
      <OutcomeList
        items={[
          { id: 'a', name: url, status: 'failed', detail: url, action: retry('the ticket') },
          { id: 'b', name: 'web-01', status: 'done', detail: 'Back in 42 s' },
        ]}
      />
    );
  },
  play: async () => {
    expectNoHorizontalOverflow();
  },
};

/** The names start the line and the actions end it, on the other side in right to left. */
export const MirrorsInRightToLeft: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => {
    // Both lists are on the page: each needs a name of its own.
    let count = 0;
    return bothDirections(() => <OutcomeList items={ITEMS} aria-label={`Servers ${++count}`} />);
  },
  play: async ({ canvasElement }) => {
    expectMirrored(canvasElement, (box) => box.querySelector('li')!.firstElementChild);
    expectMirrored(canvasElement, (box) => box.querySelector('[data-status="failed"] button'));
    expectMirrored(canvasElement, (box) => box.querySelector('[data-status="failed"] svg'));
  },
};

/** The provider names the list and the states, and the list's own `labels` win over it. */
export const TranslatedByLabels: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <LabelsProvider
      labels={{
        outcomeList: {
          list: 'Résultats',
          failed: 'Échec',
          beforeDetail: (state) => `${state} :`,
        },
      }}
    >
      <OutcomeList
        labels={{ done: 'Fini' }}
        items={[
          { id: 'a', name: 'web-01', status: 'done' },
          { id: 'b', name: 'web-02', status: 'failed', detail: 'Pas de réponse' },
        ]}
      />
    </LabelsProvider>
  ),
  play: async ({ canvas }) => {
    const rows = rowsOf(canvas.getByRole('list', { name: 'Résultats' }));
    await expect(rows.map((row) => row.textContent)).toEqual([
      'web-01Fini',
      'web-02Échec : Pas de réponse',
    ]);
  },
};
