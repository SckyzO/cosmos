import type { Meta, StoryObj } from '@storybook/react-vite';
import { createElement, useState } from 'react';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { portalDocsParams } from '../storybook-helpers';
import { Button } from './Button';
import { Drawer } from './Drawer';
import { Modal } from './Modal';
import { Popover } from './Popover';
import { Input } from '../forms/Input';
import { Sidebar } from '../layout/Sidebar';
import { Tabs } from './Tabs';
import { useShortcut } from './useShortcut';

type DemoProps = {
  /** The app's switch for its single-key shortcuts (WCAG 2.1.4). */
  enabled?: boolean;
};

// One line per shortcut: its keys, and how many times it ran.
const Count = ({ name, count }: { name: string; count: number }) => (
  <li className="flex items-center gap-3 text-sm text-gray-700 dark:text-gray-300">
    <kbd className="text-2xs rounded-sm border border-gray-200 bg-gray-50 px-1.5 font-mono dark:border-gray-700 dark:bg-gray-800">
      {name}
    </kbd>
    <output aria-label={name} className="font-mono">
      {count}
    </output>
  </li>
);

// Registered inside the Modal: it belongs to the Modal's layer, so it runs while the Modal is open.
const ModalCounter = () => {
  const [count, setCount] = useState(0);
  useShortcut('j', () => setCount((n) => n + 1));
  return <Count name="modal j" count={count} />;
};

const ShortcutDemo = ({ enabled }: DemoProps) => {
  const [j, setJ] = useState(0);
  const [shiftS, setShiftS] = useState(0);
  const [goOpen, setGoOpen] = useState(0);
  const [arrow, setArrow] = useState(0);
  const [modal, setModal] = useState(false);
  const options = { enabled };

  useShortcut('j', () => setJ((n) => n + 1), options);
  useShortcut('shift+s', () => setShiftS((n) => n + 1), options);
  useShortcut(['g', 'o'], () => setGoOpen((n) => n + 1), options);
  useShortcut('arrowright', () => setArrow((n) => n + 1), options);

  return (
    <div className="space-y-4">
      <ul className="space-y-1">
        <Count name="j" count={j} />
        <Count name="shift+s" count={shiftS} />
        <Count name="g then o" count={goOpen} />
        <Count name="arrowright" count={arrow} />
      </ul>
      <Input aria-label="Notes" placeholder="Type j here" />
      <Tabs defaultValue="one">
        <Tabs.List>
          <Tabs.Trigger value="one">One</Tabs.Trigger>
          <Tabs.Trigger value="two">Two</Tabs.Trigger>
          <Tabs.Trigger value="three">Three</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Panel value="one">First panel</Tabs.Panel>
        <Tabs.Panel value="two">Second panel</Tabs.Panel>
        <Tabs.Panel value="three">Third panel</Tabs.Panel>
      </Tabs>
      <Button onClick={() => setModal(true)}>Open modal</Button>
      <Modal open={modal} onClose={() => setModal(false)} ariaLabel="Modal with its own shortcut">
        <Modal.Body>
          <ul>
            <ModalCounter />
          </ul>
          <Button variant="secondary" onClick={() => setModal(false)}>
            Close
          </Button>
        </Modal.Body>
      </Modal>
    </div>
  );
};

const meta = {
  title: 'Foundations/useShortcut',
  component: ShortcutDemo,
  parameters: portalDocsParams.lg(),
  tags: ['autodocs', 'not-a-component'],
} satisfies Meta<typeof ShortcutDemo>;

export default meta;
type Story = StoryObj<typeof meta>;

const body = () => within(document.body);
const count = (name: string) => body().getByRole('status', { name });
const press = (key: string, init: KeyboardEventInit = {}) =>
  document.body.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, ...init }));

/**
 * Press `j`, `shift+s`, `g` then `o` and the right arrow. A key typed in the field, or an arrow
 * used in the tabs, is not the page's; with a Modal open, the page's shortcuts are silent and the
 * Modal's own runs.
 */
export const Demo: Story = {};

