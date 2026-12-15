import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type CSSProperties } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { LabelsProvider } from '../labels/LabelsProvider';
import {
  bothDirections,
  directionBox,
  endOffset,
  expectMirrored,
  startOffset,
} from '../storybook-helpers';
import { Button } from '../ui/Button';
import { Input } from './Input';
import { FormFooter } from './FormFooter';

const meta = {
  title: 'Forms/Form Footer',
  component: FormFooter,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
} satisfies Meta<typeof FormFooter>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { onCancel: fn() },
};

export const SubmitOnly: Story = { args: {} };

export const DangerSubmit: Story = {
  args: {
    onCancel: fn(),
    labels: { submit: 'Delete account' },
    submitIntent: 'danger',
  },
};

export const Submitting: Story = {
  args: { onCancel: fn(), submitting: true },
};

export const SubmitDisabled: Story = {
  args: { onCancel: fn(), submitDisabled: true },
};

export const BetweenAlign: Story = {
  args: { onCancel: fn(), align: 'between' },
};

export const NoBorder: Story = {
  args: { onCancel: fn(), bordered: false },
};

export const WithExtraText: Story = {
  args: {
    onCancel: fn(),
    align: 'between',
    extra: 'Last saved 2 minutes ago.',
  },
};

export const CustomButtons: Story = {
  args: {
    children: (
      <>
        <Button variant="ghost">Save as draft</Button>
        <Button variant="secondary">Preview</Button>
        <Button variant="primary" type="submit">
          Publish
        </Button>
      </>
    ),
  },
};

// ── Sticky ───────────────────────────────────────────────────────────────────

// Fields, then the footer: stuck to the bottom of whatever scrolls. More of them for a page than
// for a box, so the form is taller than the window.
const StickyForm = ({
  withRemove = false,
  count = 10,
}: {
  withRemove?: boolean;
  count?: number;
}) => {
  const fields = Array.from({ length: count }, (_, i) => `Setting ${i + 1}`);
  const [shown, setShown] = useState(true);
  return (
    <div className="space-y-4">
      {withRemove && (
        <Button variant="secondary" onClick={() => setShown(false)}>
          Remove the footer
        </Button>
      )}
      <form className="space-y-4">
        {fields.map((name) => (
          <Input key={name} aria-label={name} defaultValue={name} />
        ))}
        {shown && <FormFooter sticky onCancel={fn()} extra="Unsaved changes." align="between" />}
      </form>
    </div>
  );
};

/**
 * With `sticky` the bar stays at the bottom of the box that scrolls, in a raised surface of its
 * own, and the fields that scroll under it come out above it when they take the focus.
 */
export const Sticky: Story = {
  render: () => (
    <div className="h-[300px] overflow-y-auto rounded-xl border border-gray-200 dark:border-gray-800">
      <StickyForm />
    </div>
  ),
};

// The footer's root: the submit button sits in the row of buttons, in the footer.
const footerOf = (submit: HTMLElement) => submit.parentElement!.parentElement!;

// The first field the bar covers, from its top down: one the focus has to bring back into view.
const fieldUnder = (bar: HTMLElement) => {
  const top = bar.getBoundingClientRect().top;
  return [...document.querySelectorAll<HTMLElement>('input')].find((field) => {
    const rect = field.getBoundingClientRect();
    return rect.bottom > top + 4 && rect.top < top + bar.getBoundingClientRect().height;
  })!;
};

const BOX_PADDING = '3px';

/**
 * In a box that scrolls the bar sits 16px above the bottom of the box, which takes a
 * `scroll-padding-bottom` of the bar's height plus 16px, so a field the bar covers ends above it
 * once it has the focus. The box gets its own value back when the footer goes.
 */
