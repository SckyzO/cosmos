import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';
import { AlertBanner } from './AlertBanner';
import { Button } from './Button';
import {
  bothDirections,
  directionBox,
  endOffset,
  expectMirrored,
  expectReadsLeftToRight,
  expectTextContrast,
  inEachTheme,
  startOffset,
  expectPlace,
} from '../storybook-helpers';
import { LabelsProvider } from '../labels/LabelsProvider';

const meta = {
  title: 'Feedback/Alert Banner',
  component: AlertBanner,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  args: { children: 'Alert message' },
} satisfies Meta<typeof AlertBanner>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Success: Story = {
  args: { intent: 'success', children: 'Settings saved successfully.' },
};
export const Error: Story = {
  args: { intent: 'danger', children: 'Failed to connect to Prometheus.' },
};
export const Warning: Story = {
  args: { intent: 'warning', children: 'Simulator is running with overrides active.' },
};
export const Info: Story = {
  args: { intent: 'info', children: 'Changes will take effect on next scrape cycle.' },
};

export const AllVariants: Story = {
  render: () => (
    <div className="space-y-2">
      <AlertBanner intent="success">Settings saved successfully.</AlertBanner>
      <AlertBanner intent="danger">Failed to connect to Prometheus.</AlertBanner>
      <AlertBanner intent="warning">Simulator is running with overrides active.</AlertBanner>
      <AlertBanner intent="info">Changes will take effect on next scrape cycle.</AlertBanner>
    </div>
  ),
};

export const WithTitle: Story = {
  args: {
    intent: 'warning',
    title: 'Scrape interval is short',
    children:
      'Targets are scraped every 5 seconds. A long message wraps next to the icon, which stays aligned with the title.',
  },
};

export const WithAction: Story = {
  args: {
    intent: 'danger',
    title: 'Failed to connect to Prometheus',
    children: 'The last attempt timed out after 30 seconds.',
    action: (
      <Button variant="secondary" intent="danger" size="sm">
        Retry
      </Button>
    ),
  },
};

export const Dismissible: Story = {
  args: {
    intent: 'success',
    children: 'Settings saved successfully.',
    onDismiss: fn(),
  },
};

const LONG_BODY =
  'Targets are scraped every 5 seconds. A long body wraps next to the icon, and the icon stays aligned with the title.';

/** `appearance="accent"`: the tinted background with a left edge in the intent color, no full border. */
export const Accent: Story = {
  render: () => (
    <div className="space-y-2">
      <AlertBanner appearance="accent" intent="success">
        Settings saved successfully.
      </AlertBanner>
      <AlertBanner appearance="accent" intent="danger">
        Failed to connect to Prometheus.
      </AlertBanner>
      <AlertBanner appearance="accent" intent="warning">
        Simulator is running with overrides active.
      </AlertBanner>
      <AlertBanner appearance="accent" intent="info">
        Changes will take effect on next scrape cycle.
      </AlertBanner>
    </div>
  ),
};

export const AccentWithTitle: Story = {
  render: () => (
    <div className="space-y-2">
      <AlertBanner appearance="accent" intent="success" title="Settings saved">
        {LONG_BODY}
      </AlertBanner>
      <AlertBanner appearance="accent" intent="danger" title="Failed to connect to Prometheus">
        {LONG_BODY}
      </AlertBanner>
      <AlertBanner appearance="accent" intent="warning" title="Scrape interval is short">
        {LONG_BODY}
      </AlertBanner>
      <AlertBanner appearance="accent" intent="info" title="Next scrape cycle">
        {LONG_BODY}
      </AlertBanner>
    </div>
  ),
};

export const AccentWithActionAndDismiss: Story = {
  args: {
    appearance: 'accent',
    intent: 'danger',
    title: 'Failed to connect to Prometheus',
    children: 'The last attempt timed out after 30 seconds.',
    action: (
      <Button variant="secondary" intent="danger" size="sm">
        Retry
      </Button>
    ),
    onDismiss: fn(),
  },
};

