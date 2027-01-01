import type { Meta, StoryObj } from '@storybook/react-vite';
import { useEffect, useRef, useState } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import {
  endOffset,
  expectBelow,
  expectGraphicContrast,
  expectNoHorizontalOverflow,
  expectReadsLeftToRight,
  inDirection,
  inEachTheme,
  mobileViewport,
  portalDocsParams,
  startOffset,
} from '../storybook-helpers';
import { isFading, scrimLook, themeColor } from '../storybook-motion';
import type { BackdropVariant } from './Backdrop';
import { Modal } from './Modal';
import { Button } from './Button';
import { Dropdown } from './Dropdown';
import { Menu } from './Menu';
import { Popover } from './Popover';
import { Tooltip } from './Tooltip';
import { Combobox } from '../forms/Combobox';
import { Input } from '../forms/Input';
import { RadioGroup } from '../forms/Radio';
import { Select } from '../forms/Select';
import { Textarea } from '../forms/Textarea';
import { SectionCard } from '../templates/SectionCard';
import { LabelsProvider } from '../labels/LabelsProvider';

const meta = {
  title: 'Overlays/Modal',
  component: Modal,
  subcomponents: {
    'Modal.Header': Modal.Header,
    'Modal.Body': Modal.Body,
    'Modal.Footer': Modal.Footer,
    'Modal.Alert': Modal.Alert,
  },
  // Modal portals into `document.body` — force iframe rendering in autodocs
  // so the dialog has its own document scope and doesn't leak into the
  // Storybook docs page (which would otherwise show the overlay above its
  // own content and clip the docs layout).
  parameters: portalDocsParams.lg(),
  tags: ['autodocs'],
  args: { open: false, onClose: () => {}, children: null },
  // `ModalRoot` renders through a portal, which react-docgen can't trace back
  // to ModalProps — so the Controls table would otherwise list only the props
  // present in `args`. Declare the prop surface explicitly.
  argTypes: {
    open: { control: 'boolean', description: 'Whether the modal is visible.' },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg', 'xl', 'full'],
      description: 'Dialog width preset. `full` goes edge-to-edge.',
    },
    className: { control: 'text' },
    onClose: {
      control: false,
      description: 'Called when the backdrop or Escape closes the modal.',
    },
    children: { control: false },
  },
} satisfies Meta<typeof Modal>;

export default meta;
type Story = StoryObj<typeof meta>;

const Wrap = ({ children }: { children: React.ReactNode }) => (
  <div className="bg-[var(--color-bg-base)] p-6 text-[var(--color-text-base)]">{children}</div>
);

export const Confirmation: Story = {
  render: () => {
    const [open, setOpen] = useState(false);
    return (
      <Wrap>
        <SectionCard title="Click to open">
          <Button onClick={() => setOpen(true)}>Open modal</Button>
        </SectionCard>
        <Modal open={open} onClose={() => setOpen(false)}>
          <Modal.Header
            title="Delete this template?"
            description="This action cannot be undone. The template will be removed from all environments."
            onClose={() => setOpen(false)}
          />
          <Modal.Body>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              You are about to delete <span className="font-semibold">prod-default-template</span>.
              13 servers currently use it.
            </p>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" size="sm" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button intent="danger" size="sm" onClick={() => setOpen(false)}>
              Delete
            </Button>
          </Modal.Footer>
        </Modal>
      </Wrap>
    );
  },
};

/** Open on mount, as the dialog looks once a trigger has opened it: header, body, pinned footer. */
export const Open: Story = {
  tags: ['!autodocs'],
  render: () => {
    const [open, setOpen] = useState(true);
    return (
      <Wrap>
        <SectionCard title="Closed it? Open it again">
          <Button onClick={() => setOpen(true)}>Open modal</Button>
        </SectionCard>
        <Modal open={open} onClose={() => setOpen(false)}>
          <Modal.Header
            title="Rotate the API key?"
            description="Clients using the current key stop working until they are updated."
            onClose={() => setOpen(false)}
          />
          <Modal.Body>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              The new key is shown once. Copy it before you close this dialog.
            </p>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" size="sm" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button size="sm" onClick={() => setOpen(false)}>
              Rotate key
            </Button>
          </Modal.Footer>
        </Modal>
      </Wrap>
    );
  },
};

export const OpenChecks: Story = {
  ...Open,
  tags: ['!dev', '!autodocs'],
  play: async () => {
    const dialog = await within(document.body).findByRole('dialog', {
      name: 'Rotate the API key?',
    });
    await expect(dialog).toBeVisible();
  },
};

const REGIONS = [
  { value: 'eu-west', label: 'Europe (West)' },
  { value: 'us-east', label: 'US (East)' },
  { value: 'ap-south', label: 'Asia Pacific (South)' },
];

/**
 * A form in a modal: the title with its close button, the fields in a body that scrolls while
 * the footer stays pinned, Cancel and the primary action together on the right (the primary
 * stays disabled until the form is valid) and the destructive action apart on the left.
 */
export const FormInModal: Story = {
  tags: ['!autodocs'],
  render: () => {
    const [open, setOpen] = useState(true);
    const [name, setName] = useState('');
    const [region, setRegion] = useState('');
    const valid = name.trim() !== '' && region !== '';
    const close = () => setOpen(false);
    return (
      <Wrap>
        <SectionCard title="Closed it? Open it again">
          <Button onClick={() => setOpen(true)}>Edit server</Button>
        </SectionCard>
        <Modal open={open} onClose={close}>
          <Modal.Header
            title="Edit server"
            description="Changes apply to the next deploy."
            onClose={close}
          />
          <form
            onSubmit={(event) => {
              event.preventDefault();
              close();
            }}
          >
            <Modal.Body className="space-y-4">
              <Input
                label="Name"
                required
                placeholder="web-01"
                value={name}
                onChange={(event) => setName(event.target.value)}
              />
              <Select
                label="Region"
                required
                placeholder="Choose a region"
                options={REGIONS}
                value={region}
                onChange={(event) => setRegion(event.target.value)}
              />
              <Textarea label="Notes" rows={3} description="Visible to your team only." />
            </Modal.Body>
            <Modal.Footer className="justify-between">
              <Button type="button" variant="ghost" intent="danger" size="sm">
                Delete server
              </Button>
              <div className="flex items-center gap-2">
                <Button type="button" variant="secondary" size="sm" onClick={close}>
                  Cancel
                </Button>
                <Button type="submit" size="sm" disabled={!valid}>
                  Save changes
                </Button>
              </div>
            </Modal.Footer>
          </form>
        </Modal>
      </Wrap>
    );
  },
};

export const FormInModalChecks: Story = {
  ...FormInModal,
  tags: ['!dev', '!autodocs'],
  play: async () => {
    const dialog = within(
      await within(document.body).findByRole('dialog', { name: 'Edit server' })
    );
    const save = dialog.getByRole('button', { name: 'Save changes' });
    await expect(save).toBeDisabled();
    await userEvent.type(dialog.getByRole('textbox', { name: /^Name/ }), 'web-01');
    // A name alone is not enough: the region is required too.
    await expect(save).toBeDisabled();
    await userEvent.selectOptions(dialog.getByRole('combobox', { name: /^Region/ }), 'eu-west');
    await expect(save).toBeEnabled();
    await userEvent.clear(dialog.getByRole('textbox', { name: /^Name/ }));
    await expect(save).toBeDisabled();
  },
};

const NODES = Array.from({ length: 60 }, (_, i) => `c${String(i + 1).padStart(3, '0')}`);

/**
 * A dialog taller than the screen stays on it: the body scrolls between the title and the
 * buttons, and is a Tab stop while it scrolls, so the keyboard scrolls it too.
 */
