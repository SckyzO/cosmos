import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, spyOn, userEvent, waitFor } from 'storybook/test';
import { LabelsProvider } from '../labels/LabelsProvider';
import { frenchLabels } from '../locales/fr/frenchLabels';
import { expectNoHorizontalOverflow, mobileViewport } from '../storybook-helpers';
import { TimeRangeSelect } from './TimeRangeSelect';

const meta = {
  title: 'Forms/Time Range Select',
  component: TimeRangeSelect,
  parameters: { layout: 'centered' },
  tags: ['autodocs'],
} satisfies Meta<typeof TimeRangeSelect>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The range alone: the select, with the first range picked. */
export const Demo: Story = {};

/** With a pause: the button shows once a pause prop is given. */
export const WithPause: Story = {
  args: { defaultPaused: false },
};

const DEFAULT_LABELS = [
  'Last 5 minutes',
  'Last 15 minutes',
  'Last 30 minutes',
  'Last hour',
  'Last 6 hours',
  'Last 24 hours',
  'Last 7 days',
];

export const DemoChecks: Story = {
  ...Demo,
  tags: ['!dev', '!autodocs'],
  args: { onChange: fn(), onPausedChange: fn() },
  play: async ({ args, canvas }) => {
    const select = canvas.getByRole('combobox', { name: 'Time range' });
    await expect(Array.from(select.querySelectorAll('option')).map((o) => o.textContent)).toEqual(
      DEFAULT_LABELS
    );
    await userEvent.selectOptions(select, 'Last 6 hours');
    await expect(args.onChange).toHaveBeenCalledWith('6h');

    const pause = canvas.getByRole('button', { name: 'Pause' });
    await expect(pause).not.toHaveAttribute('aria-pressed');
    await expect(pause.querySelector('.lucide-pause')).not.toBeNull();
    await userEvent.click(pause);
    await expect(args.onPausedChange).toHaveBeenLastCalledWith(true);
    const resume = await canvas.findByRole('button', { name: 'Resume' });
    await expect(resume.querySelector('.lucide-play')).not.toBeNull();
    // The range can change while paused.
    await userEvent.selectOptions(select, 'Last hour');
    await expect(args.onChange).toHaveBeenLastCalledWith('1h');
    await userEvent.click(resume);
    await expect(args.onPausedChange).toHaveBeenLastCalledWith(false);
    await waitFor(() => expect(canvas.getByRole('button', { name: 'Pause' })).toBeVisible());
  },
};

export const NoPauseButtonChecks: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('combobox', { name: 'Time range' })).toBeVisible();
    await expect(canvas.queryByRole('button')).toBeNull();
  },
};

export const FrenchChecks: Story = {
  tags: ['!dev', '!autodocs'],
  args: { defaultPaused: false },
  decorators: [
    (Story) => (
      <LabelsProvider labels={frenchLabels}>
        <Story />
      </LabelsProvider>
    ),
  ],
  play: async ({ canvas }) => {
    const select = canvas.getByRole('combobox', { name: 'Intervalle de temps' });
    const names = Array.from(select.querySelectorAll('option')).map((o) => o.textContent);
    await expect(names[0]).toBe('Les 5 dernières minutes');
    await expect(names[3]).toBe('La dernière heure');
    await expect(names[5]).toBe('Les 24 dernières heures');
    await expect(names[6]).toBe('Les 7 derniers jours');
    await expect(canvas.getByRole('button', { name: 'Pause' })).toBeVisible();
  },
};

export const MobileChecks: Story = {
  tags: ['!dev', '!autodocs'],
  args: { defaultPaused: false },
  globals: mobileViewport,
  play: () => expectNoHorizontalOverflow(),
};

export const UnknownValueWarnsChecks: Story = {
  tags: ['!dev', '!autodocs'],
  args: { value: '2h' },
  beforeEach: () => {
    spyOn(console, 'warn').mockImplementation(() => {});
  },
  play: async () => {
    await waitFor(() =>
      expect(console.warn).toHaveBeenCalledWith(expect.stringContaining('TimeRangeSelect'))
    );
    await expect(console.warn).toHaveBeenCalledTimes(1);
  },
};
