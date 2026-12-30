import type { Meta, StoryObj } from '@storybook/react-vite';
import { useEffect, useRef, useState } from 'react';
import { expect, fireEvent, fn, userEvent, waitFor, within } from 'storybook/test';
import { SlidersHorizontal } from 'lucide-react';
import {
  expectBelow,
  expectGraphicContrast,
  expectNoHorizontalOverflow,
  inEachTheme,
  mobileViewport,
  endOffset,
  expectReadsLeftToRight,
  inDirection,
  portalDocsParams,
  startOffset,
} from '../storybook-helpers';
import { isFading, reduceMotion, scrimLook, themeColor, transitionMs } from '../storybook-motion';
import { Drawer } from './Drawer';
import type { DrawerProps } from './Drawer';
import { Button } from './Button';
import { Dropdown } from './Dropdown';
import { Popover } from './Popover';
import { Tooltip } from './Tooltip';
import { Combobox } from '../forms/Combobox';
import { Input } from '../forms/Input';
import { Select } from '../forms/Select';
import { Textarea } from '../forms/Textarea';
import { SectionCard } from '../templates/SectionCard';
import { LabelsProvider } from '../labels/LabelsProvider';

const meta = {
  title: 'Overlays/Drawer',
  component: Drawer,
  subcomponents: {
    'Drawer.Header': Drawer.Header,
    'Drawer.Body': Drawer.Body,
    'Drawer.Footer': Drawer.Footer,
  },
  // Drawer portals into `document.body` — force iframe rendering in autodocs
  // so the panel doesn't slide into the Storybook docs page itself.
  parameters: portalDocsParams.lg(),
  tags: ['autodocs'],
  args: { open: false, onClose: () => {}, children: null },
} satisfies Meta<typeof Drawer>;

export default meta;
type Story = StoryObj<typeof meta>;

const Wrap = ({ children }: { children: React.ReactNode }) => (
  <div className="bg-[var(--color-bg-base)] p-6 text-[var(--color-text-base)]">{children}</div>
);

export const Sides: Story = {
  render: () => {
    const [side, setSide] = useState<'start' | 'end' | 'bottom' | null>(null);
    return (
      <Wrap>
        <SectionCard title="Drawer sides">
          <div className="flex gap-3">
            <Button variant="secondary" onClick={() => setSide('start')}>
              Open at start
            </Button>
            <Button variant="secondary" onClick={() => setSide('end')}>
              Open at end
            </Button>
            <Button variant="secondary" onClick={() => setSide('bottom')}>
              Open bottom
            </Button>
          </div>
        </SectionCard>
        {/* One drawer per side: a drawer's side is fixed, so switching it while
            the panel slides would send it in or out by the wrong edge. */}
        {(['start', 'end', 'bottom'] as const).map((drawerSide) => (
          <Drawer
            key={drawerSide}
            open={side === drawerSide}
            onClose={() => setSide(null)}
            side={drawerSide}
          >
            <Drawer.Header
              title="Server details"
              icon={SlidersHorizontal}
              description="Inspect and configure"
              onClose={() => setSide(null)}
            />
            <Drawer.Body>
              <div className="space-y-4 text-sm text-gray-600 dark:text-gray-400">
                <p>This drawer slides in from the {drawerSide}.</p>
                <p>Use it for inspectors, filters, or supplementary forms.</p>
              </div>
            </Drawer.Body>
            <Drawer.Footer>
              <Button variant="secondary" size="sm" onClick={() => setSide(null)}>
                Cancel
              </Button>
              <Button size="sm" onClick={() => setSide(null)}>
                Apply
              </Button>
            </Drawer.Footer>
          </Drawer>
        ))}
      </Wrap>
    );
  },
};

/** Open on mount, as the panel looks once a trigger has opened it: header, scrolling body, pinned footer. */
export const Open: Story = {
  tags: ['!autodocs'],
  render: () => {
    const [open, setOpen] = useState(true);
    return (
      <Wrap>
        <SectionCard title="Closed it? Open it again">
          <Button variant="secondary" onClick={() => setOpen(true)}>
            Open drawer
          </Button>
        </SectionCard>
        <Drawer open={open} onClose={() => setOpen(false)}>
          <Drawer.Header
            title="Server details"
            icon={SlidersHorizontal}
            description="Inspect and configure"
            onClose={() => setOpen(false)}
          />
          <Drawer.Body>
            <div className="space-y-4 text-sm text-gray-600 dark:text-gray-400">
              <p>web-01 runs in Europe (West) and has been up for 41 days.</p>
              <p>Use a drawer for inspectors, filters or a supplementary form.</p>
            </div>
          </Drawer.Body>
          <Drawer.Footer>
            <Button variant="secondary" size="sm" onClick={() => setOpen(false)}>
              Close
            </Button>
          </Drawer.Footer>
        </Drawer>
      </Wrap>
    );
  },
};

export const OpenChecks: Story = {
  ...Open,
  tags: ['!dev', '!autodocs'],
  play: async () => {
    const dialog = await within(document.body).findByRole('dialog', { name: 'Server details' });
    await expect(dialog).toBeVisible();
  },
};

const REGIONS = [
  { value: 'eu-west', label: 'Europe (West)' },
  { value: 'us-east', label: 'US (East)' },
  { value: 'ap-south', label: 'Asia Pacific (South)' },
];

/**
 * A form in a drawer: the title with its close button, the fields in a body that scrolls while
 * the footer stays pinned, Cancel and the primary action together on the right (the primary
 * stays disabled until the form is valid) and the destructive action apart on the left.
 */
export const FormInDrawer: Story = {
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
          <Button variant="secondary" onClick={() => setOpen(true)}>
            Edit server
          </Button>
        </SectionCard>
        <Drawer open={open} onClose={close}>
          <Drawer.Header
            title="Edit server"
            description="Changes apply to the next deploy."
            onClose={close}
          />
          <form
            className="flex min-h-0 flex-1 flex-col"
            onSubmit={(event) => {
              event.preventDefault();
              close();
            }}
          >
            <Drawer.Body className="min-h-0 space-y-4">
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
              <Textarea label="Notes" rows={4} description="Visible to your team only." />
            </Drawer.Body>
            <Drawer.Footer className="justify-between">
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
            </Drawer.Footer>
          </form>
        </Drawer>
      </Wrap>
    );
  },
};

export const FormInDrawerChecks: Story = {
  ...FormInDrawer,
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

type SheetDemoProps = Pick<DrawerProps, 'handle' | 'swipeToClose'> & {
  /** Rows in the body: a few fit, many make `Drawer.Body` scroll. */
  rows?: number;
};

/** A bottom sheet open on mount, with a button to open it again once closed. */
const SheetDemo = ({ rows = 3, ...props }: SheetDemoProps) => {
  const [open, setOpen] = useState(true);
  const close = () => setOpen(false);
  return (
    <Wrap>
      <SectionCard title="Closed it? Open it again">
        <Button variant="secondary" onClick={() => setOpen(true)}>
          Open sheet
        </Button>
      </SectionCard>
      <Drawer {...props} side="bottom" open={open} onClose={close}>
        <Drawer.Header
          title="Server actions"
          description="web-01 · Europe (West)"
          onClose={close}
        />
        <Drawer.Body>
          <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
            {Array.from({ length: rows }, (_, i) => (
              <li key={i} className="flex items-center justify-between gap-3">
                <span>web-{String(i + 1).padStart(2, '0')}</span>
                <Button variant="secondary" size="sm">
                  Restart
                </Button>
              </li>
            ))}
          </ul>
        </Drawer.Body>
        <Drawer.Footer>
          <Button variant="secondary" size="sm" onClick={close}>
            Cancel
          </Button>
        </Drawer.Footer>
      </Drawer>
    </Wrap>
  );
};

/**
 * `side="bottom"`: a sheet as wide as the viewport and as tall as its content, rounded on top,
 * with a grab handle. The scrim stays visible above it, and a tap there closes it. The focus
 * trap, Escape and the header, body and footer are those of the other sides.
 */
export const BottomSheet: Story = {
  render: () => <SheetDemo />,
};

export const BottomSheetChecks: Story = {
  ...BottomSheet,
  tags: ['!dev', '!autodocs'],
  play: async () => {
    const sheet = await within(document.body).findByRole('dialog', { name: 'Server actions' });
    await expect(sheet).toBeVisible();
    // The handle is a visual cue: hidden from assistive technology, not a control.
    await expect(sheet.querySelector('[data-slot="handle"]')).toHaveAttribute(
      'aria-hidden',
      'true'
    );
  },
};

/** Past 85% of the viewport height the sheet stops growing and `Drawer.Body` scrolls; the header and the footer stay in place. */
export const BottomSheetScrolls: Story = {
  tags: ['!autodocs'],
  render: () => <SheetDemo rows={40} />,
};

export const BottomSheetScrollsChecks: Story = {
  ...BottomSheetScrolls,
  tags: ['!dev', '!autodocs'],
  play: async () => {
    const sheet = await within(document.body).findByRole('dialog', { name: 'Server actions' });
    await expect(sheet).toBeVisible();
  },
};

/** `handle={false}` removes the grab handle. */
export const BottomSheetWithoutHandle: Story = {
  tags: ['!autodocs'],
  render: () => <SheetDemo handle={false} />,
};

export const BottomSheetWithoutHandleChecks: Story = {
  ...BottomSheetWithoutHandle,
  tags: ['!dev', '!autodocs'],
  play: async () => {
    const sheet = await within(document.body).findByRole('dialog', { name: 'Server actions' });
    await expect(sheet.querySelector('[data-slot="handle"]')).toBeNull();
  },
};

/** At the `mobile` viewport the sheet spans the screen, stays under 85% of its height and does not widen the page. */
const bottomSheetOnMobile: Story = {
  tags: ['!autodocs'],
  globals: mobileViewport,
  render: () => <SheetDemo rows={40} swipeToClose />,
};

export const BottomSheetOnMobileChecks: Story = {
  ...bottomSheetOnMobile,
  tags: ['!dev', '!autodocs'],
  play: async () => {
    const sheet = await within(document.body).findByRole('dialog', { name: 'Server actions' });
    await waitFor(() => expect(window.innerWidth).toBeLessThanOrEqual(400));
    await waitFor(() => expect(sheet.getBoundingClientRect().bottom).toBe(window.innerHeight));
    const box = sheet.getBoundingClientRect();
    await expect(box.left).toBe(0);
    await expect(box.width).toBe(document.documentElement.clientWidth);
    await expect(box.height).toBeLessThanOrEqual(window.innerHeight * 0.85 + 1);
    expectNoHorizontalOverflow(sheet);
  },
};

// At the `mobile` viewport a `md` (384px) or `lg` (448px) side drawer is wider than the screen as
// asked: it stops short of the far edge, the page does not widen and the close-outside button
// stays on screen.
const fitsAPhone = (size: 'md' | 'lg', side: 'start' | 'end'): Story => ({
  tags: ['!dev', '!autodocs'],
  globals: mobileViewport,
  render: () => (
    <Drawer open onClose={() => {}} side={side} size={size} closeOutside ariaLabel="Filters">
      <p className="p-6">A {size} drawer on a phone.</p>
    </Drawer>
  ),
  play: async () => {
    const panel = await within(document.body).findByRole('dialog', { name: 'Filters' });
    await waitFor(() => expect(window.innerWidth).toBeLessThanOrEqual(400));
    const width = document.documentElement.clientWidth;
    const close = within(panel)
      .getByRole('button', { name: 'Close drawer' })
      .getBoundingClientRect();
    await expect(panel.getBoundingClientRect().width).toBeLessThan(width);
    await expect(close.left).toBeGreaterThanOrEqual(0);
    await expect(close.right).toBeLessThanOrEqual(width);
    expectNoHorizontalOverflow();
  },
});

/**
 * `width` takes a Tailwind width class for a panel past `lg` (28rem), here the 45rem of an issue
 * panel. It replaces the width of `size`, and the screen still caps it.
 */
export const Width: Story = {
  render: () => {
    const [open, setOpen] = useState(false);
    return (
      <Wrap>
        <SectionCard title="A wider panel">
          <Button variant="secondary" onClick={() => setOpen(true)}>
            Open the issue
          </Button>
        </SectionCard>
        <Drawer open={open} onClose={() => setOpen(false)} width="w-[45rem]">
          <Drawer.Header title="c042: GPU 2 at 86 °C" onClose={() => setOpen(false)} />
          <Drawer.Body>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              The panel is 45rem wide, past the 28rem of the `lg` size.
            </p>
          </Drawer.Body>
        </Drawer>
      </Wrap>
    );
  },
};

export const WidthChecks: Story = {
  ...Width,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Open the issue' }));
    const panel = await within(document.body).findByRole('dialog', {
      name: 'c042: GPU 2 at 86 °C',
    });
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    await expect(panel.getBoundingClientRect().width).toBe(
      Math.min(45 * rem, document.documentElement.clientWidth)
    );
  },
};