export const TallerThanTheScreen: Story = {
  tags: ['!autodocs'],
  render: () => {
    const [open, setOpen] = useState(true);
    const close = () => setOpen(false);
    return (
      <Wrap>
        <SectionCard title="Closed it? Open it again">
          <Button onClick={() => setOpen(true)}>Power off</Button>
        </SectionCard>
        <Modal open={open} onClose={close}>
          <Modal.Header
            title="Power off 60 nodes"
            description="Each node drains first."
            onClose={close}
          />
          <Modal.Body>
            <ul className="space-y-1 text-sm text-gray-600 dark:text-gray-400">
              {NODES.map((node) => (
                <li key={node}>{node}: no job running</li>
              ))}
            </ul>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" size="sm" onClick={close}>
              Cancel
            </Button>
            <Button size="sm" onClick={close}>
              Confirm
            </Button>
          </Modal.Footer>
        </Modal>
      </Wrap>
    );
  },
};

// The title and the buttons are on screen, and the body between them scrolls, as a Tab stop.
const expectBodyScrollsOnScreen = async (dialog: HTMLElement) => {
  const scope = within(dialog);
  const title = scope.getByRole('heading', { name: 'Power off 60 nodes' });
  const confirm = scope.getByRole('button', { name: 'Confirm' });
  const body = scope.getByText('c001: no job running').closest('ul')!.parentElement!;
  await expect(title.getBoundingClientRect().top).toBeGreaterThanOrEqual(0);
  await expect(confirm.getBoundingClientRect().bottom).toBeLessThanOrEqual(window.innerHeight);
  await expect(body.scrollHeight).toBeGreaterThan(body.clientHeight);
  await waitFor(() => expect(body).toHaveAttribute('tabindex', '0'));
};

export const TallerThanTheScreenChecks: Story = {
  ...TallerThanTheScreen,
  tags: ['!dev', '!autodocs'],
  play: async () => {
    const dialog = await within(document.body).findByRole('dialog', { name: 'Power off 60 nodes' });
    await expectBodyScrollsOnScreen(dialog);
  },
};

/** A `<form>` around the body and the footer lays them out the same way. */
export const TallFormStaysOnScreenChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Modal open onClose={() => {}}>
      <Modal.Header title="Power off 60 nodes" />
      <form onSubmit={(event) => event.preventDefault()}>
        <Modal.Body>
          <ul className="space-y-1 text-sm">
            {NODES.map((node) => (
              <li key={node}>{node}: no job running</li>
            ))}
          </ul>
        </Modal.Body>
        <Modal.Footer>
          <Button type="submit" size="sm">
            Confirm
          </Button>
        </Modal.Footer>
      </form>
    </Modal>
  ),
  play: async () => {
    const dialog = await within(document.body).findByRole('dialog', { name: 'Power off 60 nodes' });
    await expectBodyScrollsOnScreen(dialog);
  },
};

/**
 * An absolutely positioned element of the body, such as a text for screen readers alone, scrolls
 * with the body: it adds nothing to the height of the panel, which would scroll too.
 */
export const HiddenTextsInATallBodyKeepThePanelStillChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Modal open onClose={() => {}}>
      <Modal.Header title="Power off 60 nodes" />
      <Modal.Body>
        <ul className="space-y-1 text-sm">
          {NODES.map((node) => (
            <li key={node}>
              {node}: no job running<span className="sr-only">, ready to power off</span>
            </li>
          ))}
        </ul>
      </Modal.Body>
      <Modal.Footer>
        <Button size="sm">Confirm</Button>
      </Modal.Footer>
    </Modal>
  ),
  play: async () => {
    const dialog = await within(document.body).findByRole('dialog', { name: 'Power off 60 nodes' });
    const list = within(dialog).getByRole('list');
    const body = list.parentElement!;
    const panel = body.parentElement!;
    await expect(body.scrollHeight).toBeGreaterThan(body.clientHeight);
    await expect(panel.scrollHeight).toBe(panel.clientHeight);
  },
};

const bodyOf = (dialog: HTMLElement) => within(dialog).getByRole('list').parentElement!;

/**
 * While it scrolls, the body is a region named by the title of the dialog, so a screen reader that
 * lands on this Tab stop says where it is. Once everything fits, it is a plain `div` again.
 */
export const ScrollingBodyIsNamedByTheTitleChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: function Render() {
    const [count, setCount] = useState(NODES.length);
    return (
      <Modal open onClose={() => {}}>
        <Modal.Header title="Power off the nodes" />
        <Modal.Body>
          <ul className="space-y-1 text-sm">
            {NODES.slice(0, count).map((node) => (
              <li key={node}>{node}: no job running</li>
            ))}
          </ul>
        </Modal.Body>
        <Modal.Footer>
          <Button size="sm" onClick={() => setCount(2)}>
            Keep two
          </Button>
        </Modal.Footer>
      </Modal>
    );
  },
  play: async () => {
    const dialog = await within(document.body).findByRole('dialog', {
      name: 'Power off the nodes',
    });
    const body = bodyOf(dialog);
    await waitFor(() =>
      expect(within(dialog).getByRole('region', { name: 'Power off the nodes' })).toBe(body)
    );
    await expect(body).toHaveAttribute('tabindex', '0');

    await userEvent.click(within(dialog).getByRole('button', { name: 'Keep two' }));
    await waitFor(() => expect(body).not.toHaveAttribute('tabindex'));
    for (const attribute of ['role', 'aria-label', 'aria-labelledby']) {
      await expect(body).not.toHaveAttribute(attribute);
    }
  },
};

const TallBody = ({ dialogLabel, bodyLabel }: { dialogLabel?: string; bodyLabel?: string }) => (
  <Modal open onClose={() => {}} ariaLabel={dialogLabel}>
    <Modal.Body ariaLabel={bodyLabel}>
      <ul className="space-y-1 text-sm">
        {NODES.map((node) => (
          <li key={node}>{node}: no job running</li>
        ))}
      </ul>
    </Modal.Body>
  </Modal>
);

/** Without a title, the body takes the `ariaLabel` of the dialog. */
export const ScrollingBodyTakesTheDialogLabelChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <TallBody dialogLabel="Nodes to power off" />,
  play: async () => {
    const dialog = await within(document.body).findByRole('dialog', { name: 'Nodes to power off' });
    await waitFor(() =>
      expect(within(dialog).getByRole('region', { name: 'Nodes to power off' })).toBe(
        bodyOf(dialog)
      )
    );
  },
};

/** The `ariaLabel` of the body wins over the name of the dialog. */
export const ScrollingBodyTakesItsOwnLabelChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <TallBody dialogLabel="Power off" bodyLabel="Nodes to power off" />,
  play: async () => {
    const dialog = await within(document.body).findByRole('dialog', { name: 'Power off' });
    await waitFor(() =>
      expect(within(dialog).getByRole('region', { name: 'Nodes to power off' })).toBe(
        bodyOf(dialog)
      )
    );
  },
};

/** A `<form>` that lays itself out (a grid here) keeps its own layout: the column is a default only. */
export const FormWithItsOwnLayoutKeepsItChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Modal open onClose={() => {}} ariaLabel="Address">
      <form className="grid grid-cols-2 gap-4 p-5" onSubmit={(event) => event.preventDefault()}>
        <Input label="City" />
        <Input label="Postcode" />
      </form>
    </Modal>
  ),
  play: async () => {
    const dialog = await within(document.body).findByRole('dialog', { name: 'Address' });
    await expect(getComputedStyle(dialog.querySelector('form')!).display).toBe('grid');
  },
};

export const FullScreen: Story = {
  render: () => {
    const [open, setOpen] = useState(false);
    return (
      <Wrap>
        <SectionCard title="Full-screen modal — useful for long forms or media viewers">
          <Button onClick={() => setOpen(true)}>Open full screen</Button>
        </SectionCard>
        <Modal open={open} onClose={() => setOpen(false)} size="full">
          <Modal.Header
            title="Edit template"
            description="prod-default-template — used by 13 servers"
            onClose={() => setOpen(false)}
          />
          <Modal.Body className="overflow-y-auto">
            {Array.from({ length: 24 }).map((_, i) => (
              <p key={i} className="mb-3 text-sm text-gray-600 dark:text-gray-400">
                Line {i + 1} — full-screen modals are great when content needs to scroll or
                you&apos;re embedding a complex editor.
              </p>
            ))}
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={() => setOpen(false)}>Save changes</Button>
          </Modal.Footer>
        </Modal>
      </Wrap>
    );
  },
};

