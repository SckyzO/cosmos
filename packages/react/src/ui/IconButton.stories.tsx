import type { Meta, StoryObj } from '@storybook/react-vite';
import { Bell, ExternalLink, Settings, Trash2 } from 'lucide-react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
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

/**
 * `tooltip` shows the button's name on hover and keyboard focus, for a sighted user who cannot
 * guess what the icon does. A text of its own says more, and describes the button.
 */
export const WithTooltip: Story = {
  render: () => (
    <div className="flex items-center gap-3 p-12">
      <IconButton variant="outline" aria-label="Open in Grafana" tooltip>
        <ExternalLink />
      </IconButton>
      <IconButton aria-label="Settings" tooltip="Theme, language and density">
        <Settings />
      </IconButton>
      <IconButton aria-label="Notifications">
        <Bell />
      </IconButton>
    </div>
  ),
};

// Tooltips are queried from the whole page, wherever they render.
const page = within(document.body);

export const WithTooltipChecks: Story = {
  ...WithTooltip,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const grafana = canvas.getByRole('button', { name: 'Open in Grafana' });
    // `true`: the name, shown on hover; not linked as a description, which would repeat it.
    await userEvent.hover(grafana);
    const nameTip = await page.findByRole('tooltip', { name: 'Open in Grafana' });
    await waitFor(() => expect(nameTip).toBeVisible());
    await expect(grafana).toHaveAccessibleDescription('');
    await userEvent.unhover(grafana);
    await waitFor(() => expect(nameTip).not.toBeVisible());
    // A text of its own: shown on keyboard focus too, and read as the button's description.
    const settings = canvas.getByRole('button', { name: 'Settings' });
    settings.focus();
    const ownTip = await page.findByRole('tooltip', { name: 'Theme, language and density' });
    await waitFor(() => expect(ownTip).toBeVisible());
    await expect(settings).toHaveAccessibleDescription('Theme, language and density');
    // No tooltip without the prop, and the one that showed the name has left the page.
    await expect(page.getAllByRole('tooltip', { hidden: true })).toEqual([ownTip]);
  },
};

/** The ref still reaches the button inside the tooltip's wrapper. */
export const TooltipKeepsTheRefChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <IconButton
      aria-label="Settings"
      tooltip
      ref={(node) => {
        if (node) node.dataset.refd = 'yes';
      }}
    >
      <Settings />
    </IconButton>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Settings' })).toHaveAttribute(
      'data-refd',
      'yes'
    );
  },
};
