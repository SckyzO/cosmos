import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Paperclip } from 'lucide-react';
import { within } from 'storybook/test';
import {
  bothDirections,
  directionBox,
  endOffset,
  expectReadsLeftToRight,
  startOffset,
} from '../storybook-helpers';
import { StatusBadge } from '../status/StatusBadge';
import { DescriptionList } from './DescriptionList';

const meta = {
  title: 'Typography/Description List',
  component: DescriptionList,
  subcomponents: { 'DescriptionList.Item': DescriptionList.Item },
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  args: { children: null },
} satisfies Meta<typeof DescriptionList>;

export default meta;
type Story = StoryObj<typeof meta>;

const SHARED_ITEMS = (
  <>
    <DescriptionList.Item label="Full name">Margot Foster</DescriptionList.Item>
    <DescriptionList.Item label="Application for">Backend Developer</DescriptionList.Item>
    <DescriptionList.Item label="Email address">margotfoster@example.com</DescriptionList.Item>
    <DescriptionList.Item label="Salary expectation">$120,000</DescriptionList.Item>
    <DescriptionList.Item label="About">
      Fugiat ipsum ipsum deserunt culpa aute sint do nostrud anim incididunt cillum culpa consequat.
      Excepteur qui ipsum aliquip consequat sint. Sit id mollit nulla mollit nostrud in ea officia
      proident. Irure nostrud pariatur mollit ad adipisicing reprehenderit deserunt qui eu.
    </DescriptionList.Item>
    <DescriptionList.Item label="Attachments">
      <ul className="divide-y divide-gray-100 rounded-md border border-gray-200 dark:divide-white/10 dark:border-white/10">
        {[
          { name: 'resume_back_end_developer.pdf', size: '2.4mb' },
          { name: 'coverletter_back_end_developer.pdf', size: '4.5mb' },
        ].map((f) => (
          <li key={f.name} className="flex items-center justify-between py-4 pr-5 pl-4 text-sm/6">
            <div className="flex w-0 flex-1 items-center">
              <Paperclip className="size-5 shrink-0 text-gray-400" aria-hidden />
              {/* The size goes under the name when the row is too narrow for both. */}
              <div className="ml-4 flex min-w-0 flex-1 flex-wrap gap-x-2">
                <span className="truncate font-medium">{f.name}</span>
                <span className="shrink-0 text-gray-500 dark:text-gray-400">{f.size}</span>
              </div>
            </div>
            <div className="ml-4 shrink-0">
              <a
                href="#"
                className="text-brand-600 dark:text-brand-400 font-medium hover:underline"
              >
                Download
              </a>
            </div>
          </li>
        ))}
      </ul>
    </DescriptionList.Item>
  </>
);

// TUI Plus pattern "Left-aligned" — title + description + dl below, with
// dividers between items; the term is at the start of the line.
export const StartAligned: Story = {
  render: () => (
    <div className="bg-white p-8 dark:bg-gray-900">
      <DescriptionList
        title="Applicant Information"
        description="Personal details and application."
      >
        {SHARED_ITEMS}
      </DescriptionList>
    </div>
  ),
};

// TUI Plus pattern "Left-aligned in card" — wrapped in a card surface with
// border + rounded + shadow.
export const StartAlignedInCard: Story = {
  render: () => (
    <div className="bg-gray-50 p-8 dark:bg-gray-950">
      <DescriptionList
        inCard
        title="Applicant Information"
        description="Personal details and application."
      >
        {SHARED_ITEMS}
      </DescriptionList>
    </div>
  ),
};

// TUI Plus pattern "Left-aligned striped" — alternating gray background.
export const Striped: Story = {
  render: () => (
    <div className="bg-white p-8 dark:bg-gray-900">
      <DescriptionList
        striped
        title="Applicant Information"
        description="Personal details and application."
      >
        {SHARED_ITEMS}
      </DescriptionList>
    </div>
  ),
};

