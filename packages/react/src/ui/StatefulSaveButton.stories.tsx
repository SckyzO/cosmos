import type { Meta, StoryObj } from '@storybook/react-vite';
import { createRef, useState } from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';
import { expectRefFocuses } from '../storybook-helpers';
import { loopStops } from '../storybook-motion';
import { StatefulSaveButton, type SaveState } from './StatefulSaveButton';
import { LabelsProvider } from '../labels/LabelsProvider';

const meta = {
  title: 'Actions/Stateful Save Button',
  component: StatefulSaveButton,
  parameters: { layout: 'centered' },
  tags: ['autodocs'],
  args: { state: 'idle', onClick: () => {} },
} satisfies Meta<typeof StatefulSaveButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Idle: Story = { args: { state: 'idle', onClick: () => {} } };
export const Dirty: Story = { args: { state: 'dirty', onClick: () => {} } };
export const Saving: Story = { args: { state: 'saving', onClick: () => {} } };
export const Saved: Story = { args: { state: 'saved', onClick: () => {} } };
export const ErrorState: Story = { args: { state: 'error', onClick: () => {} } };

export const AllStates: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      {(['idle', 'dirty', 'saving', 'saved', 'error'] as SaveState[]).map((s) => (
        <StatefulSaveButton key={s} state={s} onClick={() => {}} />
      ))}
    </div>
  ),
};

export const SaveCycle: Story = {
  render: () => {
    const [state, setState] = useState<SaveState>('idle');
    const cycle = () => {
      setState('saving');
      setTimeout(() => setState('saved'), 800);
      setTimeout(() => setState('idle'), 2200);
    };
    return <StatefulSaveButton state={state} onClick={cycle} />;
  },
};

export const IdleClickFiresOnClick: Story = {
  tags: ['!dev'],
  args: { state: 'idle', onClick: fn() },
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole('button'));
    // The prop is `() => void`: the click event stays with the button.
    await expect(args.onClick).toHaveBeenCalledWith();
  },
};

export const SavedDoesNotFireOnClick: Story = {
  tags: ['!dev'],
  args: { state: 'saved', onClick: fn() },
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole('button'));
    await expect(args.onClick).not.toHaveBeenCalled();
  },
};

const saveRef = createRef<HTMLButtonElement>();

/** The ref gets the `<button>`, and focusing through it works. */
export const ForwardsRef: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <StatefulSaveButton ref={saveRef} state="idle" onClick={() => {}} />,
  play: async ({ canvas }) => {
    await expectRefFocuses(saveRef, canvas.getByRole('button', { name: 'Save Changes' }));
  },
};

/** `saved` keeps dark text on green (white on green-500 is about 2.3:1), not the brand fill of a disabled Button. */
export const SavedKeepsDarkTextOnGreen: Story = {
  tags: ['!dev', '!autodocs'],
  args: { state: 'saved', onClick: () => {} },
  play: async ({ canvas }) => {
    const style = getComputedStyle(canvas.getByRole('button', { name: 'Saved' }));
    // Computed colors may come back as oklch(): a 1x1 canvas turns them into RGB.
    const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
    const rgb = (color: string) => {
      ctx.clearRect(0, 0, 1, 1);
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, 1, 1);
      return Array.from(ctx.getImageData(0, 0, 1, 1).data.slice(0, 3));
    };
    const [tr, tg, tb] = rgb(style.color);
    const [br, bg, bb] = rgb(style.backgroundColor);
    // Dark text, on a green (not brand blue) background.
    await expect(tr + tg + tb).toBeLessThan(300);
    await expect(bg).toBeGreaterThan(br);
    await expect(bg).toBeGreaterThan(bb);
  },
};

/** `saved` is `aria-disabled`, not natively disabled: it keeps its colours and ignores clicks. */
export const SavedIsAriaDisabledAndIgnoresClicks: Story = {
  tags: ['!dev', '!autodocs'],
  args: { state: 'saved', onClick: fn() },
  play: async ({ args, canvas }) => {
    const button = canvas.getByRole('button', { name: 'Saved' });
    await expect(button).toHaveAttribute('aria-disabled', 'true');
    await expect(button).toBeEnabled();
    await userEvent.click(button);
    await expect(args.onClick).not.toHaveBeenCalled();
  },
};

