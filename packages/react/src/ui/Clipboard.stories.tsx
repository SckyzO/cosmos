import type { Meta, StoryObj } from '@storybook/react-vite';
import { Copy } from 'lucide-react';
import { useId, useState } from 'react';
import { expect, fn, screen, spyOn, userEvent, waitFor, within } from 'storybook/test';
import { Input } from '../forms/Input';
import { Textarea } from '../forms/Textarea';
import {
  expectFocusRing,
  expectTextContrastOnTint,
  inEachTheme,
  startOffset,
} from '../storybook-helpers';
import { isFading, tokenMs, transitionMs } from '../storybook-motion';
import { SectionCard } from '../templates';
import { Button, type ButtonIntent, type ButtonSize, type ButtonVariant } from './Button';
import { Clipboard } from './Clipboard';
import { LabelsProvider } from '../labels/LabelsProvider';
import { Modal } from './Modal';
import { Popover } from './Popover';

const meta = {
  title: 'Atoms/Clipboard',
  component: Clipboard,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  args: { value: 'Hello world!' },
} satisfies Meta<typeof Clipboard>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Copying turns the icon into a check, with a cross-fade, for a second and a half. */
export const IconDefault: Story = { parameters: { settleMotion: false } };

export const ButtonWithLabel: Story = {
  parameters: { settleMotion: false },
  args: { variant: 'button' },
};

export const SizeMd: Story = {
  args: { size: 'md', variant: 'button' },
};

/** `buttonVariant` draws it as a `Button`: here the main action of a dialog, next to a real one. */
export const AsAButton: Story = {
  args: {
    variant: 'button',
    buttonVariant: 'primary',
    size: 'md',
    value: 'curl -fsSL https://example.com/install.sh | sh',
    labels: { copy: 'Copy the script' },
  },
  render: (args) => (
    <div className="flex flex-wrap gap-2">
      <Button variant="secondary">Close</Button>
      <Clipboard {...args} />
    </div>
  ),
};

const VARIANTS: ButtonVariant[] = ['primary', 'secondary', 'ghost', 'soft', 'link'];
const INTENTS: ButtonIntent[] = ['brand', 'success', 'warning', 'danger'];
const SIZES: ButtonSize[] = ['xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl'];

/** Every variant of `Button`, with each `intent`, and its disabled look. */
export const ButtonLooks: Story = {
  render: () => (
    <div className="space-y-3">
      {VARIANTS.map((variant) => (
        <div key={variant} className="flex flex-wrap items-center gap-3">
          {INTENTS.map((intent) => (
            <Clipboard
              key={intent}
              value={intent}
              variant="button"
              buttonVariant={variant}
              intent={intent}
            />
          ))}
          <Clipboard value="off" variant="button" buttonVariant={variant} disabled />
        </div>
      ))}
    </div>
  ),
};

export const Floating: Story = {
  render: (args) => (
    <div className="group relative inline-block rounded-lg bg-gray-900 p-6 pr-12 font-mono text-xs text-gray-200">
      <pre>npm install @sckyzo/cosmos-react</pre>
      <Clipboard {...args} className="absolute top-2 right-2" />
    </div>
  ),
  args: { value: 'npm install @sckyzo/cosmos-react', floating: true },
};

/** No border and no fill: the copy button of a row of actions, as under a chat reply. */
export const Plain: Story = {
  args: { plain: true },
};

export const PlainHasNoBorderNorFill: Story = {
  tags: ['!dev', '!autodocs'],
  args: { plain: true },
  play: async ({ canvas }) => {
    const style = getComputedStyle(canvas.getByRole('button', { name: 'Copy' }));
    await expect(style.borderTopWidth).toBe('0px');
    await expect(style.backgroundColor).toBe('rgba(0, 0, 0, 0)');
  },
};

export const CustomLabels: Story = {
  args: {
    variant: 'button',
    size: 'md',
    labels: { copy: 'Share link', copied: 'Link copied!' },
  },
};

export const LongDuration: Story = {
  args: { variant: 'button', duration: 3000 },
};

/**
 * When the browser refuses the copy, the button says so for `duration`, and `onError` tells the app.
 * Shown here with a browser that refuses once: the next click copies for real.
 */
export const Failed: Story = {
  args: { variant: 'button', duration: 60_000 },
  play: async ({ canvas }) => {
    const browser = stubBrowser({ clipboard: 'missing', execCommand: false });
    try {
      await userEvent.click(canvas.getByRole('button', { name: 'Copy' }));
      await canvas.findByRole('alert');
    } finally {
      browser.restore();
    }
  },
};