// Bare list — no header, just items.
/** Flat label/value rows for the metadata of a card; `mono` sets an ID or a path in monospace. */
export const Compact: Story = {
  render: () => (
    <div className="max-w-md">
      <DescriptionList compact>
        <DescriptionList.Item label="ID" mono>
          rack-01-a
        </DescriptionList.Item>
        <DescriptionList.Item label="Height">42U</DescriptionList.Item>
        <DescriptionList.Item label="Template">Standard Air Cooled</DescriptionList.Item>
        <DescriptionList.Item label="Devices">{14}</DescriptionList.Item>
        <DescriptionList.Item label="Status">
          <StatusBadge status="OK" />
        </DescriptionList.Item>
        <DescriptionList.Item label="Last seen">2 minutes ago</DescriptionList.Item>
      </DescriptionList>
    </div>
  ),
};

export const Bare: Story = {
  render: () => (
    <div className="bg-white p-8 dark:bg-gray-900">
      <DescriptionList>
        <DescriptionList.Item label="Status">Active</DescriptionList.Item>
        <DescriptionList.Item label="Created">2026-05-12</DescriptionList.Item>
        <DescriptionList.Item label="Owner">Tom Cook</DescriptionList.Item>
      </DescriptionList>
    </div>
  ),
};

// ── Interaction tests ────────────────────────────────────────────────────────

export const RootIsDlWithDivideY: Story = {
  tags: ['!dev'],
  render: () => (
    <DescriptionList data-testid="dl">
      <DescriptionList.Item label="A">x</DescriptionList.Item>
    </DescriptionList>
  ),
  play: async ({ canvasElement }) => {
    const dl = canvasElement.querySelector('dl[data-testid="dl"]');
    await expect(dl).not.toBeNull();
    await expect(dl?.className ?? '').toMatch(/divide-y/);
  },
};

export const ItemRendersDtAndDd: Story = {
  tags: ['!dev'],
  render: () => (
    <DescriptionList>
      <DescriptionList.Item label="Label" data-testid="li">
        Value
      </DescriptionList.Item>
    </DescriptionList>
  ),
  play: async ({ canvasElement }) => {
    const item = canvasElement.querySelector('[data-testid="li"]');
    await expect(item?.querySelector('dt')?.textContent).toBe('Label');
    await expect(item?.querySelector('dd')?.textContent).toBe('Value');
  },
};

export const InCardWrapsInBorderedSurface: Story = {
  tags: ['!dev'],
  render: () => (
    <DescriptionList inCard>
      <DescriptionList.Item label="x">y</DescriptionList.Item>
    </DescriptionList>
  ),
  play: async ({ canvasElement }) => {
    const wrapper = canvasElement.querySelector('.ring-1.ring-gray-200');
    await expect(wrapper).not.toBeNull();
  },
};

export const StripedAddsAlternatingBg: Story = {
  tags: ['!dev'],
  render: () => (
    <DescriptionList striped data-testid="dl">
      <DescriptionList.Item label="a">1</DescriptionList.Item>
      <DescriptionList.Item label="b">2</DescriptionList.Item>
    </DescriptionList>
  ),
  play: async ({ canvasElement }) => {
    const dl = canvasElement.querySelector('dl[data-testid="dl"]');
    await expect(dl?.className ?? '').toMatch(/nth-child\(even\)/);
  },
};

/** A compact item puts the label and the value on one line, the value at the end edge. */
export const CompactItemsAreOneLine: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div className="max-w-md">
      <DescriptionList compact>
        <DescriptionList.Item label="Height">42U</DescriptionList.Item>
      </DescriptionList>
    </div>
  ),
  play: async ({ canvas }) => {
    const label = canvas.getByText('Height');
    const value = canvas.getByText('42U');
    const row = label.parentElement!;
    await expect(
      Math.abs(label.getBoundingClientRect().top - value.getBoundingClientRect().top)
    ).toBeLessThan(8);
    await expect(endOffset(value, row)).toBeLessThan(2);
    await expect(startOffset(label, row)).toBeLessThan(2);
  },
};