// After a failed save the button says what to do next, not the name of the state.
export const ErrorOffersToTryAgain: Story = {
  tags: ['!dev', '!autodocs'],
  args: { state: 'error', onClick: () => {} },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Try again' })).toBeVisible();
  },
};

/** The unsaved-changes pulse is a decorative loop: it runs, and stops under reduced motion. */
export const DirtyPulseStopsUnderReducedMotion: Story = {
  tags: ['!dev', '!autodocs'],
  args: { state: 'dirty', onClick: () => {} },
  play: async ({ canvas }) => {
    const button = canvas.getByRole('button');
    await expect(loopStops(button)).toMatchObject({ running: 'pulse', reduced: 'none' });
  },
};

/** The provider writes the text of each state, and the button's own `labels` win over it. */
export const TranslatedByLabels: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <LabelsProvider
      labels={{
        statefulSaveButton: {
          save: 'Enregistrer',
          saving: 'Enregistrement…',
          saved: 'Enregistré',
          retry: 'Réessayer',
        },
      }}
    >
      <StatefulSaveButton state="idle" onClick={fn()} />
      <StatefulSaveButton state="saving" onClick={fn()} />
      <StatefulSaveButton state="saved" onClick={fn()} />
      <StatefulSaveButton state="error" onClick={fn()} />
      <StatefulSaveButton state="dirty" onClick={fn()} labels={{ save: 'Sauvegarder' }} />
    </LabelsProvider>
  ),
  play: async ({ canvas }) => {
    for (const name of ['Enregistrer', 'Enregistrement…', 'Enregistré', 'Réessayer', 'Sauvegarder'])
      await expect(canvas.getByRole('button', { name })).toBeVisible();
  },
};

// A form around the button: `onSubmit` counts the submits the browser lets through. It always
// prevents the default, so the page never navigates.
const SubmitForm = ({ state, onSubmit }: { state: SaveState; onSubmit: () => void }) => (
  <form
    onSubmit={(event) => {
      event.preventDefault();
      onSubmit();
    }}
  >
    <input aria-label="Name" />
    <StatefulSaveButton type="submit" state={state} onClick={() => {}} />
  </form>
);

/** With `type="submit"`, Enter in a field of the form submits it through the button, once. */
export const SubmitTypeSubmitsOnEnter: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onClick: fn() },
  render: (args) => <SubmitForm state="dirty" onSubmit={args.onClick} />,
  play: async ({ args, canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Save Changes' })).toHaveAttribute(
      'type',
      'submit'
    );
    await userEvent.type(canvas.getByRole('textbox', { name: 'Name' }), 'a{Enter}');
    await expect(args.onClick).toHaveBeenCalledTimes(1);
  },
};

/** In `saving` and `saved` a submit does nothing: Enter in the field, or a click on the button. */
export const SubmitTypeDoesNothingWhileSavingOrSaved: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onClick: fn() },
  render: (args) => (
    <>
      <div data-testid="saving">
        <SubmitForm state="saving" onSubmit={args.onClick} />
      </div>
      <div data-testid="saved">
        <SubmitForm state="saved" onSubmit={args.onClick} />
      </div>
    </>
  ),
  play: async ({ args, canvas }) => {
    for (const id of ['saving', 'saved']) {
      const form = within(canvas.getByTestId(id));
      await userEvent.type(form.getByRole('textbox'), 'a{Enter}');
      await userEvent.click(form.getByRole('button'));
    }
    await expect(args.onClick).not.toHaveBeenCalled();
  },
};

/** The button's description is the text `aria-describedby` points at. */
export const DescribedByTheReasonItIsBlocked: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div>
      <StatefulSaveButton state="idle" onClick={() => {}} aria-describedby="why" />
      <p id="why">Fix the name field first.</p>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Save Changes' })).toHaveAccessibleDescription(
      'Fix the name field first.'
    );
  },
};