// ── Modal.Alert variants ─────────────────────────────────────────────────────

export const AlertInfo: Story = {
  render: () => {
    const [open, setOpen] = useState(false);
    return (
      <Wrap>
        <SectionCard title="Info alert">
          <Button onClick={() => setOpen(true)}>Show info alert</Button>
        </SectionCard>
        <Modal.Alert
          open={open}
          onClose={() => setOpen(false)}
          intent="info"
          title="Maintenance scheduled"
          message="The platform will be unavailable on Sunday from 02:00 to 04:00 UTC for upgrades."
          labels={{ confirm: 'Got it' }}
        />
      </Wrap>
    );
  },
};

export const AlertWarning: Story = {
  render: () => {
    const [open, setOpen] = useState(false);
    return (
      <Wrap>
        <SectionCard title="Warning alert">
          <Button onClick={() => setOpen(true)}>Show warning</Button>
        </SectionCard>
        <Modal.Alert
          open={open}
          onClose={() => setOpen(false)}
          intent="warning"
          title="Unsaved changes"
          message="You have unsaved changes. Continue without saving?"
          labels={{ confirm: 'Continue' }}
          cancelLabel="Stay"
        />
      </Wrap>
    );
  },
};

export const AlertDanger: Story = {
  render: () => {
    const [open, setOpen] = useState(false);
    return (
      <Wrap>
        <SectionCard title="Danger alert (destructive)">
          <Button intent="danger" onClick={() => setOpen(true)}>
            Delete account
          </Button>
        </SectionCard>
        <Modal.Alert
          open={open}
          onClose={() => setOpen(false)}
          intent="danger"
          title="Delete your account?"
          message="This action is permanent. All your data, dashboards and integrations will be removed and cannot be recovered."
          labels={{ confirm: 'Delete forever' }}
          cancelLabel="Cancel"
        />
      </Wrap>
    );
  },
};

export const AlertSuccess: Story = {
  render: () => {
    const [open, setOpen] = useState(false);
    return (
      <Wrap>
        <SectionCard title="Success alert">
          <Button onClick={() => setOpen(true)}>Show success</Button>
        </SectionCard>
        <Modal.Alert
          open={open}
          onClose={() => setOpen(false)}
          intent="success"
          title="Account created"
          message="A confirmation email has been sent to john@example.com."
          labels={{ confirm: 'Continue' }}
        />
      </Wrap>
    );
  },
};

export const AlertLoading: Story = {
  render: () => {
    const [open, setOpen] = useState(true);
    return (
      <Wrap>
        <Modal.Alert
          open={open}
          onClose={() => setOpen(false)}
          intent="warning"
          title="Saving changes…"
          message="Please wait while we apply the configuration."
          labels={{ confirm: 'Save' }}
          cancelLabel="Cancel"
          loading
        />
      </Wrap>
    );
  },
};

// TUI Plus pattern "Simple with gray footer" — horizontal danger alert with
// icon to the left of the title and a gray footer carrying right-aligned actions.
export const AlertHorizontalDanger: Story = {
  render: () => {
    const [open, setOpen] = useState(true);
    return (
      <Wrap>
        <SectionCard title="Horizontal alert with gray footer">
          <Button intent="danger" onClick={() => setOpen(true)}>
            Deactivate account
          </Button>
        </SectionCard>
        <Modal.Alert
          open={open}
          onClose={() => setOpen(false)}
          layout="horizontal"
          intent="danger"
          title="Deactivate account"
          message="Are you sure you want to deactivate your account? All of your data will be permanently removed. This action cannot be undone."
          labels={{ confirm: 'Deactivate' }}
          cancelLabel="Cancel"
        />
      </Wrap>
    );
  },
};

// TUI Plus pattern "Centered with single action" — payment-successful style
// with a single full-width primary button.
export const AlertCenteredFullWidth: Story = {
  render: () => {
    const [open, setOpen] = useState(true);
    return (
      <Wrap>
        <SectionCard title="Centered alert with single full-width action">
          <Button onClick={() => setOpen(true)}>Show success</Button>
        </SectionCard>
        <Modal.Alert
          open={open}
          onClose={() => setOpen(false)}
          intent="success"
          title="Payment successful"
          message="Lorem ipsum dolor sit amet consectetur adipisicing elit. Consequatur amet labore."
          labels={{ confirm: 'Go back to dashboard' }}
          fullWidthAction
        />
      </Wrap>
    );
  },
};

// ── Interaction tests ────────────────────────────────────────────────────────

export const HorizontalLayoutHasGrayFooter: Story = {
  tags: ['!dev'],
  render: () => (
    <Modal.Alert
      open
      onClose={() => {}}
      layout="horizontal"
      intent="danger"
      title="X"
      message="y"
      labels={{ confirm: 'Go' }}
      cancelLabel="No"
    />
  ),
  // Modal portals into `document.body` — scope queries to body, not canvas.
  play: async () => {
    const scope = within(document.body);
    const cancel = await scope.findByRole('button', { name: 'No' });
    const confirm = await scope.findByRole('button', { name: 'Go' });
    await expect(cancel).toBeVisible();
    await expect(confirm).toBeVisible();
    // Both buttons share the same parent — the gray footer in horizontal layout.
    await expect(cancel.parentElement).toBe(confirm.parentElement);
    await expect(cancel.parentElement?.className ?? '').toMatch(/bg-gray-50/);
  },
};

const onHeaderClose = fn();

/** The header's `onClose` is `() => void`: the click event stays with the button. */
export const HeaderCloseGetsNoEvent: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Modal open onClose={() => {}}>
      <Modal.Header title="Notes" onClose={onHeaderClose} />
    </Modal>
  ),
  play: async () => {
    await userEvent.click(
      await within(document.body).findByRole('button', { name: 'Close modal' })
    );
    await expect(onHeaderClose).toHaveBeenCalledTimes(1);
    await expect(onHeaderClose).toHaveBeenCalledWith();
  },
};

export const FullWidthActionMakesButtonFull: Story = {
  tags: ['!dev'],
  render: () => (
    <Modal.Alert
      open
      onClose={() => {}}
      intent="success"
      title="X"
      labels={{ confirm: 'Continue' }}
      fullWidthAction
    />
  ),
  // Modal portals into `document.body` — scope queries to body, not canvas.
  play: async () => {
    const btn = await within(document.body).findByRole('button', { name: 'Continue' });
    await expect(btn.className).toMatch(/w-full/);
  },
};

/**
 * a11y: the dialog is named by its header title (aria-labelledby resolves to
 * the visible heading), and opening moves focus into the dialog so keyboard
 * users start inside it, not on the page behind.
 */
export const AccessibleNameAndInitialFocus: Story = {
  tags: ['!dev'],
  render: () => (
    <Modal open onClose={() => {}}>
      <Modal.Header title="Delete workspace" />
      <Modal.Body>This cannot be undone.</Modal.Body>
      <Modal.Footer>
        <Button>Cancel</Button>
        <Button intent="danger">Delete</Button>
      </Modal.Footer>
    </Modal>
  ),
  // Modal portals into `document.body` — scope queries to body, not canvas.
  play: async () => {
    const scope = within(document.body);
    const dialog = await scope.findByRole('dialog');
    // Named by the header title, not left anonymous.
    const labelId = dialog.getAttribute('aria-labelledby');
    await expect(labelId).toBeTruthy();
    const heading = document.getElementById(labelId ?? '');
    await expect(heading?.textContent).toBe('Delete workspace');
    // Focus moves inside the dialog on open, from an effect: wait for it.
    await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true));
  },
};

