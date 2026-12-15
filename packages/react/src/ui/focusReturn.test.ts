import { describe, expect, it } from 'vitest';
import { returnCandidates, type FocusRecord } from './focusReturn';

// Stand-ins: the walk only compares elements, it never reads them.
const el = (name: string) => ({ name }) as unknown as Element;

describe('returnCandidates', () => {
  it('starts with the opener', () => {
    const button = el('button');
    expect(returnCandidates({ opener: button, openerOverlay: null }, () => undefined)).toEqual([
      button,
    ]);
  });

  it("passes an opener inside an overlay on to that overlay's own opener", () => {
    const menuItem = el('menu item');
    const menu = el('menu');
    const trigger = el('trigger');
    const records = new Map<Element, FocusRecord>([
      [menu, { opener: trigger, openerOverlay: null }],
    ]);
    expect(
      returnCandidates({ opener: menuItem, openerOverlay: menu }, (o) => records.get(o))
    ).toEqual([menuItem, trigger]);
  });

  it('follows a chain of overlays', () => {
    const item = el('item');
    const a = el('a');
    const b = el('b');
    const inA = el('in a');
    const root = el('root');
    const records = new Map<Element, FocusRecord>([
      [a, { opener: inA, openerOverlay: b }],
      [b, { opener: root, openerOverlay: null }],
    ]);
    expect(returnCandidates({ opener: item, openerOverlay: a }, (o) => records.get(o))).toEqual([
      item,
      inA,
      root,
    ]);
  });

  it('stops at an overlay seen twice', () => {
    const item = el('item');
    const a = el('a');
    const inA = el('in a');
    const records = new Map<Element, FocusRecord>([[a, { opener: inA, openerOverlay: a }]]);
    expect(returnCandidates({ opener: item, openerOverlay: a }, (o) => records.get(o))).toEqual([
      item,
      inA,
    ]);
  });

  it('gives no candidate for a record with no opener', () => {
    expect(returnCandidates({ opener: null, openerOverlay: null }, () => undefined)).toEqual([]);
  });
});