/**
 * `bodyTone="neutral"`: the body under the title in gray, the title keeps the intent color. It is
 * independent of `appearance`, so it also reads on a `tinted` banner. Without a title the body is
 * the only line and keeps the intent color.
 */
export const NeutralBody: Story = {
  render: () => (
    <div className="space-y-2">
      <AlertBanner appearance="accent" bodyTone="neutral" intent="success" title="Settings saved">
        {LONG_BODY}
      </AlertBanner>
      <AlertBanner
        appearance="accent"
        bodyTone="neutral"
        intent="danger"
        title="Failed to connect to Prometheus"
        action={
          <Button variant="secondary" intent="danger" size="sm">
            Retry
          </Button>
        }
        onDismiss={fn()}
      >
        {LONG_BODY}
      </AlertBanner>
      <AlertBanner appearance="accent" bodyTone="neutral" intent="warning" title="Short interval">
        {LONG_BODY}
      </AlertBanner>
      <AlertBanner bodyTone="neutral" intent="info" title="Tinted, neutral body">
        {LONG_BODY}
      </AlertBanner>
      <AlertBanner appearance="accent" bodyTone="neutral" intent="info">
        No title: the body keeps the intent color.
      </AlertBanner>
    </div>
  ),
};

/**
 * `role="status"`, for a state the page reports: a screen reader reads it once it is idle instead
 * of interrupting what it is reading. The banner looks the same as with the default `alert`.
 */
export const StatusRole: Story = {
  args: {
    intent: 'success',
    role: 'status',
    title: 'Backup done',
    children: 'The nightly backup finished at 02:14.',
  },
};

/**
 * `role="none"`, for a notice that is part of what it sits in (a dialog, a form): it is read where it
 * stands, and a screen reader is not interrupted when its text changes.
 */
export const NoLiveRole: Story = {
  args: {
    intent: 'warning',
    role: 'none',
    children: '12 servers restart in 3 batches, 5 minutes apart.',
  },
};

/**
 * `bodyAs="div"` when the body holds more than text, which a `<p>` can't: here a live line of its own
 * and a button. The banner then takes `role="none"`, so the line is announced once.
 */
export const BodyAsDiv: Story = {
  args: {
    intent: 'info',
    role: 'none',
    bodyAs: 'div',
    children: (
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p role="status">Restarting web-03: step 2 of 4</p>
        <Button variant="secondary" size="xs">
          Stop
        </Button>
      </div>
    ),
  },
};

// ── Interaction tests ────────────────────────────────────────────────────────

/** `role` reaches the banner, which is then no longer an alert. */
export const StatusRoleChecks: Story = {
  ...StatusRole,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('status')).toHaveTextContent('Backup done');
    await expect(canvas.queryByRole('alert')).toBeNull();
  },
};

/** Each `intent` keeps its colors, `danger` being the red the old `error` was; `info` is the default. */
export const IntentColorsTheBanner: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div className="space-y-2">
      <AlertBanner intent="success">success</AlertBanner>
      <AlertBanner intent="danger">danger</AlertBanner>
      <AlertBanner intent="warning">warning</AlertBanner>
      <AlertBanner intent="info">info</AlertBanner>
      <AlertBanner>default</AlertBanner>
    </div>
  ),
  play: async ({ canvas }) => {
    const banner = (label: string) => canvas.getByText(label).closest('[role="alert"]')!;
    await expect(banner('success')).toHaveClass('border-green-200', 'bg-green-50');
    await expect(banner('danger')).toHaveClass('border-red-200', 'bg-red-50');
    await expect(banner('warning')).toHaveClass('border-amber-200', 'bg-amber-50');
    await expect(banner('info')).toHaveClass('border-blue-200', 'bg-blue-50');
    await expect(banner('default').className).toBe(banner('info').className);
    await expect(canvas.getByText('danger')).toHaveClass('text-red-700');
    await expect(banner('danger').querySelector('svg')).toHaveClass('text-red-500');
  },
};

