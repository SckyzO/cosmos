import type { Meta, StoryObj } from '@storybook/react-vite';
import { useEffect, useState, type ComponentProps } from 'react';
import { expect, fireEvent, fn, userEvent, waitFor, within } from 'storybook/test';
import {
  expectFocusRing,
  expectTextContrast,
  inDirection,
  portalDocsParams,
} from '../storybook-helpers';
import { AlertBanner } from './AlertBanner';
import { Button } from './Button';
import { Toaster, toast } from './Toast';
import { LabelsProvider } from '../labels/LabelsProvider';

const meta = {
  title: 'Feedback/Toast',
  component: Toaster,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
} satisfies Meta<typeof Toaster>;

export default meta;
type Story = StoryObj<typeof meta>;

type ToastId = string | number;

// Toasts live in sonner's store, which outlives a story: a click test's toast stays active there
// once its Toaster unmounts, before its 4 s are up, and the next Toaster to subscribe gets it
// replayed. A story that counts its toasts dismisses them before it renders (`beforeEach`): a
// dismissal sent once its Toaster has subscribed can reach it before the replay does, and the old
// toasts then stay for their 4 s. Not in the meta: on the docs page it would close the toasts of
// `Open` when a later story renders.
const dismissLeftovers = () => {
  toast.dismiss();
};

// What a story opens, it dismisses on unmount.
const keepOpen = (show: () => ToastId[]) => {
  const ids = show();
  return () => {
    for (const id of ids) toast.dismiss(id);
  };
};

// The four status toasts, kept open (`duration: Infinity`): a title in the intent color, a neutral
// description, and an action on the info one.
const showStatusToasts = (): ToastId[] => [
  toast.success('Backup completed', {
    description: '3.2 GB transferred to S3 in 8.4 s.',
    duration: Infinity,
  }),
  toast.info('New version available', {
    description: 'Reload the page to update.',
    duration: Infinity,
    action: { label: 'Reload', onClick: () => {} },
  }),
  toast.warning('Disk space low', { description: '4% left on /var.', duration: Infinity }),
  toast.error('Could not save changes', {
    description: 'The server returned a 503.',
    duration: Infinity,
  }),
];

// Each story embeds its own <Toaster /> so multiple stories on one page can coexist.

export const BasicToast: Story = {
  render: () => (
    <>
      <Button onClick={() => toast('Settings updated.')}>Show toast</Button>
      <Toaster />
    </>
  ),
};

export const StatusVariants: Story = {
  render: () => (
    <div className="flex flex-wrap gap-2">
      <Button variant="secondary" onClick={() => toast.info('FYI: a new version is available.')}>
        Info
      </Button>
      <Button variant="secondary" onClick={() => toast.success('Backup completed!')}>
        Success
      </Button>
      <Button variant="secondary" onClick={() => toast.warning('Disk space low.')}>
        Warning
      </Button>
      <Button variant="secondary" onClick={() => toast.error('Could not save changes.')}>
        Error
      </Button>
      <Toaster />
    </div>
  ),
};

export const WithDescription: Story = {
  render: () => (
    <>
      <Button
        onClick={() =>
          toast.success('Backup completed', {
            description: '3.2 GB transferred to S3 in 8.4 s.',
          })
        }
      >
        Show with description
      </Button>
      <Toaster />
    </>
  ),
};

export const WithAction: Story = {
  render: () => (
    <>
      <Button
        onClick={() =>
          toast('Email moved to Trash.', {
            action: {
              label: 'Undo',
              onClick: () => toast.success('Restored!'),
            },
          })
        }
      >
        Show with Undo
      </Button>
      <Toaster />
    </>
  ),
};

export const PromiseFlow: Story = {
  render: () => (
    <>
      <Button
        onClick={() => {
          const promise = new Promise<{ items: number }>((resolve, reject) =>
            window.setTimeout(() => {
              if (Math.random() > 0.3) resolve({ items: 42 });
              else reject(new Error('Network down'));
            }, 1500)
          );
          toast.promise(promise, {
            loading: 'Syncing nodes…',
            success: (data) => `Synced ${data.items} nodes.`,
            error: (err) => `Sync failed: ${err.message}`,
          });
        }}
      >
        Run async task
      </Button>
      <Toaster />
    </>
  ),
};

export const LongDuration: Story = {
  render: () => (
    <>
      <Button
        onClick={() =>
          toast.warning('Sticky for 10 s.', {
            duration: 10_000,
          })
        }
      >
        10s warning
      </Button>
      <Toaster />
    </>
  ),
};

export const TopCenter: Story = {
  render: () => (
    <>
      <Button onClick={() => toast.info('Hello from the top!')}>Top center toast</Button>
      <Toaster position="top-center" />
    </>
  ),
};

export const Stacked: Story = {
  render: () => (
    <>
      <Button
        onClick={() => {
          toast.success('First');
          window.setTimeout(() => toast.info('Second'), 200);
          window.setTimeout(() => toast.warning('Third'), 400);
          window.setTimeout(() => toast.error('Fourth'), 600);
        }}
      >
        Trigger 4 toasts
      </Button>
      <Toaster />
    </>
  ),
};

