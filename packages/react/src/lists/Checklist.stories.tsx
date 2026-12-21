import type { Meta, StoryObj } from '@storybook/react-vite';
import { ListChecks, Lock, RefreshCw, Wrench } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';
import { LabelsProvider } from '../labels/LabelsProvider';
import { StepMark } from '../navigation/StepMark';
import {
  bothDirections,
  directionBox,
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
import { Checklist, type ChecklistStep } from './Checklist';

// A server on its way back into service: two steps done out of order, one next, one that waits.
const STEPS: ChecklistStep[] = [
  {
    id: 'drain',
    title: 'Take it out of the pool',
    status: 'done',
    fact: 'Drained 2 h ago by Mei Tanaka',
  },
  {
    id: 'record',
    title: 'Write down the repair',
    status: 'active',
    description: 'A note, or a logbook entry (part, serial, ticket)',
    action: <Button size="sm">Add a note</Button>,
  },
  { id: 'probe', title: 'Probe it again', status: 'done', fact: 'Every check passed 5 min ago' },
  {
    id: 'maintenance',
    title: 'End the maintenance',
    description: 'Alerts are muted until then',
    action: (
      <Button size="sm" variant="secondary">
        End maintenance
      </Button>
    ),
  },
  {
    id: 'resume',
    title: 'Put it back in the pool',
    statusLabel: 'blocked',
    description: (
      <span id="resume-reason">
        <Lock aria-hidden className="me-1 inline size-3 align-[-1px]" />
        Write down the repair first
      </span>
    ),
    action: (
      <Button size="sm" variant="secondary" disabled aria-describedby="resume-reason">
        Resume
      </Button>
    ),
  },
];

const meta = {
  title: 'Lists/Checklist',
  component: Checklist,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  args: { steps: STEPS },
} satisfies Meta<typeof Checklist>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The two steps done are one line; the three left keep their number among the five. */
export const Default: Story = {};

/** A control at the end of the line of the steps done. */
export const WithAnActionOnTheDoneLine: Story = {
  args: {
    doneAction: (
      <Button size="sm" variant="ghost" icon={Wrench}>
        Start maintenance
      </Button>
    ),
  },
};

/** In a card, with the count of the steps done in its header. */
export const InACard: Story = {
  render: (args) => (
    <SectionCard
      title="Back to service"
      icon={ListChecks}
      badge={
        <ProgressBar
          steps={5}
          value={2}
          size="xs"
          intent="success"
          label="outside"
          aria-label="Steps done"
          className="w-36"
        />
      }
    >
      <Checklist {...args} />
    </SectionCard>
  ),
};

/** A step under way, and one whose last try failed: its description turns red. */
export const RunningAndFailed: Story = {
  args: {
    steps: [
      { id: 'drain', title: 'Take it out of the pool', status: 'done', fact: 'Drained' },
      {
        id: 'record',
        title: 'Write down the repair',
        status: 'running',
        description: 'Saving the note…',
      },
      {
        id: 'probe',
        title: 'Probe it again',
        status: 'failed',
        description: 'Fan speed still fails, 1 min ago',
        action: (
          <Button size="sm" variant="secondary" icon={RefreshCw}>
            Probe now
          </Button>
        ),
      },
    ],
  },
};

/** With every step done, the line is all there is. */
export const AllDone: Story = {
  args: { steps: STEPS.map((step) => ({ ...step, status: 'done' as const })) },
};

/** The layout follows the width of the list: in a narrow column, the actions go under the text. */
export const InANarrowColumn: Story = {
  render: (args) => (
    <div className="w-80">
      <Checklist {...args} />
    </div>
  ),
};

const WorkThrough = ({ onDone }: { onDone: (id: string) => void }) => {
  const titles = ['Choose a name', 'Invite the team', 'Connect a repository'];
  const [done, setDone] = useState<string[]>([]);
  const next = titles.find((title) => !done.includes(title));
  // A step done leaves the list with the button that had the focus: hand the focus to the first
  // step left, or to the checklist itself after the last one.
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (done.length === 0) return;
    (root.current?.querySelector<HTMLElement>('ol button') ?? root.current)?.focus();
  }, [done]);
  return (
    <Checklist
      ref={root}
      tabIndex={-1}
      className="focus-visible:focus-indicator rounded-sm"
      aria-label="Set up the project"
      steps={titles.map((title) => ({
        id: title,
        title,
        status: done.includes(title) ? 'done' : title === next ? 'active' : 'pending',
        action: (
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              setDone([...done, title]);
              onDone(title);
            }}
          >
            {`Finish: ${title}`}
          </Button>
        ),
      }))}
    />
  );
};