/** On a phone the screen caps `width` too: the panel stops at the far edge. */
export const WidthFitsAPhone: Story = {
  tags: ['!dev', '!autodocs'],
  globals: mobileViewport,
  render: () => (
    <Drawer open onClose={() => {}} width="w-[45rem]" ariaLabel="Issue">
      <p className="p-6">A 45rem drawer on a phone.</p>
    </Drawer>
  ),
  play: async () => {
    const panel = await within(document.body).findByRole('dialog', { name: 'Issue' });
    await waitFor(() => expect(window.innerWidth).toBeLessThanOrEqual(400));
    await expect(panel.getBoundingClientRect().width).toBe(document.documentElement.clientWidth);
    expectNoHorizontalOverflow();
  },
};

export const MediumDrawerFitsAPhone: Story = {
  ...fitsAPhone('md', 'end'),
  tags: ['!dev', '!autodocs'],
};
export const LargeDrawerFitsAPhone: Story = {
  ...fitsAPhone('lg', 'start'),
  tags: ['!dev', '!autodocs'],
};

const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve));

/** The start drawer enters and leaves by the edge the text starts at, never the other one. */
export const StartDrawerStaysAtTheStart: Story = {
  tags: ['!dev', '!autodocs'],
  // The story watches the slide itself: keep it in the story tests.
  parameters: { settleMotion: false },
  render: Sides.render,
  play: async ({ canvas, canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole('button', { name: 'Open at start' }));
    const panel = body
      .getByText('This drawer slides in from the start.')
      .closest('[role="dialog"]')!;
    // How far the panel sits from the page's start edge: the left one in ltr, the right in rtl.
    const start = () => startOffset(panel, document.documentElement);

    // A frame into the slide, the panel is still coming in from off-screen at the start.
    await nextFrame();
    await expect(start()).toBeLessThan(0);
    await waitFor(() => expect(start()).toBe(0));

    await userEvent.click(within(panel as HTMLElement).getByRole('button', { name: 'Cancel' }));
    await nextFrame();
    await expect(start()).toBeLessThanOrEqual(0);
    await waitFor(() => expect(start()).toBe(-panel.getBoundingClientRect().width));
  },
};

// TUI Plus pattern "With close button on outside" — the X sits on the backdrop
// adjacent to the panel edge instead of inside the header.
export const CloseOutsideOverlay: Story = {
  render: () => {
    const [open, setOpen] = useState(true);
    return (
      <Wrap>
        <SectionCard title="Close on the outside">
          <Button variant="secondary" onClick={() => setOpen(true)}>
            Open drawer
          </Button>
        </SectionCard>
        <Drawer open={open} onClose={() => setOpen(false)} closeOutside>
          <Drawer.Header title="Panel title" />
          <Drawer.Body>
            <div className="h-full rounded-md border-2 border-dashed border-gray-200 dark:border-gray-700" />
          </Drawer.Body>
        </Drawer>
      </Wrap>
    );
  },
};

// TUI Plus pattern "Empty" — slide-over with no backdrop; the page stays
// interactive behind the panel.
export const EmptySlideOverNoBackdrop: Story = {
  render: () => {
    const [open, setOpen] = useState(true);
    return (
      <Wrap>
        <SectionCard title="Slide-over without backdrop">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            The page behind stays interactive — the drawer floats over without dimming.
          </p>
          <Button className="mt-3" variant="secondary" onClick={() => setOpen(true)}>
            Open drawer
          </Button>
        </SectionCard>
        <Drawer open={open} onClose={() => setOpen(false)} withBackdrop={false}>
          <Drawer.Header title="Panel title" onClose={() => setOpen(false)} />
          <Drawer.Body>
            <div className="h-full rounded-md border-2 border-dashed border-gray-200 dark:border-gray-700" />
          </Drawer.Body>
        </Drawer>
      </Wrap>
    );
  },
};

// ── Interaction tests ────────────────────────────────────────────────────────

export const CloseOutsideRendersBackdropButton: Story = {
  tags: ['!dev'],
  render: () => (
    <Drawer open onClose={() => {}} closeOutside>
      <Drawer.Header title="Panel" />
    </Drawer>
  ),
  // Drawer portals into `document.body` — query there, not in `canvasElement`.
  play: async () => {
    const btn = document.body.querySelector('button[aria-label="Close drawer"]');
    await expect(btn).not.toBeNull();
  },
};

export const NoBackdropOmitsOverlay: Story = {
  tags: ['!dev'],
  render: () => (
    <Drawer open onClose={() => {}} withBackdrop={false}>
      <Drawer.Header title="Panel" />
    </Drawer>
  ),
  // Drawer portals into `document.body` — query there, not in `canvasElement`.
  // With `withBackdrop={false}`, the scrim (`data-slot="backdrop"`) must NOT be rendered.
  // `previousElementSibling` would match Storybook's own canvas wrapper, which shares
  // document.body, so look for the scrim itself.
  play: async () => {
    const drawer = document.body.querySelector('[role="dialog"]');
    await expect(drawer).not.toBeNull();
    // Without a backdrop the page stays interactive: the drawer is not modal.
    await expect(drawer).not.toHaveAttribute('aria-modal');
    const backdrop = document.body.querySelector('[data-slot="backdrop"]');
    await expect(backdrop).toBeNull();
  },
};

const inDialog = (el: Element | null) => !!el?.closest('[role="dialog"]');

/**
 * Without a backdrop the drawer is not modal: the page beside it stays in the Tab order. The focus
 * still moves in as it opens, but Tab and Shift+Tab leave it at either end instead of wrapping.
 */
export const NoBackdropKeepsThePageInTheTabOrder: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Wrap>
      <Button variant="secondary">Page button</Button>
      <Drawer open onClose={() => {}} withBackdrop={false}>
        <Drawer.Header title="Issue" onClose={() => {}} />
        <Drawer.Footer>
          <Button size="sm">Take it</Button>
        </Drawer.Footer>
      </Drawer>
    </Wrap>
  ),
  play: async ({ canvasElement }) => {
    const dialog = within(await within(document.body).findByRole('dialog', { name: 'Issue' }));
    const close = dialog.getByRole('button', { name: 'Close drawer' });
    await waitFor(() => expect(close).toHaveFocus());

    // Shift+Tab from its first control goes back to the page.
    await userEvent.tab({ shift: true });
    await expect(within(canvasElement).getByRole('button', { name: 'Page button' })).toHaveFocus();

    // Tab from its last control leaves it too.
    dialog.getByRole('button', { name: 'Take it' }).focus();
    await userEvent.tab();
    await expect(inDialog(document.activeElement)).toBe(false);
  },
};

/**
 * A closed drawer stays out of the tab order, and closing it hands focus back
 * to the button that opened it.
 */