export const ProgrammaticDismiss: Story = {
  render: () => {
    const [id, setId] = useState<string | number | null>(null);
    return (
      <div className="flex gap-2">
        <Button
          onClick={() => {
            const newId = toast.loading('Long-running task…', { duration: 30_000 });
            setId(newId);
          }}
        >
          Start task
        </Button>
        <Button
          variant="secondary"
          disabled={!id}
          onClick={() => {
            if (id !== null) {
              toast.dismiss(id);
              setId(null);
            }
          }}
        >
          Dismiss it
        </Button>
        <Toaster />
      </div>
    );
  },
};

/**
 * The toasts as they look on screen, kept (`duration: Infinity`) and expanded (`expand` on the
 * Toaster) instead of stacked: a title, a description, an action, then the four status toasts
 * (success, info, warning, error), which take the `AlertBanner` palette on an opaque surface.
 */
export const Open: Story = {
  beforeEach: dismissLeftovers,
  parameters: portalDocsParams.lg(),
  render: function Render() {
    useEffect(
      () =>
        keepOpen(() => [
          toast('Settings updated', { duration: Infinity }),
          toast('Invite sent', {
            description: 'sarah@example.com will get a link that expires in 7 days.',
            duration: Infinity,
          }),
          toast('Export ready', {
            description: 'servers-2026-01.csv, 1.2 MB.',
            duration: Infinity,
            action: { label: 'Download', onClick: () => {} },
          }),
          ...showStatusToasts(),
        ]),
      []
    );
    return <Toaster expand visibleToasts={7} />;
  },
};

export const OpenChecks: Story = {
  ...Open,
  tags: ['!dev', '!autodocs'],
  play: async () => {
    await waitFor(() => expect(document.querySelectorAll('[data-sonner-toast]')).toHaveLength(7));
    // Each toast fades in once mounted.
    await waitFor(() => expect(within(document.body).getByText('Settings updated')).toBeVisible());
    await waitFor(() =>
      expect(within(document.body).getByText('Could not save changes')).toBeVisible()
    );
    // Unstyled, sonner gives a toast no width: they all take the toaster's, whatever they say.
    const widths = [...document.querySelectorAll('[data-sonner-toast]')].map(
      (toastEl) => toastEl.getBoundingClientRect().width
    );
    expect(Math.min(...widths)).toBeGreaterThan(300);
    expect(Math.max(...widths)).toBe(Math.min(...widths));
  },
};

/**
 * With `showTimeLeft`, a thin bar at the bottom of each toast runs out with the time it has left, in
 * the color of the toast. It stops while the pointer is over the stack, and starts again from there.
 */
export const TimeLeft: Story = {
  beforeEach: dismissLeftovers,
  // A bar that runs has no still picture.
  tags: ['no-capture'],
  parameters: portalDocsParams.lg(),
  render: function Render() {
    const show = () => [
      toast('Settings updated', { duration: 20_000 }),
      toast.success('Backup completed', {
        description: '3.2 GB transferred to S3 in 8.4 s.',
        duration: 17_000,
      }),
      toast.info('New version available', { duration: 14_000 }),
      toast.warning('Disk space low', {
        description: '12% left on /var/lib.',
        duration: 11_000,
      }),
      toast.error('Could not save changes', { duration: 8000 }),
    ];
    useEffect(() => keepOpen(show), []);
    return (
      <div className="p-6">
        <Button onClick={show}>Show the toasts</Button>
        <Toaster showTimeLeft expand visibleToasts={5} />
      </div>
    );
  },
};

// ── Interaction tests ────────────────────────────────────────────────────────

export const ClickShowsToast: Story = {
  tags: ['!dev'],
  render: () => (
    <>
      <Button onClick={() => toast('Clicked')}>Trigger</Button>
      <Toaster />
    </>
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Trigger' }));
    // Sonner renders into a portal at the end of <body>; query document.
    await waitFor(() => expect(document.querySelector('[data-sonner-toaster]')).not.toBeNull());
    await waitFor(() => expect(document.body.textContent || '').toMatch(/Clicked/));
  },
};

// The test browser reports `prefers-color-scheme: light`, so the toaster must
// take dark from the `.dark` class on <html>, then follow a switch to sand.
export const FollowsCosmosTheme: Story = {
  tags: ['!dev', '!autodocs'],
  globals: { theme: 'dark' },
  render: () => (
    <>
      <Button onClick={() => toast('Themed')}>Trigger</Button>
      <Toaster />
    </>
  ),
  play: async ({ canvas }) => {
    await expect(window.matchMedia('(prefers-color-scheme: dark)').matches).toBe(false);
    await userEvent.click(canvas.getByRole('button', { name: 'Trigger' }));
    const toaster = () => document.querySelector('[data-sonner-toaster]');
    await waitFor(() => expect(toaster()).toHaveAttribute('data-sonner-theme', 'dark'));
    const root = document.documentElement;
    root.classList.replace('dark', 'sand');
    try {
      await waitFor(() => expect(toaster()).toHaveAttribute('data-sonner-theme', 'light'));
    } finally {
      root.classList.replace('sand', 'dark');
    }
  },
};