export const WithTextarea: Story = {
  render: () => {
    const snippet = `{
  "name": "@sckyzo/cosmos-react",
  "version": "1.0.0",
  "peerDependencies": {
    "react": "^19.0.0",
    "react-dom": "^19.0.0"
  }
}`;
    const id = useId();
    return (
      <div className="max-w-md">
        <label
          htmlFor={id}
          className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300"
        >
          package.json snippet
        </label>
        <div className="group relative">
          <Textarea
            id={id}
            readOnly
            value={snippet}
            rows={8}
            resize="none"
            className="font-mono text-xs"
          />
          <Clipboard value={snippet} floating className="absolute top-2 right-2" />
        </div>
        <p className="mt-1.5 text-xs text-gray-500 dark:text-gray-400">
          Hover the textarea to reveal the copy button.
        </p>
      </div>
    );
  },
};

export const Interactive: Story = {
  render: () => {
    const [last, setLast] = useState<string | null>(null);
    return (
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <code className="rounded border border-gray-200 bg-gray-50 px-2 py-1 text-xs dark:border-gray-700 dark:bg-gray-800">
            sk-XXXX-YYYY-ZZZZ
          </code>
          <Clipboard value="sk-XXXX-YYYY-ZZZZ" onCopy={(v) => setLast(v)} />
        </div>
        {last && (
          <p className="text-xs text-[var(--color-text-muted)]">
            Last copied: <code>{last}</code>
          </p>
        )}
      </div>
    );
  },
};

// ── Flowbite-inspired patterns ───────────────────────────────────────────────
// These stories mirror the canonical "copy" patterns from
// https://flowbite.com/docs/components/clipboard/ adapted to Cosmos primitives.

export const InsideInput: Story = {
  // Icon-only Clipboard layered ON TOP of a readonly Input — the button is
  // vertically centered in the field (top-1/2 + translate-y) and uses
  // `floating` so it has no border / transparent bg and blends with the
  // field instead of looking bolted on.
  render: () => {
    const id = useId();
    return (
      <div className="max-w-md">
        <label
          htmlFor={id}
          className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300"
        >
          Share link
        </label>
        <div className="relative">
          <Input
            id={id}
            readOnly
            value="https://cosmos.sckyzo.dev/invite/xK9pQ2mZ3vW8aR1n"
            className="pr-10 font-mono text-xs"
          />
          <Clipboard
            value="https://cosmos.sckyzo.dev/invite/xK9pQ2mZ3vW8aR1n"
            floating
            size="sm"
            className="absolute top-1/2 right-1.5 -translate-y-1/2 opacity-100"
          />
        </div>
      </div>
    );
  },
};

export const InputGroupWithCopy: Story = {
  // Three-segment connected group — prefix, input, brand-coloured button —
  // sharing a single border. Matches Flowbite's "Input group with copy"
  // (https://flowbite.com/docs/components/clipboard/) which is the
  // canonical "verify your URL" pattern.
  render: () => {
    const url = 'https://cosmos.sckyzo.dev';
    const id = useId();
    return (
      <div className="max-w-md">
        <label
          htmlFor={id}
          className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300"
        >
          Verify your website
        </label>
        <div className="flex items-stretch rounded-lg border border-gray-200 shadow-sm dark:border-gray-700">
          <span className="flex shrink-0 items-center rounded-s-lg border-r border-gray-200 bg-gray-50 px-3 text-sm text-gray-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-400">
            URL
          </span>
          <input
            id={id}
            readOnly
            value={url}
            className="flex-1 bg-white px-3 text-sm text-gray-900 focus:outline-none dark:bg-gray-800 dark:text-white"
          />
          <Clipboard
            value={url}
            variant="button"
            buttonVariant="primary"
            className="shrink-0 rounded-s-none"
          />
        </div>
        <p className="mt-1.5 text-xs text-gray-500 dark:text-gray-400">
          Security certificate is required for approval.
        </p>
      </div>
    );
  },
};

export const InputGroupWithCopyChecks: Story = {
  ...InputGroupWithCopy,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const button = canvas.getByRole('button', { name: 'Copy' });
    inEachTheme(() => expectTextContrastOnTint(button.querySelector('.lucide-copy')!));
    // The three parts stay joined: no gap, no corner in the middle, one height.
    const field = canvas.getByRole('textbox');
    const { width, height } = field.getBoundingClientRect();
    await expect(Math.abs(startOffset(button, field) - width)).toBeLessThan(1);
    await expect(Math.abs(button.getBoundingClientRect().height - height)).toBeLessThan(1);
    await expect(getComputedStyle(button).borderStartStartRadius).toBe('0px');
  },
};