export const ClosedDrawerIsNotFocusable: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => {
    const [open, setOpen] = useState(false);
    return (
      <Wrap>
        <Button onClick={() => setOpen(true)}>Open drawer</Button>
        <Button variant="secondary">After</Button>
        <Drawer open={open} onClose={() => setOpen(false)}>
          <Drawer.Header title="Panel" onClose={() => setOpen(false)} />
          <Drawer.Footer>
            <Button size="sm" onClick={() => setOpen(false)}>
              Cancel
            </Button>
          </Drawer.Footer>
        </Drawer>
      </Wrap>
    );
  },
  play: async ({ canvas }) => {
    const after = canvas.getByRole('button', { name: 'After' });
    after.focus();
    await userEvent.tab();
    await expect(inDialog(document.activeElement)).toBe(false);

    const trigger = canvas.getByRole('button', { name: 'Open drawer' });
    await userEvent.click(trigger);
    await waitFor(() => expect(inDialog(document.activeElement)).toBe(true));

    // Let the slide-in finish first: closing a panel that has not moved yet
    // runs no slide-out at all.
    const panel = within(document.body).getByRole('dialog');
    const transitionsEnd = () => Promise.all(panel.getAnimations().map((a) => a.finished));
    await transitionsEnd();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(document.activeElement).toBe(trigger));

    // Once the slide-out has run, the panel is still out of reach.
    await transitionsEnd();
    after.focus();
    await userEvent.tab();
    await expect(inDialog(document.activeElement)).toBe(false);
  },
};

/**
 * Once its slide-out ends, a closed drawer is no longer painted (`invisible`),
 * not just parked off-screen. The panel slides with the `translate` property,
 * which is what Tailwind 4 animates, so the end of the slide has to be
 * recognized by it.
 */
export const ClosedDrawerIsInvisible: Story = {
  tags: ['!dev', '!autodocs'],
  // The end of a real slide (`transitionend`): keep the slide in the story tests.
  // `ClosedDrawerIsInvisibleWithoutASlide` covers a close that runs none.
  parameters: { settleMotion: false },
  render: () => {
    const [open, setOpen] = useState(false);
    return (
      <Wrap>
        <Button onClick={() => setOpen(true)}>Open drawer</Button>
        <Drawer open={open} onClose={() => setOpen(false)}>
          <Drawer.Header title="Panel" onClose={() => setOpen(false)} />
        </Drawer>
      </Wrap>
    );
  },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Open drawer' }));
    const panel = await within(document.body).findByRole('dialog');
    const slideEnds = () => Promise.all(panel.getAnimations().map((a) => a.finished));
    // Let the slide-in finish first: closing a panel that has not moved yet
    // runs no slide-out at all.
    await slideEnds();
    await expect(panel).toBeVisible();

    await userEvent.click(within(panel).getByRole('button', { name: 'Close drawer' }));
    await slideEnds();
    await waitFor(() => expect(panel).not.toBeVisible());
  },
};

/**
 * With transitions at `0s` (a reduced-motion reset, a user stylesheet, and these story tests), the
 * slide-out starts no transition and fires no `transitionend`: the closed drawer is still no longer
 * painted.
 */
export const ClosedDrawerIsInvisibleWithoutASlide: Story = {
  tags: ['!dev', '!autodocs'],
  render: ClosedDrawerIsInvisible.render,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Open drawer' }));
    const panel = await within(document.body).findByRole('dialog');
    await expect(panel.getAnimations()).toHaveLength(0);
    await expect(panel).toBeVisible();

    await userEvent.click(within(panel).getByRole('button', { name: 'Close drawer' }));
    await waitFor(() => expect(panel).not.toBeVisible());
  },
};

/** Tab cycles inside the open drawer, the outside close button included. */
export const FocusTrapIncludesCloseOutside: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Wrap>
      <Button variant="secondary">Page button</Button>
      <Drawer open onClose={() => {}} closeOutside>
        <Drawer.Header title="Panel" />
        <Drawer.Footer>
          <Button size="sm">Apply</Button>
        </Drawer.Footer>
      </Drawer>
    </Wrap>
  ),
  play: async () => {
    await waitFor(() => expect(inDialog(document.activeElement)).toBe(true));
    const reached = new Set<string>();
    for (let i = 0; i < 4; i++) {
      await userEvent.tab();
      await expect(inDialog(document.activeElement)).toBe(true);
      reached.add(document.activeElement?.getAttribute('aria-label') ?? '');
    }
    await expect(reached.has('Close drawer')).toBe(true);
  },
};

/** Shift+Tab from the first control wraps to the last one, and Tab from the last back to the first. */
export const ShiftTabWrapsInsideTheDrawer: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Wrap>
      <Button variant="secondary">Page button</Button>
      <Drawer open onClose={() => {}}>
        <Drawer.Header title="Panel" onClose={() => {}} />
        <Drawer.Footer>
          <Button size="sm" variant="secondary">
            Cancel
          </Button>
          <Button size="sm">Apply</Button>
        </Drawer.Footer>
      </Drawer>
    </Wrap>
  ),
  play: async () => {
    const dialog = within(await within(document.body).findByRole('dialog', { name: 'Panel' }));
    // Focus starts on the first control, the header's close icon.
    await waitFor(() => expect(dialog.getByRole('button', { name: 'Close drawer' })).toHaveFocus());
    await userEvent.tab({ shift: true });
    await expect(dialog.getByRole('button', { name: 'Apply' })).toHaveFocus();
    await userEvent.tab();
    await expect(dialog.getByRole('button', { name: 'Close drawer' })).toHaveFocus();
  },
};

/**
 * The focus can sit on an element of the drawer that is not a Tab stop (`tabindex="-1"`, a heading
 * given the focus). From there, Tab and Shift+Tab still wrap inside the drawer: by the element's
 * place in the document, not only from the first and the last Tab stops.
 */
export const TabWrapsFromAnElementOffTheTabOrder: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Wrap>
      <Button variant="secondary">Page button</Button>
      <Drawer open onClose={() => {}} ariaLabel="Plan">
        <Drawer.Body>
          <p tabIndex={-1}>Before the steps</p>
          <Button size="sm">Apply</Button>
          <p tabIndex={-1}>After the steps</p>
        </Drawer.Body>
      </Drawer>
    </Wrap>
  ),
  play: async () => {
    const dialog = within(await within(document.body).findByRole('dialog', { name: 'Plan' }));
    const apply = dialog.getByRole('button', { name: 'Apply' });
    await waitFor(() => expect(apply).toHaveFocus());

    // Before every Tab stop of the drawer, Shift+Tab wraps to the last one.
    dialog.getByText('Before the steps').focus();
    await userEvent.tab({ shift: true });
    await expect(apply).toHaveFocus();

    // After every Tab stop, Tab wraps to the first one.
    dialog.getByText('After the steps').focus();
    await userEvent.tab();
    await expect(apply).toHaveFocus();
  },
};

/** The backdrop, the header's close icon and Escape each call `onClose`. */
export const CloseTriggers: Story = {
  tags: ['!dev', '!autodocs'],
  args: { open: true, onClose: fn() },
  render: (args) => (
    <Drawer {...args}>
      <Drawer.Header title="Panel" onClose={args.onClose} />
    </Drawer>
  ),
  play: async ({ args }) => {
    const body = within(document.body);
    await body.findByRole('dialog');
    // The backdrop is the dimmed layer behind the panel.
    await userEvent.click(document.body.querySelector('[data-slot="backdrop"]')!);
    await expect(args.onClose).toHaveBeenCalledTimes(1);
    await userEvent.click(body.getByRole('button', { name: 'Close drawer' }));
    await expect(args.onClose).toHaveBeenCalledTimes(2);
    await userEvent.keyboard('{Escape}');
    await expect(args.onClose).toHaveBeenCalledTimes(3);
    // The prop is `() => void`: the backdrop, the button and Escape all call it with no argument.
    await expect(args.onClose).toHaveBeenNthCalledWith(1);
    await expect(args.onClose).toHaveBeenNthCalledWith(2);
    await expect(args.onClose).toHaveBeenNthCalledWith(3);
  },
};

/**
 * A listbox, a menu and a tooltip opened in the drawer render inside it and are drawn at
 * their trigger, although the drawer, which slides with `translate`, is then the box their
 * fixed position is relative to. A click elsewhere in the drawer closes a panel and Escape
 * closes the menu, and the drawer stays open.
 */
export const PanelsRenderInsideTheDrawer: Story = {
  tags: ['!dev', '!autodocs'],
  args: { open: true, onClose: fn() },
  render: (args) => (
    <Drawer open={args.open} onClose={args.onClose}>
      <Drawer.Header title="Filters" />
      <Drawer.Body className="space-y-4">
        <Combobox
          label="Owner"
          options={[
            { value: 'leslie', label: 'Leslie Alexander' },
            { value: 'michael', label: 'Michael Foster' },
          ]}
        />
        <p>Filters apply to every table.</p>
        <div className="flex items-center justify-end gap-3">
          <Tooltip content="Newest first">
            <Button variant="secondary" size="sm">
              Order
            </Button>
          </Tooltip>
          <Dropdown
            label="Sort"
            align="end"
            options={[
              { value: 'new', label: 'Newest' },
              { value: 'old', label: 'Oldest' },
            ]}
          />
        </div>
      </Drawer.Body>
    </Drawer>
  ),
  play: async ({ args }) => {
    const body = within(document.body);
    const drawerElement = await body.findByRole('dialog', { name: 'Filters' });
    const drawer = within(drawerElement);

    const input = drawer.getByRole('combobox', { name: 'Owner' });
    await userEvent.click(input);
    const listbox = await body.findByRole('listbox');
    await expect(drawerElement).toContainElement(listbox);
    expectBelow(listbox, input.parentElement!, { offset: 4, align: 'start' });
    await userEvent.click(drawer.getByText('Filters apply to every table.'));
    await waitFor(() => expect(body.queryByRole('listbox')).toBeNull());

    const sort = drawer.getByRole('button', { name: 'Sort' });
    await userEvent.click(sort);
    const menu = await body.findByRole('menu');
    await expect(drawerElement).toContainElement(menu);
    expectBelow(menu, sort, { offset: 4, align: 'end' });
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(body.queryByRole('menu')).toBeNull());

    const order = drawer.getByRole('button', { name: 'Order' });
    await userEvent.hover(order);
    const tip = await body.findByRole('tooltip');
    await waitFor(() => expect(tip).toBeVisible());
    await expect(drawerElement).toContainElement(tip);
    const a = order.parentElement!.getBoundingClientRect();
    const t = tip.getBoundingClientRect();
    await expect(t.bottom).toBeCloseTo(a.top - 10, 0);
    await expect((t.left + t.right) / 2).toBeCloseTo((a.left + a.right) / 2, 0);

    await expect(args.onClose).not.toHaveBeenCalled();
  },
};