export const ActionFiresHandler: Story = {
  tags: ['!dev'],
  render: (args) => {
    const extra = args as unknown as { onUndo: () => void };
    return (
      <>
        <Button
          onClick={() =>
            toast('With action', {
              action: { label: 'Undo', onClick: extra.onUndo },
            })
          }
        >
          Trigger
        </Button>
        <Toaster />
      </>
    );
  },
  args: { onUndo: fn() } as never,
  play: async ({ args, canvas }) => {
    const extra = args as unknown as { onUndo: ReturnType<typeof fn> };
    await userEvent.click(canvas.getByRole('button', { name: 'Trigger' }));
    await waitFor(() => {
      const undoBtn = document.querySelector('button[data-button]');
      expect(undoBtn).not.toBeNull();
    });
    const undoBtn = document.querySelector('button[data-button]') as HTMLButtonElement;
    // A plain click: Sonner calls setPointerCapture on pointerdown, and Firefox
    // rejects the synthetic pointer id of userEvent.click ("Invalid pointer id").
    fireEvent.click(undoBtn);
    await expect(extra.onUndo).toHaveBeenCalledTimes(1);
  },
};

// ── Palette tests ────────────────────────────────────────────────────────────

const THEMES = ['light', 'sand', 'dark', 'deep-blue'] as const;
const isDarkTheme = (theme: string) => theme === 'dark' || theme === 'deep-blue';

// The toast type sonner puts in `data-type`, the Cosmos theme token of its tint, and the intent an
// `AlertBanner` takes for the same meaning (`error` is `danger`).
const STATUS = [
  { type: 'success', tint: '--color-green-500', intent: 'success' },
  { type: 'info', tint: '--color-blue-500', intent: 'info' },
  { type: 'warning', tint: '--color-amber-500', intent: 'warning' },
  { type: 'error', tint: '--color-red-500', intent: 'danger' },
] as const;

// Canvas round trip: any CSS color (oklch, color-mix, hex…) as RGBA bytes.
const rgba = (color: string) => {
  const ctx = document.createElement('canvas').getContext('2d');
  if (!ctx) throw new Error('No 2D canvas context');
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 1, 1);
  return Array.from(ctx.getImageData(0, 0, 1, 1).data);
};

// A theme token as the current theme resolves it (a missing one would read as black).
const tokenRgba = (token: string) => {
  const value = getComputedStyle(document.documentElement).getPropertyValue(token).trim();
  if (!value) throw new Error(`${token} is not defined`);
  return rgba(value);
};

// `fg` laid over the opaque `bg`, as the browser blends an alpha layer.
const over = (fg: number[], bg: number[]) =>
  [0, 1, 2].map((i) => Math.round((fg[i] * fg[3] + bg[i] * (255 - fg[3])) / 255));

const near = (a: number[], b: number[], tolerance = 3) =>
  a.slice(0, 3).every((channel, i) => Math.abs(channel - b[i]) <= tolerance);

const toastOfType = (type: string) => {
  const found = document.querySelector<HTMLElement>(`[data-sonner-toast][data-type="${type}"]`);
  if (!found) throw new Error(`No ${type} toast`);
  return found;
};

// A toast with no type (`toast('…')`) has no `data-type`: found by what it says.
const toastWithText = (text: string) => {
  const found = within(document.body).getByText(text).closest<HTMLElement>('[data-sonner-toast]');
  if (!found) throw new Error(`No toast says "${text}"`);
  return found;
};

const toastPart = (toastEl: Element, selector: string) => {
  const found = toastEl.querySelector<HTMLElement>(selector);
  if (!found) throw new Error(`No ${selector} in the toast`);
  return found;
};

/**
 * Runs `check` under each Cosmos theme: switches the class on <html>, waits for the Toaster to
 * take the matching `data-sonner-theme` (it follows the class after a render, and sonner's dark
 * rules key on that attribute), then calls it. Transitions are off meanwhile. A failure names its
 * theme.
 */
const eachTheme = async (check: (theme: (typeof THEMES)[number]) => void) => {
  const root = document.documentElement;
  const saved = root.className;
  const noTransitions = document.createElement('style');
  noTransitions.textContent = '*, *::before, *::after { transition: none !important; }';
  document.head.append(noTransitions);
  try {
    for (const theme of THEMES) {
      root.classList.remove('sand', 'dark', 'deep-blue');
      if (theme !== 'light') root.classList.add(theme);
      await waitFor(() =>
        expect(document.querySelector('[data-sonner-toaster]')).toHaveAttribute(
          'data-sonner-theme',
          isDarkTheme(theme) ? 'dark' : 'light'
        )
      );
      try {
        check(theme);
      } catch (error) {
        throw new Error(`[${theme}] ${(error as Error).message}`, { cause: error });
      }
    }
  } finally {
    root.className = saved;
    noTransitions.remove();
  }
};

const waitForToasts = (count: number) =>
  waitFor(() => expect(document.querySelectorAll('[data-sonner-toast]')).toHaveLength(count));

export const StatusToastsAreOpaque: Story = {
  beforeEach: dismissLeftovers,
  tags: ['!dev', '!autodocs'],
  render: function Render() {
    useEffect(() => keepOpen(showStatusToasts), []);
    return <Toaster expand visibleToasts={4} />;
  },
  play: async () => {
    await waitForToasts(4);
    await eachTheme((theme) => {
      for (const { type, tint } of STATUS) {
        const background = rgba(getComputedStyle(toastOfType(type)).backgroundColor);
        expect(background[3], `${type}: the background lets the page through`).toBe(255);
        // In the dark themes, the `-500/10` tint on the panel, in one layer. The tolerance covers
        // the success tint, which is outside sRGB: mixed as it is, it lands a few levels off the
        // same color clamped first.
        if (isDarkTheme(theme)) {
          const expected = over(
            [...tokenRgba(tint).slice(0, 3), 25.5],
            tokenRgba('--color-bg-panel')
          );
          expect(near(background, expected, 8), `${type}: ${background} is not ${expected}`).toBe(
            true
          );
        }
      }
    });
  },
};

