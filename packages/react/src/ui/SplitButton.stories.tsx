import type { Meta, StoryObj } from '@storybook/react-vite';
import { GitMerge, Play, Save } from 'lucide-react';
import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import {
  bothDirections,
  directionBox,
  endOffset,
  portalDocsParams,
  startOffset,
} from '../storybook-helpers';
import { Menu } from './Menu';
import { SplitButton, type SplitButtonVariant } from './SplitButton';

const meta = {
  title: 'Actions/Split Button',
  component: SplitButton,
  parameters: { ...portalDocsParams.sm(), layout: 'padded' },
  tags: ['autodocs'],
  args: {
    children: 'Add',
    menuLabel: 'More ways to add Load',
    menu: (
      <>
        <Menu.Item description="Under line 3">On a new line</Menu.Item>
        <Menu.Item description="Next to Memory">At the end of line 2</Menu.Item>
        <Menu.Item description="Off: line 1 is full" disabled>
          At the end of line 1
        </Menu.Item>
      </>
    ),
    onClick: fn(),
  },
} satisfies Meta<typeof SplitButton>;

export default meta;
type Story = StoryObj<typeof meta>;

const SAVE = (
  <>
    <Menu.Item>Save as…</Menu.Item>
    <Menu.Item>Save and close</Menu.Item>
  </>
);

const VARIANTS: SplitButtonVariant[] = ['primary', 'secondary', 'soft', 'ghost'];

/** The action, and the other ways to do it behind the arrow. An item that is off says why. */
export const Default: Story = {
  args: { defaultOpen: true },
  render: (args) => (
    <div className="flex h-64 justify-center">
      <div>
        <SplitButton {...args} />
      </div>
    </div>
  ),
};

/** The variants and the intents of `Button`, but for `link`, which has no box to split. */
export const Variants: Story = {
  render: () => (
    <div className="grid justify-start gap-4">
      {(['brand', 'success', 'warning', 'danger'] as const).map((intent) => (
        <div key={intent} className="flex flex-wrap gap-4">
          {VARIANTS.map((variant) => (
            <SplitButton
              key={variant}
              variant={variant}
              intent={intent}
              menuLabel={`More ways to save, ${variant} ${intent}`}
              menu={SAVE}
            >
              Save
            </SplitButton>
          ))}
        </div>
      ))}
    </div>
  ),
};

/** The seven sizes of `Button`. The arrow is as wide as it is tall. */
export const Sizes: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-4">
      {(['xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl'] as const).map((size) => (
        <SplitButton key={size} size={size} menuLabel={`More ways to save, ${size}`} menu={SAVE}>
          Save
        </SplitButton>
      ))}
    </div>
  ),
};

/** Round ends, and an icon before the label. */
export const PillWithIcon: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-4">
      {VARIANTS.map((variant) => (
        <SplitButton
          key={variant}
          shape="pill"
          variant={variant}
          icon={GitMerge}
          menuLabel={`More ways to merge, ${variant}`}
          menu={<Menu.Item>Squash and merge</Menu.Item>}
        >
          Merge
        </SplitButton>
      ))}
    </div>
  ),
};

/** While the action runs, the spinner is on it and the arrow is off. */
export const Loading: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-4">
      {VARIANTS.map((variant) => (
        <SplitButton
          key={variant}
          variant={variant}
          loading
          menuLabel={`More ways to save, ${variant}`}
          menu={SAVE}
        >
          Saving…
        </SplitButton>
      ))}
    </div>
  ),
};

/** `disabled` turns the action off, `menuDisabled` the arrow. */
export const EachHalfOff: Story = {
  render: () => (
    <div className="grid justify-start gap-4">
      {VARIANTS.map((variant) => (
        <div key={variant} className="flex flex-wrap gap-4">
          <SplitButton
            variant={variant}
            disabled
            menuLabel={`More ways to run, action off, ${variant}`}
            menu={<Menu.Item>Run with options</Menu.Item>}
          >
            Action off
          </SplitButton>
          <SplitButton
            variant={variant}
            menuDisabled
            menuLabel={`More ways to run, arrow off, ${variant}`}
            menu={<Menu.Item>Run with options</Menu.Item>}
          >
            Arrow off
          </SplitButton>
        </div>
      ))}
    </div>
  ),
};

/** `align="start"`: the menu starts where the action does, for a button at the start of a page. */
export const MenuFromTheStart: Story = {
  render: () => (
    <div className="h-40">
      <SplitButton
        defaultOpen
        align="start"
        variant="secondary"
        icon={Play}
        menuLabel="More ways to run"
        menu={
          <>
            <Menu.Item>Run with options</Menu.Item>
            <Menu.Item>Run on the failed hosts</Menu.Item>
          </>
        }
      >
        Run
      </SplitButton>
    </div>
  ),
};

/** As wide as its column: the action takes the room. */
export const FullWidth: Story = {
  render: () => (
    <div className="w-72">
      <SplitButton className="w-full" icon={Save} menuLabel="More ways to save" menu={SAVE}>
        Save
      </SplitButton>
    </div>
  ),
};