const finished = fn();

/** Finish the steps in any order: each folds into the line, by its title when it has no `fact`. */
export const InAnyOrder: Story = {
  render: () => <WorkThrough onDone={finished} />,
};

// ── Interaction tests ────────────────────────────────────────────────────────

const doneLine = (root: HTMLElement) =>
  root.querySelector<HTMLElement>('[data-checklist-done] > div')!;
const rowTexts = (root: HTMLElement) =>
  within(root)
    .getAllByRole('listitem')
    .map((li) => li.querySelector('div')!.firstElementChild!.textContent);

export const DefaultChecks: Story = {
  ...Default,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas, canvasElement }) => {
    await expect(doneLine(canvasElement)).toHaveTextContent(
      'Done: Drained 2 h ago by Mei Tanaka · Every check passed 5 min ago'
    );
    const list = canvas.getByRole('list', { name: 'Steps' });
    await expect(list.tagName).toBe('OL');
    // Numbered among all the steps, with the state in words: the mark only draws it.
    await expect(rowTexts(canvasElement)).toEqual([
      'Step 2, next: Write down the repair',
      'Step 4, to do: End the maintenance',
      'Step 5, blocked: Put it back in the pool',
    ]);
    const marks = [...list.querySelectorAll('[data-status]')].map((mark) => mark.textContent);
    await expect(marks).toEqual(['2', '4', '5']);
    await expect(canvas.getByRole('button', { name: 'Resume' })).toHaveAccessibleDescription(
      'Write down the repair first'
    );
    inEachTheme(() => {
      expectTextContrast(doneLine(canvasElement));
      expectTextContrast(canvas.getByText('Alerts are muted until then'));
    });
  },
};

export const RunningAndFailedChecks: Story = {
  ...RunningAndFailed,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas, canvasElement }) => {
    await expect(rowTexts(canvasElement)).toEqual([
      'Step 2, running: Write down the repair',
      'Step 3, failed: Probe it again',
    ]);
    await expect(canvas.queryByRole('status')).toBeNull();
    const colorOf = (text: string) => getComputedStyle(canvas.getByText(text)).color;
    const failed = 'Fan speed still fails, 1 min ago';
    await expect(colorOf(failed)).not.toBe(colorOf('Saving the note…'));
    inEachTheme(() => expectTextContrast(canvas.getByText(failed)));
  },
};

export const AllDoneChecks: Story = {
  ...AllDone,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.queryByRole('list')).toBeNull();
    // A step with no `fact` is named by its title.
    await expect(doneLine(canvasElement)).toHaveTextContent('Write down the repair');
    // Nothing under the line: no divider.
    await expect(getComputedStyle(doneLine(canvasElement).parentElement!).borderBottomWidth).toBe(
      '0px'
    );
  },
};