export const StatusToastsMatchAlertBanner: Story = {
  beforeEach: dismissLeftovers,
  tags: ['!dev', '!autodocs'],
  render: function Render() {
    useEffect(() => keepOpen(showStatusToasts), []);
    return (
      <div className="flex max-w-md flex-col gap-2">
        {STATUS.map(({ type, intent }) => (
          <AlertBanner key={type} intent={intent} title={`${type} banner`}>
            Same intent as the {type} toast.
          </AlertBanner>
        ))}
        <Toaster expand visibleToasts={4} />
      </div>
    );
  },
  play: async ({ canvas }) => {
    await waitForToasts(4);
    const banners = canvas.getAllByRole('alert');
    expect(banners).toHaveLength(STATUS.length);
    await eachTheme(() => {
      STATUS.forEach(({ type }, i) => {
        const banner = banners[i];
        const toastEl = toastOfType(type);
        const bannerTitle = toastPart(banner, 'p');
        expect(getComputedStyle(toastPart(toastEl, '[data-title]')).color, `${type} text`).toBe(
          getComputedStyle(bannerTitle).color
        );
        expect(getComputedStyle(toastEl).borderTopColor, `${type} border`).toBe(
          getComputedStyle(banner).borderTopColor
        );
        // The banner's translucent tint, on the panel the toast mixes it with.
        const expected = over(
          rgba(getComputedStyle(banner).backgroundColor),
          tokenRgba('--color-bg-panel')
        );
        const background = rgba(getComputedStyle(toastEl).backgroundColor);
        expect(near(background, expected, 8), `${type}: ${background} is not ${expected}`).toBe(
          true
        );
      });
    });
  },
};

export const StatusToastsAreReadable: Story = {
  beforeEach: dismissLeftovers,
  tags: ['!dev', '!autodocs'],
  render: function Render() {
    useEffect(() => keepOpen(showStatusToasts), []);
    return <Toaster expand visibleToasts={4} />;
  },
  play: async () => {
    await waitForToasts(4);
    // The contrast pass renders light, sand and deep-blue; `dark` is not part of it.
    await eachTheme(() => {
      for (const { type } of STATUS) {
        const toastEl = toastOfType(type);
        expectTextContrast(toastPart(toastEl, '[data-title]'));
        expectTextContrast(toastPart(toastEl, '[data-description]'));
      }
      expectTextContrast(toastPart(toastOfType('info'), 'button[data-action]'));
    });
  },
};

export const NeutralToastsShareTheCard: Story = {
  beforeEach: dismissLeftovers,
  tags: ['!dev', '!autodocs'],
  render: function Render() {
    useEffect(
      () =>
        keepOpen(() => [
          toast('Plain toast', { duration: Infinity }),
          toast.loading('Loading toast', { duration: Infinity }),
        ]),
      []
    );
    return <Toaster expand />;
  },
  play: async () => {
    await waitForToasts(2);
    await eachTheme((theme) => {
      const dark = isDarkTheme(theme);
      const card = {
        backgroundColor: tokenRgba(dark ? '--color-gray-900' : '--color-white'),
        borderTopColor: tokenRgba(dark ? '--color-gray-700' : '--color-gray-200'),
        color: tokenRgba(dark ? '--color-white' : '--color-gray-900'),
      };
      const colors = ['backgroundColor', 'borderTopColor', 'color'] as const;
      for (const [name, toastEl] of [
        ['default', toastWithText('Plain toast')],
        ['loading', toastOfType('loading')],
      ] as const) {
        for (const property of colors) {
          const actual = rgba(getComputedStyle(toastEl)[property]);
          expect(near(actual, card[property], 1), `${name} ${property}`).toBe(true);
          expect(actual[3], `${name} ${property} is translucent`).toBe(255);
        }
      }
    });
  },
};

// Sonner hides the content of the toasts behind the front one in its own styled mode: unstyled,
// the card does it.
export const StackedToastsHideBehindContent: Story = {
  beforeEach: dismissLeftovers,
  tags: ['!dev', '!autodocs'],
  render: function Render() {
    useEffect(
      () =>
        keepOpen(() => [
          toast.success('First', { duration: Infinity }),
          toast.info('Second', { duration: Infinity }),
          toast.warning('Third', { duration: Infinity }),
        ]),
      []
    );
    return <Toaster />;
  },
  play: async () => {
    await waitForToasts(3);
    const toasts = [...document.querySelectorAll<HTMLElement>('[data-sonner-toast]')];
    for (const toastEl of toasts) expect(toastEl).toHaveAttribute('data-expanded', 'false');
    await waitFor(() => {
      for (const toastEl of toasts) {
        const front = toastEl.getAttribute('data-front') === 'true';
        for (const part of toastEl.children) {
          expect(getComputedStyle(part).opacity, `${toastEl.textContent}: ${part.tagName}`).toBe(
            front ? '1' : '0'
          );
        }
      }
    });
  },
};