// Without a `Modal.Header` title, `aria-labelledby` pointed at an id that was never rendered (#151).
// Such a dialog is named by `ariaLabel`: it has no title to point at, and an unnamed dialog is
// an accessibility violation.
export const UntitledDialogHasNoDanglingLabel: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Modal open onClose={() => {}} ariaLabel="Notes">
      <Modal.Body>No heading here.</Modal.Body>
    </Modal>
  ),
  play: async () => {
    const dialog = await within(document.body).findByRole('dialog', { name: 'Notes' });
    await expect(dialog).not.toHaveAttribute('aria-labelledby');
  },
};

export const AlertIsAnAlertDialog: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <Modal.Alert open onClose={() => {}} intent="danger" title="Delete it?" />,
  play: async () => {
    await expect(
      await within(document.body).findByRole('alertdialog', { name: 'Delete it?' })
    ).toBeInTheDocument();
  },
};

// The close icon (gray-400) was under 3:1 against the dialog (#151).
export const CloseButtonContrastInEveryTheme: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Modal open onClose={() => {}}>
      <Modal.Header title="Delete workspace" onClose={() => {}} />
      <Modal.Body>This cannot be undone.</Modal.Body>
    </Modal>
  ),
  play: async () => {
    const close = await within(document.body).findByRole('button', { name: 'Close modal' });
    inEachTheme(() => expectGraphicContrast(close, 'color'));
  },
};

/** Escape closes the modal; once closed, Escape no longer reaches it. */
export const EscapeClosesOnce: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onClose: fn() },
  render: function Render(args) {
    const [open, setOpen] = useState(true);
    const close = () => {
      args.onClose();
      setOpen(false);
    };
    return (
      <Modal open={open} onClose={close}>
        <Modal.Body>Press Escape.</Modal.Body>
      </Modal>
    );
  },
  play: async ({ args }) => {
    const body = within(document.body);
    await body.findByRole('dialog');
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(body.queryByRole('dialog')).toBeNull());
    await userEvent.keyboard('{Escape}');
    await expect(args.onClose).toHaveBeenCalledTimes(1);
  },
};

const ACTIONS = [
  { value: 'rename', label: 'Rename' },
  { value: 'archive', label: 'Archive' },
];
const OWNERS = [
  { value: 'leslie', label: 'Leslie Alexander' },
  { value: 'michael', label: 'Michael Foster' },
];

/**
 * Escape closes the innermost overlay only: a menu or a listbox open in the modal closes,
 * and the modal stays until the next Escape.
 */
export const EscapeClosesTheInnermostOverlay: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onClose: fn() },
  render: function Render(args) {
    const [open, setOpen] = useState(true);
    const close = () => {
      args.onClose();
      setOpen(false);
    };
    return (
      <Modal open={open} onClose={close}>
        <Modal.Header title="Project settings" />
        <Modal.Body className="space-y-4">
          <Dropdown label="Actions" options={ACTIONS} />
          <Combobox label="Owner" options={OWNERS} />
        </Modal.Body>
      </Modal>
    );
  },
  play: async ({ args }) => {
    const body = within(document.body);
    const dialog = within(await body.findByRole('dialog', { name: 'Project settings' }));

    await userEvent.click(dialog.getByRole('button', { name: 'Actions' }));
    await body.findByRole('menu');
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(body.queryByRole('menu')).toBeNull());
    await expect(dialog.getByRole('button', { name: 'Actions' })).toHaveFocus();

    await userEvent.click(dialog.getByRole('combobox', { name: 'Owner' }));
    await body.findByRole('listbox');
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(body.queryByRole('listbox')).toBeNull());

    await expect(body.getByRole('dialog', { name: 'Project settings' })).toBeInTheDocument();
    await expect(args.onClose).not.toHaveBeenCalled();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(body.queryByRole('dialog')).toBeNull());
    await expect(args.onClose).toHaveBeenCalledTimes(1);
  },
};

/**
 * A listbox, a menu and a tooltip opened in the modal render inside it, so `aria-modal`
 * doesn't hide them from assistive technology, and are drawn at their trigger. A click
 * elsewhere in the modal closes a panel and leaves the modal open.
 */
export const PanelsRenderInsideTheModal: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onClose: fn() },
  render: (args) => (
    <Modal open onClose={args.onClose}>
      <Modal.Header title="Project settings" />
      <Modal.Body className="space-y-4">
        <Combobox label="Owner" options={OWNERS} />
        <p>The owner gets every alert.</p>
        <div className="flex gap-3">
          <Dropdown label="Actions" options={ACTIONS} />
          <Tooltip content="Visible to the whole team">
            <Button variant="secondary" size="sm">
              Visibility
            </Button>
          </Tooltip>
        </div>
      </Modal.Body>
    </Modal>
  ),
  play: async ({ args }) => {
    const body = within(document.body);
    const dialogElement = await body.findByRole('dialog', { name: 'Project settings' });
    const dialog = within(dialogElement);

    const input = dialog.getByRole('combobox', { name: 'Owner' });
    await userEvent.click(input);
    const listbox = await body.findByRole('listbox');
    await expect(dialogElement).toContainElement(listbox);
    // The listbox opens under the field: the input and its toggle button.
    expectBelow(listbox, input.parentElement!, { offset: 4, align: 'start' });
    await userEvent.click(dialog.getByText('The owner gets every alert.'));
    await waitFor(() => expect(body.queryByRole('listbox')).toBeNull());

    const trigger = dialog.getByRole('button', { name: 'Actions' });
    await userEvent.click(trigger);
    const menu = await body.findByRole('menu');
    await expect(dialogElement).toContainElement(menu);
    expectBelow(menu, trigger, { offset: 4, align: 'start' });
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(body.queryByRole('menu')).toBeNull());

    const visibility = dialog.getByRole('button', { name: 'Visibility' });
    await userEvent.hover(visibility);
    const tip = await body.findByRole('tooltip');
    await waitFor(() => expect(tip).toBeVisible());
    await expect(dialogElement).toContainElement(tip);
    // 10px above the wrapper around its trigger, centered on it.
    const a = visibility.parentElement!.getBoundingClientRect();
    const t = tip.getBoundingClientRect();
    await expect(t.bottom).toBeCloseTo(a.top - 10, 0);
    await expect((t.left + t.right) / 2).toBeCloseTo((a.left + a.right) / 2, 0);

    await expect(dialogElement).toBeInTheDocument();
    await expect(args.onClose).not.toHaveBeenCalled();
  },
};

/**
 * Shift+Tab from the first control of a popover open in the modal goes back to its trigger,
 * and only there: the modal's focus trap leaves alone a Tab the popover already handled.
 */
export const ShiftTabOutOfAPanelGoesBackToItsTrigger: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Modal open onClose={() => {}}>
      <Modal.Header title="Sharing" />
      <Modal.Body>
        <Popover>
          <Popover.Trigger className="rounded-lg border px-3 py-2 text-sm">Share</Popover.Trigger>
          <Popover.Content aria-label="Share options">
            <button type="button">Copy link</button>
            <button type="button">Send by email</button>
          </Popover.Content>
        </Popover>
      </Modal.Body>
    </Modal>
  ),
  play: async () => {
    const body = within(document.body);
    // The trigger is the modal's first control, so the trap would wrap Shift+Tab from it.
    const trigger = await body.findByRole('button', { name: 'Share' });
    await userEvent.click(trigger);
    const panel = within(await body.findByRole('dialog', { name: 'Share options' }));
    await waitFor(() => expect(panel.getByRole('button', { name: 'Copy link' })).toHaveFocus());

    const focused: EventTarget[] = [];
    const record = (e: FocusEvent) => focused.push(e.target!);
    document.addEventListener('focusin', record);
    try {
      await userEvent.tab({ shift: true });
      await waitFor(() => expect(body.queryByRole('dialog', { name: 'Share options' })).toBeNull());
      await expect(trigger).toHaveFocus();
      await expect(focused).toEqual([trigger]);
    } finally {
      document.removeEventListener('focusin', record);
    }
  },
};

