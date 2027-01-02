import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { TriangleAlert } from 'lucide-react';
import { expect, within } from 'storybook/test';
import {
  bothDirections,
  portalDocsParams,
  expectMirrored,
  expectBeyondEnd,
  expectNoHorizontalOverflow,
  mobileViewport,
  startOffset,
  directionBox,
  expectPlace,
} from '../storybook-helpers';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { Popover } from '../ui/Popover';
import { FormRow } from './FormRow';
import { Input } from './Input';
import { Textarea } from './Textarea';
import { Toggle } from './Toggle';
import { Select } from './Select';
import { NumberInput } from './NumberInput';
import { SearchInput } from './SearchInput';
import { SegmentedControl } from './SegmentedControl';

const meta = {
  title: 'Forms/Form Row',
  component: FormRow,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  args: { label: 'Label', children: null },
} satisfies Meta<typeof FormRow>;

export default meta;
type Story = StoryObj<typeof meta>;

export const WithToggle: Story = {
  render: () => {
    const [v, setV] = useState(true);
    return (
      <div className="max-w-xl rounded-xl border border-gray-200 px-4 dark:border-gray-800">
        <div className="py-3">
          <FormRow
            label="Auto-refresh"
            description="Reload page data automatically"
            tooltip="Polls the backend at the chosen interval."
          >
            <Toggle checked={v} onChange={setV} />
          </FormRow>
        </div>
      </div>
    );
  },
};

/** The label takes a node: a sign beside a setting that needs attention. */
export const LabelWithMarkup: Story = {
  render: () => (
    <div className="max-w-xl">
      <FormRow
        label={
          <span className="inline-flex items-center gap-1.5">
            Down
            <TriangleAlert aria-hidden className="h-4 w-4 text-amber-600 dark:text-amber-400" />
          </span>
        }
        description="Same colour as Unreachable: the two states look alike."
      >
        <Select options={[{ value: 'red', label: 'Red' }]} defaultValue="red" fullWidth={false} />
      </FormRow>
    </div>
  ),
};

/** The text of the label node names the control; a decorative sign adds nothing to it. */
export const LabelWithMarkupChecks: Story = {
  ...LabelWithMarkup,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const select = canvas.getByRole('combobox', { name: 'Down' });
    await expect(select).toHaveAccessibleDescription(
      'Same colour as Unreachable: the two states look alike.'
    );
  },
};

export const Stacked: Story = {
  render: () => {
    const [auto, setAuto] = useState(true);
    const [interval, setInterval] = useState('30');
    const [legend, setLegend] = useState(false);
    return (
      <div className="max-w-xl divide-y divide-gray-100 rounded-xl border border-gray-200 px-4 dark:divide-gray-800 dark:border-gray-800">
        <div className="py-3">
          <FormRow label="Auto-refresh" description="Reload page data automatically">
            <Toggle checked={auto} onChange={setAuto} />
          </FormRow>
        </div>
        <div className="py-3">
          <FormRow label="Default interval" description="Time between refreshes">
            <Select
              value={interval}
              onChange={(e) => setInterval(e.target.value)}
              fullWidth={false}
              options={[
                { label: '15s', value: '15' },
                { label: '30s', value: '30' },
                { label: '1m', value: '60' },
                { label: '5m', value: '300' },
              ]}
            />
          </FormRow>
        </div>
        <div className="py-3">
          <FormRow label="Show health legend" description="Display color legend on room view">
            <Toggle checked={legend} onChange={setLegend} />
          </FormRow>
        </div>
      </div>
    );
  },
};

const INTERVALS = [
  { label: '15s', value: '15' },
  { label: '30s', value: '30' },
];