// Sonner's dark theme sets the description and the close button to its own grays, with rules that
// are not scoped to its styled mode: the toast takes the Cosmos neutrals in spite of them.
export const DarkThemeKeepsCosmosNeutrals: Story = {
  beforeEach: dismissLeftovers,
  tags: ['!dev', '!autodocs'],
  render: function Render() {
    useEffect(
      () =>
        keepOpen(() => [
          toast.success('Backup completed', {
            description: '3.2 GB transferred to S3 in 8.4 s.',
            duration: Infinity,
          }),
        ]),
      []
    );
    return <Toaster expand />;
  },
  play: async () => {
    await waitForToasts(1);
    await eachTheme((theme) => {
      const dark = isDarkTheme(theme);
      const toastEl = toastOfType('success');
      const description = rgba(getComputedStyle(toastPart(toastEl, '[data-description]')).color);
      expect(near(description, tokenRgba(dark ? '--color-gray-400' : '--color-gray-600'), 1)).toBe(
        true
      );
      const closeButton = getComputedStyle(toastPart(toastEl, '[data-close-button]'));
      const colors = {
        backgroundColor: dark ? '--color-gray-900' : '--color-white',
        borderTopColor: dark ? '--color-gray-700' : '--color-gray-200',
        color: dark ? '--color-gray-400' : '--color-gray-500',
      };
      for (const [property, token] of Object.entries(colors)) {
        const actual = rgba(closeButton[property as keyof typeof colors]);
        expect(near(actual, tokenRgba(token), 1), `close button ${property}`).toBe(true);
      }
    });
  },
};

export const ButtonsShowFocusRing: Story = {
  beforeEach: dismissLeftovers,
  tags: ['!dev', '!autodocs'],
  render: function Render() {
    useEffect(
      () =>
        keepOpen(() => [
          toast('Email moved to Trash.', {
            duration: Infinity,
            action: { label: 'Undo', onClick: () => {} },
            cancel: { label: 'Keep', onClick: () => {} },
          }),
        ]),
      []
    );
    return <Toaster expand />;
  },
  play: async () => {
    await waitForToasts(1);
    const toastEl = toastWithText('Email moved to Trash.');
    await expectFocusRing(toastPart(toastEl, 'button[data-action]'));
    await expectFocusRing(toastPart(toastEl, 'button[data-cancel]'));
    await expectFocusRing(toastPart(toastEl, 'button[data-close-button]'));
  },
};

// The stack opens in the corner at the end of the line, unless the host says where.
const toasterAt = (x: 'left' | 'right') => {
  const toaster = document.querySelector<HTMLElement>('[data-sonner-toaster]')!;
  expect(toaster).toHaveAttribute('data-x-position', x);
  const rect = document.querySelector('[data-sonner-toast]')!.getBoundingClientRect();
  // On the side of the screen it was asked on.
  if (x === 'right') expect(rect.left).toBeGreaterThan(window.innerWidth / 2);
  else expect(rect.right).toBeLessThan(window.innerWidth / 2);
};

export const StackOpensAtTheEndOfTheLine: Story = {
  beforeEach: dismissLeftovers,
  tags: ['!dev', '!autodocs'],
  parameters: { layout: 'fullscreen' },
  render: function Render() {
    useEffect(() => keepOpen(() => [toast('Backup completed', { duration: Infinity })]), []);
    return <Toaster />;
  },
  play: async () => {
    await waitForToasts(1);
    // Bottom right while the page reads left to right, bottom left once it reads right to left,
    // and back: the page's `dir` is followed while the toast is on screen.
    await inDirection('ltr', () => waitFor(() => toasterAt('right')));
    await inDirection('rtl', () => waitFor(() => toasterAt('left')));
    await inDirection('ltr', () => waitFor(() => toasterAt('right')));
  },
};

export const StackKeepsThePositionTheHostGives: Story = {
  beforeEach: dismissLeftovers,
  tags: ['!dev', '!autodocs'],
  parameters: { layout: 'fullscreen' },
  render: function Render() {
    useEffect(() => keepOpen(() => [toast('Backup completed', { duration: Infinity })]), []);
    return <Toaster position="bottom-right" />;
  },
  play: async () => {
    await waitForToasts(1);
    await inDirection('rtl', () => waitFor(() => toasterAt('right')));
  },
};

export const StackTakesTheDirectionOfTheToaster: Story = {
  beforeEach: dismissLeftovers,
  tags: ['!dev', '!autodocs'],
  parameters: { layout: 'fullscreen' },
  render: function Render() {
    useEffect(() => keepOpen(() => [toast('Backup completed', { duration: Infinity })]), []);
    return <Toaster dir="rtl" />;
  },
  play: async () => {
    await waitForToasts(1);
    await inDirection('ltr', () => waitFor(() => toasterAt('left')));
  },
};