// ── Checks ───────────────────────────────────────────────────────────────────

const ARROW = 'More ways to add Load';

const menu = () => within(document.body).queryByRole('menu', { name: ARROW });

/** Two stops for Tab, each with its name, and the action runs without opening the menu. */
export const TwoButtonsChecks: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ args, canvas }) => {
    const action = canvas.getByRole('button', { name: 'Add' });
    const arrow = canvas.getByRole('button', { name: ARROW });
    await expect(arrow).toHaveAttribute('aria-haspopup', 'menu');
    await expect(arrow).toHaveAttribute('aria-expanded', 'false');
    await userEvent.tab();
    await expect(action).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onClick).toHaveBeenCalledTimes(1);
    await expect(menu()).toBeNull();
    await userEvent.tab();
    await expect(arrow).toHaveFocus();

    await userEvent.keyboard('{ArrowDown}');
    await expect(arrow).toHaveAttribute('aria-expanded', 'true');
    const items = within(menu()!).getAllByRole('menuitem');
    await waitFor(() => expect(items[0]).toHaveFocus());
    await expect(items[2]).toBeDisabled();
    await expect(items[2]).toHaveAccessibleDescription('Off: line 1 is full');
    await userEvent.keyboard('{Escape}');
    await expect(menu()).toBeNull();
    await expect(arrow).toHaveFocus();
    await expect(args.onClick).toHaveBeenCalledTimes(1);
  },
};

/** An item runs its own way of doing it, and a press on the action closes an open menu. */
export const ItemsAndActionCloseTheMenuChecks: Story = {
  tags: ['!dev', '!autodocs'],
  args: {
    onOpenChange: fn(),
    menu: <Menu.Item onSelect={fn()}>On a new line</Menu.Item>,
  },
  play: async ({ args, canvas }) => {
    const arrow = canvas.getByRole('button', { name: ARROW });
    await userEvent.click(arrow);
    await userEvent.click(within(menu()!).getByRole('menuitem', { name: 'On a new line' }));
    await expect(menu()).toBeNull();
    await expect(args.onClick).not.toHaveBeenCalled();

    await userEvent.click(arrow);
    await expect(menu()).not.toBeNull();
    await userEvent.click(canvas.getByRole('button', { name: 'Add' }));
    await expect(menu()).toBeNull();
    await expect(args.onClick).toHaveBeenCalledTimes(1);
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(false);

    // Closed already: the action has nothing to report.
    const reported = (args.onOpenChange as ReturnType<typeof fn>).mock.calls.length;
    await userEvent.click(canvas.getByRole('button', { name: 'Add' }));
    await expect(args.onOpenChange).toHaveBeenCalledTimes(reported);
  },
};

/** The host may hold the open state. */
export const ControlledChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: function Render(args) {
    const [open, setOpen] = useState(false);
    return (
      <>
        <SplitButton {...args} open={open} onOpenChange={setOpen} />
        <p>{open ? 'The menu is open' : 'The menu is closed'}</p>
      </>
    );
  },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: ARROW }));
    await expect(canvas.getByText('The menu is open')).toBeVisible();
    await expect(menu()).not.toBeNull();
    await userEvent.keyboard('{Escape}');
    await expect(canvas.getByText('The menu is closed')).toBeVisible();
    await expect(menu()).toBeNull();
  },
};

/** Loading turns both halves off; `disabled` and `menuDisabled` one each. */
export const OffChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div className="flex gap-4">
      <SplitButton loading menuLabel="More, loading" menu={SAVE}>
        Loading
      </SplitButton>
      <SplitButton disabled menuLabel="More, action off" menu={SAVE}>
        Action off
      </SplitButton>
      <SplitButton menuDisabled menuLabel="More, arrow off" menu={SAVE}>
        Arrow off
      </SplitButton>
    </div>
  ),
  play: async ({ canvas }) => {
    const button = (name: string) => canvas.getByRole('button', { name });
    await expect(button('Loading')).toBeDisabled();
    await expect(button('Loading').querySelector('.animate-spin')).not.toBeNull();
    await expect(button('More, loading')).toBeDisabled();
    await expect(button('More, loading').querySelector('.animate-spin')).toBeNull();
    // The two halves fade together.
    await expect(getComputedStyle(button('More, loading')).backgroundColor).toBe(
      getComputedStyle(button('Loading')).backgroundColor
    );
    await expect(button('Action off')).toBeDisabled();
    await expect(button('More, action off')).toBeEnabled();
    await expect(button('Arrow off')).toBeEnabled();
    await expect(button('More, arrow off')).toBeDisabled();
  },
};