// A trigger, a button after it and a modal with three controls, so the tests
// can tell the dialog from the page and see where focus goes back to.
const OpenFromButton = () => {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <Wrap>
      <Button onClick={() => setOpen(true)}>Open modal</Button>
      <Button variant="secondary">After</Button>
      <Modal open={open} onClose={close}>
        <Modal.Header title="Delete workspace" onClose={close} />
        <Modal.Body>This cannot be undone.</Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={close}>
            Cancel
          </Button>
          <Button intent="danger" onClick={close}>
            Delete
          </Button>
        </Modal.Footer>
      </Modal>
    </Wrap>
  );
};

/** Tab and Shift+Tab cycle through the modal's controls and never reach the page behind it. */
export const TabStaysInsideTheModal: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <OpenFromButton />,
  play: async ({ canvas }) => {
    const body = within(document.body);
    canvas.getByRole('button', { name: 'Open modal' }).focus();
    await userEvent.keyboard('{Enter}');
    const dialog = within(await body.findByRole('dialog', { name: 'Delete workspace' }));

    await waitFor(() => expect(dialog.getByRole('button', { name: 'Close modal' })).toHaveFocus());
    for (const name of ['Cancel', 'Delete', 'Close modal']) {
      await userEvent.tab();
      await expect(dialog.getByRole('button', { name })).toHaveFocus();
    }
    // Backwards from the first control, it wraps to the last.
    await userEvent.tab({ shift: true });
    await expect(dialog.getByRole('button', { name: 'Delete' })).toHaveFocus();
    await expect(canvas.getByRole('button', { name: 'After' })).not.toHaveFocus();
  },
};

/**
 * A radio group is one Tab stop, its checked radio: last in the modal, Tab from it wraps to the first
 * control, even when the checked radio is not the group's last radio.
 */
export const TabWrapsFromARadioGroupChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Wrap>
      <Button variant="secondary">After</Button>
      <Modal open onClose={() => {}} ariaLabel="Power">
        <Modal.Body className="space-y-4">
          <Button size="sm">Apply</Button>
          <RadioGroup
            legend="State"
            defaultValue="on"
            options={[
              { value: 'on', label: 'On' },
              { value: 'off', label: 'Off' },
              { value: 'cycle', label: 'Cycle' },
            ]}
          />
        </Modal.Body>
      </Modal>
    </Wrap>
  ),
  play: async () => {
    const dialog = within(await within(document.body).findByRole('dialog', { name: 'Power' }));
    const apply = dialog.getByRole('button', { name: 'Apply' });
    const on = dialog.getByRole('radio', { name: 'On' });

    on.focus();
    await userEvent.tab();
    await expect(apply).toHaveFocus();

    await userEvent.tab({ shift: true });
    await expect(on).toHaveFocus();
  },
};

/** However the modal closes, focus goes back to the button that opened it. */
export const FocusReturnsToTheTrigger: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <OpenFromButton />,
  play: async ({ canvas }) => {
    const body = within(document.body);
    const trigger = canvas.getByRole('button', { name: 'Open modal' });
    const closers = [
      () => userEvent.keyboard('{Escape}'),
      () => userEvent.click(body.getByRole('button', { name: 'Close modal' })),
      () => userEvent.click(body.getByRole('button', { name: 'Cancel' })),
      // The backdrop is the dialog's first child.
      () => userEvent.click(body.getByRole('dialog').firstElementChild as HTMLElement),
    ];
    for (const close of closers) {
      trigger.focus();
      await userEvent.keyboard('{Enter}');
      await body.findByRole('dialog');
      await close();
      await waitFor(() => expect(body.queryByRole('dialog')).toBeNull());
      await waitFor(() => expect(trigger).toHaveFocus());
    }
  },
};

/** A danger alert confirms with the red button, `variant="primary" intent="danger"`. */
export const AlertDangerConfirmIsRed: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Modal.Alert
      open
      onClose={() => {}}
      intent="danger"
      title="Delete it?"
      labels={{ confirm: 'Delete' }}
      cancelLabel="Keep"
    />
  ),
  play: async () => {
    const scope = within(document.body);
    const confirm = await scope.findByRole('button', { name: 'Delete' });
    await expect(confirm).toHaveClass('bg-red-600', 'text-white');
    await expect(confirm).not.toHaveClass('bg-brand-500');
    // The cancel button is the plain secondary one.
    await expect(await scope.findByRole('button', { name: 'Keep' })).toHaveClass('bg-white');
  },
};

/** The other intents keep the accent on the confirm button, in both layouts. */
export const AlertOtherIntentsConfirmWithTheAccent: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Modal.Alert
      open
      onClose={() => {}}
      layout="horizontal"
      intent="warning"
      title="Careful"
      labels={{ confirm: 'Continue' }}
    />
  ),
  play: async () => {
    const confirm = await within(document.body).findByRole('button', { name: 'Continue' });
    await expect(confirm).toHaveClass('bg-brand-500', 'text-white');
    await expect(confirm).not.toHaveClass('bg-red-600');
  },
};

/** The title starts the header and its close button ends it; the footer buttons end the dialog. */
export const HeaderAndFooterFollowTheDirection: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Modal open onClose={() => {}} ariaLabel="Delete">
      <Modal.Header
        title="Delete (3 of 5)."
        description="Cannot be undone (1-5)."
        onClose={() => {}}
      />
      <Modal.Body>Body</Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" size="sm">
          Cancel
        </Button>
        <Button intent="danger" size="sm">
          Delete
        </Button>
      </Modal.Footer>
    </Modal>
  ),
  play: async () => {
    const dialog = await within(document.body).findByRole('dialog');
    for (const dir of ['ltr', 'rtl'] as const) {
      await inDirection(dir, () => {
        const close = within(dialog).getByRole('button', { name: 'Close modal' });
        const title = within(dialog).getByText('Delete (3 of 5).').closest('h2')!;
        expect(endOffset(close, dialog)).toBeLessThan(startOffset(close, dialog));
        expect(startOffset(title, dialog)).toBeLessThan(startOffset(close, dialog));
        expectReadsLeftToRight(title);
        expectReadsLeftToRight(within(dialog).getByText('Cannot be undone (1-5).').closest('p')!);
        // The footer pushes its buttons to the end of the line, the primary one last.
        const cancel = within(dialog).getByRole('button', { name: 'Cancel' });
        const confirm = within(dialog).getByRole('button', { name: 'Delete' });
        expect(endOffset(confirm, dialog)).toBeLessThan(startOffset(confirm, dialog));
        expect(startOffset(cancel, dialog)).toBeLessThan(startOffset(confirm, dialog));
      });
    }
  },
};

/**
 * On a phone the horizontal alert stacks: its icon, title and message keep the side padding of the
 * buttons under them, and the icon keeps clear of the top.
 */
export const MobileHorizontalAlertHasPadding: Story = {
  tags: ['!dev', '!autodocs'],
  globals: mobileViewport,
  render: () => (
    <Modal.Alert
      open
      onClose={() => {}}
      layout="horizontal"
      intent="danger"
      title="Deactivate the account of everyone on the infrastructure team"
      message="Everyone on the team signs in again with the account of the group. This cannot be undone."
      labels={{ confirm: 'Deactivate' }}
      cancelLabel="Cancel"
    />
  ),
  play: async () => {
    const dialog = await within(document.body).findByRole('alertdialog');
    const text = within(dialog).getByRole('heading').parentElement!;
    const chip = dialog.querySelector('svg')!.parentElement!;
    const cancel = within(dialog).getByRole('button', { name: 'Cancel' });
    const surface = surfaceOf(dialog);
    for (const dir of ['ltr', 'rtl'] as const) {
      await inDirection(dir, () => {
        expect(startOffset(text, surface)).toBeCloseTo(startOffset(cancel, surface), 0);
        expect(endOffset(text, surface)).toBeCloseTo(endOffset(cancel, surface), 0);
        const top = chip.getBoundingClientRect().top - surface.getBoundingClientRect().top;
        expect(top).toBeGreaterThanOrEqual(16);
      });
    }
    await expectNoHorizontalOverflow();
  },
};