/** The close button has an accessible name and reports the click; the host removes the banner. */
export const DismissCallsOnDismiss: Story = {
  tags: ['!dev', '!autodocs'],
  args: { intent: 'info', title: 'Heads up', children: 'Closable.', onDismiss: fn() },
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Dismiss alert' }));
    await expect(args.onDismiss).toHaveBeenCalledTimes(1);
    // The prop is `() => void`: the click event stays with the button.
    await expect(args.onDismiss).toHaveBeenCalledWith();
  },
};

/** Without `onDismiss` there is no close button; the action sits beside the text. */
export const NoDismissWithoutCallback: Story = {
  tags: ['!dev', '!autodocs'],
  args: { children: 'Plain', action: <a href="#more">More</a> },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('button')).toBeNull();
    await expect(canvas.getByRole('link', { name: 'More' })).toBeVisible();
  },
};

/** With a title the icon aligns to the top; without one the row stays centered, as before. */
export const IconAlignsWithTitle: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div className="space-y-2">
      <AlertBanner title="Titled">with title</AlertBanner>
      <AlertBanner>no title</AlertBanner>
    </div>
  ),
  play: async ({ canvas }) => {
    const banner = (label: string) => canvas.getByText(label).closest('[role="alert"]')!;
    await expect(banner('with title')).toHaveClass('items-start');
    await expect(banner('no title')).toHaveClass('items-center');
    await expect(banner('no title')).toHaveClass('rounded-lg');
  },
};

/** The expected color of a theme token, read the way the banner's own classes resolve it. */
const tokenColor = (token: string) => {
  const probe = document.createElement('i');
  probe.style.color = `var(--color-${token})`;
  document.body.append(probe);
  const { color } = getComputedStyle(probe);
  probe.remove();
  return color;
};

const isDark = () => document.documentElement.matches('.dark, .deep-blue');

/** Without the new props nothing moves: a full 1px border, no edge, the body in the intent color. */
export const DefaultLooksAsBefore: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div className="space-y-2">
      <AlertBanner intent="danger" title="Plain title">
        plain body
      </AlertBanner>
      <AlertBanner intent="danger" title="Explicit title" appearance="tinted" bodyTone="intent">
        explicit body
      </AlertBanner>
    </div>
  ),
  play: async ({ canvas }) => {
    const banner = (label: string) =>
      canvas.getByText(label).closest<HTMLElement>('[role="alert"]')!;
    const [plain, explicit] = [banner('plain body'), banner('explicit body')];
    for (const el of [plain, explicit]) {
      const style = getComputedStyle(el);
      for (const side of ['Top', 'Right', 'Bottom', 'Left'] as const) {
        await expect(style[`border${side}Width`]).toBe('1px');
      }
      await expect(el).toHaveClass('border', 'border-red-200', 'bg-red-50');
      await expect(el).not.toHaveClass('border-s-4');
    }
    // `tinted` and `intent` are the defaults: spelling them out changes nothing.
    await expect(plain.className).toBe(explicit.className);
    await expect(getComputedStyle(canvas.getByText('plain body')).color).toBe(
      getComputedStyle(canvas.getByText('Plain title')).color
    );
  },
};

