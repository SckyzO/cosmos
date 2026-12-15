import type { Meta, StoryObj } from '@storybook/react-vite';
import { clsx } from 'clsx';
import { expect, fn, spyOn, userEvent, waitFor, within } from 'storybook/test';
import { StickyScrollNav, type StickyScrollNavProps } from './StickyScrollNav';
import {
  endOffset,
  expectNoHorizontalOverflow,
  mobileViewport,
  startOffset,
} from '../storybook-helpers';
import {
  indicatorGap,
  indicatorOf,
  isSliding,
  reduceMotion,
  tokenMs,
  transitionMs,
} from '../storybook-motion';
import { LabelsProvider } from '../labels/LabelsProvider';
import { FormFooter } from '../forms/FormFooter';
import { FormRow } from '../forms/FormRow';
import { Input } from '../forms/Input';
import { Textarea } from '../forms/Textarea';
import { Toggle } from '../forms/Toggle';
import { SectionCard } from '../templates/SectionCard';

const meta = {
  title: 'Navigation/Sticky Scroll Nav',
  component: StickyScrollNav,
  parameters: { layout: 'fullscreen' },
  tags: ['autodocs'],
  args: { sections: [] },
} satisfies Meta<typeof StickyScrollNav>;

export default meta;
type Story = StoryObj<typeof meta>;

type Setting = { id: string; label: string; text: string; rows: [name: string, value: string][] };

// A settings page: each section heading matches the button that goes to it.
const SETTINGS: Setting[] = [
  {
    id: 'profile',
    label: 'Profile',
    text: 'Your name, your photo and the address people see on your public page.',
    rows: [
      ['Name', 'Tom Cook'],
      ['Email', 'tom@example.com'],
      ['Public page', 'cosmos.example.com/tom'],
    ],
  },
  {
    id: 'notifications',
    label: 'Notifications',
    text: 'Choose what reaches you by email and what stays in the app.',
    rows: [
      ['Weekly digest', 'By email'],
      ['Mentions', 'In the app and by email'],
      ['Alerts', 'Critical only'],
    ],
  },
  {
    id: 'security',
    label: 'Security',
    text: 'Your password, two-step verification and the devices signed in to your account.',
    rows: [
      ['Password', 'Changed 3 months ago'],
      ['Two-step verification', 'On'],
      ['Signed-in devices', '3'],
    ],
  },
  {
    id: 'billing',
    label: 'Billing',
    text: 'Your plan, the card on file and your past invoices.',
    rows: [
      ['Plan', 'Team, 29 € a month'],
      ['Card', 'Visa ending 4242'],
      ['Next invoice', '1 December'],
    ],
  },
];

// One section of that page: its heading, a line about it and the settings it holds.
const SettingsSection = ({ id, label, text, rows, className }: Setting & { className: string }) => (
  <section id={id} aria-label={label} className={clsx(className, 'pt-6')}>
    <h2 className="text-lg font-semibold">{label}</h2>
    <p className="mt-2 text-sm text-[var(--color-text-muted)]">{text}</p>
    <dl className="mt-4 max-w-xl divide-y divide-gray-200 text-sm dark:divide-gray-800">
      {rows.map(([name, value]) => (
        <div key={name} className="flex justify-between gap-4 py-2">
          <dt className="text-[var(--color-text-muted)]">{name}</dt>
          <dd className="text-end">{value}</dd>
        </div>
      ))}
    </dl>
  </section>
);

/**
 * A settings page in a scroll box. The row of buttons stays pinned at the top while the page
 * scrolls: each button goes to its section, and the one of the section being read is marked.
 */
export const Default: Story = {
  render: () => (
    <div className="bg-[var(--color-bg-base)] p-6">
      <div className="h-[360px] overflow-y-auto rounded-xl border border-gray-200 p-4 dark:border-gray-800">
        <StickyScrollNav sections={SETTINGS} topOffset={8} />
        {SETTINGS.map((section) => (
          <SettingsSection key={section.id} {...section} className="min-h-[240px]" />
        ))}
      </div>
    </div>
  ),
};

/**
 * The fill behind the button of the section being read is one marker that slides to the next
 * button as the page scrolls, in 200 ms easing in and out; with the reduced setting it moves at
 * once. Scroll the box, or click a button.
 */
export const MarkerSlidesWhileReading: Story = {
  ...Default,
  parameters: { settleMotion: false },
};

// ── Interaction tests ────────────────────────────────────────────────────────

// Sections taller than the viewport, so each one has room to reach its top.
const SECTIONS = [
  { id: 'overview', label: 'Overview' },
  { id: 'metrics', label: 'Metrics' },
  { id: 'alerts', label: 'Alerts' },
];