/** The steps are worked from the keyboard, in any order, and keep their number. */
export const InAnyOrderChecks: Story = {
  ...InAnyOrder,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas, canvasElement }) => {
    finished.mockClear();
    const list = canvas.getByRole('list', { name: 'Set up the project' });
    await expect(canvasElement.querySelector('[data-checklist-done]')).toBeNull();
    await userEvent.tab();
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Finish: Invite the team' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(finished).toHaveBeenCalledWith('Invite the team');
    await expect(doneLine(canvasElement)).toHaveTextContent('Done: Invite the team');
    // The list stays the same element, and the steps left their number.
    await expect(list).toBeInTheDocument();
    await expect(rowTexts(canvasElement)).toEqual([
      'Step 1, next: Choose a name',
      'Step 3, to do: Connect a repository',
    ]);
    // The focus follows the work, to the end.
    await expect(canvas.getByRole('button', { name: 'Finish: Choose a name' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(
      canvas.getByRole('button', { name: 'Finish: Connect a repository' })
    ).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(canvas.queryByRole('list')).toBeNull();
    await expect(doneLine(canvasElement).parentElement!.parentElement).toHaveFocus();
  },
};

/** The control of the done line shows with that line only, even when no step has a fact. */
export const DoneActionChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => {
    const action = (
      <Button size="sm" variant="ghost">
        Reopen
      </Button>
    );
    return (
      <>
        <div data-testid="done" className="w-[44rem]">
          <Checklist steps={STEPS} doneAction={action} />
        </div>
        <div data-testid="no-fact">
          <Checklist
            aria-label="No fact"
            doneAction={action}
            steps={[
              { id: 'a', title: 'First', status: 'done', fact: null },
              { id: 'b', title: 'Second' },
            ]}
          />
        </div>
        <div data-testid="none-done">
          <Checklist
            aria-label="None done"
            doneAction={action}
            steps={[{ id: 'a', title: 'First' }]}
          />
        </div>
      </>
    );
  },
  play: async ({ canvas }) => {
    const line = canvas.getByTestId('done').querySelector('[data-checklist-done]')!;
    const button = within(canvas.getByTestId('done')).getByRole('button', { name: 'Reopen' });
    await expect(line).toContainElement(button);
    await expect(endOffset(button, line)).toBeCloseTo(0, 0);
    const noFact = canvas
      .getByTestId('no-fact')
      .querySelector<HTMLElement>('[data-checklist-done]')!;
    await expect(noFact).toHaveTextContent(/^Reopen$/);
    await expect(
      within(canvas.getByTestId('none-done')).queryByRole('button', { name: 'Reopen' })
    ).toBeNull();
  },
};

/** An empty `fact` leaves a step out; with no fact and no action there is no line at all. */
export const FactsLeftOut: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <>
      <div data-testid="one">
        <Checklist
          steps={[
            { id: 'a', title: 'First', status: 'done', fact: null },
            { id: 'b', title: 'Second', status: 'done', fact: 'Second is in' },
            { id: 'c', title: 'Third', status: 'done', fact: false },
            { id: 'd', title: 'Fourth', status: 'done', fact: '' },
            { id: 'e', title: 'Fifth', status: 'done', fact: 'Fifth too' },
            { id: 'f', title: 'Sixth' },
          ]}
        />
      </div>
      <div data-testid="none">
        <Checklist
          aria-label="Other steps"
          steps={[
            { id: 'a', title: 'First', status: 'done', fact: null },
            { id: 'b', title: 'Second' },
          ]}
        />
      </div>
    </>
  ),
  play: async ({ canvas }) => {
    await expect(doneLine(canvas.getByTestId('one')).textContent).toBe(
      'Done: Second is in · Fifth too'
    );
    const none = canvas.getByTestId('none');
    await expect(none.querySelector('[data-checklist-done]')).toBeNull();
    await expect(rowTexts(none)).toEqual(['Step 2, to do: Second']);
  },
};

/** A mark of the host's own, and a list named by an element of the page. */
export const OwnMarkAndName: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <>
      <h2 id="repair">Repair</h2>
      <Checklist
        aria-labelledby="repair"
        steps={[
          {
            id: 'a',
            title: 'Drain it',
            status: 'active',
            mark: <StepMark status="failed">1</StepMark>,
          },
        ]}
      />
    </>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole('list', { name: 'Repair' })).toBeVisible();
    await expect(canvasElement.querySelectorAll('[data-status]')).toHaveLength(1);
    await expect(canvasElement.querySelector('[data-status="failed"]')).toHaveTextContent('1');
    // The words still say the step's own state.
    await expect(rowTexts(canvasElement)).toEqual(['Step 1, next: Drain it']);
  },
};