export const ApiKeysCard: Story = {
  // Multi-row credentials card with Clipboard as an absolute overlay inside
  // each field (no second column needed). Matches Flowbite's "Card with API
  // keys" pattern. Footer mirrors the "Cancel / Next step" actions from
  // the reference for realism.
  render: () => {
    const baseId = useId();
    const keys = [
      { label: 'Cosmos account ID', value: '756593826' },
      { label: 'API key', value: 'f4h6sd3t-jsy63ind-hsgdt7rs-jdhf76st' },
      { label: 'Role ARN', value: '123456789012:user/Cosmos' },
    ];
    return (
      <div className="max-w-xl">
        <SectionCard
          title="Create a role with read-only in-line policy"
          desc="To give Cosmos read access, please create an IAM Role following the trust relationship and inline policy."
        >
          <div className="space-y-4">
            {keys.map((k, i) => (
              <div key={k.label}>
                <label
                  htmlFor={`${baseId}-${i}`}
                  className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300"
                >
                  {k.label}
                </label>
                <div className="relative">
                  <input
                    id={`${baseId}-${i}`}
                    readOnly
                    value={k.value}
                    className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5 pr-12 text-sm text-gray-900 focus:outline-none dark:border-gray-700 dark:bg-gray-800/60 dark:text-white"
                  />
                  <Clipboard
                    value={k.value}
                    floating
                    size="sm"
                    className="absolute top-1/2 right-1.5 -translate-y-1/2 opacity-100"
                  />
                </div>
              </div>
            ))}
            <div className="mt-2 flex justify-end gap-2 border-t border-gray-200 pt-4 dark:border-gray-800">
              <button
                type="button"
                className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
              >
                Cancel
              </button>
              <button
                type="button"
                className="bg-brand-500 hover:bg-brand-600 rounded-lg px-4 py-2 text-sm font-medium text-white transition-colors"
              >
                Next step
              </button>
            </div>
          </div>
        </SectionCard>
      </div>
    );
  },
};

// ── Interaction tests ────────────────────────────────────────────────────────
// `navigator.clipboard.writeText` rejects in the vitest browser sandbox (no user gesture, no
// permission): each test stubs what the browser answers, and restores it.
type BrowserStub = {
  /** `missing` is plain http: the browser gives no `navigator.clipboard`. */
  clipboard: 'works' | 'rejects' | 'missing';
  /** What `document.execCommand('copy')` answers. */
  execCommand?: boolean;
};

// What the page has selected: the text of a focused field, else the document's selection.
const selectedText = () => {
  const active = document.activeElement;
  return active instanceof HTMLTextAreaElement
    ? active.value.slice(active.selectionStart, active.selectionEnd)
    : String(getSelection());
};

/** Replaces the browser's two ways to copy, and keeps what each one was given. */
function stubBrowser({ clipboard, execCommand = false }: BrowserStub) {
  const written: string[] = [];
  const selected: string[] = [];
  const originalClipboard = navigator.clipboard;
  const originalExecCommand = document.execCommand;
  const writeText = (text: string) => {
    if (clipboard === 'rejects') return Promise.reject(new Error('Refused'));
    written.push(text);
    return Promise.resolve();
  };
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: clipboard === 'missing' ? undefined : { writeText },
  });
  document.execCommand = (command) => {
    if (command === 'copy') selected.push(selectedText());
    return execCommand;
  };
  return {
    written,
    selected,
    restore: () => {
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: originalClipboard,
      });
      document.execCommand = originalExecCommand;
    },
  };
}
const stubClipboard = () => stubBrowser({ clipboard: 'works' }).restore;

export const ClickFiresOnCopy: Story = {
  tags: ['!dev'],
  args: { value: 'test-value', onCopy: fn() },
  play: async ({ args, canvas }) => {
    const restore = stubClipboard();
    try {
      const btn = canvas.getByRole('button', { name: /copy/i });
      await userEvent.click(btn);
      await waitFor(() =>
        expect(canvas.getByRole('button', { name: /copied/i })).toBeInTheDocument()
      );
      await expect(args.onCopy).toHaveBeenCalledWith('test-value');
    } finally {
      restore();
    }
  },
};

export const FeedbackResetsAfterDuration: Story = {
  tags: ['!dev'],
  args: { value: 'reset-test', duration: 200 },
  play: async ({ canvas }) => {
    const restore = stubClipboard();
    try {
      const btn = canvas.getByRole('button', { name: /copy/i });
      await userEvent.click(btn);
      await waitFor(() =>
        expect(canvas.getByRole('button', { name: /copied/i })).toBeInTheDocument()
      );
      await waitFor(
        () => expect(canvas.getByRole('button', { name: /^copy$/i })).toBeInTheDocument(),
        { timeout: 1500 }
      );
    } finally {
      restore();
    }
  },
};

// ── Copied feedback ──────────────────────────────────────────────────────────

const iconsOf = (button: HTMLElement) => {
  const [copy, check] = Array.from(button.querySelectorAll<SVGElement>('svg'));
  return { copy, check };
};
const opacities = (button: HTMLElement) => {
  const { copy, check } = iconsOf(button);
  return [getComputedStyle(copy).opacity, getComputedStyle(check).opacity];
};
const COPY_SHOWN = ['1', '0'];
const CHECK_SHOWN = ['0', '1'];