export const DemoChecks: Story = {
  ...Demo,
  tags: ['!dev', '!autodocs'],
  play: async () => {
    await userEvent.keyboard('j');
    await waitFor(() => expect(count('j')).toHaveTextContent('1'));

    // Typed in the field, `j` is text.
    const field = body().getByRole('textbox', { name: 'Notes' });
    await userEvent.click(field);
    await userEvent.keyboard('j');
    await expect(field).toHaveValue('j');
    await expect(count('j')).toHaveTextContent('1');
    field.blur();

    // `shift+s` is matched as written.
    await userEvent.keyboard('{Shift>}s{/Shift}');
    await waitFor(() => expect(count('shift+s')).toHaveTextContent('1'));

    // `g`, then `o`: once. `g`, `x`, `o`: not at all.
    await userEvent.keyboard('go');
    await waitFor(() => expect(count('g then o')).toHaveTextContent('1'));
    await userEvent.keyboard('gxo');
    await expect(count('g then o')).toHaveTextContent('1');

    // A held key counts once: the repeats are dropped.
    press('j', { repeat: true });
    press('j', { repeat: true });
    await expect(count('j')).toHaveTextContent('1');

    // An arrow in the tabs moves the tab, and is not the page's. Right to left, the right arrow
    // goes back, so only "the first tab is no longer selected" holds in both directions.
    const tabs = body().getAllByRole('tab');
    tabs[0].focus();
    await userEvent.keyboard('{ArrowRight}');
    await waitFor(() => expect(tabs[0]).toHaveAttribute('aria-selected', 'false'));
    await expect(count('arrowright')).toHaveTextContent('0');

    // The same arrow with nothing focused is the page's.
    (document.activeElement as HTMLElement | null)?.blur();
    await userEvent.keyboard('{ArrowRight}');
    await waitFor(() => expect(count('arrowright')).toHaveTextContent('1'));
  },
};

export const ModalChecks: Story = {
  ...Demo,
  tags: ['!dev', '!autodocs'],
  play: async () => {
    await userEvent.click(body().getByRole('button', { name: 'Open modal' }));
    await body().findByRole('dialog', { name: 'Modal with its own shortcut' });

    await userEvent.keyboard('j');
    await waitFor(() => expect(count('modal j')).toHaveTextContent('1'));
    // The page's `j` is silent under the Modal.
    await expect(count('j')).toHaveTextContent('0');

    // And speaks again once it is closed.
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(body().queryByRole('dialog')).toBeNull());
    await userEvent.keyboard('j');
    await waitFor(() => expect(count('j')).toHaveTextContent('1'));
  },
};

export const DisabledChecks: Story = {
  ...Demo,
  args: { enabled: false },
  tags: ['!dev', '!autodocs'],
  play: async () => {
    await userEvent.keyboard('j');
    await userEvent.keyboard('{Shift>}s{/Shift}');
    await userEvent.keyboard('go');
    await userEvent.keyboard('{ArrowRight}');
    // The switch is off: nothing counts. `g` and `o` leave no window open either.
    for (const name of ['j', 'shift+s', 'g then o', 'arrowright']) {
      await expect(count(name)).toHaveTextContent('0');
    }
  },
};

// A shortcut on Enter or Space, next to a button and a link that use those keys themselves.
const ActivationDemo = () => {
  const [enter, setEnter] = useState(0);
  const [space, setSpace] = useState(0);
  const [clicks, setClicks] = useState(0);
  useShortcut('enter', () => setEnter((n) => n + 1));
  useShortcut(' ', () => setSpace((n) => n + 1));
  return (
    <div className="space-y-3">
      <ul>
        <Count name="enter" count={enter} />
        <Count name="space" count={space} />
        <Count name="clicks" count={clicks} />
      </ul>
      <Button onClick={() => setClicks((n) => n + 1)}>Press me</Button>
      <a
        href="#target"
        onClick={(e) => {
          // Following it would move the page: the link's click is what counts.
          e.preventDefault();
          setClicks((n) => n + 1);
        }}
        className="text-brand-600 dark:text-brand-400 block text-sm"
      >
        A link
      </a>
    </div>
  );
};

/** Enter and Space press the focused button and follow the focused link: no shortcut takes them. */
export const ActivationKeysStayWithButtons: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <ActivationDemo />,
  play: async () => {
    const button = body().getByRole('button', { name: 'Press me' });
    button.focus();
    const events: KeyboardEvent[] = [];
    const record = (e: KeyboardEvent) => events.push(e);
    document.addEventListener('keydown', record);
    try {
      await userEvent.keyboard('{Enter}');
      await userEvent.keyboard(' ');
      await waitFor(() => expect(count('clicks')).toHaveTextContent('2'));
      await expect(count('enter')).toHaveTextContent('0');
      await expect(count('space')).toHaveTextContent('0');
      await expect(events.every((e) => !e.defaultPrevented)).toBe(true);
    } finally {
      document.removeEventListener('keydown', record);
    }

    body().getByRole('link', { name: 'A link' }).focus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(count('clicks')).toHaveTextContent('3'));
    await expect(count('enter')).toHaveTextContent('0');

    // With nothing focused, the shortcut is the page's.
    (document.activeElement as HTMLElement).blur();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(count('enter')).toHaveTextContent('1'));
  },
};

const DrawerDemo = ({ withBackdrop }: { withBackdrop: boolean }) => {
  const [j, setJ] = useState(0);
  useShortcut('j', () => setJ((n) => n + 1));
  return (
    <>
      <ul>
        <Count name="j" count={j} />
      </ul>
      <Drawer open onClose={() => undefined} withBackdrop={withBackdrop} ariaLabel="Filters">
        <Drawer.Body>Filters</Drawer.Body>
      </Drawer>
    </>
  );
};