const LongPage = ({
  onNavigate,
  topOffset,
}: Pick<StickyScrollNavProps, 'onNavigate' | 'topOffset'>) => (
  <div className="bg-[var(--color-bg-base)] p-6">
    <StickyScrollNav sections={SECTIONS} onNavigate={onNavigate} topOffset={topOffset} />
    {SECTIONS.map(({ id, label }) => (
      <section key={id} id={id} aria-label={label} className="h-[120vh] pt-6">
        <h2 className="text-lg font-semibold">{label}</h2>
      </section>
    ))}
  </div>
);

const topOf = (el: HTMLElement) => el.getBoundingClientRect().top;

// The scroll is smooth: wait until the top of the section sits on the bottom
// edge of the nav, then check that its heading is clear of the nav and on screen.
const expectLandedBelow = async (nav: HTMLElement, section: HTMLElement, heading: HTMLElement) => {
  await waitFor(
    () => expect(Math.abs(topOf(section) - nav.getBoundingClientRect().bottom)).toBeLessThan(1),
    { timeout: 3000 }
  );
  const navBottom = nav.getBoundingClientRect().bottom;
  await expect(topOf(heading)).toBeGreaterThanOrEqual(navBottom - 1);
  await expect(heading.getBoundingClientRect().bottom).toBeLessThanOrEqual(window.innerHeight);
};

/** A button scrolls its section just below the sticky nav, by click or keyboard, and the nav stays put. */
export const ButtonScrollsToItsSection: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <LongPage topOffset={16} />,
  play: async ({ canvas }) => {
    const nav = canvas.getByRole('navigation');
    const metrics = canvas.getByRole('region', { name: 'Metrics' });
    const alerts = canvas.getByRole('region', { name: 'Alerts' });
    await expect(topOf(metrics)).toBeGreaterThan(window.innerHeight);

    await userEvent.click(canvas.getByRole('button', { name: 'Metrics' }));
    await expectLandedBelow(nav, metrics, canvas.getByRole('heading', { name: 'Metrics' }));
    // The nav stays pinned `topOffset` px from the top while the page scrolls.
    await expect(topOf(nav)).toBeCloseTo(16, 0);

    canvas.getByRole('button', { name: 'Alerts' }).focus();
    await userEvent.keyboard('{Enter}');
    await expectLandedBelow(nav, alerts, canvas.getByRole('heading', { name: 'Alerts' }));
    await expect(topOf(nav)).toBeCloseTo(16, 0);
  },
};

/** In a scroll container of its own, the section lands below the nav too. */
export const ButtonScrollsInsideAScrollContainer: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div className="bg-[var(--color-bg-base)] p-6">
      <div className="h-[420px] overflow-y-auto rounded-xl border border-gray-200 p-4 dark:border-gray-800">
        <StickyScrollNav sections={SECTIONS} topOffset={8} />
        {SECTIONS.map(({ id, label }) => (
          <section key={id} id={id} aria-label={label} className="h-[600px] pt-6">
            <h2 className="text-lg font-semibold">{label}</h2>
          </section>
        ))}
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    const nav = canvas.getByRole('navigation');
    const alerts = canvas.getByRole('region', { name: 'Alerts' });
    // Stuck from the start: inside the container's padding, `topOffset` px below its content edge.
    const stuckTop = topOf(nav);

    await userEvent.click(canvas.getByRole('button', { name: 'Alerts' }));
    await expectLandedBelow(nav, alerts, canvas.getByRole('heading', { name: 'Alerts' }));
    // The container scrolled, not the page, and the nav stayed put.
    await expect(nav.parentElement?.scrollTop).toBeGreaterThan(0);
    await expect(window.scrollY).toBe(0);
    await expect(topOf(nav)).toBeCloseTo(stuckTop, 0);
  },
};