/** The horizontal alert starts with its icon and text, left aligned to the start, and ends with its buttons. */
export const HorizontalAlertFollowsTheDirection: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Modal.Alert
      open
      onClose={() => {}}
      layout="horizontal"
      intent="danger"
      title="Deactivate (3 of 5)."
      message="Cannot be undone."
      labels={{ confirm: 'Go' }}
      cancelLabel="No"
    />
  ),
  play: async () => {
    const dialog = await within(document.body).findByRole('alertdialog');
    for (const dir of ['ltr', 'rtl'] as const) {
      await inDirection(dir, () => {
        const title = within(dialog).getByText('Deactivate (3 of 5).').closest('h2')!;
        const icon = dialog.querySelector('svg')!;
        expect(startOffset(icon, dialog)).toBeLessThan(startOffset(title, dialog));
        expect(getComputedStyle(title.parentElement!).textAlign).toBe('start');
        // The gap between the icon chip and the text is on the chip's end side.
        const chip = icon.parentElement!;
        expect(
          startOffset(title, dialog) -
            (startOffset(chip, dialog) + chip.getBoundingClientRect().width)
        ).toBeCloseTo(16, 0);
        expectReadsLeftToRight(title);
        const go = within(dialog).getByRole('button', { name: 'Go' });
        expect(endOffset(go, dialog)).toBeLessThan(startOffset(go, dialog));
      });
    }
  },
};

// ── Motion ───────────────────────────────────────────────────────────────────

const scrimOf = (dialog: HTMLElement) =>
  dialog.querySelector<HTMLElement>('[data-slot="backdrop"]')!;
// The surface is the scrim's sibling.
const surfaceOf = (dialog: HTMLElement) => dialog.lastElementChild as HTMLElement;

/**
 * The dialog opening and closing at its real speed: the scrim fades and the surface fades and
 * scales up from 95% in 200 ms, then fades out and shrinks back in 120 ms. Press Escape or Cancel
 * to see it leave.
 */
export const OpensAndLeavesWithMotion: Story = {
  parameters: { settleMotion: false },
  render: () => <OpenFromButton />,
};

/** Open, the surface is opaque at its full size and the scrim is up. */
export const OpenIsAtRest: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <OpenFromButton />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Open modal' }));
    const dialog = await within(document.body).findByRole('dialog');
    await expect(getComputedStyle(surfaceOf(dialog)).opacity).toBe('1');
    await expect(getComputedStyle(surfaceOf(dialog)).scale).toBe('none');
    await expect(getComputedStyle(scrimOf(dialog)).opacity).toBe('1');
    await expect(dialog).not.toHaveAttribute('inert');
  },
};

/** Closing with nothing to animate (0 s, as in these tests): the dialog is gone in the same render. */
export const ClosingAtZeroSecondsUnmountsAtOnce: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <OpenFromButton />,
  play: async ({ canvas }) => {
    const body = within(document.body);
    await userEvent.click(canvas.getByRole('button', { name: 'Open modal' }));
    await body.findByRole('dialog');
    await userEvent.keyboard('{Escape}');
    await expect(body.queryByRole('dialog')).toBeNull();
    await expect(canvas.getByRole('button', { name: 'Open modal' })).toHaveFocus();
  },
};

/**
 * At its real speed, a closed dialog is already out of the way while it fades: focus is back on
 * its trigger, it is `inert` and takes no pointer events, and the page under the fading scrim
 * answers a click. It is gone once the fade has played.
 */
export const LeavingDialogIsInertAndFocusIsBack: Story = {
  tags: ['!dev', '!autodocs'],
  parameters: { settleMotion: false },
  render: () => <OpenFromButton />,
  play: async ({ canvas }) => {
    const body = within(document.body);
    const trigger = canvas.getByRole('button', { name: 'Open modal' });
    await userEvent.click(trigger);
    const dialog = await body.findByRole('dialog');
    await waitFor(() => expect(getComputedStyle(surfaceOf(dialog)).opacity).toBe('1'));

    await userEvent.keyboard('{Escape}');
    // Still on screen, fading...
    await expect(dialog).toBeInTheDocument();
    await expect(isFading(dialog)).toBe(true);
    // ...and already out of the way.
    await expect(dialog).toHaveAttribute('inert');
    await expect(getComputedStyle(dialog).pointerEvents).toBe('none');
    await expect(trigger).toHaveFocus();
    await userEvent.click(canvas.getByRole('button', { name: 'After' }));
    await expect(canvas.getByRole('button', { name: 'After' })).toHaveFocus();

    await waitFor(() => expect(body.queryByRole('dialog')).toBeNull());
  },
};

/** Opening it again while it leaves brings the same dialog back, not a second one. */
export const ReopeningWhileItLeavesKeepsTheDialog: Story = {
  tags: ['!dev', '!autodocs'],
  parameters: { settleMotion: false },
  render: () => <OpenFromButton />,
  play: async ({ canvas }) => {
    const body = within(document.body);
    const trigger = canvas.getByRole('button', { name: 'Open modal' });
    await userEvent.click(trigger);
    const dialog = await body.findByRole('dialog');
    await waitFor(() => expect(getComputedStyle(surfaceOf(dialog)).opacity).toBe('1'));
    await userEvent.keyboard('{Escape}');
    await expect(isFading(dialog)).toBe(true);
    await userEvent.click(trigger);
    await expect(body.getAllByRole('dialog')).toHaveLength(1);
    await expect(body.getByRole('dialog')).toBe(dialog);
    await expect(dialog).not.toHaveAttribute('inert');
    await waitFor(() => expect(getComputedStyle(surfaceOf(dialog)).opacity).toBe('1'));
  },
};

const PanelInDialog = ({ onClose }: { onClose: () => void }) => {
  const [open, setOpen] = useState(true);
  return (
    <Modal
      open={open}
      onClose={() => {
        onClose();
        setOpen(false);
      }}
    >
      <Modal.Header title="Project settings" />
      <Modal.Body>
        <Dropdown label="Actions" options={ACTIONS} />
      </Modal.Body>
    </Modal>
  );
};

/**
 * A panel closed in a dialog is out of the Escape stack as soon as it closes, while it is still
 * fading: the next Escape, pressed at once, closes the dialog and is not lost on the panel.
 */
export const EscapeGoesToTheDialogWhileThePanelLeaves: Story = {
  tags: ['!dev', '!autodocs'],
  parameters: { settleMotion: false },
  args: { onClose: fn() },
  render: (args) => <PanelInDialog onClose={args.onClose} />,
  play: async ({ args }) => {
    const body = within(document.body);
    const dialog = within(await body.findByRole('dialog', { name: 'Project settings' }));
    await userEvent.click(dialog.getByRole('button', { name: 'Actions' }));
    // Let the menu finish coming in: one closed before it moved has no exit to play.
    const menu = await body.findByRole('menu');
    await waitFor(() => expect(getComputedStyle(menu).opacity).toBe('1'));
    await userEvent.keyboard('{Escape}');
    // The menu is leaving...
    await expect(menu).toHaveAttribute('inert');
    await expect(isFading(menu)).toBe(true);
    await expect(args.onClose).not.toHaveBeenCalled();
    // ...and the next Escape belongs to the dialog.
    await userEvent.keyboard('{Escape}');
    await expect(args.onClose).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(body.queryByRole('dialog')).toBeNull());
  },
};