/** Escape closes a popover open in the drawer first, and the drawer on the next press. */
export const EscapeClosesThePopoverFirst: Story = {
  tags: ['!dev', '!autodocs'],
  args: { open: true, onClose: fn() },
  render: function Render(args) {
    const [open, setOpen] = useState(true);
    const close = () => {
      args.onClose();
      setOpen(false);
    };
    return (
      <Drawer open={open} onClose={close}>
        <Drawer.Header title="Filters" />
        <Drawer.Body>
          <Popover>
            <Popover.Trigger className="rounded-lg border px-3 py-2 text-sm">Help</Popover.Trigger>
            <Popover.Content aria-label="Filter help">
              <p>Filters apply to every table.</p>
            </Popover.Content>
          </Popover>
        </Drawer.Body>
      </Drawer>
    );
  },
  play: async ({ args }) => {
    const body = within(document.body);
    const drawer = within(await body.findByRole('dialog', { name: 'Filters' }));
    await userEvent.click(drawer.getByRole('button', { name: 'Help' }));
    await body.findByRole('dialog', { name: 'Filter help' });

    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(body.queryByRole('dialog', { name: 'Filter help' })).toBeNull());
    await expect(body.getByRole('dialog', { name: 'Filters' })).toBeInTheDocument();
    await expect(args.onClose).not.toHaveBeenCalled();

    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(body.queryByRole('dialog', { name: 'Filters' })).toBeNull());
    await expect(args.onClose).toHaveBeenCalledTimes(1);
  },
};

/** The title names the dialog; `ariaLabel` names one that has none. A backdrop makes it modal. */
export const DrawerIsANamedModalDialog: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <>
      <Drawer open onClose={() => {}} side="start">
        <Drawer.Header title="Server details" />
      </Drawer>
      <Drawer open onClose={() => {}} ariaLabel="Filters" withBackdrop={false}>
        <Drawer.Body>No header here.</Drawer.Body>
      </Drawer>
    </>
  ),
  play: async () => {
    const body = within(document.body);
    await expect(await body.findByRole('dialog', { name: 'Server details' })).toHaveAttribute(
      'aria-modal',
      'true'
    );
    await expect(body.getByRole('dialog', { name: 'Filters' })).not.toHaveAttribute('aria-modal');
  },
};

// The close icon (gray-400, gray-500 in dark) was under 3:1 against the panel (#151).
export const CloseButtonContrastInEveryTheme: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Drawer open onClose={() => {}}>
      <Drawer.Header title="Panel" onClose={() => {}} />
      <Drawer.Body>Content</Drawer.Body>
    </Drawer>
  ),
  play: async () => {
    const close = await within(document.body).findByRole('button', { name: 'Close drawer' });
    inEachTheme(() => expectGraphicContrast(close, 'color'));
  },
};

// ─────────────────────────────────────────────────────────────────────────────
// Swipe to close
// ─────────────────────────────────────────────────────────────────────────────

/**
 * `swipeToClose`: on a touch screen, a swipe toward the panel's edge follows the finger and
 * closes the drawer past a third of its width or as a fast flick; a shorter one springs back.
 * Try it with the touch emulation of your browser's devtools.
 */
export const SwipeToClose: Story = {
  render: () => {
    const [open, setOpen] = useState(false);
    return (
      <Wrap>
        <Button onClick={() => setOpen(true)}>Open drawer</Button>
        <Drawer open={open} onClose={() => setOpen(false)} side="start" size="sm" swipeToClose>
          <Drawer.Header title="Swipe me" onClose={() => setOpen(false)} />
          <Drawer.Body>
            Swipe this panel toward its edge with a finger, or use the close button.
          </Drawer.Body>
        </Drawer>
      </Wrap>
    );
  },
};

type Touch = { pointerType?: string; pointerId?: number };
const touch = (clientX: number, init: Touch = {}) => ({
  pointerType: 'touch',
  pointerId: 1,
  isPrimary: true,
  clientX,
  clientY: 200,
  ...init,
});
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// The panels are drawn at the edge of the page, whose direction is the one of `<html>`.
const isRtl = () => getComputedStyle(document.documentElement).direction === 'rtl';
/** How far the panel sits from the start edge of the page: the left in ltr, the right in rtl. */
const startEdge = (panel: Element) => startOffset(panel, document.documentElement);
/** The `clientX` of a finger that went `px` from x=250 toward the start edge (away, if negative). */
const towardStart = (px: number) => 250 + px * (isRtl() ? 1 : -1);

const swipePanel = async () => {
  const panel = await within(document.body).findByRole('dialog', { name: 'Swipe' });
  await waitFor(() => expect(startEdge(panel)).toBe(0));
  return panel;
};

/** A swipe past a third of the panel closes it, and the panel follows the finger until then. */
export const SwipePastAThirdCloses: Story = {
  tags: ['!dev', '!autodocs'],
  args: { open: true, onClose: fn() },
  render: (args) => (
    <Drawer {...args} side="start" size="sm" swipeToClose ariaLabel="Swipe">
      <Drawer.Body>Content</Drawer.Body>
    </Drawer>
  ),
  play: async ({ args }) => {
    const panel = await swipePanel();
    const width = panel.getBoundingClientRect().width;
    await fireEvent.pointerDown(panel, touch(250));
    await fireEvent.pointerMove(panel, touch(towardStart(60)));
    // The panel is where the finger took it, with no transition in the way.
    await waitFor(() => expect(startEdge(panel)).toBeCloseTo(-60, 0));
    // Never past its open position: the other way does nothing.
    await fireEvent.pointerMove(panel, touch(towardStart(-80)));
    await waitFor(() => expect(startEdge(panel)).toBe(0));
    await fireEvent.pointerMove(panel, touch(towardStart(width / 3 + 20)));
    await sleep(150);
    await expect(args.onClose).not.toHaveBeenCalled();
    await fireEvent.pointerUp(panel, touch(towardStart(width / 3 + 20)));
    await expect(args.onClose).toHaveBeenCalledTimes(1);
  },
};

/** A short swipe, slow, springs back to the open position and does not close. */
export const ShortSwipeSpringsBack: Story = {
  tags: ['!dev', '!autodocs'],
  args: { open: true, onClose: fn() },
  render: SwipePastAThirdCloses.render,
  play: async ({ args }) => {
    const panel = await swipePanel();
    await fireEvent.pointerDown(panel, touch(250));
    await fireEvent.pointerMove(panel, touch(towardStart(50)));
    await waitFor(() => expect(startEdge(panel)).toBeCloseTo(-50, 0));
    await sleep(250);
    await fireEvent.pointerUp(panel, touch(towardStart(50)));
    await expect(args.onClose).not.toHaveBeenCalled();
    await waitFor(() => expect(startEdge(panel)).toBe(0));
    await expect(panel.style.translate).toBe('');
  },
};

/** A fast flick closes even a short swipe. */
export const FastFlickCloses: Story = {
  tags: ['!dev', '!autodocs'],
  args: { open: true, onClose: fn() },
  render: SwipePastAThirdCloses.render,
  play: async ({ args }) => {
    const panel = await swipePanel();
    await fireEvent.pointerDown(panel, touch(250));
    await fireEvent.pointerMove(panel, touch(towardStart(40)));
    await fireEvent.pointerUp(panel, touch(towardStart(40)));
    await expect(args.onClose).toHaveBeenCalledTimes(1);
  },
};

/** A mouse does not swipe, and nor does a drawer without `swipeToClose`. */
export const MouseAndDefaultDrawerDoNotSwipe: Story = {
  tags: ['!dev', '!autodocs'],
  args: { open: true, onClose: fn() },
  render: (args) => (
    <>
      <Drawer {...args} side="start" size="sm" swipeToClose ariaLabel="Swipe">
        <Drawer.Body>Content</Drawer.Body>
      </Drawer>
    </>
  ),
  play: async ({ args }) => {
    const panel = await swipePanel();
    const mouse: Touch = { pointerType: 'mouse' };
    await fireEvent.pointerDown(panel, touch(250, mouse));
    await fireEvent.pointerMove(panel, touch(100, mouse));
    await fireEvent.pointerUp(panel, touch(100, mouse));
    await expect(args.onClose).not.toHaveBeenCalled();
    await expect(startEdge(panel)).toBe(0);
  },
};

export const DrawerWithoutSwipeToCloseIgnoresSwipes: Story = {
  tags: ['!dev', '!autodocs'],
  args: { open: true, onClose: fn() },
  render: (args) => (
    <Drawer {...args} side="start" size="sm" ariaLabel="Swipe">
      <Drawer.Body>Content</Drawer.Body>
    </Drawer>
  ),
  play: async ({ args }) => {
    const panel = await swipePanel();
    await fireEvent.pointerDown(panel, touch(250));
    await fireEvent.pointerMove(panel, touch(30));
    await fireEvent.pointerUp(panel, touch(30));
    await expect(args.onClose).not.toHaveBeenCalled();
    await expect(panel.style.translate).toBe('');
  },
};

/** An end drawer closes on a swipe toward the end of the line, not toward its start. */
export const EndDrawerSwipesTowardTheEnd: Story = {
  tags: ['!dev', '!autodocs'],
  args: { open: true, onClose: fn() },
  render: (args) => (
    <Drawer {...args} side="end" size="sm" swipeToClose ariaLabel="Swipe">
      <Drawer.Body>Content</Drawer.Body>
    </Drawer>
  ),
  play: async ({ args }) => {
    const panel = await within(document.body).findByRole('dialog', { name: 'Swipe' });
    const endEdge = () => endOffset(panel, document.documentElement);
    await waitFor(() => expect(endEdge()).toBe(0));
    // A finger that went `px` from x=250 toward the end edge.
    const towardEnd = (px: number) => towardStart(-px);
    await fireEvent.pointerDown(panel, touch(250));
    await fireEvent.pointerMove(panel, touch(towardEnd(-120)));
    await sleep(150);
    await fireEvent.pointerUp(panel, touch(towardEnd(-120)));
    await expect(args.onClose).not.toHaveBeenCalled();

    await fireEvent.pointerDown(panel, touch(250));
    await fireEvent.pointerMove(panel, touch(towardEnd(60)));
    await waitFor(() => expect(endEdge()).toBeCloseTo(-60, 0));
    await fireEvent.pointerMove(panel, touch(towardEnd(130)));
    await sleep(150);
    await fireEvent.pointerUp(panel, touch(towardEnd(130)));
    await expect(args.onClose).toHaveBeenCalledTimes(1);
  },
};