/** The button of the section being read is marked, whether it got there by a click or by scrolling. */
export const ButtonMarksTheSectionBeingRead: Story = {
  ...Default,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const nav = canvas.getByRole('navigation');
    const box = nav.parentElement!;
    const reading = () =>
      canvas
        .getAllByRole('button')
        .filter((button) => button.getAttribute('aria-current') === 'location')
        .map((button) => button.textContent);
    // At the top, the first section is the one being read.
    await expect(reading()).toEqual(['Profile']);

    // Scrolled by hand until a section's top reaches the nav: its button takes the mark.
    const scrollTo = (id: string) =>
      box.scrollBy({
        top: topOf(canvas.getByRole('region', { name: id })) - nav.getBoundingClientRect().bottom,
        behavior: 'instant',
      });
    scrollTo('Security');
    await waitFor(() => expect(reading()).toEqual(['Security']), { timeout: 3000 });
    scrollTo('Notifications');
    await waitFor(() => expect(reading()).toEqual(['Notifications']), { timeout: 3000 });
    // The last section may never reach the nav: the end of the scroll counts as reading it.
    box.scrollBy({ top: box.scrollHeight, behavior: 'instant' });
    await waitFor(() => expect(reading()).toEqual(['Billing']), { timeout: 3000 });

    // A click scrolls there, and the mark follows.
    await userEvent.click(canvas.getByRole('button', { name: 'Profile' }));
    await waitFor(() => expect(reading()).toEqual(['Profile']), { timeout: 3000 });
    await expect(canvas.getByRole('button', { name: 'Billing' })).not.toHaveAttribute(
      'aria-current'
    );
  },
};

/** With `onNavigate`, the button hands over the section id and the page is not scrolled. */
export const OnNavigateReplacesTheScroll: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onNavigate: fn() },
  render: (args) => <LongPage onNavigate={args.onNavigate} />,
  play: async ({ args, canvas }) => {
    const scrollIntoView = spyOn(Element.prototype, 'scrollIntoView');
    try {
      await userEvent.click(canvas.getByRole('button', { name: 'Alerts' }));
      await expect(args.onNavigate).toHaveBeenCalledTimes(1);
      await expect(args.onNavigate).toHaveBeenCalledWith('alerts');
      await expect(scrollIntoView).not.toHaveBeenCalled();
    } finally {
      scrollIntoView.mockRestore();
    }
  },
};

// ── Vertical, and where the focus goes ──────────────────────────────────────

const desktopViewport = { viewport: { value: 'desktop', isRotated: false } } as const;
const tabletViewport = { viewport: { value: 'tablet', isRotated: false } } as const;

// A two-column grid of the story's own: the vertical nav in the first column, the sections in the
// second, each with a button so that a Tab after a jump has somewhere to land.
const VerticalPage = () => (
  <div className="bg-[var(--color-bg-base)] p-6">
    <div className="h-[420px] overflow-y-auto rounded-xl border border-gray-200 p-4 dark:border-gray-800">
      <div className="grid gap-6 lg:grid-cols-[14rem_1fr]">
        <StickyScrollNav orientation="vertical" sections={SETTINGS} topOffset={8} />
        <div>
          {SETTINGS.map(({ id, label }) => (
            <section key={id} id={id} aria-label={label} className="min-h-[320px] pt-6">
              <h2 className="text-lg font-semibold">{label}</h2>
              <button type="button" className="mt-3 rounded-lg border px-3 py-1 text-sm">
                {`Edit ${label.toLowerCase()}`}
              </button>
            </section>
          ))}
        </div>
      </div>
    </div>
  </div>
);

/**
 * The vertical nav is named, marks the section under its top as the box scrolls, and a click on
 * an item puts that section's top on its own and the focus on the section: the next Tab goes into
 * it, not back to the nav.
 */
export const VerticalChecks: Story = {
  globals: desktopViewport,
  tags: ['!dev', '!autodocs'],
  render: () => <VerticalPage />,
  play: async ({ canvas }) => {
    const nav = canvas.getByRole('navigation', { name: 'On this page' });
    const box = nav.parentElement!.closest<HTMLElement>('.overflow-y-auto')!;
    const item = (name: string) => canvas.getByRole('button', { name });
    await expect(item('Profile')).toHaveAttribute('aria-current', 'location');

    // One item per line, as wide as the list.
    const profile = item('Profile').getBoundingClientRect();
    const billing = item('Billing').getBoundingClientRect();
    await expect(billing.top).toBeGreaterThan(profile.bottom - 1);
    await expect(Math.abs(billing.width - profile.width)).toBeLessThan(1);

    // Scrolled by hand until a section's top reaches the top of the nav: its item takes the mark.
    const security = canvas.getByRole('region', { name: 'Security' });
    box.scrollBy({ top: topOf(security) - topOf(nav), behavior: 'instant' });
    await waitFor(() => expect(item('Security')).toHaveAttribute('aria-current', 'location'), {
      timeout: 3000,
    });
    await expect(nav.querySelectorAll('[aria-current="location"]')).toHaveLength(1);
    // The marker follows it.
    await waitFor(() => sitsOn(indicatorOf(nav), item('Security')));

    // A click on the third item.
    box.scrollTo({ top: 0, behavior: 'instant' });
    await waitFor(() => expect(item('Profile')).toHaveAttribute('aria-current', 'location'));
    await userEvent.click(item('Security'));
    await waitFor(() => expect(Math.abs(topOf(security) - topOf(nav))).toBeLessThanOrEqual(4), {
      timeout: 3000,
    });
    await expect(security).toHaveFocus();
    await userEvent.tab();
    await expect(document.activeElement).not.toBe(security);
    await expect(security.contains(document.activeElement)).toBe(true);
  },
};