/** `mono` sets the value in the monospace font, in both layouts. */
export const MonoSetsAMonospaceValue: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <>
      <DescriptionList compact>
        <DescriptionList.Item label="ID" mono>
          rack-01-a
        </DescriptionList.Item>
        <DescriptionList.Item label="Name">rack one</DescriptionList.Item>
      </DescriptionList>
      <DescriptionList>
        <DescriptionList.Item label="Hash" mono>
          9f2c1d
        </DescriptionList.Item>
      </DescriptionList>
    </>
  ),
  play: async ({ canvas }) => {
    const family = (text: string) => getComputedStyle(canvas.getByText(text)).fontFamily;
    await expect(family('rack-01-a')).toBe(family('9f2c1d'));
    await expect(family('rack-01-a')).not.toBe(family('rack one'));
    await expect(family('rack-01-a')).toMatch(/mono/i);
  },
};

// ── Right to left ───────────────────────────────────────────────────────────

/**
 * The term is at the start of its row, and a compact item puts its value at the end. A text value
 * keeps its own order: "2 minutes ago", not "minutes ago 2".
 */
export const TermsStartTheRow: Story = {
  tags: ['!dev', '!autodocs'],
  render: () =>
    bothDirections(() => (
      <div className="max-w-2xl space-y-6">
        <DescriptionList>
          <DescriptionList.Item label="Full name">Margot Foster</DescriptionList.Item>
        </DescriptionList>
        <DescriptionList compact>
          <DescriptionList.Item label="Height">42U</DescriptionList.Item>
          <DescriptionList.Item label="Last seen">2 minutes ago</DescriptionList.Item>
        </DescriptionList>
      </div>
    )),
  play: ({ canvasElement }) => {
    for (const dir of ['ltr', 'rtl'] as const) {
      const box = directionBox(canvasElement, dir);
      const canvas = within(box);
      const term = canvas.getByText('Full name');
      const value = canvas.getByText('Margot Foster');
      expect(startOffset(term, box), `${dir}: term first`).toBeLessThan(startOffset(value, box));
      const height = canvas.getByText('Height');
      const compact = canvas.getByText('42U');
      expect(startOffset(height, box), `${dir}: compact term`).toBeLessThan(
        startOffset(compact, box)
      );
      expect(
        endOffset(compact, height.parentElement!),
        `${dir}: compact value at the end`
      ).toBeLessThan(2);
      expectReadsLeftToRight(canvas.getByText('2 minutes ago'));
    }
  },
};