export const NamesAndDescribesItsControl: Story = {
  tags: ['!dev'],
  render: () => (
    <div className="max-w-xl">
      <FormRow label="Auto-refresh" description="Reload page data automatically" tooltip="Polls.">
        <Toggle checked onChange={() => {}} />
      </FormRow>
      <FormRow label="Retries" description="Attempts before failing">
        <NumberInput value={3} onChange={() => {}} />
      </FormRow>
      <FormRow label="Timeout" description="Seconds per request">
        <NumberInput controls="stacked" value={5} onChange={() => {}} />
      </FormRow>
      <FormRow label="Filter" description="Match on host name">
        <SearchInput value="" onChange={() => {}} />
      </FormRow>
      <FormRow label="Default interval" description="Time between refreshes">
        <Select value="30" onChange={() => {}} options={INTERVALS} fullWidth={false} />
      </FormRow>
      <FormRow label="View" description="Layout of the room">
        <SegmentedControl
          value="grid"
          onChange={() => {}}
          options={[
            { label: 'Grid', value: 'grid' },
            { label: 'List', value: 'list' },
          ]}
        />
      </FormRow>
    </div>
  ),
  play: async ({ canvas }) => {
    const cases = [
      [canvas.getByRole('switch', { name: 'Auto-refresh' }), 'Reload page data automatically'],
      [canvas.getByRole('spinbutton', { name: 'Retries' }), 'Attempts before failing'],
      [canvas.getByRole('spinbutton', { name: 'Timeout' }), 'Seconds per request'],
      [canvas.getByRole('textbox', { name: 'Filter' }), 'Match on host name'],
      [canvas.getByRole('combobox', { name: 'Default interval' }), 'Time between refreshes'],
      [canvas.getByRole('radiogroup', { name: 'View' }), 'Layout of the room'],
    ] as const;
    for (const [control, description] of cases) {
      await expect(control).toHaveAccessibleDescription(description);
    }
  },
};

export const ExplicitPropsWinOverRow: Story = {
  tags: ['!dev'],
  render: () => (
    <FormRow label="Auto-refresh">
      <Toggle checked onChange={() => {}} id="auto" aria-label="Refresh automatically" />
    </FormRow>
  ),
  play: async ({ canvas }) => {
    const toggle = canvas.getByRole('switch', { name: 'Refresh automatically' });
    await expect(toggle).toHaveAttribute('id', 'auto');
  },
};

/**
 * An `Input` and a `Textarea` with no label of their own are named by the row's label and
 * described by its description, and so is any other control a function child hands the ids to.
 */
export const AnyControlChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div className="max-w-xl">
      <FormRow label="Hostname" description="The name the cluster answers to">
        <Input />
      </FormRow>
      <FormRow label="Notes" description="Shown to the next person on call">
        <Textarea />
      </FormRow>
      <FormRow label="Region" description="Where the cluster runs">
        {({ labelId, descriptionId }) => (
          <select aria-labelledby={labelId} aria-describedby={descriptionId}>
            <option>Paris</option>
            <option>Lyon</option>
          </select>
        )}
      </FormRow>
      <FormRow label="Contact" description="Row description">
        <Input label="Email" description="Own hint" />
      </FormRow>
      <p id="host-hint">Host hint</p>
      <FormRow label="Comment" description="Row description">
        <Textarea aria-describedby="host-hint" />
      </FormRow>
      <FormRow label="Alias" description="Row description">
        <Input aria-label="Short name" />
      </FormRow>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('textbox', { name: 'Hostname' })).toHaveAccessibleDescription(
      'The name the cluster answers to'
    );
    await expect(canvas.getByRole('textbox', { name: 'Notes' })).toHaveAccessibleDescription(
      'Shown to the next person on call'
    );
    await expect(canvas.getByRole('combobox', { name: 'Region' })).toHaveAccessibleDescription(
      'Where the cluster runs'
    );
    // Its own label names it, the row's label does not. Its own hint comes before the row's.
    const email = canvas.getByRole('textbox', { name: 'Email' });
    await expect(email).toHaveAccessibleDescription('Own hint Row description');
    // An aria-label of its own wins over the row's label.
    await expect(canvas.getByRole('textbox', { name: 'Short name' })).toHaveAccessibleDescription(
      'Row description'
    );
    // The host's own ids come before the row's: both describe it.
    await expect(canvas.getByRole('textbox', { name: 'Comment' })).toHaveAccessibleDescription(
      'Host hint Row description'
    );
    await expect(canvas.queryByRole('textbox', { name: 'Contact' })).toBeNull();
  },
};