/** Under the reduced motion setting a jump lands at once: the scroll is not smooth. */
export const JumpIsInstantUnderReducedMotionChecks: Story = {
  globals: desktopViewport,
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div>
      <VerticalPage />
      <div className="bg-[var(--color-bg-base)] p-6">
        <StickyScrollNav sections={SECTIONS} labels={{ landmark: 'Page row' }} />
        {SECTIONS.map(({ id, label }) => (
          <section key={id} id={id} aria-label={label} className="h-[120vh] pt-6">
            <h2 className="text-lg font-semibold">{label}</h2>
          </section>
        ))}
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    const restore = reduceMotion();
    try {
      // The vertical nav, in its box: the section is on the nav's top as the click returns.
      const nav = canvas.getByRole('navigation', { name: 'On this page' });
      const security = canvas.getByRole('region', { name: 'Security' });
      await userEvent.click(within(nav).getByRole('button', { name: 'Security' }));
      await expect(Math.abs(topOf(security) - topOf(nav))).toBeLessThanOrEqual(4);

      // The row, on the page.
      const row = canvas.getByRole('navigation', { name: 'Page row' });
      const metrics = canvas.getByRole('region', { name: 'Metrics' });
      await userEvent.click(within(row).getByRole('button', { name: 'Metrics' }));
      await expect(Math.abs(topOf(metrics) - row.getBoundingClientRect().bottom)).toBeLessThan(1);
    } finally {
      restore();
    }
  },
};

const MANY = Array.from({ length: 40 }, (_, i) => ({ id: `part-${i}`, label: `Part ${i + 1}` }));

/** A list taller than the screen scrolls inside the nav, which stays within the viewport. */
export const VerticalListScrollsWhenTallChecks: Story = {
  globals: desktopViewport,
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div className="bg-[var(--color-bg-base)] p-6">
      <div className="grid gap-6 lg:grid-cols-[14rem_1fr]">
        <StickyScrollNav orientation="vertical" sections={MANY} topOffset={16} />
        <div>
          {MANY.map(({ id, label }) => (
            <section key={id} id={id} aria-label={label} className="h-40 pt-6">
              <h2 className="text-lg font-semibold">{label}</h2>
            </section>
          ))}
        </div>
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    const nav = canvas.getByRole('navigation', { name: 'On this page' });
    await expect(nav.getBoundingClientRect().height).toBeLessThanOrEqual(window.innerHeight - 16);
    await expect(nav.scrollHeight).toBeGreaterThan(nav.clientHeight);
    await expect(getComputedStyle(nav).overflowY).toBe('auto');
    // The last item is reachable by scrolling the list.
    nav.scrollTop = nav.scrollHeight;
    await expect(canvas.getByRole('button', { name: 'Part 40' })).toBeVisible();
  },
};

/** Below `lg` the vertical nav is the jump select: the list is not shown. */
export const VerticalNarrowChecks: Story = {
  globals: tabletViewport,
  tags: ['!dev', '!autodocs'],
  render: () => <VerticalPage />,
  play: async ({ canvas }) => {
    const menu = canvas.getByRole('combobox', { name: 'Jump to section' });
    await expect(menu).toBeVisible();
    await expect(canvas.queryByRole('button', { name: 'Billing' })).toBeNull();
    const nav = canvas.getByRole('navigation', { name: 'On this page' });
    const security = canvas.getByRole('region', { name: 'Security' });
    menu.focus();
    await userEvent.selectOptions(menu, 'security');
    // The select is a bar above the sections here, not a column beside them: the section lands
    // under it, heading in view.
    await expectLandedBelow(nav, security, canvas.getByRole('heading', { name: 'Security' }));
    // Picking an option is not leaving the control (WCAG 3.2.2): the select keeps the focus.
    await expect(menu).toHaveFocus();
  },
};

