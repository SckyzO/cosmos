import type { Meta, StoryObj } from '@storybook/react-vite';
import { Bell, Settings, Trash2 } from 'lucide-react';
import { expect, fn, userEvent } from 'storybook/test';
import { expectFocusRing } from '../storybook-helpers';
import { IconButton } from './IconButton';

const meta = {
  title: 'Actions/Icon Button',
  component: IconButton,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  args: { 'aria-label': 'Settings', children: <Settings /> },
} satisfies Meta<typeof IconButton>;

export default meta;
type Story = StoryObj<typeof meta>;

const SIZES = ['sm', 'md', 'lg'] as const;
const VARIANTS = ['ghost', 'outline'] as const;

/** Both variants in three sizes. `lg` is the 40px control of a top bar. */
export const Demo: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      {VARIANTS.map((variant) => (
        <div key={variant} className="flex items-center gap-3">
          {SIZES.map((size) => (
            <IconButton key={size} variant={variant} size={size} aria-label={`${variant} ${size}`}>
              <Bell />
            </IconButton>
          ))}
        </div>
      ))}
    </div>
  ),
};

export const Danger: Story = {
  args: { 'aria-label': 'Delete', intent: 'danger', variant: 'outline', children: <Trash2 /> },
};

export const DemoChecks: Story = {
  ...Demo,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const lg = canvas.getByRole('button', { name: 'outline lg' });
    const box = lg.getBoundingClientRect();
    await expect([box.width, box.height]).toEqual([40, 40]);
    await expect(lg.querySelector('svg')!.getBoundingClientRect().width).toBe(20);
    await expect(getComputedStyle(lg).borderTopWidth).toBe('1px');
    await expect(
      getComputedStyle(canvas.getByRole('button', { name: 'ghost lg' })).borderTopWidth
    ).toBe('0px');
    await expectFocusRing(lg);
  },
};

/** The `lg` box follows the density, as the other controls of a top bar. */
export const CompactChecks: Story = {
  ...Demo,
  globals: { density: 'compact' },
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const box = canvas.getByRole('button', { name: 'outline lg' }).getBoundingClientRect();
    await expect([box.width, box.height]).toEqual([36, 36]);
  },
};

export const ClickChecks: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onClick: fn() },
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Settings' }));
    await expect(args.onClick).toHaveBeenCalledTimes(1);
  },
};