/** The `backdrop` prop picks the scrim of the dialog and of the alert: colour, and blur or none. */
export const BackdropPropPicksTheScrim: Story = {
  tags: ['!dev', '!autodocs'],
  render: function Render() {
    const [variant, setVariant] = useState<BackdropVariant>('dim');
    return (
      <Wrap>
        {(['dim', 'blur', 'blur-dark'] as const).map((v) => (
          <Button key={v} onClick={() => setVariant(v)}>
            {v}
          </Button>
        ))}
        <Modal open onClose={() => {}} backdrop={variant}>
          <Modal.Header title="Scrim" />
        </Modal>
      </Wrap>
    );
  },
  play: async ({ canvas }) => {
    const body = within(document.body);
    const dialog = await body.findByRole('dialog', { name: 'Scrim' });
    // The default is dim: the colour alone.
    await expect(scrimLook(scrimOf(dialog))).toEqual({
      colour: themeColor('--color-scrim-dim'),
      filter: 'none',
    });
    await userEvent.click(canvas.getByRole('button', { name: 'blur' }));
    await expect(scrimLook(scrimOf(dialog))).toEqual({
      colour: themeColor('--color-scrim-blur'),
      filter: 'blur(8px)',
    });
    await userEvent.click(canvas.getByRole('button', { name: 'blur-dark' }));
    await expect(scrimLook(scrimOf(dialog))).toEqual({
      colour: themeColor('--color-scrim-blur-dark'),
      filter: 'blur(8px)',
    });
  },
};

/** The alert shares the scrim: dim by default, and `backdrop` on `Modal.Alert` changes it. */
export const AlertTakesTheBackdropProp: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <Modal.Alert open onClose={() => {}} title="Heads up" backdrop="blur-dark" />,
  play: async () => {
    const dialog = await within(document.body).findByRole('alertdialog');
    await expect(scrimLook(scrimOf(dialog))).toEqual({
      colour: themeColor('--color-scrim-blur-dark'),
      filter: 'blur(8px)',
    });
  },
};

/** The provider names the close button of `Modal.Header`, and the modal's own `labels` win over it. */
export const TranslatedByLabels: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <LabelsProvider labels={{ modal: { close: 'Fermer la fenêtre', confirm: 'Compris' } }}>
      <Modal open onClose={fn()}>
        <Modal.Header title="Serveur" onClose={fn()} />
        <Modal.Body>Contenu</Modal.Body>
      </Modal>
    </LabelsProvider>
  ),
  play: async () => {
    const dialog = await within(document.body).findByRole('dialog', { name: 'Serveur' });
    await expect(within(dialog).getByRole('button', { name: 'Fermer la fenêtre' })).toBeVisible();
  },
};

/** `Modal.Alert`'s primary button reads the provider, its own `labels` win, and `confirmLabel` over both. */
export const AlertTranslatedByLabels: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <LabelsProvider labels={{ modal: { close: 'Fermer la fenêtre', confirm: 'Compris' } }}>
      <Modal.Alert open onClose={fn()} title="Suppression" labels={{ confirm: 'Entendu' }} />
    </LabelsProvider>
  ),
  play: async () => {
    const dialog = await within(document.body).findByRole('alertdialog', { name: 'Suppression' });
    await expect(within(dialog).getByRole('button', { name: 'Entendu' })).toBeVisible();
    await expect(within(dialog).queryByRole('button', { name: 'Compris' })).toBeNull();
  },
};

/** The provider's `confirm` reaches an alert that gives no `labels` of its own. */
export const AlertReadsTheProvider: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <LabelsProvider labels={{ modal: { confirm: 'Compris' } }}>
      <Modal.Alert open onClose={fn()} title="Suppression" />
    </LabelsProvider>
  ),
  play: async () => {
    const dialog = await within(document.body).findByRole('alertdialog', { name: 'Suppression' });
    await expect(within(dialog).getByRole('button', { name: 'Compris' })).toBeVisible();
  },
};

// ── Focus in and out, Escape as it opens ─────────────────────────────────────

/**
 * `open` turns true from a timer, so the modal mounts outside any event: an Escape pressed the
 * moment its element is in the page already reaches it. This one cannot fail without the layout
 * effect: the Dialog sets state in its own layout effect (`setContainer`), and that synchronous
 * re-render flushes the passive effects, the layer's join included, before any observer runs. It
 * stays as a regression check; the Drawer's story, whose panel is there from the start, is the one
 * that fails first.
 */
export const EscapeAsItOpensChecks: Story = {
  tags: ['!dev', '!autodocs'],
  parameters: portalDocsParams.lg(),
  args: { onClose: fn() },
  render: function Render(args) {
    const [open, setOpen] = useState(false);
    useEffect(() => {
      const observer = new MutationObserver((records) => {
        const appeared = records.some((r) =>
          Array.from(r.addedNodes).some(
            (n) =>
              n instanceof Element &&
              (n.matches('[role="dialog"]') || n.querySelector('[role="dialog"]'))
          )
        );
        if (!appeared) return;
        observer.disconnect();
        document.dispatchEvent(
          new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })
        );
      });
      observer.observe(document.body, { childList: true, subtree: true });
      const timer = setTimeout(() => setOpen(true), 0);
      return () => {
        clearTimeout(timer);
        observer.disconnect();
      };
    }, []);
    return (
      <Modal open={open} onClose={() => args.onClose()} ariaLabel="Late">
        <Modal.Body>Escape comes at once.</Modal.Body>
      </Modal>
    );
  },
  play: async ({ args }) => {
    await waitFor(() => expect(args.onClose).toHaveBeenCalledWith());
  },
};

/** A field that took the focus with `autoFocus` keeps it: the trap does not move it to the first button. */
export const AutoFocusKeptChecks: Story = {
  tags: ['!dev', '!autodocs'],
  parameters: portalDocsParams.lg(),
  render: () => (
    <Modal open onClose={() => {}} ariaLabel="Search">
      <Modal.Header title="Search" onClose={() => {}} />
      <Modal.Body>
        <Input label="Query" autoFocus />
      </Modal.Body>
    </Modal>
  ),
  play: async () => {
    const dialog = await within(document.body).findByRole('dialog', { name: 'Search' });
    await waitFor(() =>
      expect(within(dialog).getByRole('textbox', { name: 'Query' })).toHaveFocus()
    );
  },
};

/** A menu item opens the modal and the menu closes: the focus goes back to the menu's trigger. */
export const OpenerGoneChecks: Story = {
  tags: ['!dev', '!autodocs'],
  parameters: portalDocsParams.lg(),
  render: function Render() {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Menu>
          <Menu.Trigger>Actions</Menu.Trigger>
          <Menu.Content aria-label="Actions">
            <Menu.Item onSelect={() => setOpen(true)}>Rename</Menu.Item>
          </Menu.Content>
        </Menu>
        <Modal open={open} onClose={() => setOpen(false)} ariaLabel="Rename">
          <Modal.Body>Press Escape.</Modal.Body>
        </Modal>
      </>
    );
  },
  play: async ({ canvasElement }) => {
    const body = within(document.body);
    const trigger = within(canvasElement).getByRole('button', { name: 'Actions' });
    await userEvent.click(trigger);
    await userEvent.click(await body.findByRole('menuitem', { name: 'Rename' }));
    await body.findByRole('dialog', { name: 'Rename' });
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(body.queryByRole('dialog')).toBeNull());
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};

/** `initialFocus` names the field that takes the focus, over the first focusable element. */
export const InitialFocusChecks: Story = {
  tags: ['!dev', '!autodocs'],
  parameters: portalDocsParams.lg(),
  render: function Render() {
    const second = useRef<HTMLInputElement>(null);
    return (
      <Modal open onClose={() => {}} initialFocus={second} ariaLabel="Rename">
        <Modal.Body className="space-y-3">
          <Input label="First name" />
          <Input label="Last name" ref={second} />
        </Modal.Body>
      </Modal>
    );
  },
  play: async () => {
    const dialog = await within(document.body).findByRole('dialog', { name: 'Rename' });
    await waitFor(() =>
      expect(within(dialog).getByRole('textbox', { name: 'Last name' })).toHaveFocus()
    );
  },
};

/** `returnFocus` gets the focus back on close, over the button that opened the modal. */
export const ReturnFocusChecks: Story = {
  tags: ['!dev', '!autodocs'],
  parameters: portalDocsParams.lg(),
  render: function Render() {
    const [open, setOpen] = useState(false);
    const fallback = useRef<HTMLButtonElement>(null);
    return (
      <>
        <Button onClick={() => setOpen(true)}>Open</Button>
        <Button ref={fallback} variant="secondary">
          Fallback
        </Button>
        <Modal open={open} onClose={() => setOpen(false)} returnFocus={fallback} ariaLabel="Note">
          <Modal.Body>Press Escape.</Modal.Body>
        </Modal>
      </>
    );
  },
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Open' }));
    await within(document.body).findByRole('dialog', { name: 'Note' });
    await userEvent.keyboard('{Escape}');
    await waitFor(() =>
      expect(within(canvasElement).getByRole('button', { name: 'Fallback' })).toHaveFocus()
    );
  },
};