/** In the row too, a jump puts the focus on the section, so the next Tab goes into it. */
export const RowJumpFocusChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div className="bg-[var(--color-bg-base)] p-6">
      <StickyScrollNav sections={SECTIONS} />
      {SECTIONS.map(({ id, label }) => (
        <section key={id} id={id} aria-label={label} className="h-[120vh] pt-6">
          <h2 className="text-lg font-semibold">{label}</h2>
          <button type="button">{`Open ${label}`}</button>
        </section>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    const nav = canvas.getByRole('navigation', { name: 'On this page' });
    const metrics = canvas.getByRole('region', { name: 'Metrics' });
    await userEvent.click(within(nav).getByRole('button', { name: 'Metrics' }));
    await expect(metrics).toHaveFocus();
    // Without scrolling by itself: the jump's own smooth scroll lands the section under the nav.
    await expectLandedBelow(nav, metrics, canvas.getByRole('heading', { name: 'Metrics' }));
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Open Metrics' })).toHaveFocus();
  },
};

// ── A settings page ──────────────────────────────────────────────────────────

const CLUSTER_SECTIONS = [
  { id: 'cluster', label: 'Cluster' },
  { id: 'alerting', label: 'Alerting' },
  { id: 'retention', label: 'Retention' },
  { id: 'access', label: 'Access' },
];

const NATIVE_SELECT =
  'rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 dark:border-gray-700 dark:bg-gray-900 dark:text-white';

const SettingsForm = () => (
  <div className="h-[560px] overflow-y-auto rounded-xl border border-gray-200 p-4 dark:border-gray-800">
    {/* The grid is the page's own: the vertical nav draws its list and nothing around it. */}
    <div className="grid gap-6 lg:grid-cols-[14rem_1fr]">
      <StickyScrollNav orientation="vertical" sections={CLUSTER_SECTIONS} topOffset={0} />
      <form className="min-w-0 space-y-6" onSubmit={(e) => e.preventDefault()}>
        <SectionCard id="cluster" title="Cluster" desc="How the cluster is named in the UI.">
          <div className="divide-y divide-gray-200 dark:divide-gray-800">
            <div className="py-3">
              <FormRow label="Name" description="Shown in the top bar.">
                <div className="w-full sm:w-72">
                  <Input defaultValue="Rack 12" />
                </div>
              </FormRow>
            </div>
            <div className="py-3">
              <FormRow label="Description" description="A line for the people on call.">
                <div className="w-full sm:w-72">
                  <Textarea rows={3} defaultValue="Compute nodes of the first room." />
                </div>
              </FormRow>
            </div>
          </div>
        </SectionCard>
        <SectionCard id="alerting" title="Alerting" desc="What reaches you, and how.">
          <div className="py-1">
            <FormRow label="Email alerts" description="Critical alerts, by email, as they fire.">
              <Toggle defaultChecked />
            </FormRow>
          </div>
          <div className="py-3">
            <Toggle
              label="Sound"
              description="Two short tones when an alert fires while the page is open."
            />
          </div>
        </SectionCard>
        <SectionCard id="retention" title="Retention" desc="How long the data is kept.">
          <div className="py-1">
            <FormRow label="Metrics" description="Older samples are dropped.">
              {({ labelId, descriptionId }) => (
                <select
                  aria-labelledby={labelId}
                  aria-describedby={descriptionId}
                  defaultValue="30"
                  className={NATIVE_SELECT}
                >
                  <option value="7">7 days</option>
                  <option value="30">30 days</option>
                  <option value="90">90 days</option>
                </select>
              )}
            </FormRow>
          </div>
        </SectionCard>
        <SectionCard id="access" title="Access" desc="Who can reach the UI.">
          <div className="py-1">
            <FormRow label="Allowed network" description="CIDR range of the admin network.">
              <div className="w-full sm:w-72">
                <Input defaultValue="10.20.0.0/16" />
              </div>
            </FormRow>
          </div>
        </SectionCard>
        <FormFooter sticky onCancel={fn()} extra="Unsaved changes." align="between" />
      </form>
    </div>
  </div>
);

/**
 * A settings page. The vertical nav sits in a column of the page's own grid, beside four cards that
 * hold rows of fields, and follows the reading. A jump puts a card on the top of the nav and the
 * focus on it. The Save bar stays at the bottom of the box, and a field it covers is scrolled
 * clear of it when it takes the focus. Below `lg` the list is the jump select.
 */
export const SettingsPage: Story = {
  parameters: { layout: 'padded' },
  render: () => <SettingsForm />,
};

/**
 * The settings page on a desktop: a jump puts the card on the top of the nav and the focus on it,
 * and the sticky footer's padding is set on the box the nav and the cards scroll in.
 */
export const SettingsPageDesktopChecks: Story = {
  ...SettingsPage,
  tags: ['!dev', '!autodocs'],
  globals: desktopViewport,
  play: async ({ canvas }) => {
    const nav = canvas.getByRole('navigation', { name: 'On this page' });
    const box = nav.parentElement!.parentElement!;
    const alerting = canvas.getByRole('region', { name: 'Alerting' });
    await userEvent.click(within(nav).getByRole('button', { name: 'Alerting' }));
    await waitFor(() => expect(Math.abs(topOf(alerting) - topOf(nav))).toBeLessThanOrEqual(4), {
      timeout: 3000,
    });
    await expect(alerting).toHaveFocus();
    await expect(alerting).toHaveAttribute('id', 'alerting');

    const bar = canvas.getByRole('button', { name: 'Save changes' }).parentElement!.parentElement!;
    await expect(getComputedStyle(box).overflowY).toBe('auto');
    await waitFor(() =>
      expect(parseFloat(getComputedStyle(box).scrollPaddingBottom)).toBeCloseTo(
        bar.getBoundingClientRect().height + 16,
        0
      )
    );
  },
};

/** The settings page at the phone width: the nav is the select, and nothing runs off the screen. */
export const SettingsPageMobileChecks: Story = {
  ...SettingsPage,
  tags: ['!dev', '!autodocs'],
  globals: mobileViewport,
  play: async ({ canvas }) => {
    expectNoHorizontalOverflow();
    await expect(canvas.getByRole('combobox', { name: 'Jump to section' })).toBeVisible();
  },
};

// ── Phones: the jump menu ───────────────────────────────────────────────────

/** Below `sm` the row of buttons folds into a menu that names the current section. */
const mobileJumpMenu: Story = {
  globals: mobileViewport,
  render: () => (
    <div className="bg-[var(--color-bg-base)] p-6">
      <StickyScrollNav sections={SETTINGS} topOffset={0} />
      {SETTINGS.map((section) => (
        <SettingsSection key={section.id} {...section} className="min-h-[50vh]" />
      ))}
    </div>
  ),
};

export const MobileJumpMenuChecks: Story = {
  ...mobileJumpMenu,
  tags: ['!dev', '!autodocs'],
  // Sections taller than the screen, so each one has room to reach the top.
  render: () => <LongPage topOffset={0} />,
  play: async ({ canvas }) => {
    expectNoHorizontalOverflow();
    const menu = canvas.getByRole('combobox', { name: 'Jump to section' });
    await expect(menu).toHaveValue('overview');
    // The row of buttons is gone, not squeezed in.
    await expect(canvas.queryByRole('button', { name: 'Metrics' })).toBeNull();
    await expect(
      within(menu)
        .getAllByRole('option')
        .map((o) => o.textContent)
    ).toEqual(SECTIONS.map((section) => section.label));
  },
};

/** Picking a section scrolls it below the nav, and the menu follows the scroll afterwards. */
export const JumpMenuMovesToThePickedSection: Story = {
  globals: mobileViewport,
  tags: ['!dev', '!autodocs'],
  render: () => <LongPage topOffset={0} />,
  play: async ({ canvas }) => {
    const nav = canvas.getByRole('navigation');
    const menu = canvas.getByRole('combobox', { name: 'Jump to section' });
    const alerts = canvas.getByRole('region', { name: 'Alerts' });

    await userEvent.selectOptions(menu, 'alerts');
    await expectLandedBelow(nav, alerts, canvas.getByRole('heading', { name: 'Alerts' }));
    await expect(menu).toHaveValue('alerts');

    // Scrolled by hand back to another section: the menu shows where the reader is.
    const metrics = canvas.getByRole('region', { name: 'Metrics' });
    window.scrollBy({
      top: topOf(metrics) - nav.getBoundingClientRect().bottom,
      behavior: 'instant',
    });
    await waitFor(() => expect(menu).toHaveValue('metrics'), { timeout: 3000 });
  },
};

/** In the row's layout too, the jump select scrolls and keeps the focus: the section does not take it. */
export const JumpMenuKeepsItsFocus: Story = {
  globals: mobileViewport,
  tags: ['!dev', '!autodocs'],
  render: () => <LongPage topOffset={0} />,
  play: async ({ canvas }) => {
    const menu = canvas.getByRole('combobox', { name: 'Jump to section' });
    menu.focus();
    await userEvent.selectOptions(menu, 'metrics');
    await expectLandedBelow(
      canvas.getByRole('navigation', { name: 'On this page' }),
      canvas.getByRole('region', { name: 'Metrics' }),
      canvas.getByRole('heading', { name: 'Metrics' })
    );
    await expect(menu).toHaveFocus();
  },
};

/** With `onNavigate` the menu hands over the section id too. */
export const JumpMenuCallsOnNavigate: Story = {
  globals: mobileViewport,
  tags: ['!dev', '!autodocs'],
  args: { onNavigate: fn() },
  render: (args) => <LongPage onNavigate={args.onNavigate} />,
  play: async ({ args, canvas }) => {
    await userEvent.selectOptions(
      canvas.getByRole('combobox', { name: 'Jump to section' }),
      'alerts'
    );
    await expect(args.onNavigate).toHaveBeenCalledWith('alerts');
  },
};

/** From `sm` up there is no menu: the row of buttons is what the nav shows. */
export const DesktopHasNoJumpMenu: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <LongPage />,
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('combobox')).toBeNull();
    await expect(canvas.getByRole('button', { name: 'Metrics' })).toBeVisible();
  },
};

