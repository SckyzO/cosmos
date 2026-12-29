import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent } from 'storybook/test';
import { ArrowLeft } from 'lucide-react';
import { Button } from '../ui/Button';
import { ErrorState } from './ErrorState';

const meta = {
  title: 'Feedback/Error State',
  component: ErrorState,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  args: { message: 'Something went wrong.' },
} satisfies Meta<typeof ErrorState>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { message: 'Failed to load data.' } };

export const WithRetry: Story = {
  args: { message: 'Failed to load data.', onRetry: fn() },
};

export const WithRetryChecks: Story = {
  ...WithRetry,
  tags: ['!dev', '!autodocs'],
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: /Try again/i }));
    await expect(args.onRetry).toHaveBeenCalledWith();
  },
};

/** A way out that is not a retry: the record is gone, trying again will not bring it back. */
export const WithAction: Story = {
  args: {
    title: 'This ticket does not exist.',
    description: 'It may have been deleted, or the link is wrong.',
    action: (
      <Button variant="secondary" size="sm" icon={ArrowLeft}>
        Back to tickets
      </Button>
    ),
  },
};

export const WithActionChecks: Story = {
  ...WithAction,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Back to tickets' })).toBeInTheDocument();
    // No `onRetry`: no retry button.
    await expect(canvas.queryByRole('button', { name: /Try again/i })).toBeNull();
  },
};

/** Both buttons side by side, the retry first. */
export const WithRetryAndAction: Story = {
  args: {
    title: 'Failed to load the ticket.',
    onRetry: fn(),
    labels: { retry: 'Reload' },
    action: (
      <Button variant="secondary" size="sm" icon={ArrowLeft}>
        Back to tickets
      </Button>
    ),
  },
};

export const RetryLabelAndActionRender: Story = {
  tags: ['!dev', '!autodocs'],
  args: {
    title: 'Failed to load the ticket.',
    onRetry: fn(),
    labels: { retry: 'Reload' },
    action: <button type="button">Back to tickets</button>,
  },
  play: async ({ args, canvas }) => {
    await expect(canvas.queryByRole('button', { name: 'Try again' })).toBeNull();
    const retry = canvas.getByRole('button', { name: 'Reload' });
    const action = canvas.getByRole('button', { name: 'Back to tickets' });
    // Side by side, on one row.
    await expect(
      Math.abs(retry.getBoundingClientRect().top - action.getBoundingClientRect().top)
    ).toBeLessThan(retry.getBoundingClientRect().height);
    await userEvent.click(retry);
    await expect(args.onRetry).toHaveBeenCalledTimes(1);
    // The prop is `() => void`: the click event stays with the button.
    await expect(args.onRetry).toHaveBeenCalledWith();
  },
};

/** `as` makes the title a heading, drawn as the plain title is: for a page that shows only this. */
export const TitleAsHeading: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div>
      <ErrorState title="Paragraph title" />
      <ErrorState as="h1" title="First level" />
      <ErrorState as="h2" title="Second level" />
      <ErrorState as="h3" title="Third level" />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { level: 1, name: 'First level' })).toBeVisible();
    await expect(canvas.getByRole('heading', { level: 2, name: 'Second level' })).toBeVisible();
    await expect(canvas.getByRole('heading', { level: 3, name: 'Third level' })).toBeVisible();
    await expect(canvas.getAllByRole('heading')).toHaveLength(3);

    const plain = canvas.getByText('Paragraph title').closest('p')!;
    const heading = canvas.getByRole('heading', { level: 1 });
    const drawn = (element: Element) => {
      const { fontSize, fontWeight, lineHeight, color, marginTop, marginBottom } =
        getComputedStyle(element);
      return { fontSize, fontWeight, lineHeight, color, marginTop, marginBottom };
    };
    await expect(drawn(heading)).toEqual(drawn(plain));
  },
};