/**
 * A dialog or a panel opened from inside a row is not part of it: a control in it is not named or
 * described by the row's label and description, though a portal keeps the React context.
 */
export const OverlaysDoNotInheritTheRow: Story = {
  tags: ['!dev', '!autodocs'],
  parameters: portalDocsParams.lg(),
  render: () => (
    <FormRow label="Row label" description="Row description">
      <div>
        <Popover defaultOpen>
          <Popover.Trigger>Open panel</Popover.Trigger>
          <Popover.Content aria-label="Panel">
            <Input label="In panel" />
          </Popover.Content>
        </Popover>
        <Modal open onClose={() => undefined} ariaLabel="Dialog">
          <Input label="In dialog" />
        </Modal>
      </div>
    </FormRow>
  ),
  play: async () => {
    const body = within(document.body);
    for (const name of ['In panel', 'In dialog']) {
      const field = await body.findByRole('textbox', { name });
      // Its own label names it, and the row's description does not describe it.
      await expect(field).not.toHaveAttribute('aria-describedby');
      await expect(field).not.toHaveAccessibleDescription('Row description');
    }
  },
};

// ── Right to left ───────────────────────────────────────────────────────────

/** The label is at the start of the row and the control at the end. */
export const LabelAndControlSwapSides: Story = {
  tags: ['!dev', '!autodocs'],
  render: () =>
    bothDirections(() => (
      <FormRow label="Notifications">
        <Toggle checked onChange={() => {}} />
      </FormRow>
    )),
  play: ({ canvasElement }) => {
    expectMirrored(canvasElement, (box) => within(box).getByText('Notifications'));
    expectMirrored(canvasElement, (box) => within(box).getByRole('switch'));
  },
};

const SettingsRows = () => (
  <div className="divide-y divide-gray-100 rounded-xl border border-gray-200 px-4 dark:divide-gray-800 dark:border-gray-800">
    <div className="py-3">
      <FormRow
        label="Time zone"
        description="Dates in reports and emails use it."
        tooltip="Each member can still pick their own."
      >
        <Select
          aria-label="Time zone"
          options={[
            { value: 'paris', label: 'Europe/Paris (UTC+02:00)' },
            { value: 'lisbon', label: 'Europe/Lisbon (UTC+01:00)' },
          ]}
        />
      </FormRow>
    </div>
    <div className="py-3">
      <FormRow label="Weekly digest" description="An email every Monday morning.">
        <Toggle aria-label="Weekly digest" defaultChecked />
      </FormRow>
    </div>
  </div>
);

/** Below `sm` the label and its description stack above the field, which takes the row's width. */
const mobileStacksLabelAboveField: Story = {
  globals: mobileViewport,
  render: () => <SettingsRows />,
};

export const MobileStacksLabelAboveFieldChecks: Story = {
  ...mobileStacksLabelAboveField,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas, canvasElement }) => {
    expectNoHorizontalOverflow();
    const labelText = canvas.getByText('Time zone');
    const description = canvas
      .getByText('Dates in reports and emails use it.')
      .getBoundingClientRect();
    const selectField = canvas.getByRole('combobox');
    const select = selectField.getBoundingClientRect();
    await expect(select.top).toBeGreaterThanOrEqual(description.bottom);
    // Same start edge as the label, and wide: not squeezed beside it.
    await expect(
      Math.abs(startOffset(selectField, canvasElement) - startOffset(labelText, canvasElement))
    ).toBeLessThanOrEqual(1);
    await expect(select.width).toBeGreaterThan(250);
  },
};