/** A drawer with a backdrop is modal: the page's shortcuts wait. Without one, the page stays live. */
export const DrawerIsModalOnlyWithABackdrop: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <DrawerDemo withBackdrop />,
  play: async () => {
    await body().findByRole('dialog', { name: 'Filters' });
    await userEvent.keyboard('j');
    await expect(count('j')).toHaveTextContent('0');
  },
};

export const PageShortcutRunsUnderADrawerWithoutBackdrop: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <DrawerDemo withBackdrop={false} />,
  play: async () => {
    await body().findByRole('dialog', { name: 'Filters' });
    await userEvent.keyboard('j');
    await waitFor(() => expect(count('j')).toHaveTextContent('1'));
  },
};

const EscapeDemo = () => {
  const [escapes, setEscapes] = useState(0);
  useShortcut('escape', () => setEscapes((n) => n + 1));
  return (
    <div className="space-y-3">
      <ul>
        <Count name="escape" count={escapes} />
      </ul>
      <Popover>
        <Popover.Trigger className="rounded-lg border border-gray-200 px-3 py-2 text-sm dark:border-gray-700">
          Open
        </Popover.Trigger>
        <Popover.Content aria-label="Details">Some details</Popover.Content>
      </Popover>
    </div>
  );
};

/**
 * Escape belongs to the open overlay: a page shortcut on it is silent until nothing is open. The
 * popover opens after the page's shortcut registered, so the shortcut's listener runs first.
 */
export const EscapeBelongsToTheOpenOverlay: Story = {
  tags: ['!dev', '!autodocs'],
  parameters: portalDocsParams.lg(),
  render: () => <EscapeDemo />,
  play: async () => {
    await userEvent.click(body().getByRole('button', { name: 'Open' }));
    await body().findByRole('dialog', { name: 'Details' });
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(body().queryByRole('dialog', { name: 'Details' })).toBeNull());
    await expect(count('escape')).toHaveTextContent('0');

    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(count('escape')).toHaveTextContent('1'));
  },
};

// A field in an open shadow root: the page sees its host as the target of a key typed in it.
if (!customElements.get('shortcut-shadow-field')) {
  customElements.define(
    'shortcut-shadow-field',
    class extends HTMLElement {
      connectedCallback() {
        if (this.shadowRoot) return;
        const input = document.createElement('input');
        input.setAttribute('aria-label', 'Shadow field');
        this.attachShadow({ mode: 'open' }).append(input);
      }
    }
  );
}

const ShadowDemo = () => {
  const [j, setJ] = useState(0);
  useShortcut('j', () => setJ((n) => n + 1));
  return (
    <div className="space-y-3">
      <ul>
        <Count name="j" count={j} />
      </ul>
      {createElement('shortcut-shadow-field')}
    </div>
  );
};

/** A letter typed in a field inside a shadow root is typed: the shortcut neither runs nor eats it. */
export const TypingInAShadowFieldIsText: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <ShadowDemo />,
  play: async () => {
    const host = await waitFor(() => {
      const el = document.querySelector('shortcut-shadow-field');
      expect(el?.shadowRoot?.querySelector('input')).toBeTruthy();
      return el as HTMLElement;
    });
    const input = host.shadowRoot!.querySelector('input')!;
    await userEvent.click(input);
    await userEvent.keyboard('j');
    await expect(input).toHaveValue('j');
    await expect(count('j')).toHaveTextContent('0');
  },
};

// Registered inside the Drawer, which keeps its content mounted while it is closed.
const DrawerShortcut = ({ onRun }: { onRun: () => void }) => {
  useShortcut('j', () => onRun());
  return <p>Filters</p>;
};

const ClosedDrawerDemo = () => {
  const [open, setOpen] = useState(false);
  const [j, setJ] = useState(0);
  return (
    <div className="space-y-3">
      <ul>
        <Count name="drawer j" count={j} />
      </ul>
      <Button onClick={() => setOpen(true)}>Open drawer</Button>
      <Drawer open={open} onClose={() => setOpen(false)} ariaLabel="Filters">
        <Drawer.Body>
          <DrawerShortcut onRun={() => setJ((n) => n + 1)} />
        </Drawer.Body>
      </Drawer>
    </div>
  );
};