/** The action is at the end of a wide row and under the text of a narrow one. */
export const ActionFollowsTheWidth: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <>
      <div data-testid="wide" className="w-[44rem]">
        <Checklist steps={STEPS} aria-label="Wide" />
      </div>
      <div data-testid="narrow" className="w-80">
        <Checklist steps={STEPS} aria-label="Narrow" />
      </div>
    </>
  ),
  play: async ({ canvas }) => {
    const at = (id: string) => {
      const box = within(canvas.getByTestId(id));
      const title = box.getByText('Write down the repair');
      const button = box.getByRole('button', { name: 'Add a note' });
      return { title, button, row: title.closest('li')! };
    };
    const top = (el: Element) => el.getBoundingClientRect().top;
    const bottom = (el: Element) => el.getBoundingClientRect().bottom;
    const wide = at('wide');
    await expect(top(wide.button)).toBeLessThan(bottom(wide.title));
    await expect(endOffset(wide.button, wide.row)).toBeCloseTo(0, 0);
    const narrow = at('narrow');
    await expect(top(narrow.button)).toBeGreaterThan(bottom(narrow.title));
    await expect(startOffset(narrow.button, narrow.row)).toBeCloseTo(
      startOffset(narrow.title, narrow.row),
      0
    );
  },
};

export const FitsAPhone: Story = {
  tags: ['!dev', '!autodocs'],
  globals: mobileViewport,
  render: () => {
    const url = `https://tickets.example.com/browse/${'repair'.repeat(20)}`;
    return (
      <Checklist
        steps={[
          { id: 'a', title: 'First', status: 'done', fact: url },
          { id: 'b', title: url, description: url, action: <Button size="sm">Open</Button> },
        ]}
      />
    );
  },
  play: async () => {
    expectNoHorizontalOverflow();
  },
};

/** The marks start the line and the actions end it, on the other side in right to left. */
export const MirrorsInRightToLeft: Story = {
  tags: ['!dev', '!autodocs'],
  render: () =>
    bothDirections(() => (
      <div className="w-[44rem]">
        <Checklist steps={STEPS.slice(0, 2)} />
      </div>
    )),
  play: async ({ canvasElement }) => {
    for (const dir of ['ltr', 'rtl'] as const) {
      const box = directionBox(canvasElement, dir);
      const row = within(box).getByRole('listitem');
      const mark = row.querySelector('[data-status]')!;
      await expect(startOffset(mark, row)).toBeCloseTo(0, 0);
      await expect(endOffset(mark, row)).toBeGreaterThan(0);
      const action = within(row).getByRole('button', { name: 'Add a note' });
      await expect(endOffset(action, row)).toBeCloseTo(0, 0);
    }
    expectMirrored(canvasElement, (box) => within(box).getByText('Write down the repair'));
  },
};

/** The provider's words, and the list's own `labels` over them. */
export const TranslatedByLabels: Story = {
  tags: ['!dev', '!autodocs'],
  render: (args) => (
    <LabelsProvider
      labels={{
        checklist: {
          list: 'Étapes',
          done: 'Fait :',
          step: (step, state) => `Étape ${step}, ${state} :`,
          active: 'la prochaine',
          pending: 'à faire',
          running: 'en cours',
          failed: 'en échec',
        },
      }}
    >
      <Checklist {...args} labels={{ pending: 'plus tard' }} />
    </LabelsProvider>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole('list', { name: 'Étapes' })).toBeVisible();
    await expect(doneLine(canvasElement).textContent).toMatch(/^Fait : /);
    await expect(rowTexts(canvasElement).slice(0, 2)).toEqual([
      'Étape 2, la prochaine : Write down the repair',
      'Étape 4, plus tard : End the maintenance',
    ]);
  },
};