// Every look of the button, each with its own name to find it by.
const LOOKS = ['Copy icon', 'Copy floating', 'Copy plain', 'Copy button'] as const;
const Looks = ({ duration }: { duration: number }) => (
  <div className="group relative flex flex-wrap items-center gap-4 p-4">
    <Clipboard
      value="a"
      duration={duration}
      labels={{ copy: 'Copy icon', copied: 'Copied icon' }}
    />
    <Clipboard
      value="b"
      duration={duration}
      floating
      labels={{ copy: 'Copy floating', copied: 'Copied floating' }}
    />
    <Clipboard
      value="c"
      duration={duration}
      plain
      labels={{ copy: 'Copy plain', copied: 'Copied plain' }}
    />
    <Clipboard
      value="d"
      duration={duration}
      variant="button"
      size="md"
      labels={{ copy: 'Copy button', copied: 'Copied button' }}
    />
  </div>
);

/** Both icons are in the button, hidden from assistive technology, one showing at a time. */
export const BothIconsAreMounted: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <Looks duration={300} />,
  play: async ({ canvas }) => {
    for (const name of LOOKS) {
      const button = canvas.getByRole('button', { name });
      const svgs = button.querySelectorAll('svg');
      await expect(svgs).toHaveLength(2);
      for (const svg of svgs) await expect(svg).toHaveAttribute('aria-hidden', 'true');
      await expect(svgs[0]).toHaveClass('lucide-copy');
      await expect(svgs[1]).toHaveClass('lucide-check');
      await expect(opacities(button)).toEqual(COPY_SHOWN);
    }
  },
};

/** The check takes the copy icon's place and the copy icon comes back, and the button holds its size. */
export const IconsSwapAndComeBack: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <Looks duration={300} />,
  play: async ({ canvas }) => {
    const restore = stubClipboard();
    try {
      for (const name of LOOKS) {
        const button = canvas.getByRole('button', { name });
        const { copy, check } = iconsOf(button);
        const before = {
          button: button.getBoundingClientRect(),
          copy: copy.getBoundingClientRect(),
          check: check.getBoundingClientRect(),
        };
        await userEvent.click(button);
        const copied = canvas.getByRole('button', { name: name.replace('Copy', 'Copied') });
        await expect(opacities(copied)).toEqual(CHECK_SHOWN);
        // Nothing moves: the box, and the two icons in it, are where they were.
        await expect(copied.getBoundingClientRect().height).toBe(before.button.height);
        await expect(copied.getBoundingClientRect().width).toBe(before.button.width);
        await expect(copy.getBoundingClientRect().toJSON()).toEqual(before.copy.toJSON());
        await expect(check.getBoundingClientRect().toJSON()).toEqual(before.check.toJSON());
        await waitFor(
          () => expect(opacities(canvas.getByRole('button', { name }))).toEqual(COPY_SHOWN),
          {
            timeout: 2000,
          }
        );
      }
    } finally {
      restore();
    }
  },
};

/** The check stays for a second and a half unless `duration` says otherwise. */
export const CheckStaysForTheDefaultDuration: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <Clipboard value="a" />,
  play: async ({ canvas }) => {
    const restore = stubClipboard();
    try {
      await userEvent.click(canvas.getByRole('button', { name: 'Copy' }));
      const copied = canvas.getByRole('button', { name: 'Copied!' });
      await expect(opacities(copied)).toEqual(CHECK_SHOWN);
      await new Promise((resolve) => setTimeout(resolve, 1200));
      await expect(opacities(canvas.getByRole('button', { name: 'Copied!' }))).toEqual(CHECK_SHOWN);
      await waitFor(
        () => expect(opacities(canvas.getByRole('button', { name: 'Copy' }))).toEqual(COPY_SHOWN),
        { timeout: 1500 }
      );
    } finally {
      restore();
    }
  },
};

/** At its real speed the icons cross-fade over the fast duration, 120 ms. */
export const IconsCrossFadeOnTheFastToken: Story = {
  tags: ['!dev', '!autodocs'],
  parameters: { settleMotion: false },
  render: () => <Looks duration={600} />,
  play: async ({ canvas }) => {
    const restore = stubClipboard();
    try {
      const button = canvas.getByRole('button', { name: 'Copy icon' });
      const { copy, check } = iconsOf(button);
      await expect(tokenMs('--cosmos-motion-fast')).toBe(120);
      await expect(transitionMs(copy)).toBe(120);
      await expect(transitionMs(check)).toBe(120);
      await userEvent.click(button);
      await expect(isFading(check)).toBe(true);
      await expect(isFading(copy)).toBe(true);
      await waitFor(() => expect(isFading(check)).toBe(false));
      await expect(opacities(canvas.getByRole('button', { name: 'Copied icon' }))).toEqual(
        CHECK_SHOWN
      );
    } finally {
      restore();
    }
  },
};