// A value with no space in it, an e-mail address, breaks inside a narrow list instead of running
// out of it, in both layouts.
export const LongValueStaysInANarrowList: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div data-testid="box" className="flex flex-col gap-6" style={{ width: 240 }}>
      {[false, true].map((compact) => (
        <DescriptionList key={String(compact)} compact={compact}>
          <DescriptionList.Item label="Email">
            margot.foster@applicants.example.com
          </DescriptionList.Item>
        </DescriptionList>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    const box = canvas.getByTestId('box').getBoundingClientRect();
    for (const value of canvas.getAllByText('margot.foster@applicants.example.com')) {
      await expect(value.getBoundingClientRect().right).toBeLessThanOrEqual(box.right);
    }
  },
};

// ── Columns ──────────────────────────────────────────────────────────────────

const IDENTITY_ITEMS = (
  <>
    <DescriptionList.Item label="Groups" mono>
      fn_compute, rack_c01
    </DescriptionList.Item>
    <DescriptionList.Item label="Address" mono>
      10.10.3.42
    </DescriptionList.Item>
    <DescriptionList.Item label="BMC" mono>
      10.11.3.42
    </DescriptionList.Item>
    <DescriptionList.Item label="Rack">C01, unit 12</DescriptionList.Item>
    <DescriptionList.Item label="Partitions">compute, debug</DescriptionList.Item>
  </>
);

/**
 * `layout="columns"`: the labels in a column of their own, each value right after its label, for
 * the identity of a thing in a card. `labelWidth` sets the column (here 110px); `divided={false}`
 * takes the lines away and keeps 6px between the rows.
 */
export const Columns: Story = {
  render: () => (
    <div className="grid max-w-3xl gap-8 sm:grid-cols-2">
      <DescriptionList layout="columns" labelWidth="110px" divided={false}>
        {IDENTITY_ITEMS}
      </DescriptionList>
      <DescriptionList layout="columns">{IDENTITY_ITEMS}</DescriptionList>
    </div>
  ),
};

/**
 * Every value starts at the end of one label column, `labelWidth` wide, in either direction; with
 * no `labelWidth` the column is as wide as the longest label. Undivided rows are 6px apart and
 * have no line; divided ones keep it.
 */
export const ColumnsChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: () =>
    bothDirections(() => (
      <div className="w-96">
        <DescriptionList layout="columns" labelWidth="110px" divided={false} data-list="fixed">
          {IDENTITY_ITEMS}
        </DescriptionList>
        <DescriptionList layout="columns" className="mt-6" data-list="auto">
          {IDENTITY_ITEMS}
        </DescriptionList>
      </div>
    )),
  play: ({ canvasElement }) => {
    for (const dir of ['ltr', 'rtl'] as const) {
      const box = directionBox(canvasElement, dir);
      const fixed = box.querySelector<HTMLElement>('[data-list="fixed"]')!;
      const auto = box.querySelector<HTMLElement>('[data-list="auto"]')!;
      const valuesOf = (list: HTMLElement) => Array.from(list.querySelectorAll('dd'));
      const labelsOf = (list: HTMLElement) => Array.from(list.querySelectorAll('dt'));
      // 110px of labels and a 12px gap: every value starts there.
      for (const dd of valuesOf(fixed)) {
        expect(startOffset(dd, fixed), dir).toBeCloseTo(110 + 12, 0);
      }
      for (const dt of labelsOf(fixed)) {
        expect(startOffset(dt, fixed), dir).toBeCloseTo(0, 0);
      }
      // As wide as the longest label ("Partitions").
      const widest = Math.max(...labelsOf(auto).map((dt) => dt.scrollWidth));
      for (const dd of valuesOf(auto)) {
        expect(startOffset(dd, auto), dir).toBeCloseTo(widest + 12, 0);
      }
      // Rows 6px apart with no line; the divided list keeps its lines.
      const rows = Array.from(fixed.children);
      for (let i = 1; i < rows.length; i += 1) {
        const gap =
          rows[i].getBoundingClientRect().top - rows[i - 1].getBoundingClientRect().bottom;
        expect(gap, dir).toBeCloseTo(6, 0);
        expect(getComputedStyle(rows[i - 1]).borderBottomWidth, dir).toBe('0px');
      }
      expect(getComputedStyle(auto.children[0]).borderBottomWidth, dir).toBe('1px');
      // Still a list of terms and their values.
      expect(within(fixed).getByText('Address').tagName, dir).toBe('DT');
    }
  },
};

/** The default layouts keep their lines, and lose them with `divided={false}`. */
export const UndividedChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div className="w-96">
      <DescriptionList data-list="wide">{SHARED_ITEMS}</DescriptionList>
      <DescriptionList compact divided={false} data-list="compact">
        {SHARED_ITEMS}
      </DescriptionList>
    </div>
  ),
  play: ({ canvasElement }) => {
    const wide = canvasElement.querySelector('[data-list="wide"]')!;
    const compact = canvasElement.querySelector('[data-list="compact"]')!;
    // The line is the bottom border of every row but the last.
    expect(getComputedStyle(wide.children[0]).borderBottomWidth).toBe('1px');
    expect(getComputedStyle(compact.children[0]).borderBottomWidth).toBe('0px');
  },
};
