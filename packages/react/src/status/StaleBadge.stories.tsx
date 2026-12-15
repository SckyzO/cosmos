import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { flushSync } from 'react-dom';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { expectNoHorizontalOverflow, mobileViewport } from '../storybook-helpers';
import { StaleBadge } from './StaleBadge';

const NOW = Date.parse('2026-01-15T12:00:00Z');
const SECOND = 1000;
const MINUTE = 60 * SECOND;

const meta = {
  title: 'Status/Stale Badge',
  component: StaleBadge,
  parameters: { layout: 'centered' },
  tags: ['autodocs'],
  args: { since: NOW - 4 * MINUTE, now: NOW },
} satisfies Meta<typeof StaleBadge>;

export default meta;
type Story = StoryObj<typeof meta>;

/** With no `staleAfter` the host has decided: the badge says stale, in amber. */
export const Stale: Story = {};

/** `staleAfter` set: fresh until `since + staleAfter`, stale after. */
export const Fresh: Story = {
  args: { since: NOW - 12 * SECOND, staleAfter: 5 * MINUTE },
};

/** `since: null`: the source never answered. No "stale since 1970". */
export const NeverAnswered: Story = {
  args: { since: null, staleAfter: 5 * MINUTE },
};

/** The three states side by side. The words carry the state; the color only repeats it. */
export const States: Story = {
  render: (args) => (
    <div className="flex flex-wrap items-center gap-3">
      <StaleBadge {...args} since={NOW - 12 * SECOND} staleAfter={5 * MINUTE} />
      <StaleBadge {...args} since={NOW - 12 * MINUTE} staleAfter={5 * MINUTE} />
      <StaleBadge {...args} since={null} staleAfter={5 * MINUTE} />
    </div>
  ),
};

/** `tooltip` gives the full time of the data, in the zone you pick. */
export const WithTooltip: Story = {
  args: { tooltip: true, timeZone: 'Asia/Tokyo' },
};

const NEUTRAL = ['bg-gray-100', 'text-gray-700'];
const AMBER = ['bg-amber-100', 'text-amber-800'];

// The time is a node inside the sentence, so the badge is found by its whole text.
const badgesOf = (canvasElement: HTMLElement) =>
  [...canvasElement.querySelectorAll('span.inline-flex')] as HTMLElement[];
const badgeOf = (canvasElement: HTMLElement, text: string | RegExp) => {
  const badge = badgesOf(canvasElement).find((b) =>
    typeof text === 'string' ? b.textContent === text : text.test(b.textContent ?? '')
  );
  if (!badge) throw new Error(`No badge says "${String(text)}"`);
  return badge;
};

/** Each state's words and its color: neutral for fresh and never, amber for stale. */
export const StatesChecks: Story = {
  ...States,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const fresh = badgeOf(canvasElement, 'Updated 12 seconds ago');
    const stale = badgeOf(canvasElement, 'Stale · 12 minutes ago');
    const never = badgeOf(canvasElement, 'No data yet');
    for (const cls of NEUTRAL) {
      expect(fresh.classList.contains(cls)).toBe(true);
      expect(never.classList.contains(cls)).toBe(true);
      expect(stale.classList.contains(cls)).toBe(false);
    }
    for (const cls of AMBER) {
      expect(stale.classList.contains(cls)).toBe(true);
      expect(fresh.classList.contains(cls)).toBe(false);
      expect(never.classList.contains(cls)).toBe(false);
    }
  },
};

const AtMount = () => {
  const [since] = useState(() => Date.now());
  return <StaleBadge since={since} staleAfter={1500} />;
};

/** With `staleAfter` and no `now`, one timer turns the badge stale. */
export const TurnsStaleChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <AtMount />,
  play: async ({ canvasElement }) => {
    expect(badgeOf(canvasElement, /^Updated/)).toBeTruthy();
    await waitFor(() => expect(badgeOf(canvasElement, /^Stale/)).toBeTruthy(), { timeout: 4000 });
    expect(badgeOf(canvasElement, /^Stale/).classList.contains('bg-amber-100')).toBe(true);
  },
};

// Frozen at the moment of the data: `staleAfter` is 200 ms on the real clock, long gone by the end.
const FROZEN_SINCE = Date.now();

/** With `now`, no timer: the badge stays where `now` puts it, past `staleAfter` on the real clock. */
export const FrozenNowChecks: Story = {
  tags: ['!dev', '!autodocs'],
  args: { since: FROZEN_SINCE, staleAfter: 200, now: FROZEN_SINCE },
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(Date.now()).toBeGreaterThan(FROZEN_SINCE + 400), { timeout: 3000 });
    expect(badgeOf(canvasElement, /^Updated/)).toBeTruthy();
    expect(badgesOf(canvasElement).some((b) => /^Stale/.test(b.textContent ?? ''))).toBe(false);
  },
};

const Shortens = () => {
  const [since] = useState(() => Date.now());
  const [staleAfter, setStaleAfter] = useState(60_000);
  return (
    <div data-since={since}>
      <button type="button" onClick={() => setStaleAfter(100)}>
        Shorten
      </button>
      <StaleBadge since={since} staleAfter={staleAfter} />
    </div>
  );
};

/** A `staleAfter` that the data has already outlived reads stale on the render that gets it. */
export const ShortenReadsStaleAtOnceChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <Shortens />,
  play: async ({ canvasElement }) => {
    const root = canvasElement.querySelector<HTMLElement>('[data-since]')!;
    const since = Number(root.dataset.since);
    expect(badgeOf(canvasElement, /^Updated/)).toBeTruthy();
    // Real time passes, with no timer due: a clock taken at mount would still read 0 ms of age.
    await waitFor(() => expect(Date.now()).toBeGreaterThan(since + 400), { timeout: 3000 });
    const shorten = within(canvasElement).getByRole('button');
    flushSync(() => shorten.click());
    expect(badgeOf(canvasElement, /^Stale/)).toBeTruthy();
  },
};

/** With `tooltip`, focusing the time shows the full date. */
export const TooltipChecks: Story = {
  ...WithTooltip,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    await userEvent.tab();
    expect(canvas.getByText('4 minutes ago').closest('time')).toHaveFocus();
    const tooltip = await within(document.body).findByRole('tooltip');
    expect(tooltip.textContent?.replace(/\s/g, ' ')).toBe(
      'Thursday, January 15, 2026 at 8:56:00 PM GMT+9'
    );
  },
};

/** Never answered wins over `staleAfter`, and `0` is a date, not "never". */
export const NeverOnlyForNullChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: (args) => (
    <div className="flex gap-3">
      <StaleBadge {...args} since={0} staleAfter={5 * MINUTE} />
      <StaleBadge {...args} since={null} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    expect(badgeOf(canvasElement, /^Stale/)).toBeTruthy();
    expect(badgeOf(canvasElement, 'No data yet')).toBeTruthy();
  },
};

/** The words come from the labels, in French as in any language. */
export const OwnLabels: Story = {
  args: {
    since: NOW - 12 * SECOND,
    staleAfter: 5 * MINUTE,
    labels: { fresh: (since) => <>Mis à jour {since}</> },
  },
};

export const OwnLabelsChecks: Story = {
  ...OwnLabels,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    expect(badgeOf(canvasElement, /^Mis à jour/)).toBeTruthy();
  },
};

export const MobileChecks: Story = {
  globals: mobileViewport,
  tags: ['!dev', '!autodocs'],
  args: { since: NOW - 400 * 24 * 60 * MINUTE, tooltip: true },
  play: async () => {
    expectNoHorizontalOverflow();
  },
};