/**
 * The start drawer closes toward the edge it sits at: left to right it is a swipe to the left,
 * right to left a swipe to the right, and the other way does nothing. Both are checked in turn,
 * on a page whose `dir` this story changes (and restores).
 */
export const StartDrawerSwipesTowardTheStartInBothDirections: Story = {
  tags: ['!dev', '!autodocs'],
  args: { open: true, onClose: fn() },
  render: SwipePastAThirdCloses.render,
  play: async ({ args }) => {
    for (const dir of ['ltr', 'rtl'] as const) {
      await inDirection(dir, async () => {
        (args.onClose as ReturnType<typeof fn>).mockClear();
        const panel = await swipePanel();
        // The physical way of the start edge: left in ltr, right in rtl.
        const toTheStart = dir === 'ltr' ? -1 : 1;
        await fireEvent.pointerDown(panel, touch(250));
        await fireEvent.pointerMove(panel, touch(250 - toTheStart * 140));
        await sleep(150);
        await fireEvent.pointerUp(panel, touch(250 - toTheStart * 140));
        await expect(args.onClose, `${dir}: away from the edge`).not.toHaveBeenCalled();
        await waitFor(() => expect(startEdge(panel)).toBe(0));

        await fireEvent.pointerDown(panel, touch(250));
        await fireEvent.pointerMove(panel, touch(250 + toTheStart * 140));
        await sleep(150);
        await fireEvent.pointerUp(panel, touch(250 + toTheStart * 140));
        await expect(args.onClose, `${dir}: toward the edge`).toHaveBeenCalledTimes(1);
        await waitFor(() => expect(startEdge(panel)).toBe(0));
      });
    }
  },
};

/** Under `prefers-reduced-motion` the gesture still works; only the spring-back is not animated. */
export const ReducedMotionSkipsTheSpring: Story = {
  tags: ['!dev', '!autodocs'],
  args: { open: true, onClose: fn() },
  render: SwipePastAThirdCloses.render,
  play: async () => {
    const realMatchMedia = window.matchMedia.bind(window);
    window.matchMedia = (query: string) =>
      query.includes('prefers-reduced-motion')
        ? ({ ...realMatchMedia(query), matches: true } as MediaQueryList)
        : realMatchMedia(query);
    try {
      const panel = await swipePanel();
      await fireEvent.pointerDown(panel, touch(250));
      await fireEvent.pointerMove(panel, touch(towardStart(50)));
      await sleep(250);
      await fireEvent.pointerUp(panel, touch(towardStart(50)));
      await waitFor(() => expect(panel.style.transition).toBe('none'));
      await expect(startEdge(panel)).toBe(0);
      // Not left on: the next slide animates again.
      await waitFor(() => expect(panel.style.transition).toBe(''));
    } finally {
      window.matchMedia = realMatchMedia;
    }
  },
};

// ─────────────────────────────────────────────────────────────────────────────
// Bottom sheet
// ─────────────────────────────────────────────────────────────────────────────

const findSheet = (name: string) => within(document.body).findByRole('dialog', { name });
const viewportBottom = () => document.documentElement.clientHeight;
/** The sheet has slid in: its bottom edge is the bottom of the viewport. */
const sheetOpen = async (name: string) => {
  const sheet = await findSheet(name);
  await waitFor(() => expect(sheet.getBoundingClientRect().bottom).toBe(viewportBottom()));
  return sheet;
};
const scrim = () => document.body.querySelector<HTMLElement>('[data-slot="backdrop"]')!;

/** The sheet enters and leaves by the bottom edge, never the top or a side. */
export const BottomSheetSlidesFromTheBottom: Story = {
  tags: ['!dev', '!autodocs'],
  // The story watches the slide itself: keep it in the story tests.
  parameters: { settleMotion: false },
  render: Sides.render,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Open bottom' }));
    const sheet = within(document.body)
      .getByText('This drawer slides in from the bottom.')
      .closest<HTMLElement>('[role="dialog"]')!;
    const box = () => sheet.getBoundingClientRect();
    // A frame into the slide the sheet is still coming in from below the viewport, and in line.
    await nextFrame();
    await expect(box().bottom).toBeGreaterThan(viewportBottom());
    await waitFor(() => expect(box().bottom).toBe(viewportBottom()));
    await expect(box().left).toBe(0);

    await userEvent.click(within(sheet).getByRole('button', { name: 'Cancel' }));
    await nextFrame();
    await expect(box().top).toBeGreaterThanOrEqual(viewportBottom() - box().height);
    await waitFor(() => expect(box().top).toBe(viewportBottom()));
    await expect(box().left).toBe(0);
  },
};

/**
 * The sheet is as wide as the viewport whatever `size` says, anchored to the bottom, rounded on
 * top only, and as tall as its content. The scrim stays visible above it and closes it.
 */
export const BottomSheetFillsTheWidthAndFollowsItsContent: Story = {
  tags: ['!dev', '!autodocs'],
  args: { open: true, onClose: fn() },
  render: (args) => (
    <Drawer {...args} side="bottom" size="sm" ariaLabel="Sheet">
      <Drawer.Body>Content</Drawer.Body>
    </Drawer>
  ),
  play: async ({ args }) => {
    const sheet = await sheetOpen('Sheet');
    const box = sheet.getBoundingClientRect();
    // `size="sm"` is a 288px width on the side drawers: ignored here.
    await expect(box.left).toBe(0);
    await expect(box.width).toBe(document.documentElement.clientWidth);
    // A line of text and a handle, not a panel that fills the screen.
    await expect(box.height).toBeLessThan(window.innerHeight / 3);
    await expect(sheet.scrollHeight).toBeLessThanOrEqual(sheet.clientHeight);
    const style = getComputedStyle(sheet);
    await expect(style.borderTopLeftRadius).toBe('16px');
    await expect(style.borderTopRightRadius).toBe('16px');
    await expect(style.borderBottomLeftRadius).toBe('0px');
    await expect(style.borderTopWidth).toBe('1px');
    await expect(style.borderBottomWidth).toBe('0px');

    // The scrim shows above the sheet, and a tap there closes it.
    const above = document.elementFromPoint(window.innerWidth / 2, box.top / 2);
    await expect(above).toBe(scrim());
    await userEvent.click(above!);
    await expect(args.onClose).toHaveBeenCalledTimes(1);
    // The prop is `() => void`: the click event stays with the scrim.
    await expect(args.onClose).toHaveBeenCalledWith();
  },
};

/** A sheet with a long body stops at 85% of the viewport height: the body scrolls, the header and footer stay. */
export const BottomSheetStaysUnder85PercentOfTheViewport: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <SheetDemo rows={60} />,
  play: async () => {
    const sheet = await sheetOpen('Server actions');
    const cap = window.innerHeight * 0.85;
    await expect(sheet.getBoundingClientRect().height).toBeLessThanOrEqual(cap + 1);
    // The content is far taller than that: the sheet reaches its cap.
    await expect(sheet.getBoundingClientRect().height).toBeGreaterThan(cap - 2);

    const body = sheet.querySelector<HTMLElement>('.overflow-y-auto')!;
    await expect(body.scrollHeight).toBeGreaterThan(body.clientHeight);
    const header = within(sheet).getByRole('heading', { name: 'Server actions' });
    const footer = within(sheet).getByRole('button', { name: 'Cancel' });
    const headerTop = header.getBoundingClientRect().top;
    body.scrollTop = body.scrollHeight;
    await expect(body.scrollTop).toBeGreaterThan(0);
    await expect(header.getBoundingClientRect().top).toBe(headerTop);
    await expect(footer.getBoundingClientRect().bottom).toBeLessThanOrEqual(viewportBottom());
    await expect(footer).toBeVisible();
    // The scrim keeps room above the sheet.
    await expect(sheet.getBoundingClientRect().top).toBeGreaterThanOrEqual(
      window.innerHeight * 0.15 - 1
    );
  },
};

/** The start and end drawers keep their size, their full height and their square corners, and have no handle. */
export const SideDrawersAreUnchangedByTheBottomSheet: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <>
      <Drawer open onClose={() => {}} side="start" ariaLabel="Start" withBackdrop={false}>
        <Drawer.Body>Start</Drawer.Body>
      </Drawer>
      <Drawer open onClose={() => {}} side="end" size="sm" ariaLabel="End" withBackdrop={false}>
        <Drawer.Body>End</Drawer.Body>
      </Drawer>
    </>
  ),
  play: async () => {
    const start = await findSheet('Start');
    const end = await findSheet('End');
    // Each against its own edge of the page, the left or the right depending on the direction.
    await waitFor(() => expect(startEdge(start)).toBe(0));
    await waitFor(() => expect(endOffset(end, document.documentElement)).toBe(0));
    for (const panel of [start, end]) {
      const box = panel.getBoundingClientRect();
      await expect(box.top).toBe(0);
      await expect(box.bottom).toBe(viewportBottom());
      await expect(getComputedStyle(panel).borderTopLeftRadius).toBe('0px');
      await expect(panel.querySelector('[data-slot="handle"]')).toBeNull();
    }
    await expect(start.getBoundingClientRect().width).toBe(384);
    await expect(end.getBoundingClientRect().width).toBe(288);
  },
};