/** `accent` has a 4px edge at the start of the line and no border elsewhere, on the same tinted background. */
export const AccentDrawsStartEdgeOnly: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div className="space-y-2">
      <AlertBanner intent="success">success tinted</AlertBanner>
      <AlertBanner intent="success" appearance="accent">
        success accent
      </AlertBanner>
      <AlertBanner intent="danger" appearance="accent">
        danger accent
      </AlertBanner>
      <AlertBanner intent="warning" appearance="accent">
        warning accent
      </AlertBanner>
      <AlertBanner intent="info" appearance="accent">
        info accent
      </AlertBanner>
    </div>
  ),
  play: async ({ canvas }) => {
    const banner = (label: string) =>
      canvas.getByText(label).closest<HTMLElement>('[role="alert"]')!;
    const hues = { success: 'green', danger: 'red', warning: 'amber', info: 'blue' } as const;
    for (const [intent, hue] of Object.entries(hues)) {
      const el = banner(`${intent} accent`);
      const style = getComputedStyle(el);
      await expect(style.borderInlineStartWidth).toBe('4px');
      for (const side of ['Top', 'InlineEnd', 'Bottom'] as const) {
        await expect(style[`border${side}Width`]).toBe('0px');
      }
      await expect(el).toHaveClass('border-s-4', `border-s-${hue}-600`, `bg-${hue}-50`);
      await expect(el).not.toHaveClass('border');
      // The edge is -600 in the light themes and -500 in the dark ones; the surface stays tinted.
      inEachTheme(() => {
        expect(getComputedStyle(el).borderInlineStartColor).toBe(
          tokenColor(`${hue}-${isDark() ? 500 : 600}`)
        );
      });
    }
    await expect(getComputedStyle(banner('success accent')).backgroundColor).toBe(
      getComputedStyle(banner('success tinted')).backgroundColor
    );
  },
};

/** `accent` changes the look only: still one `role="alert"`, the dismiss button and the action work. */
export const AccentKeepsAlertRoleAndDismiss: Story = {
  tags: ['!dev', '!autodocs'],
  args: {
    appearance: 'accent',
    intent: 'danger',
    title: 'Failed',
    children: 'Closable.',
    action: <a href="#retry">Retry</a>,
    onDismiss: fn(),
  },
  play: async ({ args, canvas }) => {
    await expect(canvas.getAllByRole('alert')).toHaveLength(1);
    await expect(within(canvas.getByRole('alert')).getByText('Failed')).toBeVisible();
    await expect(canvas.getByRole('link', { name: 'Retry' })).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Dismiss alert' }));
    await expect(args.onDismiss).toHaveBeenCalledTimes(1);
    await expect(args.onDismiss).toHaveBeenCalledWith();
  },
};

/**
 * `bodyTone="neutral"` grays the body under a title and leaves the title in the intent color; with
 * no title it does nothing. Readable in the four themes.
 */
export const NeutralBodyKeepsTitleColor: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div className="space-y-2">
      <AlertBanner intent="danger" title="Titled intent">
        intent body
      </AlertBanner>
      <AlertBanner intent="danger" title="Titled neutral" bodyTone="neutral">
        neutral body
      </AlertBanner>
      <AlertBanner intent="warning" title="Titled warning" bodyTone="neutral" appearance="accent">
        warning neutral body
      </AlertBanner>
      <AlertBanner intent="danger">untitled intent</AlertBanner>
      <AlertBanner intent="danger" bodyTone="neutral">
        untitled neutral
      </AlertBanner>
    </div>
  ),
  play: async ({ canvas }) => {
    const color = (label: string) => getComputedStyle(canvas.getByText(label)).color;
    // The title is the intent color in both; only the body under it changes.
    await expect(color('Titled neutral')).toBe(color('Titled intent'));
    await expect(color('intent body')).toBe(color('Titled intent'));
    await expect(color('neutral body')).not.toBe(color('Titled neutral'));
    await expect(canvas.getByText('neutral body')).toHaveClass('text-gray-700');
    // Gray whatever the intent.
    await expect(color('warning neutral body')).toBe(color('neutral body'));
    // No title: the body is the only line, in the intent color.
    await expect(color('untitled neutral')).toBe(color('untitled intent'));
    await expect(canvas.getByText('untitled neutral')).toHaveClass('text-red-700');
    inEachTheme(() => {
      expectTextContrast(canvas.getByText('neutral body'));
      expectTextContrast(canvas.getByText('warning neutral body'));
      expectTextContrast(canvas.getByText('Titled neutral'));
      expectTextContrast(canvas.getByText('Titled warning'));
    });
  },
};