/** With the reduced setting the icons swap at once. */
export const IconsSwapAtOnceWhenReduced: Story = {
  tags: ['!dev', '!autodocs'],
  globals: { motion: 'reduced' },
  parameters: { settleMotion: false },
  render: () => <Looks duration={600} />,
  play: async ({ canvas }) => {
    const restore = stubClipboard();
    try {
      const button = canvas.getByRole('button', { name: 'Copy icon' });
      const { copy, check } = iconsOf(button);
      await expect(transitionMs(copy)).toBe(0);
      await expect(transitionMs(check)).toBe(0);
      await userEvent.click(button);
      await expect(isFading(copy)).toBe(false);
      await expect(isFading(check)).toBe(false);
      await expect(opacities(canvas.getByRole('button', { name: 'Copied icon' }))).toEqual(
        CHECK_SHOWN
      );
    } finally {
      restore();
    }
  },
};

/** The provider names the button, and the button's own `labels` win over it. */
export const TranslatedByLabels: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <LabelsProvider labels={{ clipboard: { copy: 'Copier', copied: 'Copié !' } }}>
      <Clipboard value="x" />
      <Clipboard value="x" variant="button" />
      <Clipboard value="x" variant="button" labels={{ copy: 'Dupliquer' }} />
    </LabelsProvider>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('button', { name: 'Copier' })).toHaveLength(2);
    await expect(canvas.getByRole('button', { name: 'Dupliquer' })).toBeVisible();
  },
};

// ── The three ways a copy can go ─────────────────────────────────────────────

const TWO_LINES = 'first line\n  second line';

/** With `navigator.clipboard`, nothing else is used. */
export const CopiesWithTheClipboard: Story = {
  tags: ['!dev', '!autodocs'],
  args: { value: TWO_LINES, onCopy: fn(), onError: fn() },
  play: async ({ args, canvas }) => {
    const browser = stubBrowser({ clipboard: 'works', execCommand: true });
    try {
      await userEvent.click(canvas.getByRole('button', { name: 'Copy' }));
      await canvas.findByRole('button', { name: 'Copied!' });
      await expect(browser.written).toEqual([TWO_LINES]);
      await expect(browser.selected).toEqual([]);
      await expect(args.onCopy).toHaveBeenCalledOnce();
      await expect(args.onCopy).toHaveBeenCalledWith(TWO_LINES);
      await expect(args.onError).not.toHaveBeenCalled();
      await expect(canvas.queryByRole('alert')).toBeNull();
    } finally {
      browser.restore();
    }
  },
};

/**
 * Over plain http the text goes through a field that is gone at once: the focus and the text the
 * user had selected are as they were.
 */
export const FallsBackWithoutTheClipboard: Story = {
  tags: ['!dev', '!autodocs'],
  args: { value: TWO_LINES, onCopy: fn(), onError: fn() },
  render: (args) => (
    <div>
      <p>Selected by the user</p>
      <Clipboard {...args} />
    </div>
  ),
  play: async ({ args, canvas, canvasElement }) => {
    const browser = stubBrowser({ clipboard: 'missing', execCommand: true });
    try {
      const button = canvas.getByRole('button', { name: 'Copy' });
      button.focus();
      getSelection()?.selectAllChildren(canvas.getByText('Selected by the user'));
      // `click()` and not a pointer, which would drop the selection itself.
      button.click();
      await canvas.findByRole('button', { name: 'Copied!' });
      await expect(browser.selected).toEqual([TWO_LINES]);
      await expect(args.onCopy).toHaveBeenCalledOnce();
      await expect(args.onCopy).toHaveBeenCalledWith(TWO_LINES);
      await expect(args.onError).not.toHaveBeenCalled();
      await expect(button).toHaveFocus();
      await expect(String(getSelection())).toBe('Selected by the user');
      await expect(canvasElement.querySelector('textarea')).toBeNull();
    } finally {
      browser.restore();
      getSelection()?.removeAllRanges();
    }
  },
};

/** A browser that has the clipboard and refuses it (no permission) falls back too. */
export const FallsBackWhenTheClipboardRejects: Story = {
  tags: ['!dev', '!autodocs'],
  args: { value: TWO_LINES, onCopy: fn(), onError: fn() },
  play: async ({ args, canvas }) => {
    const browser = stubBrowser({ clipboard: 'rejects', execCommand: true });
    try {
      const button = canvas.getByRole('button', { name: 'Copy' });
      await userEvent.click(button);
      await canvas.findByRole('button', { name: 'Copied!' });
      await expect(browser.selected).toEqual([TWO_LINES]);
      await expect(args.onCopy).toHaveBeenCalledOnce();
      await expect(args.onCopy).toHaveBeenCalledWith(TWO_LINES);
      await expect(args.onError).not.toHaveBeenCalled();
      await expect(button).toHaveFocus();
    } finally {
      browser.restore();
    }
  },
};