/** The close button sits on the corner at the start of the toast, the right one in right to left. */
export const CloseButtonSitsOnTheStartCorner: Story = {
  beforeEach: dismissLeftovers,
  tags: ['!dev', '!autodocs'],
  parameters: { layout: 'fullscreen' },
  render: function Render() {
    useEffect(() => keepOpen(() => [toast('Backup completed', { duration: Infinity })]), []);
    return <Toaster />;
  },
  play: async () => {
    await waitForToasts(1);
    for (const dir of ['ltr', 'rtl'] as const) {
      await inDirection(dir, () =>
        waitFor(() => {
          const toastEl = document.querySelector('[data-sonner-toast]')!.getBoundingClientRect();
          const close = document.querySelector('[data-close-button]')!.getBoundingClientRect();
          const center = close.left + close.width / 2;
          // Centred on the corner, give or take the offset that pulls it out of the toast.
          if (dir === 'ltr') expect(Math.abs(center - toastEl.left)).toBeLessThan(close.width);
          else expect(Math.abs(center - toastEl.right)).toBeLessThan(close.width);
        })
      );
    }
  },
};

/** The provider names the close button of a toast and the region, and the toaster's own `labels` win over it. */
export const TranslatedByLabels: Story = {
  tags: ['!dev', '!autodocs'],
  beforeEach: dismissLeftovers,
  render: function Render() {
    useEffect(() => keepOpen(() => [toast('Enregistré', { duration: Infinity })]), []);
    return (
      <LabelsProvider labels={{ toaster: { close: 'Fermer la notification', region: 'Avis' } }}>
        <Toaster labels={{ region: 'Messages' }} />
      </LabelsProvider>
    );
  },
  play: async () => {
    const body = within(document.body);
    await expect(
      await body.findByRole('button', { name: 'Fermer la notification' })
    ).toBeInTheDocument();
    // The toaster's own region name wins over the provider's; sonner adds its hotkey after it.
    await expect(body.getByRole('region', { name: /^Messages/ })).toBeInTheDocument();
  },
};

// ── Time left ────────────────────────────────────────────────────────────────

const timeLeftOf = (toastEl: Element) => toastEl.querySelector<HTMLElement>('[data-time-left]');

const timeLeftBar = (text: string) => {
  const bar = timeLeftOf(toastWithText(text));
  if (!bar) throw new Error(`No time left on "${text}"`);
  return bar;
};

// How much of the bar is left, from 1 to 0: what shows, whatever draws it.
const shareLeft = (bar: HTMLElement) => bar.getBoundingClientRect().width / bar.offsetWidth;

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// The share left on the last frame before sonner takes the toast away.
const shareLeftAtTheEnd = (text: string) =>
  new Promise<number>((resolve) => {
    const toastEl = toastWithText(text);
    const bar = timeLeftBar(text);
    let last = shareLeft(bar);
    const look = () => {
      if (!toastEl.isConnected || toastEl.dataset.removed === 'true') return resolve(last);
      last = shareLeft(bar);
      requestAnimationFrame(look);
    };
    look();
  });

// A Toaster whose toasts are shown as the story mounts.
const withToasts = (show: () => ToastId[], props: ComponentProps<typeof Toaster>) =>
  function Render() {
    useEffect(() => keepOpen(show), []);
    return <Toaster {...props} />;
  };

/** The bar is an option: a Toaster that does not ask for it draws none. */
export const NoTimeLeftByDefault: Story = {
  beforeEach: dismissLeftovers,
  tags: ['!dev', '!autodocs'],
  render: withToasts(() => [toast('Settings updated', { duration: 10_000 })], {}),
  play: async () => {
    await waitForToasts(1);
    await pause(100);
    await expect(document.querySelector('[data-time-left]')).toBeNull();
  },
};

/** The bar is empty when the toast goes, for the Toaster's `duration` and for a toast's own. */
export const TimeLeftEndsWithTheToast: Story = {
  beforeEach: dismissLeftovers,
  tags: ['!dev', '!autodocs'],
  render: withToasts(() => [toast('Two seconds'), toast('A second more', { duration: 3000 })], {
    showTimeLeft: true,
    duration: 2000,
  }),
  play: async () => {
    await waitForToasts(2);
    await waitFor(() => expect(shareLeft(timeLeftBar('Two seconds'))).toBeGreaterThan(0.5));
    const ends = await Promise.all([
      shareLeftAtTheEnd('Two seconds'),
      shareLeftAtTheEnd('A second more'),
    ]);
    for (const share of ends) await expect(share).toBeLessThan(0.15);
  },
};

/** Each bar takes the time of its own toast, whatever else is on screen and wherever it stands. */
export const TimeLeftIsThatOfEachToast: Story = {
  beforeEach: dismissLeftovers,
  tags: ['!dev', '!autodocs'],
  render: withToasts(
    () => [
      toast('Stays', { duration: Infinity }),
      toast('Nine seconds', { duration: 9000 }),
      toast.loading('Loading'),
      toast('At the top', { duration: 7000, position: 'top-center' }),
      toast('The default'),
      toast('Five seconds', { duration: 5000 }),
    ],
    { showTimeLeft: true, duration: 6000 }
  ),
  play: async () => {
    await waitForToasts(6);
    const durationOf = (text: string) =>
      timeLeftBar(text).getAnimations()[0]?.effect?.getTiming().duration;
    await waitFor(() => expect(durationOf('Five seconds')).toBe(5000));
    await expect(durationOf('Nine seconds')).toBe(9000);
    await expect(durationOf('At the top')).toBe(7000);
    await expect(durationOf('The default')).toBe(6000);
    await expect(timeLeftOf(toastWithText('Stays'))).toBeNull();
    await expect(timeLeftOf(toastWithText('Loading'))).toBeNull();
    await expect(timeLeftBar('Nine seconds')).toHaveAttribute('aria-hidden', 'true');
  },
};

