import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';
import { Button } from '../ui/Button';
import { Drawer } from '../ui/Drawer';
import {
  endOffset,
  expectReadsLeftToRight,
  inDirection,
  portalDocsParams,
  startOffset,
} from '../storybook-helpers';
import { LogEntryDetail } from './LogEntryDetail';
import { fakeLine, fakeLines } from './storybook-logs';
import { LabelsProvider } from '../labels/LabelsProvider';

const meta = {
  title: 'Monitoring/Log Entry Detail',
  component: LogEntryDetail,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  args: { line: fakeLine(4) },
  decorators: [(Story) => <div className="max-w-xl">{Story()}</div>],
} satisfies Meta<typeof LogEntryDetail>;

export default meta;
type Story = StoryObj<typeof meta>;

const WITH_STACK = {
  ...fakeLine(4),
  level: 'error',
  stack:
    'TimeoutError: query exceeded 5000 ms\n    at PromClient.query (prom/client.py:118)\n    at MetricsService.cpu (services/metrics.py:64)',
};

/** The fields, the stack trace and the raw record of an error. */
export const Default: Story = { args: { line: WITH_STACK } };

/** With the host's handlers, each field also offers "Filter on this value" and "Exclude this value". */
export const FieldActions: Story = {
  args: { line: WITH_STACK, onFilterValue: fn(), onExcludeValue: fn(), onCopyField: fn() },
};

/** "Show context" draws the lines before and after, passed up front. */
export const WithContext: Story = {
  args: {
    line: WITH_STACK,
    context: { before: fakeLines(3, 1), after: fakeLines(3, 5) },
  },
};

/** A line with nothing but a message. */
export const MessageOnly: Story = {
  args: {
    line: { id: 1, time: Date.parse('2026-01-15T06:12:00.123Z'), message: 'Scheduler started' },
  },
};

/** `showZone` writes the zone after the time, and after those of the context. */
export const WithTheZone: Story = {
  args: {
    line: WITH_STACK,
    context: { before: fakeLines(3, 1), after: fakeLines(3, 5) },
    timeZone: 'UTC',
    showZone: true,
  },
};

export const WithTheZoneChecks: Story = {
  ...WithTheZone,
  tags: ['!dev', '!autodocs'],
  args: { ...WithTheZone.args, locale: 'en' },
  play: async ({ canvas }) => {
    expect(canvas.getByText(/^Jan 15, 2026.*06:12:00\.548 UTC$/)).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Show context' }));
    const lines = within(await canvas.findByRole('log'));
    expect(lines.getByText('06:12:00.137 UTC')).toBeVisible();
  },
};

/** In a drawer, the way a logs page opens it. */
export const InDrawer: Story = {
  parameters: portalDocsParams.lg(),
  render: () => {
    const [open, setOpen] = useState(true);
    return (
      <>
        <Button variant="secondary" onClick={() => setOpen(true)}>
          Open the entry
        </Button>
        <Drawer open={open} onClose={() => setOpen(false)} size="lg">
          <Drawer.Header title="Log entry" />
          <Drawer.Body>
            <LogEntryDetail
              line={WITH_STACK}
              context={{ before: fakeLines(3, 1), after: fakeLines(3, 5) }}
            />
          </Drawer.Body>
        </Drawer>
      </>
    );
  },
};

/** The test of the actions, hidden: filter and exclude get the field and its value, context is fetched on demand. */
export const FieldActionsCallBack: Story = {
  tags: ['!dev', '!autodocs'],
  args: { line: WITH_STACK, onFilterValue: fn(), onExcludeValue: fn() },
  render: function Render(args) {
    const [context, setContext] = useState<undefined | { before: never[]; after: never[] }>();
    return (
      <LogEntryDetail
        {...args}
        context={context}
        onShowContext={() => setContext({ before: [], after: [] })}
      />
    );
  },
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Filter on rack' }));
    expect(args.onFilterValue).toHaveBeenCalledWith('rack', WITH_STACK.fields!.rack);
    await userEvent.click(canvas.getByRole('button', { name: 'Exclude rack' }));
    expect(args.onExcludeValue).toHaveBeenCalledWith('rack', WITH_STACK.fields!.rack);
    await userEvent.click(canvas.getByRole('button', { name: 'Show context' }));
    expect(canvas.getByRole('button', { name: 'Hide context' })).toBeVisible();
    expect(within(document.body).queryByText('Raw record')).toBeVisible();
  },
};

// ── Right to left ───────────────────────────────────────────────────────────

/**
 * The panel follows the page (the field names start their rows), while the record itself is
 * output: the message, the field values and the stack trace read left to right.
 */
export const RecordReadsLeftToRightInsideAPageThatDoesNot: Story = {
  tags: ['!dev', '!autodocs'],
  args: { line: WITH_STACK },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    for (const dir of ['ltr', 'rtl'] as const) {
      await inDirection(dir, () => {
        const message = canvas.getByText(WITH_STACK.message);
        expect(getComputedStyle(message).direction, `${dir}: message`).toBe('ltr');
        expectReadsLeftToRight(message);
        const stack = canvas.getAllByText(/PromClient\.query/)[0]!;
        expect(getComputedStyle(stack).direction, `${dir}: stack`).toBe('ltr');
        const row = canvas.getByText('request_id').closest('div')!;
        expect(getComputedStyle(row).direction, `${dir}: field row`).toBe(dir);
        expect(startOffset(canvas.getByText('request_id'), row), `${dir}: name first`).toBeLessThan(
          endOffset(canvas.getByText('request_id'), row)
        );
      });
    }
  },
};

/** The provider writes the detail's texts, and the detail's own `labels` win over it. */
export const TranslatedByLabels: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <LabelsProvider
      labels={{
        logViewer: {
          fields: 'Champs',
          copyField: (field) => `Copier ${field}`,
          filterField: (field) => `Filtrer sur ${field}`,
          excludeField: (field) => `Exclure ${field}`,
          stackTrace: 'Trace de la pile',
          context: 'Contexte',
          showContext: 'Afficher le contexte',
          rawRecord: 'Enregistrement brut',
        },
      }}
    >
      <LogEntryDetail
        line={{
          id: 1,
          time: 1768460530000,
          level: 'error',
          source: 'api',
          message: 'Disque plein',
          fields: { host: 'a01' },
          stack: 'Error: boom',
        }}
        context={{ before: [], after: [] }}
        onFilterValue={fn()}
        onExcludeValue={fn()}
        labels={{ rawRecord: 'JSON brut' }}
      />
    </LabelsProvider>
  ),
  play: async ({ canvas }) => {
    for (const heading of ['Champs', 'Trace de la pile', 'Contexte'])
      await expect(canvas.getByRole('heading', { name: heading })).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Copier host' })).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Filtrer sur host' })).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Exclure host' })).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Afficher le contexte' })).toBeVisible();
    // The detail's own label wins over the provider's.
    await expect(canvas.getByRole('heading', { name: 'JSON brut' })).toBeVisible();
    await expect(canvas.queryByRole('heading', { name: 'Enregistrement brut' })).toBeNull();
  },
};