/** A switch stays beside its label on a phone, at the end of the row. */
export const MobileKeepsASwitchBesideItsLabel: Story = {
  globals: mobileViewport,
  tags: ['!dev', '!autodocs'],
  render: () => <SettingsRows />,
  play: async ({ canvas }) => {
    const label = canvas.getByText('Weekly digest');
    const toggle = canvas.getByRole('switch', { name: 'Weekly digest' });
    await expect(toggle.getBoundingClientRect().top).toBeLessThan(
      canvas.getByText('An email every Monday morning.').getBoundingClientRect().bottom
    );
    expectBeyondEnd(toggle, label);
  },
};

/** From `sm` up the control stays beside its label, on the row's centre line. */
export const DesktopKeepsTheControlBesideTheLabel: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <SettingsRows />,
  play: async ({ canvas }) => {
    const label = canvas.getByText('Weekly digest');
    const toggle = canvas.getByRole('switch', { name: 'Weekly digest' });
    await expect(toggle.getBoundingClientRect().top).toBeLessThan(
      label.getBoundingClientRect().bottom
    );
    expectBeyondEnd(toggle, label);
  },
};

// ── Narrow boxes in a wide window ───────────────────────────────────────────

const laptop = { viewport: { value: 'laptop', isRotated: false } } as const;

const STEPS = 'Run every remaining step of this host';

/** The row follows its own width: the control goes under the label when the two do not fit. */
export const NarrowRowsChecks: Story = {
  tags: ['!dev', '!autodocs'],
  globals: laptop,
  render: () =>
    bothDirections(() => (
      <div className="grid gap-4">
        {[320, 460, 515, 900].map((width) => (
          <div key={width} data-width={width} style={{ width }}>
            <FormRow
              label="Back to production"
              description="Takes the host out of maintenance and back in the scheduler."
            >
              <Button variant="secondary" size="sm" className="w-82.5 max-w-full">
                {STEPS}
              </Button>
            </FormRow>
          </div>
        ))}
      </div>
    )),
  play: async ({ canvasElement }) => {
    for (const dir of ['ltr', 'rtl'] as const) {
      for (const width of [320, 460, 515, 900]) {
        const box = directionBox(canvasElement, dir).querySelector(`[data-width="${width}"]`)!;
        const scope = within(box as HTMLElement);
        const label = scope.getByText('Back to production');
        // The label takes about 130px on its line, the control 330px: together they fit in 515px.
        expectPlace(
          width >= 515 ? 'beside' : 'under',
          scope.getByRole('button', { name: STEPS }),
          scope.getByText(/^Takes the host/),
          box
        );
        // On one line: the control takes nothing from the label.
        await expect(label.getBoundingClientRect().height, `${dir} ${width}`).toBeLessThan(24);
      }
    }
  },
};

/** With the room for it the control keeps the label's line, in a row as narrow as a panel's. */
export const ControlKeepsItsLineWithRoomChecks: Story = {
  tags: ['!dev', '!autodocs'],
  globals: laptop,
  render: () => (
    <div className="grid gap-4">
      {[
        { width: 260, label: 'Region', description: 'Where the cluster of this project runs' },
        // A long label wraps beside the control rather than send it under.
        { width: 340, label: 'Weekly report of every store of the region', description: undefined },
      ].map(({ width, label, description }) => (
        <div key={label} style={{ width }}>
          <FormRow label={label} description={description}>
            <Button variant="secondary" size="sm">
              Change
            </Button>
          </FormRow>
        </div>
      ))}
      <div style={{ width: 200 }}>
        <FormRow label="Notifications by email" description="An email every Monday morning.">
          <Toggle checked onChange={() => {}} />
        </FormRow>
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    const [region, report] = canvas.getAllByRole('button', { name: 'Change' });
    for (const [control, text] of [
      [region, 'Region'],
      [report, 'Weekly report of every store of the region'],
      [canvas.getByRole('switch'), 'Notifications by email'],
    ] as const) {
      const label = canvas.getByText(text).getBoundingClientRect();
      const box = control.getBoundingClientRect();
      await expect(box.left, text).toBeGreaterThanOrEqual(label.right);
    }
  },
};
