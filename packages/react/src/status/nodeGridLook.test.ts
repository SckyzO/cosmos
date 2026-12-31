import { describe, expect, it } from 'vitest';
import { nodeGridStateClass } from './nodeGridLook';
import type { NodeGridFill, NodeGridIntent, NodeGridState } from './nodeGridModel';

const STRIPES =
  '[mask-image:repeating-linear-gradient(var(--node-grid-hatch-angle,135deg),#000_0_3px,transparent_3px_5px)]';

// The step of each intent that reaches 3:1 on the card, light and sand first, then the dark themes.
// The red and the blue read the variable a dark tooltip sets for the marks in it.
// The category colors (teal, violet, orange, pink, indigo) come from the theme.
const FILLS: Record<NodeGridIntent, string> = {
  success: 'bg-green-600 dark:bg-green-500',
  warning: 'bg-amber-600 dark:bg-amber-500',
  danger: 'bg-[var(--node-grid-danger,var(--color-red-500))]',
  info: 'bg-[var(--node-grid-info,var(--color-blue-500))]',
  neutral: 'bg-gray-500 dark:bg-gray-400',
  teal: 'bg-category-teal',
  violet: 'bg-category-violet',
  orange: 'bg-category-orange',
  pink: 'bg-category-pink',
  indigo: 'bg-category-indigo',
};

const INTENTS = Object.keys(FILLS) as NodeGridIntent[];

describe('nodeGridStateClass', () => {
  it('fills a solid look with the step of its intent for each theme, solid by default', () => {
    for (const intent of INTENTS) {
      expect(nodeGridStateClass({ intent, fill: 'solid' })).toBe(FILLS[intent]);
      expect(nodeGridStateClass({ intent })).toBe(FILLS[intent]);
    }
  });

  it('lays the stripes over the same fill for a hatched look, at 135° unless the mark turns them', () => {
    for (const intent of INTENTS) {
      expect(nodeGridStateClass({ intent, fill: 'hatched' })).toBe(`${FILLS[intent]} ${STRIPES}`);
    }
  });

  it('draws a hollow look as a 2px border of the same step, with no fill', () => {
    for (const intent of INTENTS) {
      const hollow = nodeGridStateClass({ intent, fill: 'hollow' });
      expect(hollow).toBe(`border-2 ${FILLS[intent].replaceAll('bg-', 'border-')}`);
      expect(hollow).not.toMatch(/\bbg-/);
    }
  });

  it('draws a half look as the border of hollow plus a fill of the lower half', () => {
    const halves = new Set<string>();
    for (const intent of INTENTS) {
      const half = nodeGridStateClass({ intent, fill: 'half' });
      for (const each of nodeGridStateClass({ intent, fill: 'hollow' }).split(' ')) {
        expect(half.split(' '), `${intent} ${each}`).toContain(each);
      }
      const gradients = half
        .split(' ')
        .filter((name) => name.startsWith('bg-') && name.includes('linear-gradient'));
      expect(gradients, intent).toHaveLength(1);
      expect(gradients[0]).toMatch(/_50%/);
      halves.add(half);
    }
    expect(halves.size).toBe(10);
  });

  it('draws a dashed look as a 1.5px dashed border of the same step, with no fill', () => {
    for (const intent of INTENTS) {
      const dashed = nodeGridStateClass({ intent, fill: 'dashed' });
      expect(dashed).toBe(
        `border-[1.5px] border-dashed ${FILLS[intent].replaceAll('bg-', 'border-')}`
      );
      expect(dashed).not.toMatch(/\bbg-/);
    }
  });

  it('paints an unknown or missing fill as solid, as stored data may carry one', () => {
    for (const intent of Object.keys(FILLS) as NodeGridIntent[]) {
      expect(nodeGridStateClass({ intent, fill: 'bogus' as NodeGridFill })).toBe(FILLS[intent]);
      expect(nodeGridStateClass({ intent, fill: null as unknown as NodeGridFill })).toBe(
        FILLS[intent]
      );
    }
  });

  it('takes a declared state as it is, its label and shape left aside', () => {
    const drained: NodeGridState = {
      id: 'drained',
      label: 'Drained',
      intent: 'warning',
      fill: 'hatched',
      shape: 'diamond',
    };
    expect(nodeGridStateClass(drained)).toBe(
      nodeGridStateClass({ intent: 'warning', fill: 'hatched' })
    );
  });
});