/**
 * In right to left the accent edge is on the right, the icon starts the line and the dismiss
 * button ends it, and a title with a number and punctuation keeps its order.
 */
export const AccentEdgeAndDismissFollowTheDirection: Story = {
  tags: ['!dev', '!autodocs'],
  render: () =>
    bothDirections(() => (
      <AlertBanner
        intent="success"
        appearance="accent"
        title="Backup done (3 of 5)."
        action={<a href="#undo">Undo</a>}
        onDismiss={() => {}}
        className="max-w-xl"
      >
        Everything was saved.
      </AlertBanner>
    )),
  play: ({ canvasElement }) => {
    for (const dir of ['ltr', 'rtl'] as const) {
      const box = directionBox(canvasElement, dir);
      const banner = within(box).getByRole('alert');
      const style = getComputedStyle(banner);
      // The 4px edge is on the physical side the line starts at.
      expect(style[dir === 'ltr' ? 'borderLeftWidth' : 'borderRightWidth']).toBe('4px');
      expect(style[dir === 'ltr' ? 'borderRightWidth' : 'borderLeftWidth']).toBe('0px');
      // The dismiss button is the last part of the line, and the icon the first.
      const dismiss = within(banner).getByRole('button', { name: 'Dismiss alert' });
      expect(endOffset(dismiss, banner)).toBeLessThan(startOffset(dismiss, banner));
      const icon = banner.querySelector('svg')!;
      expect(startOffset(icon, banner)).toBeLessThan(endOffset(icon, banner));
      expectReadsLeftToRight(within(banner).getByText('Backup done (3 of 5).').closest('p')!);
    }
    for (const find of [
      (box: HTMLElement) => within(box).getByRole('button', { name: 'Dismiss alert' }),
      (box: HTMLElement) => within(box).getByRole('link', { name: 'Undo' }),
      (box: HTMLElement) => within(box).getByRole('alert').querySelector('svg'),
    ])
      expectMirrored(canvasElement, find);
  },
};

/** The provider names the close button, and the banner's own `labels` win over it. */
export const TranslatedByLabels: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <LabelsProvider labels={{ alertBanner: { dismiss: "Fermer l'alerte" } }}>
      <div className="space-y-2">
        <AlertBanner onDismiss={fn()}>Enregistré.</AlertBanner>
        <AlertBanner onDismiss={fn()} labels={{ dismiss: 'Masquer' }}>
          Autre alerte.
        </AlertBanner>
      </div>
    </LabelsProvider>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: "Fermer l'alerte" })).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Masquer' })).toBeVisible();
  },
};

/** With `none` the banner is a plain box: no role, and no live region around its text. */
export const NoLiveRoleChecks: Story = {
  ...NoLiveRole,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.queryByRole('alert')).toBeNull();
    const text = canvas.getByText(/12 servers restart/);
    await expect(text).toBeVisible();
    await expect(text.closest('[role], [aria-live]')).toBeNull();
    await expect(canvasElement.querySelector('[role="none"]')).toBeNull();
  },
};

const Run = () => {
  const [running, setRunning] = useState(false);
  return (
    <>
      <AlertBanner intent={running ? 'info' : 'warning'} role="none" bodyAs="div">
        <p role="status">{running ? 'Restarting web-03' : ''}</p>
        {!running && 'Next: restart web-03'}
      </AlertBanner>
      <Button onClick={() => setRunning(true)}>Start</Button>
    </>
  );
};