// ── Right to left ───────────────────────────────────────────────────────────

/**
 * The first section is at the start edge of the row: on the right where the page reads right to
 * left. One row only: the checks read the first nav of the page.
 */
export const SectionsRunFromTheStartEdge: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div dir="rtl" data-direction="rtl">
      <StickyScrollNav
        sections={[
          { id: 'one', label: 'One' },
          { id: 'two', label: 'Two' },
        ]}
      />
    </div>
  ),
  play: ({ canvasElement }) => {
    const row = canvasElement.querySelector('nav')!;
    const first = row.querySelector('button')!;
    const last = row.querySelectorAll('button')[1]!;
    expect(startOffset(first, row)).toBeLessThan(endOffset(first, row));
    expect(startOffset(first, row)).toBeLessThan(startOffset(last, row));
    expect(first.getBoundingClientRect().left).toBeGreaterThan(last.getBoundingClientRect().left);
  },
};

// ── Motion ───────────────────────────────────────────────────────────────────

// Whether the marker sits on the button, along the line and across it.
const sitsOn = (marker: HTMLElement, button: HTMLElement) => {
  const gap = indicatorGap(marker, button);
  expect(gap.start, 'start along the line').toBeLessThan(0.6);
  expect(gap.inline, 'size along the line').toBeLessThan(0.6);
  expect(gap.blockStart, 'start across the line').toBeLessThan(0.6);
  expect(gap.block, 'size across the line').toBeLessThan(0.6);
};