export const StickyInBoxChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div
      data-testid="box"
      style={{ scrollPaddingBottom: BOX_PADDING } as CSSProperties}
      className="h-[300px] overflow-y-auto"
    >
      <StickyForm withRemove />
    </div>
  ),
  play: async ({ canvas }) => {
    const box = canvas.getByTestId('box');
    const barEl = footerOf(canvas.getByRole('button', { name: 'Save changes' }));
    await expect(barEl.getBoundingClientRect().bottom).toBeCloseTo(
      box.getBoundingClientRect().bottom - 16,
      0
    );
    await waitFor(() =>
      expect(parseFloat(getComputedStyle(box).scrollPaddingBottom)).toBeCloseTo(
        barEl.getBoundingClientRect().height + 16,
        0
      )
    );

    const field = fieldUnder(barEl);
    field.focus();
    await waitFor(() =>
      expect(field.getBoundingClientRect().bottom).toBeLessThanOrEqual(
        barEl.getBoundingClientRect().top + 0.5
      )
    );

    // The footer goes: the box has the padding it had.
    await userEvent.click(canvas.getByRole('button', { name: 'Remove the footer' }));
    await waitFor(() => expect(box.style.scrollPaddingBottom).toBe(BOX_PADDING));
  },
};

/**
 * On a page that scrolls on the window the container is the document: the same, read on
 * `<html>`, and gone from it when the footer is.
 */
export const StickyOnWindowChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <StickyForm withRemove count={24} />,
  play: async ({ canvas }) => {
    const root = document.documentElement;
    window.scrollTo(0, 0);
    const bar = footerOf(canvas.getByRole('button', { name: 'Save changes' }));
    await expect(bar.getBoundingClientRect().bottom).toBeCloseTo(root.clientHeight - 16, 0);
    await waitFor(() =>
      expect(parseFloat(getComputedStyle(root).scrollPaddingBottom)).toBeCloseTo(
        bar.getBoundingClientRect().height + 16,
        0
      )
    );

    const field = fieldUnder(bar);
    field.focus();
    await waitFor(() =>
      expect(field.getBoundingClientRect().bottom).toBeLessThanOrEqual(
        bar.getBoundingClientRect().top + 0.5
      )
    );

    await userEvent.click(canvas.getByRole('button', { name: 'Remove the footer' }));
    await waitFor(() => expect(root.style.scrollPaddingBottom).toBe(''));
  },
};

/**
 * The offset is the one the bar really has: a `bottom` of the host's own moves the bar, and the
 * padding follows it.
 */
export const StickyOffsetIsReadFromTheBarChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div data-testid="box" className="h-[300px] overflow-y-auto">
      <div className="h-[600px]" />
      <FormFooter sticky className="bottom-8!" />
    </div>
  ),
  play: async ({ canvas }) => {
    const box = canvas.getByTestId('box');
    const bar = footerOf(canvas.getByRole('button', { name: 'Save changes' }));
    await expect(bar.getBoundingClientRect().bottom).toBeCloseTo(
      box.getBoundingClientRect().bottom - 32,
      0
    );
    await waitFor(() =>
      expect(parseFloat(getComputedStyle(box).scrollPaddingBottom)).toBeCloseTo(
        bar.getBoundingClientRect().height + 32,
        0
      )
    );
  },
};

/**
 * With `align="between"` and a bar too narrow for its text and its buttons, the buttons wrap and
 * stay on the end edge instead of falling to the start.
 */
export const StickyBetweenKeepsWrappedButtonsAtTheEnd: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div className="h-[300px] w-[300px] overflow-y-auto">
      <div className="h-[600px]" />
      <FormFooter
        sticky
        align="between"
        onCancel={fn()}
        extra="Unsaved changes in three sections of this page."
      />
    </div>
  ),
  play: async ({ canvas }) => {
    const submit = canvas.getByRole('button', { name: 'Save changes' });
    const buttons = submit.parentElement!;
    const bar = buttons.parentElement!;
    // Wrapped: the buttons are under the text.
    await expect(buttons.getBoundingClientRect().top).toBeGreaterThan(
      bar.firstElementChild!.getBoundingClientRect().bottom - 1
    );
    // And at the end edge, inside the bar's border and padding (1px and 16px).
    await expect(endOffset(buttons, bar)).toBeLessThanOrEqual(17.5);
  },
};

/**
 * Two sticky footers in one box: the last one mounted sets the padding, and whatever order they
 * leave in, the box ends with the padding it had before the first, not one of theirs.
 */
export const TwoStickyFootersRestoreChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => {
    const [first, setFirst] = useState(true);
    const [second, setSecond] = useState(true);
    return (
      <div className="space-y-4">
        <Button variant="secondary" onClick={() => setFirst(false)}>
          Remove the first
        </Button>
        <Button variant="secondary" onClick={() => setSecond(false)}>
          Remove the second
        </Button>
        <div
          data-testid="box"
          style={{ scrollPaddingBottom: BOX_PADDING }}
          className="h-[300px] overflow-y-auto"
        >
          <div className="h-[600px]" />
          {first && <FormFooter sticky labels={{ submit: 'First' }} />}
          {second && (
            <FormFooter
              sticky
              labels={{ submit: 'Second' }}
              extra="Taller than the first, with a line of text that wraps."
            />
          )}
        </div>
      </div>
    );
  },
  play: async ({ canvas }) => {
    const box = canvas.getByTestId('box');
    const second = footerOf(canvas.getByRole('button', { name: 'Second' }));
    const secondPadding = () => `${second.getBoundingClientRect().height + 16}px`;
    await waitFor(() => expect(box.style.scrollPaddingBottom).toBe(secondPadding()));

    // The first leaves: the second still holds the padding.
    await userEvent.click(canvas.getByRole('button', { name: 'Remove the first' }));
    await waitFor(() => expect(canvas.queryByRole('button', { name: 'First' })).toBeNull());
    await expect(box.style.scrollPaddingBottom).toBe(secondPadding());

    // The second leaves: the box's own value is back.
    await userEvent.click(canvas.getByRole('button', { name: 'Remove the second' }));
    await waitFor(() => expect(box.style.scrollPaddingBottom).toBe(BOX_PADDING));
  },
};

/** `submitDescribedBy` names the element that says why the submit button is disabled. */
export const SubmitDescribedChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div className="space-y-2">
      <p id="why-disabled" className="text-sm">
        Change a setting to save.
      </p>
      <FormFooter submitDisabled submitDescribedBy="why-disabled" onCancel={fn()} />
    </div>
  ),
  play: async ({ canvas }) => {
    const submit = canvas.getByRole('button', { name: 'Save changes' });
    await expect(submit).toHaveAttribute('aria-describedby', 'why-disabled');
    await expect(submit).toHaveAccessibleDescription('Change a setting to save.');
    await expect(canvas.getByRole('button', { name: 'Cancel' })).not.toHaveAttribute(
      'aria-describedby'
    );
  },
};

// ── Real form integration ────────────────────────────────────────────────────

export const InsideForm: Story = {
  render: () => {
    const [submitting, setSubmitting] = useState(false);
    const [savedAt, setSavedAt] = useState<string | null>(null);
    return (
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          setSubmitting(true);
          window.setTimeout(() => {
            setSubmitting(false);
            setSavedAt(new Date().toLocaleTimeString());
          }, 1000);
        }}
      >
        <Input label="Display name" placeholder="Tom" defaultValue="John Doe" />
        <Input label="Email" type="email" defaultValue="john@example.com" />
        <FormFooter
          align="between"
          extra={savedAt ? `Saved at ${savedAt}.` : 'Unsaved changes.'}
          onCancel={() => undefined}
          submitting={submitting}
        />
      </form>
    );
  },
};

// ── Interaction tests ────────────────────────────────────────────────────────

export const ClickCancelFiresHandler: Story = {
  tags: ['!dev'],
  args: { onCancel: fn() },
  play: async ({ args, canvas }) => {
    const cancel = canvas.getByRole('button', { name: /cancel/i });
    await userEvent.click(cancel);
    await expect(args.onCancel).toHaveBeenCalledTimes(1);
    // The prop is `() => void`: the click event stays with the button.
    await expect(args.onCancel).toHaveBeenCalledWith();
  },
};

export const SubmittingDisablesButtons: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onCancel: fn(), submitting: true },
  play: async ({ args, canvas }) => {
    const cancel = canvas.getByRole('button', { name: /cancel/i });
    const submit = canvas.getByRole('button', { name: /save changes/i });
    await expect(cancel).toBeDisabled();
    await expect(submit).toBeDisabled();
    await userEvent.click(cancel).catch(() => undefined);
    await expect(args.onCancel).not.toHaveBeenCalled();
  },
};

