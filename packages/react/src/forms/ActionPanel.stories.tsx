import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, within } from 'storybook/test';
import {
  bothDirections,
  expectMirrored,
  directionBox,
  expectPlace,
  startEdge,
} from '../storybook-helpers';
import { ActionPanel } from './ActionPanel';
import { Button } from '../ui/Button';
import { Toggle } from './Toggle';

const meta = {
  title: 'Forms/Action Panel',
  component: ActionPanel,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  args: { title: 'Manage subscription' },
} satisfies Meta<typeof ActionPanel>;

export default meta;
type Story = StoryObj<typeof meta>;

const COPY =
  'Lorem ipsum dolor sit amet consectetur adipisicing elit. Recusandae voluptatibus corrupti atque repudiandae nam.';

// TUI Plus pattern "Simple" — title + description + action button below.
export const Simple: Story = {
  render: () => (
    <div className="bg-gray-100 p-8 dark:bg-gray-950">
      <ActionPanel
        title="Manage subscription"
        description={COPY}
        action={<Button>Change plan</Button>}
      />
    </div>
  ),
};

// TUI Plus pattern "With link" — action is a text link instead of a button.
export const WithLink: Story = {
  render: () => (
    <div className="bg-gray-100 p-8 dark:bg-gray-950">
      <ActionPanel
        title="Plan"
        description="You are currently on the Free plan."
        action={
          <a
            href="#"
            className="text-brand-600 dark:text-brand-400 text-sm font-semibold hover:underline"
          >
            Change plan{' '}
            <span aria-hidden className="inline-block [text-decoration:inherit] rtl:-scale-x-100">
              →
            </span>
          </a>
        }
      />
    </div>
  ),
};

// TUI Plus pattern "With button at top right" (the end of the line) — `layout='inline'`.
export const WithButtonAtTopEnd: Story = {
  render: () => (
    <div className="bg-gray-100 p-8 dark:bg-gray-950">
      <ActionPanel
        title="Manage subscription"
        description={COPY}
        layout="inline"
        action={<Button>Change plan</Button>}
      />
    </div>
  ),
};

// TUI Plus pattern "With toggle" — action slot hosts a `<Toggle>`.
export const WithToggle: Story = {
  render: () => {
    const [on, setOn] = useState(true);
    return (
      <div className="bg-gray-100 p-8 dark:bg-gray-950">
        <ActionPanel
          title="Email notifications"
          description="Receive a summary every weekday morning."
          layout="inline"
          action={<Toggle checked={on} onChange={setOn} aria-label="Email notifications" />}
        />
      </div>
    );
  },
};

// TUI Plus pattern "Simple well" — tinted gray surface instead of white card.
export const SimpleWell: Story = {
  render: () => (
    <div className="bg-white p-8 dark:bg-gray-900">
      <ActionPanel
        well
        title="Backup status"
        description="Last backup completed 4 hours ago."
        action={<Button variant="secondary">Run backup now</Button>}
      />
    </div>
  ),
};

// ── Interaction tests ────────────────────────────────────────────────────────

export const RootRendersTitleAsH3: Story = {
  tags: ['!dev'],
  render: () => <ActionPanel title="X" description="y" data-testid="ap" />,
  play: async ({ canvasElement }) => {
    const panel = canvasElement.querySelector('[data-testid="ap"]');
    await expect(panel?.querySelector('h3')?.textContent).toBe('X');
  },
};

export const InlineLayoutAddsFlexBetween: Story = {
  tags: ['!dev'],
  render: () => (
    <ActionPanel
      title="X"
      layout="inline"
      action={<button type="button">go</button>}
      data-testid="ap"
    />
  ),
  play: async ({ canvasElement }) => {
    const inner = canvasElement.querySelector('[data-testid="ap"] > div');
    await expect(inner?.className ?? '').toMatch(/sm:justify-between/);
  },
};

export const WellSwitchesSurfaceToGray: Story = {
  tags: ['!dev'],
  render: () => <ActionPanel well title="X" data-testid="ap" />,
  play: async ({ canvasElement }) => {
    const panel = canvasElement.querySelector('[data-testid="ap"]');
    await expect(panel?.className ?? '').toMatch(/bg-gray-50/);
  },
};

// ── Right to left ───────────────────────────────────────────────────────────

/** The action floats at the end of the title block. */
export const ActionAtTheEndInRightToLeft: Story = {
  tags: ['!dev', '!autodocs'],
  render: () =>
    bothDirections(() => (
      <ActionPanel
        layout="inline"
        title="Manage subscription"
        description="Change or cancel your plan."
        action={<Button>Change plan</Button>}
      />
    )),
  play: ({ canvasElement }) => {
    expectMirrored(canvasElement, (box) =>
      within(box).getByRole('button', { name: 'Change plan' })
    );
    expectMirrored(canvasElement, (box) => within(box).getByRole('heading'));
  },
};

// ── Narrow boxes in a wide window ───────────────────────────────────────────

const laptop = { viewport: { value: 'laptop', isRotated: false } } as const;

const STEPS = 'Run every remaining step of this host';

/** `inline` follows the width of the panel: the action goes under the text when the two do not fit. */
export const NarrowPanelsChecks: Story = {
  tags: ['!dev', '!autodocs'],
  globals: laptop,
  render: () =>
    bothDirections(() => (
      <div className="grid gap-4">
        {[320, 515, 900].map((width) => (
          <div key={width} data-width={width} style={{ width }}>
            <ActionPanel
              layout="inline"
              title="Back to production"
              description="Takes the host out of maintenance and back in the scheduler."
              action={
                <Button variant="secondary" size="sm" className="w-82.5 max-w-full">
                  {STEPS}
                </Button>
              }
            />
          </div>
        ))}
      </div>
    )),
  play: async ({ canvasElement }) => {
    for (const dir of ['ltr', 'rtl'] as const) {
      for (const width of [320, 515, 900]) {
        const box = directionBox(canvasElement, dir).querySelector(`[data-width="${width}"]`)!;
        const scope = within(box as HTMLElement);
        expectPlace(
          width === 900 ? 'beside' : 'under',
          scope.getByRole('button', { name: STEPS }),
          scope.getByText(/^Takes the host/),
          box
        );
        const title = scope.getByRole('heading').getBoundingClientRect();
        await expect(title.height, `${dir} ${width}`).toBeLessThan(30);
      }
    }
  },
};

/** With the room for it the action keeps the title's line, and `children` take a line of their own. */
export const ActionKeepsItsLineWithRoomChecks: Story = {
  tags: ['!dev', '!autodocs'],
  globals: laptop,
  render: () => (
    <div style={{ width: 340 }}>
      <ActionPanel
        layout="inline"
        title="Plan"
        description="Change or cancel the plan of this workspace at any time."
        action={<Button size="sm">Change plan</Button>}
      >
        <p>Renews on 1 March.</p>
      </ActionPanel>
    </div>
  ),
  play: async ({ canvas }) => {
    const title = canvas.getByRole('heading');
    const text = canvas.getByText(/^Change or cancel/);
    const action = canvas.getByRole('button', { name: 'Change plan' });
    expectPlace('beside', action, text, title.parentElement!.parentElement!);
    const more = canvas.getByText('Renews on 1 March.').getBoundingClientRect();
    await expect(more.top).toBeGreaterThanOrEqual(text.getBoundingClientRect().bottom);
    await expect(startEdge(more)).toBeCloseTo(startEdge(title.getBoundingClientRect()), 0);
  },
};
