import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';

import { keepsScrollingInRtl } from '../.storybook/rtl-overflow';

/** The check of the direction pass (`.storybook/direction-pass.ts`) on a page it can fail. */
const meta: Meta = {
  title: 'Foundations/Rtl overflow',
  tags: ['!dev', '!autodocs', 'not-a-component'],
  // The box is absolute, so only its position decides whether the page scrolls.
  render: () => <div data-testid="box" className="absolute top-0 h-4 w-4" />,
};
export default meta;
type Story = StoryObj;

/** Runs `check` under `dir="rtl"`, with the box `left` px from the left edge, then cleans up. */
const withBox = async (
  canvasElement: HTMLElement,
  left: string,
  check: (root: HTMLElement, box: HTMLElement) => Promise<void>
) => {
  const root = document.documentElement;
  const { dir } = root;
  const box = canvasElement.querySelector('[data-testid="box"]') as HTMLElement;
  root.dir = 'rtl';
  box.style.left = left;
  try {
    await check(root, box);
  } finally {
    // axe and the direction pass itself run after the play.
    box.style.left = '0px';
    if (dir) root.dir = dir;
    else root.removeAttribute('dir');
  }
};

/** Past the left edge, a page scrolls in right to left only: a box that stays there is reported. */
export const OverflowThatStays: Story = {
  play: ({ canvasElement }) =>
    withBox(canvasElement, '-200px', async (root) => {
      await expect(await keepsScrollingInRtl(root, 200)).toBe(true);
      await expect(root.dir).toBe('rtl');
    }),
};

/** A box that comes back, as a chart's legend does once the chart has measured itself, is not. */
export const OverflowThatGoesAway: Story = {
  play: ({ canvasElement }) =>
    withBox(canvasElement, '-200px', async (root, box) => {
      await expect(root.scrollWidth).toBeGreaterThan(root.clientWidth);
      setTimeout(() => (box.style.left = '0px'), 100);
      await expect(await keepsScrollingInRtl(root)).toBe(false);
    }),
};

/** A box wider than the page scrolls it in left to right too: not a finding of the direction pass. */
export const OverflowInBothDirections: Story = {
  play: ({ canvasElement }) =>
    withBox(canvasElement, '-200px', async (root, box) => {
      box.style.width = '200vw';
      try {
        await expect(await keepsScrollingInRtl(root)).toBe(false);
      } finally {
        box.style.width = '';
      }
    }),
};