// Scrolls the box by hand until the top of a section meets the bottom of the nav.
const scrollToSection = (nav: HTMLElement, section: HTMLElement) =>
  nav.parentElement!.scrollBy({
    top: section.getBoundingClientRect().top - nav.getBoundingClientRect().bottom,
    behavior: 'instant',
  });

/**
 * The marker has the box of the button of the section being read: at the top, after a scroll to a
 * section further down, back up, to the end, and after a click. The button leaves its fill to it.
 */
export const MarkerSitsOnTheButtonBeingRead: Story = {
  ...Default,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const nav = canvas.getByRole('navigation');
    const marker = indicatorOf(nav);
    const button = (name: string) => canvas.getByRole('button', { name });
    await waitFor(() => sitsOn(marker, button('Profile')));
    // The fill is the marker's: the button has none of its own, and the marker has one.
    await expect(getComputedStyle(button('Profile')).backgroundColor).toBe('rgba(0, 0, 0, 0)');
    await expect(getComputedStyle(marker).backgroundColor).not.toBe('rgba(0, 0, 0, 0)');

    // Down, then up, then to the end of the scroll: both ways.
    for (const name of ['Security', 'Notifications']) {
      scrollToSection(nav, canvas.getByRole('region', { name }));
      await waitFor(() => expect(button(name)).toHaveAttribute('aria-current', 'location'), {
        timeout: 3000,
      });
      await waitFor(() => sitsOn(marker, button(name)));
    }
    nav.parentElement!.scrollBy({ top: nav.parentElement!.scrollHeight, behavior: 'instant' });
    await waitFor(() => sitsOn(marker, button('Billing')), { timeout: 3000 });
    await expect(nav.querySelectorAll('[aria-current="location"]')).toHaveLength(1);

    // A click scrolls there, and the marker ends on the button.
    await userEvent.click(button('Profile'));
    await waitFor(() => expect(button('Profile')).toHaveAttribute('aria-current', 'location'), {
      timeout: 3000,
    });
    await waitFor(() => sitsOn(marker, button('Profile')));
  },
};

/**
 * No transition on the first paint: the marker is where the button of the first section is when
 * the nav appears. Reading on then starts the slide, over the base duration of the theme.
 */