/** `closeOutside` puts the close button on the scrim, above the sheet's top edge. */
export const BottomSheetCloseOutsideSitsAboveTheSheet: Story = {
  tags: ['!dev', '!autodocs'],
  args: { open: true, onClose: fn() },
  render: (args) => (
    <Drawer {...args} side="bottom" closeOutside ariaLabel="Sheet">
      <Drawer.Body>Content</Drawer.Body>
    </Drawer>
  ),
  play: async ({ args }) => {
    const sheet = await sheetOpen('Sheet');
    const close = within(sheet).getByRole('button', { name: 'Close drawer' });
    const button = close.getBoundingClientRect();
    const box = sheet.getBoundingClientRect();
    await expect(button.bottom).toBeLessThanOrEqual(box.top);
    await expect(button.top).toBeGreaterThanOrEqual(0);
    await expect(button.right).toBeLessThanOrEqual(box.right);
    await userEvent.click(close);
    await expect(args.onClose).toHaveBeenCalledTimes(1);
    // The prop is `() => void`: the click event stays with the button.
    await expect(args.onClose).toHaveBeenCalledWith();
  },
};

/** Tab and Shift+Tab cycle inside the open sheet, as they do in the other sides. */
export const BottomSheetTrapsFocus: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Wrap>
      <Button variant="secondary">Page button</Button>
      <Drawer open onClose={() => {}} side="bottom">
        <Drawer.Header title="Panel" onClose={() => {}} />
        <Drawer.Body>
          <Button size="sm" variant="secondary">
            Restart
          </Button>
        </Drawer.Body>
        <Drawer.Footer>
          <Button size="sm">Apply</Button>
        </Drawer.Footer>
      </Drawer>
    </Wrap>
  ),
  play: async () => {
    const sheet = within(await findSheet('Panel'));
    // Focus starts on the first control, the header's close icon.
    await waitFor(() => expect(sheet.getByRole('button', { name: 'Close drawer' })).toHaveFocus());
    // Three controls: two laps of Tab never leave the sheet.
    for (let i = 0; i < 6; i++) {
      await userEvent.tab();
      await expect(inDialog(document.activeElement)).toBe(true);
    }
    await expect(sheet.getByRole('button', { name: 'Close drawer' })).toHaveFocus();
    // Shift+Tab from the first control wraps to the last, Tab from the last back to the first.
    await userEvent.tab({ shift: true });
    await expect(sheet.getByRole('button', { name: 'Apply' })).toHaveFocus();
    await userEvent.tab();
    await expect(sheet.getByRole('button', { name: 'Close drawer' })).toHaveFocus();
  },
};

/** Escape closes a popover open in the sheet first, and the sheet on the next press. */
export const BottomSheetEscapeClosesOnlyTheTopmostOverlay: Story = {
  tags: ['!dev', '!autodocs'],
  args: { open: true, onClose: fn() },
  render: function Render(args) {
    const [open, setOpen] = useState(true);
    const close = () => {
      args.onClose();
      setOpen(false);
    };
    return (
      <Drawer open={open} onClose={close} side="bottom">
        <Drawer.Header title="Filters" />
        <Drawer.Body>
          <Popover>
            <Popover.Trigger className="rounded-lg border px-3 py-2 text-sm">Help</Popover.Trigger>
            <Popover.Content aria-label="Filter help">
              <p>Filters apply to every table.</p>
            </Popover.Content>
          </Popover>
        </Drawer.Body>
      </Drawer>
    );
  },
  play: async ({ args }) => {
    const body = within(document.body);
    const sheet = within(await findSheet('Filters'));
    await userEvent.click(sheet.getByRole('button', { name: 'Help' }));
    await body.findByRole('dialog', { name: 'Filter help' });

    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(body.queryByRole('dialog', { name: 'Filter help' })).toBeNull());
    await expect(body.getByRole('dialog', { name: 'Filters' })).toBeInTheDocument();
    await expect(args.onClose).not.toHaveBeenCalled();

    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(body.queryByRole('dialog', { name: 'Filters' })).toBeNull());
    await expect(args.onClose).toHaveBeenCalledTimes(1);
  },
};

// A downward touch, at the same horizontal position.
const touchY = (clientY: number, init: Touch & { clientX?: number } = {}) => ({
  pointerType: 'touch',
  pointerId: 1,
  isPrimary: true,
  clientX: 200,
  clientY,
  ...init,
});

const SwipeSheet = (args: DrawerProps) => (
  <Drawer {...args} side="bottom" swipeToClose ariaLabel="Swipe">
    <Drawer.Body>
      <div className="h-48">Content</div>
    </Drawer.Body>
  </Drawer>
);

/** A downward swipe past a third of the sheet's height closes it, and the sheet follows the finger until then. */
export const BottomSheetSwipePastAThirdCloses: Story = {
  tags: ['!dev', '!autodocs'],
  args: { open: true, onClose: fn() },
  render: SwipeSheet,
  play: async ({ args }) => {
    const panel = await sheetOpen('Swipe');
    const { top, height } = panel.getBoundingClientRect();
    await fireEvent.pointerDown(panel, touchY(300));
    await fireEvent.pointerMove(panel, touchY(300 + 60));
    // The sheet is where the finger took it, with no transition in the way.
    await waitFor(() => expect(panel.getBoundingClientRect().top).toBeCloseTo(top + 60, 0));
    // Never above its open position: the other way does nothing.
    await fireEvent.pointerMove(panel, touchY(300 - 80));
    await waitFor(() => expect(panel.getBoundingClientRect().top).toBe(top));
    await fireEvent.pointerMove(panel, touchY(300 + height / 3 + 20));
    await sleep(150);
    await expect(args.onClose).not.toHaveBeenCalled();
    await fireEvent.pointerUp(panel, touchY(300 + height / 3 + 20));
    await expect(args.onClose).toHaveBeenCalledTimes(1);
  },
};

/** A short, slow swipe springs back to the open position and does not close. */
export const BottomSheetShortSwipeSpringsBack: Story = {
  tags: ['!dev', '!autodocs'],
  args: { open: true, onClose: fn() },
  render: SwipeSheet,
  play: async ({ args }) => {
    const panel = await sheetOpen('Swipe');
    const { top, height } = panel.getBoundingClientRect();
    // Short of a third, so that only the distance is tested.
    await expect(40).toBeLessThan(height / 3);
    await fireEvent.pointerDown(panel, touchY(300));
    await fireEvent.pointerMove(panel, touchY(340));
    await waitFor(() => expect(panel.getBoundingClientRect().top).toBeCloseTo(top + 40, 0));
    await sleep(250);
    await fireEvent.pointerUp(panel, touchY(340));
    await expect(args.onClose).not.toHaveBeenCalled();
    await waitFor(() => expect(panel.getBoundingClientRect().top).toBe(top));
    await expect(panel.style.translate).toBe('');
  },
};

/** A fast downward flick closes even a short swipe. */
export const BottomSheetFastFlickCloses: Story = {
  tags: ['!dev', '!autodocs'],
  args: { open: true, onClose: fn() },
  render: SwipeSheet,
  play: async ({ args }) => {
    const panel = await sheetOpen('Swipe');
    await fireEvent.pointerDown(panel, touchY(300));
    await fireEvent.pointerMove(panel, touchY(340));
    await fireEvent.pointerUp(panel, touchY(340));
    await expect(args.onClose).toHaveBeenCalledTimes(1);
  },
};

/** A drag that goes sideways is not a swipe: the sheet stays put, even if the finger then goes down. */
export const BottomSheetIgnoresASidewaysDrag: Story = {
  tags: ['!dev', '!autodocs'],
  args: { open: true, onClose: fn() },
  render: SwipeSheet,
  play: async ({ args }) => {
    const panel = await sheetOpen('Swipe');
    await fireEvent.pointerDown(panel, touchY(300));
    await fireEvent.pointerMove(panel, touchY(310, { clientX: 320 }));
    await fireEvent.pointerMove(panel, touchY(500, { clientX: 320 }));
    await sleep(150);
    await fireEvent.pointerUp(panel, touchY(500, { clientX: 320 }));
    await expect(args.onClose).not.toHaveBeenCalled();
    await expect(panel.style.translate).toBe('');
    await expect(panel.getBoundingClientRect().bottom).toBe(viewportBottom());
  },
};

/** `swipeToClose` stays off by default on the sheet: a swipe does nothing, and the browser keeps every touch. */
export const BottomSheetWithoutSwipeToCloseIgnoresSwipes: Story = {
  tags: ['!dev', '!autodocs'],
  args: { open: true, onClose: fn() },
  render: (args) => (
    <Drawer {...args} side="bottom" ariaLabel="Swipe">
      <Drawer.Body>
        <div className="h-48">Content</div>
      </Drawer.Body>
    </Drawer>
  ),
  play: async ({ args }) => {
    const panel = await sheetOpen('Swipe');
    await fireEvent.pointerDown(panel, touchY(300));
    await fireEvent.pointerMove(panel, touchY(420));
    await fireEvent.pointerUp(panel, touchY(420));
    await expect(args.onClose).not.toHaveBeenCalled();
    await expect(panel.style.translate).toBe('');
    await expect(panel.style.touchAction).toBe('');
    const body = panel.querySelector<HTMLElement>('.overflow-y-auto')!;
    await expect(getComputedStyle(body).touchAction).toBe('auto');
  },
};

/**
 * On a sheet that swipes down, the panel takes the vertical drag (`touch-action: none`), but a
 * body that scrolls keeps its own pan, or a swipe would never let a long list scroll on a phone.
 * A body that fits takes the drag, and follows the content when it grows past the sheet.
 */