/** The fallback works in a modal, which stays open and gets the focus back on the button. */
export const FallsBackInAModal: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onCopy: fn() },
  render: (args) => {
    const [open, setOpen] = useState(true);
    return (
      <Modal open={open} onClose={() => setOpen(false)}>
        <Modal.Header title="Token" />
        <Modal.Body>
          <Clipboard {...args} />
        </Modal.Body>
      </Modal>
    );
  },
  play: async ({ args }) => {
    const browser = stubBrowser({ clipboard: 'missing', execCommand: true });
    try {
      const dialog = await screen.findByRole('dialog');
      const button = within(dialog).getByRole('button', { name: 'Copy' });
      await userEvent.click(button);
      await within(dialog).findByRole('button', { name: 'Copied!' });
      await expect(browser.selected).toEqual(['Hello world!']);
      await expect(args.onCopy).toHaveBeenCalledOnce();
      await expect(dialog).toBeVisible();
      await expect(button).toHaveFocus();
    } finally {
      browser.restore();
    }
  },
};

/** A popover closes when the focus leaves it: the fallback keeps it inside. */
export const FallsBackInAPopover: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onCopy: fn() },
  render: (args) => (
    <Popover>
      <Popover.Trigger>Open</Popover.Trigger>
      <Popover.Content aria-label="Token">
        <Clipboard {...args} />
      </Popover.Content>
    </Popover>
  ),
  play: async ({ args, canvas }) => {
    const browser = stubBrowser({ clipboard: 'missing', execCommand: true });
    try {
      await userEvent.click(canvas.getByRole('button', { name: 'Open' }));
      const button = await screen.findByRole('button', { name: 'Copy' });
      await userEvent.click(button);
      await screen.findByRole('button', { name: 'Copied!' });
      await expect(browser.selected).toEqual(['Hello world!']);
      await expect(args.onCopy).toHaveBeenCalledOnce();
      await expect(button).toHaveFocus();
    } finally {
      browser.restore();
    }
  },
};

/** When both ways fail the button says so, aloud too, tells the app, and comes back to rest. */
export const SaysWhenTheCopyFails: Story = {
  tags: ['!dev', '!autodocs'],
  args: { duration: 400, onCopy: fn(), onError: fn() },
  render: (args) => (
    <div className="flex gap-4">
      <Clipboard {...args} />
      <Clipboard {...args} variant="button" />
    </div>
  ),
  play: async ({ args, canvas }) => {
    const browser = stubBrowser({ clipboard: 'rejects', execCommand: false });
    try {
      for (const button of canvas.getAllByRole('button', { name: 'Copy' })) {
        const { height } = button.getBoundingClientRect();
        await expect(canvas.queryByRole('alert')).toBeNull();
        await userEvent.click(button);
        await expect(await canvas.findByRole('alert')).toHaveTextContent('Copy failed');
        await expect(button).toHaveAccessibleName('Copy failed');
        await expect(button.querySelector('.lucide-x')).toBeVisible();
        await expect(opacities(button)).toEqual(['0', '0']);
        await expect(button.getBoundingClientRect().height).toBe(height);
        await expect(button).toHaveFocus();
        await waitFor(() => expect(button).toHaveAccessibleName('Copy'));
        await expect(canvas.queryByRole('alert')).toBeNull();
        await expect(button.querySelector('.lucide-x')).toBeNull();
        await expect(opacities(button)).toEqual(COPY_SHOWN);
      }
      await expect(args.onError).toHaveBeenCalledTimes(2);
      await expect(args.onError).toHaveBeenCalledWith(expect.any(Error));
      await expect(args.onCopy).not.toHaveBeenCalled();
    } finally {
      browser.restore();
    }
  },
};

/** The last click wins: a failure is said again, a copy replaces it, and a failure replaces that. */
export const TheLastCopyReplacesTheStateBefore: Story = {
  tags: ['!dev', '!autodocs'],
  args: { duration: 60_000 },
  play: async ({ canvas }) => {
    const button = canvas.getByRole('button', { name: 'Copy' });
    const click = async (execCommand: boolean) => {
      const browser = stubBrowser({ clipboard: 'missing', execCommand });
      try {
        await userEvent.click(button);
      } finally {
        browser.restore();
      }
    };
    await click(false);
    const first = await canvas.findByRole('alert');
    // A new element, so a screen reader reads it again.
    await click(false);
    await waitFor(() => expect(first).not.toBeInTheDocument());
    await expect(canvas.getByRole('alert')).toHaveTextContent('Copy failed');
    await click(true);
    await waitFor(() => expect(button).toHaveAccessibleName('Copied!'));
    await expect(canvas.queryByRole('alert')).toBeNull();
    await click(false);
    await waitFor(() => expect(button).toHaveAccessibleName('Copy failed'));
    await expect(canvas.getByRole('alert')).toBeVisible();
  },
};