/** The toasts shown before the Toaster is there have their bar too. */
export const TimeLeftOfToastsShownBeforeTheToaster: Story = {
  tags: ['!dev', '!autodocs'],
  beforeEach: () => {
    toast.dismiss();
    const ids = [
      toast('First', { duration: 9000 }),
      toast('Second', { duration: 7000 }),
      toast('Third', { duration: 5000 }),
    ];
    return () => ids.forEach((id) => toast.dismiss(id));
  },
  render: () => <Toaster showTimeLeft />,
  play: async () => {
    await waitForToasts(3);
    const durationOf = (text: string) =>
      timeLeftBar(text).getAnimations()[0]?.effect?.getTiming().duration;
    await waitFor(() => expect(durationOf('Third')).toBe(5000));
    await expect(durationOf('Second')).toBe(7000);
    await expect(durationOf('First')).toBe(9000);
  },
};

/** Two Toasters told apart by their `id` draw the bars of their own toasts. */
export const TimeLeftOfTwoToasters: Story = {
  beforeEach: dismissLeftovers,
  tags: ['!dev', '!autodocs'],
  render: function Render() {
    useEffect(
      () =>
        keepOpen(() => [
          toast('On the left', { duration: 9000, toasterId: 'left' }),
          toast('On the right', { duration: 5000, toasterId: 'right' }),
        ]),
      []
    );
    return (
      <>
        <Toaster showTimeLeft id="left" position="bottom-left" labels={{ region: 'Left' }} />
        <Toaster showTimeLeft id="right" position="bottom-right" labels={{ region: 'Right' }} />
      </>
    );
  },
  play: async () => {
    await waitForToasts(2);
    const durationOf = (text: string) =>
      timeLeftBar(text).getAnimations()[0]?.effect?.getTiming().duration;
    await waitFor(() => expect(durationOf('On the right')).toBe(5000));
    await expect(durationOf('On the left')).toBe(9000);
    await expect(document.querySelectorAll('[data-time-left]')).toHaveLength(2);
  },
};

// Holds the toast past its time, then lets it go: the bar stands still meanwhile, and is empty when
// the toast leaves, which it would not be if sonner's timer and the bar had stopped apart.
const holdsAndLetsGo = async (hold: () => Promise<void>, letGo: () => Promise<void>) => {
  await waitForToasts(1);
  const bar = await waitFor(() => timeLeftBar('Held'));
  await waitFor(() => expect(shareLeft(bar)).toBeLessThan(0.8));
  await hold();
  await pause(50);
  const held = shareLeft(bar);
  await expect(held).toBeGreaterThan(0.2);
  await pause(1700);
  await expect(toastWithText('Held').dataset.removed).toBe('false');
  await expect(Math.abs(shareLeft(bar) - held)).toBeLessThan(0.01);
  await letGo();
  await expect(await shareLeftAtTheEnd('Held')).toBeLessThan(0.15);
};

const heldByThePointer = async () => {
  const user = userEvent.setup();
  await holdsAndLetsGo(
    () => user.hover(toastWithText('Held')),
    () => user.unhover(toastWithText('Held'))
  );
};

/** The pointer over the stack stops the bar with sonner's timer, and both go on from there. */
export const TimeLeftStopsUnderThePointer: Story = {
  beforeEach: dismissLeftovers,
  tags: ['!dev', '!autodocs'],
  render: withToasts(() => [toast('Held', { duration: 2000 })], { showTimeLeft: true }),
  play: heldByThePointer,
};

/** The same with `expand`, where sonner says the stack is expanded the whole time. */
export const TimeLeftStopsUnderThePointerWhenExpanded: Story = {
  beforeEach: dismissLeftovers,
  tags: ['!dev', '!autodocs'],
  render: withToasts(() => [toast('Held', { duration: 2000 })], {
    showTimeLeft: true,
    expand: true,
  }),
  play: heldByThePointer,
};

/** A tab in the background stops both as well. */
export const TimeLeftStopsInTheBackground: Story = {
  beforeEach: dismissLeftovers,
  tags: ['!dev', '!autodocs'],
  render: withToasts(() => [toast('Held', { duration: 2000 })], { showTimeLeft: true }),
  play: async () => {
    const setHidden = async (hidden: boolean) => {
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => hidden });
      document.dispatchEvent(new Event('visibilitychange'));
    };
    try {
      await holdsAndLetsGo(
        () => setHidden(true),
        () => setHidden(false)
      );
    } finally {
      Reflect.deleteProperty(document, 'hidden');
    }
  },
};

/** The stack opened from the keyboard waits until Escape, and the bar with it. */
export const TimeLeftStopsOnTheHotkey: Story = {
  beforeEach: dismissLeftovers,
  tags: ['!dev', '!autodocs'],
  render: withToasts(() => [toast('Held', { duration: 2000 })], { showTimeLeft: true }),
  play: async () => {
    const user = userEvent.setup();
    await holdsAndLetsGo(
      () => user.keyboard('{Alt>}{t}{/Alt}'),
      () => user.keyboard('{Escape}')
    );
  },
};

