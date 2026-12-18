import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { PageContainer, type PageContainerWidth } from './PageContainer';

const meta = {
  title: 'Layout/Page Container',
  component: PageContainer,
  parameters: { layout: 'fullscreen' },
  tags: ['autodocs'],
  args: { children: null },
} satisfies Meta<typeof PageContainer>;

export default meta;
type Story = StoryObj<typeof meta>;

const Panel = ({ label }: { label: string }) => (
  <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-panel)] p-6 text-sm text-[var(--color-text-secondary)]">
    {label}
  </div>
);

export const Default: Story = {
  args: { children: <Panel label="Default width, 960px" /> },
};

export const Narrow: Story = {
  args: { width: 'narrow', children: <Panel label="Narrow width, 768px" /> },
};

export const Full: Story = {
  args: { width: 'full', children: <Panel label="Full width: the whole content area" /> },
};

/**
 * A page inside an app shell that already wraps its content in a `PageContainer` gets no second
 * padding: the nested container keeps its width and its centering, the outer one pads the page.
 */
export const Nested: Story = {
  args: { width: 'full' },
  render: (args) => (
    <PageContainer {...args}>
      <PageContainer width="narrow">
        <Panel label="Narrow container inside a full one: one padding, not two" />
      </PageContainer>
    </PageContainer>
  ),
};

/** Each width caps the column at its own size; `full` has no cap. */
export const WidthsCapTheColumn: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div className="w-[1400px]">
      {(['narrow', 'default', 'full'] as PageContainerWidth[]).map((w) => (
        <PageContainer key={w} width={w}>
          <div data-testid={w}>{w}</div>
        </PageContainer>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    const column = (w: string) => canvas.getByTestId(w).parentElement as HTMLElement;
    await expect(column('narrow').getBoundingClientRect().width).toBe(768);
    await expect(column('default').getBoundingClientRect().width).toBe(960);
    await expect(column('full').getBoundingClientRect().width).toBe(1400);
  },
};

/** A container inside another keeps its width and centering, and leaves the padding to the outer one. */
export const NestedTakesNoPadding: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div className="w-[1400px]">
      <PageContainer width="full">
        <div data-testid="outer-child">
          <PageContainer width="narrow">
            <div data-testid="inner-child">inner</div>
          </PageContainer>
        </div>
      </PageContainer>
    </div>
  ),
  play: async ({ canvas }) => {
    const inner = canvas.getByTestId('inner-child').parentElement as HTMLElement;
    const outer = canvas.getByTestId('outer-child').parentElement as HTMLElement;
    await expect(getComputedStyle(outer).paddingInlineStart).toBe('32px');
    await expect(getComputedStyle(inner).paddingInlineStart).toBe('0px');
    await expect(getComputedStyle(inner).paddingBlockStart).toBe('0px');
    await expect(getComputedStyle(inner).maxWidth).toBe('768px');
    await expect(inner.getBoundingClientRect().width).toBe(768);
  },
};