/** A labelled button is as wide at rest as once copied, whichever text is longer. */
export const LabelledButtonKeepsItsWidth: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div className="flex items-start gap-4">
      <Clipboard value="a" variant="button" />
      <Clipboard
        value="b"
        variant="button"
        size="md"
        labels={{ copy: 'Copy the whole link', copied: 'Done' }}
      />
    </div>
  ),
  play: async ({ canvas }) => {
    const restore = stubClipboard();
    try {
      for (const [copy, copied] of [
        ['Copy', 'Copied!'],
        ['Copy the whole link', 'Done'],
      ]) {
        const button = canvas.getByRole('button', { name: copy });
        const before = button.getBoundingClientRect().toJSON();
        await userEvent.click(button);
        await waitFor(() => expect(button).toHaveAccessibleName(copied));
        await expect(button.getBoundingClientRect().toJSON()).toEqual(before);
      }
    } finally {
      restore();
    }
  },
};

// Where the text of a labelled button is drawn, not the box that holds it.
const textBox = (button: HTMLElement, text: string) => {
  const range = document.createRange();
  range.selectNodeContents(within(button).getByText(text));
  return range;
};

/** The text stays next to its icon whatever room is kept for the other one, and on one line. */
export const LabelStaysNextToItsIcon: Story = {
  tags: ['!dev', '!autodocs'],
  args: {
    variant: 'button',
    size: 'md',
    labels: { copy: 'Link', copied: 'The link is copied', failed: 'The link is not copied' },
  },
  render: (args) => (
    <div className="w-24">
      <Clipboard {...args} />
    </div>
  ),
  play: async ({ canvas }) => {
    const button = canvas.getByRole('button', { name: 'Link' });
    const rtl = getComputedStyle(button).direction === 'rtl';
    const icon = iconsOf(button).copy.getBoundingClientRect();
    const expectNextToTheIcon = async (text: string) => {
      const range = textBox(button, text);
      const box = range.getBoundingClientRect();
      await expect(range.getClientRects()).toHaveLength(1);
      await expect(rtl ? icon.left - box.right : box.left - icon.right).toBeCloseTo(8, 0);
    };
    await expectNextToTheIcon('Link');
    for (const [clipboard, text] of [
      ['works', 'The link is copied'],
      ['rejects', 'The link is not copied'],
    ] as const) {
      const browser = stubBrowser({ clipboard, execCommand: false });
      try {
        await userEvent.click(button);
        await waitFor(() => expect(button).toHaveAccessibleName(text));
        await expectNextToTheIcon(text);
      } finally {
        browser.restore();
      }
    }
  },
};

/** A button that is gone before the copy settles tells the app, and leaves no timer behind. */
export const UnmountedDuringTheCopy: Story = {
  tags: ['!dev', '!autodocs'],
  args: { duration: 45_678, onCopy: fn() },
  render: (args) => {
    const [shown, setShown] = useState(true);
    return (
      <div>
        {shown && <Clipboard {...args} />}
        <button type="button" onClick={() => setShown(false)}>
          Remove
        </button>
      </div>
    );
  },
  play: async ({ args, canvas }) => {
    const browser = stubBrowser({ clipboard: 'works' });
    const timers = spyOn(window, 'setTimeout');
    try {
      let settle = () => {};
      navigator.clipboard.writeText = () => new Promise((resolve) => (settle = resolve));
      await userEvent.click(canvas.getByRole('button', { name: 'Copy' }));
      await userEvent.click(canvas.getByRole('button', { name: 'Remove' }));
      settle();
      await waitFor(() => expect(args.onCopy).toHaveBeenCalledOnce());
      await expect(timers.mock.calls.filter(([, delay]) => delay === args.duration)).toEqual([]);
    } finally {
      timers.mockRestore();
      browser.restore();
    }
  },
};

// ── The looks of Button ──────────────────────────────────────────────────────

const LOOK_PAIRS = [
  ...VARIANTS.flatMap((variant) =>
    INTENTS.map((intent) => ({ variant, intent, size: 'md' as ButtonSize }))
  ),
  ...SIZES.map((size) => ({ variant: 'primary' as const, intent: 'brand' as const, size })),
];

