import { describe, expect, it } from 'vitest';
import { dataAttributesOf } from './dataAttributes';

describe('dataAttributesOf', () => {
  it('keeps the data- entries and nothing else', () => {
    expect(
      dataAttributesOf({ id: 'a', database: 'x', 'data-testid': 'row', 'data-count': 0 })
    ).toEqual({ 'data-testid': 'row', 'data-count': 0 });
  });

  it('is empty when there is none', () => {
    expect(dataAttributesOf({ id: 'a', value: 3 })).toEqual({});
  });
});