/** Updating a toast gives it its time back, and the bar says so. */
export const TimeLeftStartsAgainOnAnUpdate: Story = {
  beforeEach: dismissLeftovers,
  tags: ['!dev', '!autodocs'],
  render: withToasts(() => [toast('Uploading 1 of 2', { id: 'upload', duration: 2500 })], {
    showTimeLeft: true,
  }),
  play: async () => {
    await waitForToasts(1);
    await waitFor(() => expect(shareLeft(timeLeftBar('Uploading 1 of 2'))).toBeLessThan(0.6));
    toast('Uploading 2 of 2', { id: 'upload' });
    await waitFor(() => expect(shareLeft(timeLeftBar('Uploading 2 of 2'))).toBeGreaterThan(0.8));
    await expect(await shareLeftAtTheEnd('Uploading 2 of 2')).toBeLessThan(0.15);
  },
};

/** A promise has no bar while it is pending, and one as soon as it is settled. */
export const TimeLeftOfAPromiseStartsWhenItSettles: Story = {
  beforeEach: dismissLeftovers,
  tags: ['!dev', '!autodocs'],
  render: function Render() {
    const [settle] = useState(() => {
      let resolve = () => {};
      const promise = new Promise<void>((done) => (resolve = done));
      return { promise, resolve: () => resolve() };
    });
    useEffect(() => {
      toast.promise(settle.promise, { loading: 'Syncing', success: 'Synced', duration: 2000 });
    }, [settle]);
    return (
      <>
        <Button onClick={settle.resolve}>Settle</Button>
        <Toaster showTimeLeft />
      </>
    );
  },
  play: async ({ canvas }) => {
    await waitForToasts(1);
    await pause(300);
    await expect(timeLeftOf(toastWithText('Syncing'))).toBeNull();
    fireEvent.click(canvas.getByRole('button', { name: 'Settle' }));
    await waitFor(() => expect(shareLeft(timeLeftBar('Synced'))).toBeGreaterThan(0.8));
    await expect(await shareLeftAtTheEnd('Synced')).toBeLessThan(0.15);
  },
};

/** The bar empties towards the start of the line, clear of the rounded corners. */
export const TimeLeftEmptiesTowardsTheStart: Story = {
  beforeEach: dismissLeftovers,
  tags: ['!dev', '!autodocs'],
  parameters: { layout: 'fullscreen' },
  render: withToasts(() => [toast('Backup completed', { duration: 4000 })], { showTimeLeft: true }),
  play: async () => {
    for (const dir of ['ltr', 'rtl'] as const) {
      await inDirection(dir, async () => {
        // The stack changes corner with the direction, and sonner gives the toast its time back.
        await waitFor(() => toasterAt(dir === 'ltr' ? 'right' : 'left'));
        await waitFor(() => expect(shareLeft(timeLeftBar('Backup completed'))).toBeLessThan(0.7));
        const card = toastWithText('Backup completed').getBoundingClientRect();
        const bar = timeLeftBar('Backup completed').getBoundingClientRect();
        const start = dir === 'ltr' ? bar.left - card.left : card.right - bar.right;
        const end = dir === 'ltr' ? card.right - bar.right : bar.left - card.left;
        await expect(start).toBeGreaterThanOrEqual(12);
        await expect(start).toBeLessThan(15);
        await expect(end).toBeGreaterThan(60);
        await expect(bar.height).toBeCloseTo(2, 0);
        await expect(card.bottom - bar.bottom).toBeLessThan(2);
      });
    }
  },
};

/** With reduced motion there is no bar: one that stands still would say nothing. */
export const NoTimeLeftWithReducedMotion: Story = {
  beforeEach: dismissLeftovers,
  tags: ['!dev', '!autodocs'],
  globals: { motion: 'reduced' },
  render: withToasts(() => [toast('Backup completed', { duration: 10_000 })], {
    showTimeLeft: true,
  }),
  play: async () => {
    await waitForToasts(1);
    await waitFor(() => expect(timeLeftBar('Backup completed')).not.toBeVisible());
  },
};

/** The bar takes the color of the toast, softened, in every theme. */
export const TimeLeftTakesTheIntentColor: Story = {
  beforeEach: dismissLeftovers,
  tags: ['!dev', '!autodocs'],
  render: withToasts(
    () => [
      toast('Plain toast', { duration: 60_000 }),
      toast.success('success', { duration: 60_000 }),
      toast.info('info', { duration: 60_000 }),
      toast.warning('warning', { duration: 60_000 }),
      toast.error('error', { duration: 60_000 }),
    ],
    { showTimeLeft: true, expand: true, visibleToasts: 5 }
  ),
  play: async () => {
    await waitForToasts(5);
    await waitFor(() => expect(document.querySelectorAll('[data-time-left]')).toHaveLength(5));
    await eachTheme(() => {
      for (const toastEl of document.querySelectorAll<HTMLElement>('[data-sonner-toast]')) {
        const text = rgba(getComputedStyle(toastEl).color);
        const bar = rgba(getComputedStyle(timeLeftOf(toastEl)!).backgroundColor);
        expect(near(bar, text, 6), `${toastEl.textContent}: ${bar} is not ${text}`).toBe(true);
        expect(Math.abs(bar[3] - 102), `${toastEl.textContent}: ${bar[3]}`).toBeLessThan(3);
      }
    });
  },
};