export const BottomSheetBodyKeepsItsScrollOnTouch: Story = {
  tags: ['!dev', '!autodocs'],
  render: function Render() {
    const [rows, setRows] = useState(2);
    return (
      <Drawer open onClose={() => {}} side="bottom" swipeToClose ariaLabel="Swipe">
        <Drawer.Body>
          <ul>
            {Array.from({ length: rows }, (_, i) => (
              <li key={i}>
                <Button variant="ghost" size="sm">
                  Row {i + 1}
                </Button>
              </li>
            ))}
          </ul>
        </Drawer.Body>
        <Drawer.Footer>
          <Button size="sm" onClick={() => setRows(80)}>
            Add rows
          </Button>
        </Drawer.Footer>
      </Drawer>
    );
  },
  play: async () => {
    const panel = await sheetOpen('Swipe');
    const body = panel.querySelector<HTMLElement>('.overflow-y-auto')!;
    await expect(getComputedStyle(panel).touchAction).toBe('none');
    await waitFor(() => expect(getComputedStyle(body).touchAction).toBe('none'));

    await userEvent.click(within(panel).getByRole('button', { name: 'Add rows' }));
    await waitFor(() => expect(body.scrollHeight).toBeGreaterThan(body.clientHeight));
    await waitFor(() => expect(getComputedStyle(body).touchAction).toBe('pan-y'));
    await expect(getComputedStyle(panel).touchAction).toBe('none');
  },
};

// What a drawer of `side` looks like at the edge it opens on, in each direction. A drawer is
// portaled to the end of `<body>`, so the page's direction is the one of `<html>`.
const drawerMirrors = (side: 'start' | 'end'): Story => ({
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Drawer open onClose={() => {}} side={side} size="sm" closeOutside ariaLabel="Panel">
      <Drawer.Header title="Server details (3 of 5)." onClose={() => {}} />
      <Drawer.Body>Content</Drawer.Body>
    </Drawer>
  ),
  play: async () => {
    for (const dir of ['ltr', 'rtl'] as const) {
      await inDirection(dir, async () => {
        const panel = await within(document.body).findByRole('dialog', { name: 'Panel' });
        // At its own edge of the page: the left one for a start drawer in ltr, and so on.
        const atLeft = (side === 'start') === (dir === 'ltr');
        const edge = () =>
          side === 'start' ? startEdge(panel) : endOffset(panel, document.documentElement);
        await waitFor(() => expect(edge()).toBe(0));
        const box = panel.getBoundingClientRect();
        if (atLeft) expect(box.left).toBe(0);
        else expect(box.right).toBe(document.documentElement.clientWidth);
        // The border is on the side that faces the page.
        const style = getComputedStyle(panel);
        expect(style[atLeft ? 'borderRightWidth' : 'borderLeftWidth']).toBe('1px');
        expect(style[atLeft ? 'borderLeftWidth' : 'borderRightWidth']).toBe('0px');
        // The close button outside the panel sits against the edge facing the page.
        const outside = [...panel.querySelectorAll('button')].find((b) => b.matches('.absolute'))!;
        const out = outside.getBoundingClientRect();
        // Against the edge facing the page, inside the 1px border it is positioned from.
        if (atLeft) expect(out.left).toBeGreaterThanOrEqual(box.right - 1.5);
        else expect(out.right).toBeLessThanOrEqual(box.left + 1.5);
        // The header's close button ends the header, the title starts it.
        const header = within(panel).getByRole('heading').closest('[class*="justify-between"]')!;
        const close = within(header as HTMLElement).getByRole('button', { name: 'Close drawer' });
        expect(endOffset(close, header)).toBeLessThan(startOffset(close, header));
        expectReadsLeftToRight(within(panel).getByText('Server details (3 of 5).').closest('h2')!);
      });
    }
  },
});

/** A start drawer sits at the left edge, and at the right one in right to left. */
export const StartDrawerMirrors: Story = { ...drawerMirrors('start'), tags: ['!dev', '!autodocs'] };

/** An end drawer sits at the right edge, and at the left one in right to left. */
export const EndDrawerMirrors: Story = { ...drawerMirrors('end'), tags: ['!dev', '!autodocs'] };

/**
 * The title is an `h2`, as a `Modal`'s is: a drawer opens over a page whose title is the `h1`
 * (a `Topbar`'s), and an `h3` there skips a level, which axe flags (`heading-order`).
 */
export const TitleFollowsThePageHeading: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <>
      <h1 className="text-xl font-semibold">Orders</h1>
      <Drawer open onClose={() => {}}>
        <Drawer.Header title="Filters" onClose={() => {}} />
        <Drawer.Body>
          <p>Status, date and customer.</p>
        </Drawer.Body>
      </Drawer>
    </>
  ),
  play: async () => {
    const panel = await within(document.body).findByRole('dialog', { name: 'Filters' });
    await expect(within(panel).getByRole('heading', { level: 2, name: 'Filters' })).toBeVisible();
  },
};

// ── Motion ───────────────────────────────────────────────────────────────────

const panelOf = () => within(document.body).getByRole('dialog');

/**
 * The drawer at its real speed: it slides in over 300 ms, easing out, and out over 200 ms, easing
 * in, while the scrim fades. Open one of the sides, then close it.
 */
export const SlidesInAndOutWithMotion: Story = {
  parameters: { settleMotion: false },
  render: Sides.render,
};

/** A drawer that leaves is already out of the way: inert, with focus back and the page usable. */
export const LeavingDrawerIsInertAndFocusIsBack: Story = {
  tags: ['!dev', '!autodocs'],
  parameters: { settleMotion: false },
  render: ClosedDrawerIsNotFocusable.render,
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole('button', { name: 'Open drawer' });
    await userEvent.click(trigger);
    const panel = await within(document.body).findByRole('dialog');
    await Promise.all(panel.getAnimations().map((a) => a.finished));

    await userEvent.keyboard('{Escape}');
    // Sliding out: still painted...
    await expect(isFading(panel)).toBe(true);
    await expect(panel).toBeVisible();
    // ...and already out of the way.
    await expect(panel).toHaveAttribute('inert');
    await expect(getComputedStyle(panel).pointerEvents).toBe('none');
    await expect(trigger).toHaveFocus();
    await userEvent.click(canvas.getByRole('button', { name: 'After' }));
    await expect(canvas.getByRole('button', { name: 'After' })).toHaveFocus();

    await waitFor(() => expect(panel).not.toBeVisible());
  },
};

/** In, the slide takes the `slow` token (300 ms); out, the `base` one (200 ms). */
export const SlideIsSlowerInThanOut: Story = {
  tags: ['!dev', '!autodocs'],
  parameters: { settleMotion: false },
  render: ClosedDrawerIsNotFocusable.render,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Open drawer' }));
    const panel = await within(document.body).findByRole('dialog');
    await expect(transitionMs(panel)).toBe(300);
    await Promise.all(panel.getAnimations().map((a) => a.finished));

    await userEvent.keyboard('{Escape}');
    await expect(transitionMs(panel)).toBe(200);
    await waitFor(() => expect(panel).not.toBeVisible());
  },
};

/** Under reduced motion every duration reads 0: the drawer is out of sight in the render that closes it. */
export const ReducedMotionClosesAtOnce: Story = {
  tags: ['!dev', '!autodocs'],
  parameters: { settleMotion: false },
  render: ClosedDrawerIsNotFocusable.render,
  play: async ({ canvas }) => {
    const restore = reduceMotion();
    try {
      await userEvent.click(canvas.getByRole('button', { name: 'Open drawer' }));
      const panel = await within(document.body).findByRole('dialog');
      await expect(transitionMs(panel)).toBe(0);
      await userEvent.keyboard('{Escape}');
      await expect(panel).not.toBeVisible();
    } finally {
      restore();
    }
  },
};

/** The `backdrop` prop picks the scrim: colour, and blur or none. */
export const BackdropPropPicksTheScrim: Story = {
  tags: ['!dev', '!autodocs'],
  render: function Render() {
    const [variant, setVariant] = useState<NonNullable<DrawerProps['backdrop']>>('dim');
    return (
      <Wrap>
        {(['dim', 'blur', 'blur-dark'] as const).map((v) => (
          <Button key={v} onClick={() => setVariant(v)}>
            {v}
          </Button>
        ))}
        <Drawer open onClose={() => {}} backdrop={variant}>
          <Drawer.Header title="Scrim" />
        </Drawer>
      </Wrap>
    );
  },
  play: async ({ canvas }) => {
    const scrim = () => document.body.querySelector<HTMLElement>('[data-slot="backdrop"]')!;
    await waitFor(() => expect(panelOf()).toBeVisible());
    await expect(scrimLook(scrim())).toEqual({
      colour: themeColor('--color-scrim-dim'),
      filter: 'none',
    });
    await userEvent.click(canvas.getByRole('button', { name: 'blur' }));
    await expect(scrimLook(scrim())).toEqual({
      colour: themeColor('--color-scrim-blur'),
      filter: 'blur(8px)',
    });
    await userEvent.click(canvas.getByRole('button', { name: 'blur-dark' }));
    await expect(scrimLook(scrim())).toEqual({
      colour: themeColor('--color-scrim-blur-dark'),
      filter: 'blur(8px)',
    });
  },
};

/** The provider names the close buttons of the header and of the scrim. */
export const TranslatedByLabels: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <LabelsProvider labels={{ drawer: { close: 'Fermer le panneau' } }}>
      <Drawer open onClose={fn()} closeOutside>
        <Drawer.Header title="Filtres" onClose={fn()} />
        <Drawer.Body>Contenu</Drawer.Body>
      </Drawer>
    </LabelsProvider>
  ),
  play: async () => {
    const dialog = await within(document.body).findByRole('dialog', { name: 'Filtres' });
    await expect(within(dialog).getAllByRole('button', { name: 'Fermer le panneau' })).toHaveLength(
      2
    );
  },
};

/** The drawer's own `labels` win over the provider's, in the header and on the scrim. */
export const OwnLabelsWinOverTheProvider: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <LabelsProvider labels={{ drawer: { close: 'Fermer le panneau' } }}>
      <Drawer open onClose={fn()} closeOutside labels={{ close: 'Quitter' }}>
        <Drawer.Header title="Filtres" onClose={fn()} />
        <Drawer.Body>Contenu</Drawer.Body>
      </Drawer>
    </LabelsProvider>
  ),
  play: async () => {
    const dialog = await within(document.body).findByRole('dialog', { name: 'Filtres' });
    await expect(within(dialog).getAllByRole('button', { name: 'Quitter' })).toHaveLength(2);
    await expect(within(dialog).queryByRole('button', { name: 'Fermer le panneau' })).toBeNull();
  },
};