/** `Modal.Alert` takes `returnFocus` too: the focus goes there on close, over its opener. */
export const AlertReturnFocusChecks: Story = {
  tags: ['!dev', '!autodocs'],
  parameters: portalDocsParams.lg(),
  render: function Render() {
    const [open, setOpen] = useState(false);
    const claim = useRef<HTMLButtonElement>(null);
    return (
      <>
        <Button onClick={() => setOpen(true)}>Take over</Button>
        <Button ref={claim} variant="secondary">
          Claimed by alice
        </Button>
        <Modal.Alert
          open={open}
          onClose={() => setOpen(false)}
          intent="warning"
          title="Take the claim over?"
          cancelLabel="Keep"
          returnFocus={claim}
        />
      </>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Take over' }));
    await within(document.body).findByRole('alertdialog', { name: 'Take the claim over?' });
    await userEvent.keyboard('{Escape}');
    await waitFor(() =>
      expect(canvas.getByRole('button', { name: 'Claimed by alice' })).toHaveFocus()
    );
  },
};

/** The description of `Modal.Header` is the dialog's accessible description. */
export const HeaderDescriptionDescribesTheDialogChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Modal open onClose={() => {}}>
      <Modal.Header title="Take over" description="Say why you take the claim over." />
      <Modal.Body>
        <Input label="Reason" />
      </Modal.Body>
    </Modal>
  ),
  play: async () => {
    const dialog = await within(document.body).findByRole('dialog', { name: 'Take over' });
    await expect(dialog).toHaveAccessibleDescription('Say why you take the claim over.');
  },
};

/** `ariaDescribedBy` names what describes the dialog, over the header's description. */
export const AriaDescribedByWinsChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Modal open onClose={() => {}} ariaDescribedBy="power-impact">
      <Modal.Header title="Power off" description="96 nodes" />
      <Modal.Body>
        <ul id="power-impact">
          <li>12 jobs stop.</li>
        </ul>
      </Modal.Body>
    </Modal>
  ),
  play: async () => {
    const dialog = await within(document.body).findByRole('dialog', { name: 'Power off' });
    await expect(dialog).toHaveAccessibleDescription('12 jobs stop.');
  },
};

/** `Modal.Alert` is described by its message, and by nothing when it has none. */
export const AlertDescriptionChecks: Story = {
  tags: ['!dev', '!autodocs'],
  parameters: portalDocsParams.lg(),
  render: () => (
    <>
      <Modal.Alert open onClose={() => {}} title="Delete it?" message="The file will be deleted." />
      <Modal.Alert open onClose={() => {}} title="Done" layout="horizontal" message="All saved." />
      <Modal.Alert open onClose={() => {}} title="Nothing to add" />
    </>
  ),
  play: async () => {
    const body = within(document.body);
    const describedBy = (dialog: HTMLElement) =>
      document.getElementById(dialog.getAttribute('aria-describedby') ?? '');
    const centered = await body.findByRole('alertdialog', { name: 'Delete it?' });
    await expect(describedBy(centered)).toHaveTextContent('The file will be deleted.');
    const horizontal = body.getByRole('alertdialog', { name: 'Done' });
    await expect(describedBy(horizontal)).toHaveTextContent('All saved.');
    await expect(body.getByRole('alertdialog', { name: 'Nothing to add' })).not.toHaveAttribute(
      'aria-describedby'
    );
  },
};

/** A field with `autoFocus` takes the focus before the trap's effect: the opener is still the button. */
export const AutoFocusReturnsFocusChecks: Story = {
  tags: ['!dev', '!autodocs'],
  parameters: portalDocsParams.lg(),
  render: function Render() {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button onClick={() => setOpen(true)}>Open</Button>
        <Modal open={open} onClose={() => setOpen(false)} ariaLabel="Reason">
          <Modal.Body>
            <Input label="Reason" autoFocus />
          </Modal.Body>
        </Modal>
      </>
    );
  },
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole('button', { name: 'Open' });
    await userEvent.click(button);
    const dialog = await within(document.body).findByRole('dialog', { name: 'Reason' });
    await waitFor(() =>
      expect(within(dialog).getByRole('textbox', { name: 'Reason' })).toHaveFocus()
    );
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(within(document.body).queryByRole('dialog')).toBeNull());
    await waitFor(() => expect(button).toHaveFocus());
  },
};

/** `initialFocus` changes in the render that opens the modal: the focus goes to the new target. */
export const InitialFocusChangesAsItOpensChecks: Story = {
  tags: ['!dev', '!autodocs'],
  parameters: portalDocsParams.lg(),
  render: function Render() {
    const [editing, setEditing] = useState<'name' | 'desc' | null>(null);
    const nameRef = useRef<HTMLInputElement>(null);
    const descRef = useRef<HTMLInputElement>(null);
    return (
      <>
        <Button onClick={() => setEditing('desc')}>Edit description</Button>
        <Modal
          open={editing !== null}
          onClose={() => setEditing(null)}
          initialFocus={editing === 'desc' ? descRef : nameRef}
          ariaLabel="Edit"
        >
          <Modal.Body className="space-y-3">
            <Input label="Name" ref={nameRef} />
            <Input label="Description" ref={descRef} />
          </Modal.Body>
        </Modal>
      </>
    );
  },
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Edit description' }));
    const dialog = await within(document.body).findByRole('dialog', { name: 'Edit' });
    await waitFor(() =>
      expect(within(dialog).getByRole('textbox', { name: 'Description' })).toHaveFocus()
    );
  },
};

/** An `initialFocus` target that takes no focus (a disabled button): the focus still goes into the dialog. */
export const InitialFocusRefusedChecks: Story = {
  tags: ['!dev', '!autodocs'],
  parameters: portalDocsParams.lg(),
  render: function Render() {
    const [open, setOpen] = useState(false);
    const nope = useRef<HTMLButtonElement>(null);
    return (
      <>
        <Button onClick={() => setOpen(true)}>Open</Button>
        <Modal open={open} onClose={() => setOpen(false)} initialFocus={nope} ariaLabel="Refused">
          <Modal.Body className="space-y-3">
            <Button ref={nope} disabled>
              Nope
            </Button>
            <Input label="Field" />
          </Modal.Body>
        </Modal>
      </>
    );
  },
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Open' }));
    const dialog = await within(document.body).findByRole('dialog', { name: 'Refused' });
    await waitFor(() =>
      expect(within(dialog).getByRole('textbox', { name: 'Field' })).toHaveFocus()
    );
  },
};

/** A page rendered by a server with its dialog open: the page hydrates with no error, then the
 * dialog opens and takes the focus. */
export const OpenFromTheServerChecks: Story = {
  tags: ['!dev', '!autodocs'],
  parameters: portalDocsParams.lg(),
  render: () => <div data-testid="page" />,
  play: async ({ canvasElement }) => {
    const page = within(canvasElement).getByTestId('page');
    const app = (
      <Modal open onClose={() => undefined} ariaLabel="New host">
        <Modal.Body>
          <Input label="Name" />
        </Modal.Body>
      </Modal>
    );
    page.innerHTML = renderToString(app);
    const onRecoverableError = fn();
    const root = hydrateRoot(page, app, { onRecoverableError });
    try {
      const dialog = await within(document.body).findByRole('dialog', { name: 'New host' });
      await waitFor(() =>
        expect(within(dialog).getByRole('textbox', { name: 'Name' })).toHaveFocus()
      );
      expect(onRecoverableError).not.toHaveBeenCalled();
    } finally {
      root.unmount();
    }
  },
};