/** The live line of the body stays the same element as the banner changes, so its text is read. */
export const BodyKeepsItsLiveLine: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <Run />,
  play: async ({ canvas }) => {
    const live = canvas.getByRole('status');
    // Not in a paragraph, where the browser would not keep a block.
    await expect(live.parentElement!.tagName).toBe('DIV');
    await userEvent.click(canvas.getByRole('button', { name: 'Start' }));
    await expect(live).toBeInTheDocument();
    await expect(live).toHaveTextContent('Restarting web-03');
  },
};

/** The body looks the same in a `<div>` as in the default `<p>`, with and without a title. */
export const BodyAsDivLooksTheSame: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div className="space-y-2">
      {([undefined, 'A title'] as const).map((title) => (
        <div key={title ?? 'none'} data-testid={title ? 'titled' : 'plain'}>
          <AlertBanner title={title}>as p</AlertBanner>
          <AlertBanner title={title} bodyAs="div">
            as div
          </AlertBanner>
        </div>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    for (const id of ['plain', 'titled']) {
      const box = within(canvas.getByTestId(id));
      const p = box.getByText('as p');
      const div = box.getByText('as div');
      await expect([p.tagName, div.tagName]).toEqual(['P', 'DIV']);
      await expect(div.className).toBe(p.className);
      await expect(div.getBoundingClientRect().height).toBe(p.getBoundingClientRect().height);
      await expect(getComputedStyle(div).margin).toBe(getComputedStyle(p).margin);
    }
  },
};

// ── Narrow boxes in a wide window ───────────────────────────────────────────

const laptop = { viewport: { value: 'laptop', isRotated: false } } as const;

const STEPS = 'Run every remaining step of this host';

/** The action goes under the message when the two do not fit in the banner; the close button stays. */
export const NarrowBannersChecks: Story = {
  tags: ['!dev', '!autodocs'],
  globals: laptop,
  render: () =>
    bothDirections(() => (
      <div className="grid gap-4">
        {[320, 515, 900].map((width) =>
          ['Back to production', undefined].map((title) => (
            <div key={`${width} ${title}`} data-banner={`${width} ${title}`} style={{ width }}>
              <AlertBanner
                role="none"
                title={title}
                onDismiss={() => {}}
                action={
                  <Button variant="secondary" size="sm" className="w-82.5 max-w-full">
                    {STEPS}
                  </Button>
                }
              >
                Takes the host out of maintenance.
              </AlertBanner>
            </div>
          ))
        )}
      </div>
    )),
  play: async ({ canvasElement }) => {
    for (const dir of ['ltr', 'rtl'] as const) {
      for (const width of [320, 515, 900]) {
        for (const title of ['Back to production', undefined]) {
          const name = `${width} ${title}`;
          const box = directionBox(canvasElement, dir).querySelector(`[data-banner="${name}"]`)!;
          const scope = within(box as HTMLElement);
          const message = scope.getByText('Takes the host out of maintenance.');
          const action = scope.getByRole('button', { name: STEPS });
          expectPlace(width === 900 ? 'beside' : 'under', action, message, box);
          // 20px of padding and 1px of border, the close button 8px into the padding.
          const close = scope.getByRole('button', { name: 'Dismiss alert' });
          await expect(endOffset(close, box), `${dir} ${name}`).toBeCloseTo(13, 0);
        }
      }
    }
  },
};

/** On a phone a short action stays at the end of the banner, and the message wraps beside it. */
export const ActionKeepsItsLineWithRoomChecks: Story = {
  tags: ['!dev', '!autodocs'],
  globals: laptop,
  render: () => (
    <div style={{ width: 343 }}>
      <AlertBanner
        role="none"
        title="Failed to connect to Prometheus"
        action={
          <Button variant="secondary" size="sm">
            Retry
          </Button>
        }
      >
        The last attempt timed out after 30 seconds.
      </AlertBanner>
    </div>
  ),
  play: ({ canvas, canvasElement }) => {
    const text = canvas.getByText(/^The last attempt/);
    const action = canvas.getByRole('button', { name: 'Retry' });
    expectPlace('beside', action, text, canvasElement);
  },
};