/** `initialFocus` takes the focus on open, and `returnFocus` on close, over the opener. */
export const FocusPropsChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: function Render() {
    const [open, setOpen] = useState(false);
    const second = useRef<HTMLInputElement>(null);
    const fallback = useRef<HTMLButtonElement>(null);
    return (
      <>
        <Button onClick={() => setOpen(true)}>Open</Button>
        <Button ref={fallback} variant="secondary">
          Fallback
        </Button>
        <Drawer
          open={open}
          onClose={() => setOpen(false)}
          initialFocus={second}
          returnFocus={fallback}
          ariaLabel="Filters"
        >
          <Drawer.Body className="space-y-3">
            <Input label="Name" />
            <Input label="Owner" ref={second} />
          </Drawer.Body>
        </Drawer>
      </>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Open' }));
    const dialog = await within(document.body).findByRole('dialog', { name: 'Filters' });
    await waitFor(() =>
      expect(within(dialog).getByRole('textbox', { name: 'Owner' })).toHaveFocus()
    );
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(canvas.getByRole('button', { name: 'Fallback' })).toHaveFocus());
  },
};

/**
 * `initialFocus="title"` gives the focus to the title of `Drawer.Header` as the drawer opens, so a
 * screen reader starts on what the panel is about. The title takes the focus without being a Tab
 * stop, and Shift+Tab from it still wraps inside the drawer.
 */
export const InitialFocusOnTheTitleChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: function Render() {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button onClick={() => setOpen(true)}>Open the issue</Button>
        <Drawer open={open} onClose={() => setOpen(false)} initialFocus="title">
          <Drawer.Header title="c042: GPU 2 at 86 °C" onClose={() => setOpen(false)} />
          <Drawer.Body>
            <Button size="sm">Take it</Button>
          </Drawer.Body>
        </Drawer>
      </>
    );
  },
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Open the issue' }));
    const dialog = within(
      await within(document.body).findByRole('dialog', { name: 'c042: GPU 2 at 86 °C' })
    );
    const title = dialog.getByRole('heading', { name: 'c042: GPU 2 at 86 °C' });
    await waitFor(() => expect(title).toHaveFocus());
    await expect(title).toHaveAttribute('tabindex', '-1');
    await userEvent.tab({ shift: true });
    await expect(dialog.getByRole('button', { name: 'Take it' })).toHaveFocus();
  },
};

/**
 * `titleRef` reaches the heading of a drawer that stays open while its content moves to another
 * item: the focus goes back to the title, which is no Tab stop, and Tab goes on from there. It
 * works with `initialFocus="title"` and without.
 */
const NextIssueDrawer = ({ initialFocus }: Pick<DrawerProps, 'initialFocus'>) => {
  const [host, setHost] = useState('c042');
  const titleRef = useRef<HTMLHeadingElement>(null);
  return (
    <Drawer open onClose={() => {}} initialFocus={initialFocus}>
      <Drawer.Header title={`${host}: disk full`} titleRef={titleRef} />
      <Drawer.Body>
        <Button size="sm">Take it</Button>
        <Button
          size="sm"
          onClick={() => {
            setHost('c043');
            titleRef.current?.focus();
          }}
        >
          Next issue
        </Button>
      </Drawer.Body>
    </Drawer>
  );
};

const checkNextIssue = async () => {
  const dialog = within(await within(document.body).findByRole('dialog', { name: /disk full/ }));
  await userEvent.click(dialog.getByRole('button', { name: 'Next issue' }));
  const title = dialog.getByRole('heading', { name: 'c043: disk full' });
  await expect(title).toHaveFocus();
  await expect(title).toHaveAttribute('tabindex', '-1');
  await userEvent.tab();
  await expect(dialog.getByRole('button', { name: 'Take it' })).toHaveFocus();
};

export const TitleRefFocusesTheTitleChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <NextIssueDrawer />,
  play: checkNextIssue,
};

export const TitleRefWithInitialFocusChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <NextIssueDrawer initialFocus="title" />,
  play: async () => {
    const title = await within(document.body).findByRole('heading', { name: 'c042: disk full' });
    await waitFor(() => expect(title).toHaveFocus());
    await checkNextIssue();
  },
};

/** The description of `Drawer.Header` is the drawer's accessible description, as in `Modal`. */
export const HeaderDescriptionDescribesTheDrawerChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Drawer open onClose={() => {}}>
      <Drawer.Header title="c042" description="GPU 2 above 85 °C" />
    </Drawer>
  ),
  play: async () => {
    const dialog = await within(document.body).findByRole('dialog', { name: 'c042' });
    await expect(dialog).toHaveAccessibleDescription('GPU 2 above 85 °C');
  },
};

/**
 * A title or a description longer than the panel wraps, as in `Modal.Header`: nothing is cut,
 * and the close button stays in the panel.
 */
export const LongTitleWraps: Story = {
  render: () => {
    const [open, setOpen] = useState(false);
    return (
      <Wrap>
        <SectionCard title="A long title">
          <Button variant="secondary" onClick={() => setOpen(true)}>
            Open the issue
          </Button>
        </SectionCard>
        <Drawer open={open} onClose={() => setOpen(false)}>
          <Drawer.Header
            title="c042: GPU 2 above 85 °C for 12 minutes on rack R07, slot 14"
            description="Raised by the thermal probe gpu-temp, warning since 06:42, claimed by nobody yet"
            onClose={() => setOpen(false)}
          />
          <Drawer.Body>
            <Button size="sm">Take it</Button>
          </Drawer.Body>
        </Drawer>
      </Wrap>
    );
  },
};

export const LongTitleWrapsChecks: Story = {
  ...LongTitleWraps,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Open the issue' }));
    const panel = await within(document.body).findByRole('dialog', { name: /^c042/ });
    const title = within(panel).getByRole('heading', { name: /^c042/ });
    const description = within(panel)
      .getByText(/^Raised by/)
      .closest('p')!;
    for (const text of [title, description]) {
      // Not cut: the whole text is in the box, over more than one line.
      await expect(text.scrollWidth).toBeLessThanOrEqual(text.clientWidth);
      await expect(text.getClientRects().length).toBe(1);
      await expect(text.getBoundingClientRect().height).toBeGreaterThan(
        parseFloat(getComputedStyle(text).lineHeight) * 1.5
      );
    }
    const close = within(panel)
      .getByRole('button', { name: 'Close drawer' })
      .getBoundingClientRect();
    const box = panel.getBoundingClientRect();
    await expect(close.left).toBeGreaterThanOrEqual(box.left);
    await expect(close.right).toBeLessThanOrEqual(box.right);
    // The wrapped title keeps the header's gap from the close button, on either side of the line.
    const titleBox = title.getBoundingClientRect();
    const gap = Math.max(close.left - titleBox.right, titleBox.left - close.right);
    await expect(gap).toBeGreaterThanOrEqual(16);
  },
};

/** A header with no description leaves the drawer undescribed: no dangling `aria-describedby`. */
export const HeaderWithoutDescriptionChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Drawer open onClose={() => {}}>
      <Drawer.Header title="Filters" />
    </Drawer>
  ),
  play: async () => {
    const dialog = await within(document.body).findByRole('dialog', { name: 'Filters' });
    await expect(dialog).not.toHaveAttribute('aria-describedby');
  },
};

/** Without `initialFocus="title"` the title is no focus target. */
export const TitleIsNoFocusTargetByDefaultChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Drawer open onClose={() => {}}>
      <Drawer.Header title="Filters" />
    </Drawer>
  ),
  play: async () => {
    const dialog = within(await within(document.body).findByRole('dialog', { name: 'Filters' }));
    await expect(dialog.getByRole('heading', { name: 'Filters' })).not.toHaveAttribute('tabindex');
  },
};

/**
 * The drawer is in the page from the start, `inert`, and `open` turns true from a timer: an
 * Escape pressed the moment the panel stops being inert reaches it. Without the layout effect
 * the layer joins the stack in a passive effect, after that frame, and the Escape is lost.
 */
export const EscapeAsItOpensChecks: Story = {
  tags: ['!dev', '!autodocs'],
  parameters: portalDocsParams.lg(),
  args: { onClose: fn() },
  render: function Render(args) {
    const [open, setOpen] = useState(false);
    useEffect(() => {
      const observer = new MutationObserver(() => {
        const panel = document.querySelector('[role="dialog"][aria-label="Late drawer"]');
        if (!panel || panel.hasAttribute('inert')) return;
        observer.disconnect();
        document.dispatchEvent(
          new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })
        );
      });
      observer.observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['inert', 'aria-hidden', 'class'],
      });
      const timer = setTimeout(() => setOpen(true), 50);
      return () => {
        clearTimeout(timer);
        observer.disconnect();
      };
    }, []);
    return (
      <Drawer open={open} onClose={() => args.onClose()} ariaLabel="Late drawer">
        <Drawer.Body>Escape comes at once.</Drawer.Body>
      </Drawer>
    );
  },
  play: async ({ args }) => {
    await waitFor(() => expect(args.onClose).toHaveBeenCalledWith());
  },
};

/** A mark in an SVG, such as a slice of a chart, has the focus back once the drawer it opened closes. */
export const FocusReturnsToAnSvgOpener: Story = {
  tags: ['!dev', '!autodocs'],
  render: function Render() {
    const [open, setOpen] = useState(false);
    return (
      <>
        <svg width="80" height="80">
          <rect
            role="button"
            aria-label="Open from a mark"
            tabIndex={0}
            width="80"
            height="80"
            fill="currentColor"
            onKeyDown={(event) => {
              if (event.key === 'Enter') setOpen(true);
            }}
          />
        </svg>
        <Drawer open={open} onClose={() => setOpen(false)}>
          <Drawer.Header title="Mark" />
        </Drawer>
      </>
    );
  },
  play: async ({ canvas }) => {
    const mark = canvas.getByRole('button', { name: 'Open from a mark' });
    mark.focus();
    await userEvent.keyboard('{Enter}');
    const panel = await within(document.body).findByRole('dialog');
    await waitFor(() => expect(panel.contains(document.activeElement)).toBe(true));
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(mark).toHaveFocus());
  },
};
