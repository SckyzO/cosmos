import { describe, expect, it } from 'vitest';
import { claimScrollPaddingBottom } from './footerScrollPadding';

// The module only touches `style.scrollPaddingBottom`: a stand-in with that is enough in Node.
const container = (inline = '') => ({ style: { scrollPaddingBottom: inline } }) as HTMLElement;

describe('claimScrollPaddingBottom', () => {
  it('sets the padding and puts the inline value back on release', () => {
    const box = container('3px');
    const claim = claimScrollPaddingBottom(box);
    claim.set(88);
    expect(box.style.scrollPaddingBottom).toBe('88px');
    claim.release();
    expect(box.style.scrollPaddingBottom).toBe('3px');
  });

  it('leaves an empty value empty when it goes', () => {
    const box = container();
    const claim = claimScrollPaddingBottom(box);
    claim.set(10);
    claim.release();
    expect(box.style.scrollPaddingBottom).toBe('');
  });

  it('lets the last footer mounted win, then hands the value back to the one before', () => {
    const box = container('3px');
    const first = claimScrollPaddingBottom(box);
    first.set(50);
    const second = claimScrollPaddingBottom(box);
    second.set(80);
    expect(box.style.scrollPaddingBottom).toBe('80px');
    second.release();
    expect(box.style.scrollPaddingBottom).toBe('50px');
    first.release();
    expect(box.style.scrollPaddingBottom).toBe('3px');
  });

  it('ends on the original value when the first footer leaves first', () => {
    const box = container('3px');
    const first = claimScrollPaddingBottom(box);
    first.set(50);
    const second = claimScrollPaddingBottom(box);
    second.set(80);
    first.release();
    expect(box.style.scrollPaddingBottom).toBe('80px');
    second.release();
    expect(box.style.scrollPaddingBottom).toBe('3px');
  });

  it('keeps the original through three footers leaving in any order', () => {
    const orders = [
      [0, 1, 2],
      [2, 1, 0],
      [1, 0, 2],
      [1, 2, 0],
      [0, 2, 1],
      [2, 0, 1],
    ];
    for (const order of orders) {
      const box = container('3px');
      const claims = [0, 1, 2].map((i) => {
        const claim = claimScrollPaddingBottom(box);
        claim.set(10 * (i + 1));
        return claim;
      });
      for (const i of order) claims[i]!.release();
      expect(box.style.scrollPaddingBottom, `order ${order.join(',')}`).toBe('3px');
    }
  });

  it('survives claim, release, claim (the double effect of StrictMode)', () => {
    const box = container('3px');
    const first = claimScrollPaddingBottom(box);
    first.set(60);
    first.release();
    expect(box.style.scrollPaddingBottom).toBe('3px');
    const again = claimScrollPaddingBottom(box);
    again.set(60);
    expect(box.style.scrollPaddingBottom).toBe('60px');
    again.release();
    expect(box.style.scrollPaddingBottom).toBe('3px');
  });

  it('keeps containers apart', () => {
    const a = container('1px');
    const b = container('2px');
    const claimA = claimScrollPaddingBottom(a);
    claimA.set(40);
    const claimB = claimScrollPaddingBottom(b);
    claimB.set(70);
    claimA.release();
    expect(a.style.scrollPaddingBottom).toBe('1px');
    expect(b.style.scrollPaddingBottom).toBe('70px');
    claimB.release();
    expect(b.style.scrollPaddingBottom).toBe('2px');
  });
});