/** It is the box of a `Button` with the same props: size, corner, colours, disabled or not. */
export const ButtonLooksMatchButton: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div className="space-y-2">
      {[false, true].flatMap((disabled) =>
        LOOK_PAIRS.map(({ variant, intent, size }, index) => (
          <div key={`${index}-${disabled}`} data-testid="pair" className="flex items-center gap-2">
            <Button icon={Copy} variant={variant} intent={intent} size={size} disabled={disabled}>
              Copy
            </Button>
            <Clipboard
              value="a"
              variant="button"
              buttonVariant={variant}
              intent={intent}
              buttonSize={size}
              disabled={disabled}
            />
          </div>
        ))
      )}
      {/* With no `buttonSize`, that of `size`, `sm` by default. */}
      {([undefined, 'sm', 'md'] as const).map((size) => (
        <div key={`${size}`} data-testid="pair" className="flex items-center gap-2">
          <Button icon={Copy} size={size ?? 'sm'}>
            Copy
          </Button>
          <Clipboard value="a" variant="button" buttonVariant="primary" size={size} />
        </div>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    const pairs = canvas.getAllByTestId('pair');
    await expect(pairs).toHaveLength(LOOK_PAIRS.length * 2 + 3);
    for (const pair of pairs) {
      const [button, clipboard] = within(pair).getAllByRole('button');
      const [wanted, got] = [getComputedStyle(button), getComputedStyle(clipboard)];
      for (const property of [
        'height',
        'paddingInlineStart',
        'borderTopLeftRadius',
        'borderTopWidth',
        'borderTopColor',
        'backgroundColor',
        'color',
        'opacity',
        'boxShadow',
        'cursor',
        'fontSize',
      ] as const) {
        await expect(got[property], `${button.className}: ${property}`).toBe(wanted[property]);
      }
      const [icon, own] = [button, clipboard].map((el) => el.querySelector('svg')!);
      await expect(getComputedStyle(own!).width).toBe(getComputedStyle(icon!).width);
    }
  },
};

/** The three icons and their texts are legible on every fill, in every theme. */
export const ButtonLooksKeepContrast: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div className="flex flex-wrap gap-2">
      {VARIANTS.flatMap((variant) =>
        INTENTS.map((intent) => (
          <Clipboard
            key={`${variant}-${intent}`}
            value="a"
            duration={60_000}
            variant="button"
            buttonVariant={variant}
            intent={intent}
          />
        ))
      )}
    </div>
  ),
  play: async ({ canvas }) => {
    const buttons = canvas.getAllByRole('button');
    // The icon and the text that show, whichever the state.
    const checkAll = (icon: string, text: string) =>
      inEachTheme(() => {
        for (const button of buttons) {
          expect(button).toHaveAccessibleName(text);
          expectTextContrastOnTint(button.querySelector(icon)!);
          expectTextContrastOnTint(within(button).getByText(text));
        }
      });
    checkAll('.lucide-copy', 'Copy');
    for (const [clipboard, icon, text] of [
      ['works', '.lucide-check', 'Copied!'],
      ['rejects', '.lucide-x', 'Copy failed'],
    ] as const) {
      const browser = stubBrowser({ clipboard, execCommand: false });
      try {
        for (const button of buttons) button.click();
        await waitFor(() => {
          for (const button of buttons) expect(button).toHaveAccessibleName(text);
        });
      } finally {
        browser.restore();
      }
      checkAll(icon, text);
    }
  },
};

/** The icon-only button has no such look: it stays as it is. */
export const IconIgnoresButtonVariant: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <>
      <Clipboard value="a" />
      <Clipboard value="a" buttonVariant="primary" buttonSize="3xl" />
    </>
  ),
  play: async ({ canvas }) => {
    const [plain, given] = canvas.getAllByRole('button', { name: 'Copy' });
    await expect(given!.outerHTML).toBe(plain!.outerHTML);
  },
};

/** What the gray button does holds: same width once copied, the focus ring, no copy when disabled. */
export const ButtonLooksBehaveTheSame: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onCopy: fn(), onError: fn() },
  render: ({ onCopy, onError }) => (
    <div className="flex items-start gap-4">
      {(['primary', 'secondary'] as const).map((variant) => (
        <Clipboard
          key={variant}
          value={variant}
          variant="button"
          buttonVariant={variant}
          buttonSize="xs"
          labels={{ copy: `Copy the ${variant}`, copied: 'Done' }}
          onCopy={onCopy}
          onError={onError}
        />
      ))}
      <Clipboard
        value="off"
        variant="button"
        buttonVariant="primary"
        labels={{ copy: 'Off' }}
        onCopy={onCopy}
        disabled
      />
    </div>
  ),
  play: async ({ args, canvas }) => {
    const browser = stubBrowser({ clipboard: 'works' });
    try {
      for (const variant of ['primary', 'secondary']) {
        const button = canvas.getByRole('button', { name: `Copy the ${variant}` });
        await expectFocusRing(button);
        const before = button.getBoundingClientRect().toJSON();
        await userEvent.click(button);
        await waitFor(() => expect(button).toHaveAccessibleName('Done'));
        await expect(button.getBoundingClientRect().toJSON()).toEqual(before);
      }
      canvas.getByRole('button', { name: 'Off' }).click();
      await expect(browser.written).toEqual(['primary', 'secondary']);
      await expect(args.onCopy).toHaveBeenCalledTimes(2);
      await expect(args.onError).not.toHaveBeenCalled();
    } finally {
      browser.restore();
    }
  },
};