/** One frame: same height, a square arrow, one line between the halves, round corners outside only. */
export const OneFrameChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: () =>
    bothDirections(() => (
      <div className="flex gap-4">
        {VARIANTS.map((variant) => (
          <SplitButton key={variant} variant={variant} menuLabel={`More, ${variant}`} menu={SAVE}>
            {variant}
          </SplitButton>
        ))}
        <SplitButton shape="pill" menuLabel="More, pill" menu={SAVE}>
          pill
        </SplitButton>
      </div>
    )),
  play: async ({ canvasElement }) => {
    for (const dir of ['ltr', 'rtl'] as const) {
      const box = within(directionBox(canvasElement, dir));
      for (const name of [...VARIANTS, 'pill']) {
        const at = `${dir} ${name}`;
        const action = box.getByRole('button', { name });
        const arrow = box.getByRole('button', { name: `More, ${name}` });
        const a = action.getBoundingClientRect();
        const b = arrow.getBoundingClientRect();
        await expect(b.height, `${at}: height`).toBe(a.height);
        await expect(b.width, `${at}: a square arrow`).toBeCloseTo(b.height, 0);
        // After the action in the reading direction, its border on the action's when both have one.
        const gap = dir === 'rtl' ? a.left - b.right : b.left - a.right;
        await expect(gap, `${at}: gap`).toBeCloseTo(name === 'secondary' ? -1 : 0, 1);
        await expect(getComputedStyle(arrow).borderInlineStartWidth, `${at}: line`).toBe('1px');
        const [first, last] = [getComputedStyle(action), getComputedStyle(arrow)];
        await expect(first.borderStartEndRadius, `${at}: inner corner`).toBe('0px');
        await expect(last.borderStartStartRadius, `${at}: inner corner`).toBe('0px');
        await expect(first.borderStartStartRadius, `${at}: outer corner`).not.toBe('0px');
        await expect(last.borderStartEndRadius, `${at}: outer corner`).toBe(
          first.borderStartStartRadius
        );
      }
    }
  },
};

/** The menu lines up with the whole button: its end by default, its start with `align="start"`. */
export const MenuLinesUpChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: () =>
    bothDirections(() => (
      <div className="flex justify-between px-40">
        {(['start', 'end'] as const).map((align) => (
          <SplitButton key={align} align={align} menuLabel={`More, ${align}`} menu={SAVE}>
            Save the changes
          </SplitButton>
        ))}
      </div>
    )),
  play: async ({ canvasElement }) => {
    for (const dir of ['ltr', 'rtl'] as const) {
      for (const align of ['start', 'end'] as const) {
        const arrow = within(directionBox(canvasElement, dir)).getByRole('button', {
          name: `More, ${align}`,
        });
        await userEvent.click(arrow);
        const panel = await within(document.body).findByRole('menu');
        const frame = arrow.parentElement!;
        const off = align === 'start' ? startOffset(panel, frame) : endOffset(panel, frame);
        const name = `${dir} ${align}`;
        await expect(off, name).toBeCloseTo(0, 0);
        await expect(
          panel.getBoundingClientRect().top,
          `${name}: under the button`
        ).toBeGreaterThan(frame.getBoundingClientRect().bottom);
        await userEvent.keyboard('{Escape}');
      }
    }
  },
};

/**
 * A choice may take the button away, as when the widget it adds leaves the list. The focus stays
 * where the host puts it: the menu does not take it back for an arrow that is gone.
 */
export const ChoiceThatRemovesTheButtonChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: function Render(args) {
    const [added, setAdded] = useState(false);
    const next = useRef<HTMLButtonElement>(null);
    const add = () => {
      flushSync(() => setAdded(true));
      next.current?.focus();
    };
    return (
      <div className="flex gap-4">
        {!added && (
          <SplitButton {...args} menu={<Menu.Item onSelect={add}>On a new line</Menu.Item>} />
        )}
        <button type="button" ref={next}>
          Next widget
        </button>
      </div>
    );
  },
  play: async ({ canvas }) => {
    canvas.getByRole('button', { name: ARROW }).focus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(within(menu()!).getByRole('menuitem')).toHaveFocus());
    await userEvent.keyboard('{Enter}');
    await expect(canvas.queryByRole('button', { name: ARROW })).toBeNull();
    await expect(menu()).toBeNull();
    // Past the frame in which a menu that closes gives the focus back.
    await new Promise((resolve) => setTimeout(resolve, 100));
    await expect(canvas.getByRole('button', { name: 'Next widget' })).toHaveFocus();
  },
};

/** In a row with no room left, the text beside it gives way: neither half is cut. */
export const KeepsItsWidthInANarrowRowChecks: Story = {
  tags: ['!dev', '!autodocs'],
  args: { size: 'sm', variant: 'secondary' },
  render: (args) => (
    <div className="flex w-56 items-center gap-2" data-testid="row">
      <p className="min-w-0 flex-1 truncate">A widget with a name longer than its column</p>
      <SplitButton {...args} />
    </div>
  ),
  play: async ({ canvas }) => {
    const action = canvas.getByRole('button', { name: 'Add' });
    const arrow = canvas.getByRole('button', { name: ARROW });
    await expect(action.scrollWidth).toBeLessThanOrEqual(action.clientWidth);
    await expect(arrow.getBoundingClientRect().width).toBeCloseTo(
      arrow.getBoundingClientRect().height,
      0
    );
    await expect(endOffset(arrow, canvas.getByTestId('row'))).toBeCloseTo(0, 0);
  },
};