export const MarkerDoesNotSlideInOnFirstPaint: Story = {
  ...Default,
  tags: ['!dev', '!autodocs'],
  parameters: { settleMotion: false },
  play: async ({ canvas }) => {
    const nav = canvas.getByRole('navigation');
    const marker = indicatorOf(nav);
    await expect(isSliding(nav)).toBe(false);
    sitsOn(marker, canvas.getByRole('button', { name: 'Profile' }));
    await expect(transitionMs(marker)).toBe(0);

    scrollToSection(nav, canvas.getByRole('region', { name: 'Security' }));
    await waitFor(() => expect(isSliding(nav)).toBe(true), { timeout: 3000 });
    await expect(transitionMs(marker)).toBe(tokenMs('--cosmos-motion-base'));
    await waitFor(() => expect(isSliding(nav)).toBe(false), { timeout: 3000 });
    sitsOn(marker, canvas.getByRole('button', { name: 'Security' }));
  },
};

/** With the reduced setting the marker jumps: no transition runs, and it is already there. */
export const MarkerJumpsUnderReducedMotion: Story = {
  ...Default,
  tags: ['!dev', '!autodocs'],
  globals: { motion: 'reduced' },
  parameters: { settleMotion: false },
  play: async ({ canvas }) => {
    const nav = canvas.getByRole('navigation');
    const marker = indicatorOf(nav);
    scrollToSection(nav, canvas.getByRole('region', { name: 'Security' }));
    await waitFor(
      () =>
        expect(canvas.getByRole('button', { name: 'Security' })).toHaveAttribute('aria-current'),
      { timeout: 3000 }
    );
    await expect(isSliding(nav)).toBe(false);
    await expect(transitionMs(marker)).toBe(0);
    sitsOn(marker, canvas.getByRole('button', { name: 'Security' }));
  },
};

/** Below `sm` the row of buttons is a menu: there is no marker to place. */
export const NoMarkerOnThePhone: Story = {
  ...mobileJumpMenu,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const nav = canvas.getByRole('navigation');
    await expect(nav.querySelector('[data-slot="indicator"]')).toBeNull();
    await expect(canvas.getByRole('combobox', { name: 'Jump to section' })).toBeVisible();
  },
};

/** The marker is decoration: assistive technology reads the buttons as before, and it takes no clicks. */
export const MarkerIsDecoration: Story = {
  ...Default,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const nav = canvas.getByRole('navigation');
    const marker = indicatorOf(nav);
    await expect(marker).toHaveAttribute('aria-hidden', 'true');
    await expect(getComputedStyle(marker).pointerEvents).toBe('none');
    await expect(canvas.getAllByRole('button')).toHaveLength(SETTINGS.length);
  },
};

/** In right to left the first button is on the right, and the marker starts from the right too. */
export const MarkerFollowsTheReadingDirection: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div dir="rtl" data-direction="rtl" className="bg-[var(--color-bg-base)] p-6">
      <div className="h-[360px] overflow-y-auto rounded-xl border border-gray-200 p-4 dark:border-gray-800">
        <StickyScrollNav sections={SETTINGS} topOffset={8} />
        {SETTINGS.map((section) => (
          <SettingsSection key={section.id} {...section} className="min-h-[240px]" />
        ))}
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    const nav = canvas.getByRole('navigation');
    const marker = indicatorOf(nav);
    await waitFor(() => sitsOn(marker, canvas.getByRole('button', { name: 'Profile' })));
    for (const name of ['Security', 'Notifications']) {
      scrollToSection(nav, canvas.getByRole('region', { name }));
      await waitFor(() => sitsOn(marker, canvas.getByRole('button', { name })), { timeout: 3000 });
    }
  },
};

/** The provider names the jump menu. */
export const TranslatedByLabels: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <LabelsProvider labels={{ stickyScrollNav: { jump: 'Aller à la section' } }}>
      <StickyScrollNav sections={[{ id: 'a', label: 'Général' }]} />
    </LabelsProvider>
  ),
  play: async ({ canvas }) => {
    // The select shows below `sm` only: it is found by its name attribute.
    await expect(canvas.getByLabelText('Aller à la section')).toBeInTheDocument();
  },
};

/** The nav's own `labels` win over the provider's. */
export const OwnLabelsWinOverTheProvider: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <LabelsProvider labels={{ stickyScrollNav: { jump: 'Aller à la section' } }}>
      <StickyScrollNav sections={[{ id: 'b', label: 'Équipe' }]} labels={{ jump: 'Sauter à' }} />
    </LabelsProvider>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByLabelText('Sauter à')).toBeInTheDocument();
    await expect(canvas.queryByLabelText('Aller à la section')).toBeNull();
  },
};