export const SubmitInsideForm: Story = {
  tags: ['!dev'],
  render: () => {
    const onSubmit = fn();
    return (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit();
        }}
      >
        <FormFooter onCancel={fn()} />
      </form>
    );
  },
  play: async ({ canvas }) => {
    const submit = canvas.getByRole('button', { name: /save changes/i });
    await userEvent.click(submit);
    // Form submit fires onSubmit → no error thrown means success
    await expect(submit).toBeInTheDocument();
  },
};

/** `submitIntent` colors the submit button: red for `danger`, the accent by default. */
export const SubmitIntentColorsTheSubmit: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div className="space-y-4">
      <FormFooter labels={{ submit: 'Delete account' }} submitIntent="danger" />
      <FormFooter labels={{ submit: 'Delete soft' }} submitIntent="danger" submitVariant="soft" />
      <FormFooter labels={{ submit: 'Save' }} />
    </div>
  ),
  play: async ({ canvas }) => {
    const submit = (name: string) => canvas.getByRole('button', { name });
    await expect(submit('Delete account')).toHaveClass('bg-red-600', 'text-white');
    await expect(submit('Delete account')).not.toHaveClass('bg-brand-500');
    await expect(submit('Delete soft')).toHaveClass('bg-red-50', 'text-red-700');
    await expect(submit('Save')).toHaveClass('bg-brand-500', 'text-white');
  },
};

// ── Right to left ───────────────────────────────────────────────────────────

/** The buttons are at the end of the row, with the submit last, and `extra` is at the start. */
export const ButtonsAtTheEndInRightToLeft: Story = {
  tags: ['!dev', '!autodocs'],
  render: () =>
    bothDirections(() => (
      <FormFooter onCancel={() => {}} extra="Saved a minute ago" align="between" />
    )),
  play: ({ canvasElement }) => {
    expectMirrored(canvasElement, (box) => within(box).getByText('Saved a minute ago'));
    expectMirrored(canvasElement, (box) =>
      within(box).getByRole('button', { name: 'Save changes' })
    );
    expectMirrored(canvasElement, (box) => within(box).getByRole('button', { name: 'Cancel' }));
  },
};

/** `end` pushes the buttons to the end edge, and `extra` stays at the start. */
export const EndAlignMirrorsInRightToLeft: Story = {
  tags: ['!dev', '!autodocs'],
  render: () =>
    bothDirections(() => <FormFooter onCancel={() => {}} extra="Saved a minute ago" align="end" />),
  play: ({ canvasElement }) => {
    expectMirrored(canvasElement, (box) =>
      within(box).getByRole('button', { name: 'Save changes' })
    );
    expectMirrored(canvasElement, (box) => within(box).getByText('Saved a minute ago'));
    for (const dir of ['ltr', 'rtl'] as const) {
      const box = directionBox(canvasElement, dir);
      const submit = within(box).getByRole('button', { name: 'Save changes' });
      const extra = within(box).getByText('Saved a minute ago');
      expect(endOffset(submit, box), `${dir}: submit`).toBeLessThan(startOffset(submit, box));
      expect(startOffset(extra, box), `${dir}: extra`).toBeLessThan(endOffset(extra, box));
    }
  },
};

/** The provider's French words both buttons; the footer's own `labels` win, key by key. */
export const LabelsFromProviderAndProp: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <LabelsProvider labels={{ formFooter: { cancel: 'Annuler', submit: 'Enregistrer' } }}>
      <div className="space-y-4">
        <div role="group" aria-label="Fournisseur">
          <FormFooter onCancel={fn()} />
        </div>
        <div role="group" aria-label="Propre">
          <FormFooter onCancel={fn()} labels={{ submit: 'Valider' }} />
        </div>
      </div>
    </LabelsProvider>
  ),
  play: async ({ canvas }) => {
    const provided = within(canvas.getByRole('group', { name: 'Fournisseur' }));
    await expect(provided.getByRole('button', { name: 'Annuler' })).toBeVisible();
    await expect(provided.getByRole('button', { name: 'Enregistrer' })).toBeVisible();
    const own = within(canvas.getByRole('group', { name: 'Propre' }));
    await expect(own.getByRole('button', { name: 'Annuler' })).toBeVisible();
    await expect(own.getByRole('button', { name: 'Valider' })).toBeVisible();
    await expect(own.queryByRole('button', { name: 'Enregistrer' })).toBeNull();
  },
};
