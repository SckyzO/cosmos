import type { Meta, StoryObj } from '@storybook/react-vite';
import { Lock } from 'lucide-react';
import { expect } from 'storybook/test';
import { expectGraphicContrast, expectTextContrastOnTint, inEachTheme } from '../storybook-helpers';
import { StepMark, type StepMarkStatus } from './StepMark';

const meta = {
  title: 'Navigation/Step Mark',
  component: StepMark,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  args: { status: 'pending', children: 2 },
} satisfies Meta<typeof StepMark>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

const STATUSES: { status: StepMarkStatus; text: string }[] = [
  { status: 'done', text: 'Done' },
  { status: 'active', text: 'Next' },
  { status: 'pending', text: 'To do' },
  { status: 'running', text: 'Running' },
  { status: 'failed', text: 'Failed' },
];

/** The mark says nothing to a screen reader, so the state is in the text beside it. */
export const Statuses: Story = {
  render: () => (
    <ul className="space-y-3">
      {STATUSES.map(({ status, text }, i) => (
        <li key={status} className="flex items-center gap-2.5 text-sm">
          <StepMark status={status}>{i + 1}</StepMark>
          {text}
        </li>
      ))}
    </ul>
  ),
};

/** An icon in place of the number. */
export const WithAnIcon: Story = {
  render: () => (
    <p className="flex items-center gap-2.5 text-sm">
      <StepMark>
        <Lock className="size-3.5" />
      </StepMark>
      Waits for the probe
    </p>
  ),
};

// ── Interaction tests ────────────────────────────────────────────────────────

const markOf = (root: HTMLElement, status: StepMarkStatus) =>
  root.querySelector<HTMLElement>(`[data-status="${status}"]`)!;

export const StatusesChecks: Story = {
  ...Statuses,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    for (const { status } of STATUSES) {
      const mark = markOf(canvasElement, status);
      await expect(mark).toHaveAttribute('aria-hidden', 'true');
      const { width, height } = mark.getBoundingClientRect();
      await expect([width, height]).toEqual([24, 24]);
    }
    // A tick and a spinner take the place of the number.
    await expect(markOf(canvasElement, 'done')).toHaveTextContent('');
    await expect(markOf(canvasElement, 'done').querySelector('svg')).toBeVisible();
    await expect(markOf(canvasElement, 'running')).toHaveTextContent('');
    await expect(markOf(canvasElement, 'active')).toHaveTextContent('2');
    // Only phrasing content, so a mark can sit in a paragraph.
    await expect(canvasElement.querySelector('[data-status] div')).toBeNull();
    inEachTheme(() => {
      for (const status of ['active', 'pending', 'failed'] as const) {
        expectTextContrastOnTint(markOf(canvasElement, status));
      }
      // The tick is a graphic, not text (WCAG 1.4.11).
      expectTextContrastOnTint(markOf(canvasElement, 'done'), 3);
      for (const status of ['done', 'active', 'failed'] as const) {
        expectGraphicContrast(markOf(canvasElement, status), { property: 'border-color' });
      }
    });
  },
};

/** Attributes and classes reach the circle; it stays hidden from a screen reader. */
export const PassesPropsThrough: Story = {
  tags: ['!dev', '!autodocs'],
  args: { className: 'mt-1', id: 'mark' },
  play: async ({ canvasElement }) => {
    const mark = canvasElement.querySelector('#mark')!;
    await expect(mark).toHaveClass('mt-1', 'size-6');
    await expect(mark).toHaveAttribute('aria-hidden', 'true');
  },
};