/** A shortcut inside a Drawer runs while it is open, and not before it opens or once it closed. */
export const ShortcutInADrawerRunsOnlyWhileItIsOpen: Story = {
  tags: ['!dev', '!autodocs'],
  parameters: portalDocsParams.lg(),
  render: () => <ClosedDrawerDemo />,
  play: async () => {
    // Never opened.
    await userEvent.keyboard('j');
    await expect(count('drawer j')).toHaveTextContent('0');

    await userEvent.click(body().getByRole('button', { name: 'Open drawer' }));
    await body().findByRole('dialog', { name: 'Filters' });
    await userEvent.keyboard('j');
    await waitFor(() => expect(count('drawer j')).toHaveTextContent('1'));

    // Closed again: the content is still mounted, the shortcut is not live.
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(body().queryByRole('dialog', { name: 'Filters' })).toBeNull());
    await userEvent.keyboard('j');
    await expect(count('drawer j')).toHaveTextContent('1');
  },
};

const SidebarShortcut = () => {
  const [j, setJ] = useState(0);
  useShortcut('j', () => setJ((n) => n + 1));
  return (
    <ul>
      <Count name="sidebar j" count={j} />
    </ul>
  );
};

/** The sidebar's layer is open only while it expands on hover: its content stays live without it. */
export const ShortcutInTheSidebarRunsWhenItIsNotHoverExpanded: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div className="flex h-96">
      <Sidebar>
        <SidebarShortcut />
      </Sidebar>
    </div>
  ),
  play: async () => {
    await userEvent.keyboard('j');
    await waitFor(() => expect(count('sidebar j')).toHaveTextContent('1'));
  },
};

/** A key pressed while an input method composes text (Japanese, Chinese, Korean) is the method's. */
export const CompositionKeysAreLeftAlone: Story = {
  ...Demo,
  tags: ['!dev', '!autodocs'],
  play: async () => {
    press('j', { isComposing: true });
    // Browsers report a key the input method took as `Process`, keyCode 229, and some also send
    // the letter once composing ended.
    press('j', { keyCode: 229 });
    await expect(count('j')).toHaveTextContent('0');
    await userEvent.keyboard('j');
    await waitFor(() => expect(count('j')).toHaveTextContent('1'));
  },
};

/** A modifier or a lock key pressed between the keys of a sequence does not end the wait. */
export const ModifierKeysDoNotBreakASequence: Story = {
  ...Demo,
  tags: ['!dev', '!autodocs'],
  play: async () => {
    for (const key of ['Shift', 'OS', 'Fn', 'NumLock', 'Process']) {
      await userEvent.keyboard('g');
      press(key);
      await userEvent.keyboard('o');
    }
    await waitFor(() => expect(count('g then o')).toHaveTextContent('5'));
  },
};

const RolesDemo = () => {
  const [j, setJ] = useState(0);
  const [arrow, setArrow] = useState(0);
  const [space, setSpace] = useState(0);
  useShortcut('j', () => setJ((n) => n + 1));
  useShortcut('arrowright', () => setArrow((n) => n + 1));
  useShortcut(' ', () => setSpace((n) => n + 1));
  return (
    <div className="space-y-3">
      <ul>
        <Count name="j" count={j} />
        <Count name="arrowright" count={arrow} />
        <Count name="space" count={space} />
      </ul>
      <div role="textbox" aria-label="Rich text" tabIndex={0} className="border p-1 text-sm" />
      <div role="searchbox" aria-label="Find" tabIndex={0} className="border p-1 text-sm" />
      <div
        role="spinbutton"
        aria-label="Amount"
        aria-valuenow={1}
        tabIndex={0}
        className="border p-1 text-sm"
      />
      <div role="toolbar" aria-label="Format" className="border p-1 text-sm">
        <button type="button">Bold</button>
      </div>
      <div
        role="checkbox"
        aria-label="Agree"
        aria-checked={false}
        tabIndex={0}
        className="border p-1 text-sm"
      />
    </div>
  );
};

/** A custom text box, spin button, toolbar or checkbox keeps the keys it uses. */
export const RoleWidgetsKeepTheirKeys: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <RolesDemo />,
  play: async () => {
    const focus = (role: string, name: string) => body().getByRole(role, { name }).focus();

    focus('textbox', 'Rich text');
    await userEvent.keyboard('j');
    focus('searchbox', 'Find');
    await userEvent.keyboard('j');
    focus('spinbutton', 'Amount');
    await userEvent.keyboard('{ArrowRight}');
    focus('button', 'Bold');
    await userEvent.keyboard('{ArrowRight}');
    focus('checkbox', 'Agree');
    await userEvent.keyboard(' ');
    for (const name of ['j', 'arrowright', 'space']) {
      await expect(count(name)).toHaveTextContent('0');
    }

    // Off the widgets, the same keys are the page's.
    (document.activeElement as HTMLElement).blur();
    await userEvent.keyboard('j{ArrowRight} ');
    await waitFor(() => {
      for (const name of ['j', 'arrowright', 'space']) {
        expect(count(name)).toHaveTextContent('1');
      }
    });
  },
};
