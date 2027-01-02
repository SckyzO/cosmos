import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type ReactNode } from 'react';
import { expect, userEvent } from 'storybook/test';
import { ChatComposer } from '../chat/ChatComposer';
import { CommentComposer } from '../comments/CommentComposer';
import { KanbanBoard } from '../data/KanbanBoard';
import { Checkbox } from '../forms/Checkbox';
import { FileInput } from '../forms/FileInput';
import { IconPicker } from '../forms/IconPicker';
import { MultiSelect } from '../forms/MultiSelect';
import { Select } from '../forms/Select';
import { TagInput } from '../forms/TagInput';
import { Textarea } from '../forms/Textarea';
import { TimePicker } from '../forms/TimePicker';
import { SplitView } from '../layout/SplitView';
import { VerticalNavigation } from '../navigation/VerticalNavigation';
import { Menu } from './Menu';
import { NotificationsPanel } from './NotificationsPanel';
import { Popover } from './Popover';

/**
 * What a host's ref gets from the components that keep a ref of their own on the same element
 * (`mergeRefs`): the element when it appears, and nothing more while the component renders again.
 * Test-only: `mergeRefs` is not exported.
 */

type HostRef = (element: Element | null) => void;

/** One of each component, with a label that changes: a new prop, so it renders again. */
const CASES: Record<string, (ref: HostRef, label: string) => ReactNode> = {
  Textarea: (ref, label) => <Textarea ref={ref} label={label} />,
  Select: (ref, label) => <Select ref={ref} label={label} options={[{ value: 'a', label: 'A' }]} />,
  TimePicker: (ref, label) => <TimePicker ref={ref} label={label} />,
  IconPicker: (ref, label) => <IconPicker ref={ref} aria-label={label} icons={{}} />,
  Checkbox: (ref, label) => <Checkbox ref={ref} label={label} />,
  FileInput: (ref, label) => <FileInput ref={ref} label={label} />,
  MultiSelect: (ref, label) => <MultiSelect ref={ref} label={label} options={[]} />,
  TagInput: (ref, label) => <TagInput ref={ref} label={label} />,
  ChatComposer: (ref, label) => <ChatComposer ref={ref} label={label} onSend={() => {}} />,
  CommentComposer: (ref, label) => <CommentComposer ref={ref} label={label} onSubmit={() => {}} />,
  KanbanBoard: (ref, label) => <KanbanBoard ref={ref} ariaLabel={label} defaultValue={[]} />,
  VerticalNavigation: (ref, label) => (
    <VerticalNavigation ref={ref} aria-label={label}>
      <VerticalNavigation.Item href="#hosts">Hosts</VerticalNavigation.Item>
    </VerticalNavigation>
  ),
  'Menu.Trigger': (ref, label) => (
    <Menu>
      <Menu.Trigger ref={ref}>{label}</Menu.Trigger>
    </Menu>
  ),
  'Popover.Trigger': (ref, label) => (
    <Popover>
      <Popover.Trigger ref={ref}>{label}</Popover.Trigger>
    </Popover>
  ),
  'NotificationsPanel.Trigger': (ref, label) => (
    <NotificationsPanel>
      <NotificationsPanel.Trigger ref={ref} title={label} />
    </NotificationsPanel>
  ),
  'SplitView.Pane': (ref, label) => (
    <SplitView activePane="main">
      <SplitView.Pane ref={ref} id="main" label={label}>
        Text
      </SplitView.Pane>
    </SplitView>
  ),
};

const NAMES = Object.keys(CASES);

/** Every call the host's refs got, in order. */
const calls: [string, 'element' | 'null'][] = [];

// One callback per component, the same at each render: what a host writes with `useCallback`.
const counters = new Map<string, HostRef>(
  NAMES.map((name) => [name, (element) => void calls.push([name, element ? 'element' : 'null'])])
);

function Harness() {
  const [round, setRound] = useState(0);
  return (
    <div className="grid max-w-xl gap-4">
      <button type="button" onClick={() => setRound(round + 1)}>
        Render again
      </button>
      {NAMES.map((name) => (
        <div key={name}>{CASES[name]!(counters.get(name)!, `${name}, round ${round}`)}</div>
      ))}
    </div>
  );
}

const meta = {
  title: 'Foundations/mergeRefs',
  component: Harness,
  parameters: { layout: 'padded' },
  tags: ['!dev', '!autodocs'],
  beforeEach: () => {
    calls.length = 0;
  },
} satisfies Meta<typeof Harness>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A render, or a letter typed, leaves the host's ref alone: one call, with the element. */
export const RefsStayThroughRendersChecks: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const again = canvas.getByRole('button', { name: 'Render again' });
    await userEvent.click(again);
    await userEvent.click(again);
    await userEvent.type(canvas.getByRole('textbox', { name: 'Textarea, round 2' }), 'ab');
    const got = NAMES.map((name) => [
      name,
      ...calls.filter(([of]) => of === name).map(([, value]) => value),
    ]);
    await expect(got).toEqual(NAMES.map((name) => [name, 'element']));
  },
};
