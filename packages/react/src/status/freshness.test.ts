import { describe, expect, it } from 'vitest';
import { freshnessOf } from './freshness';

const NOW = Date.parse('2026-01-15T12:00:00Z');

describe('freshnessOf', () => {
  it('is never for null, whatever staleAfter', () => {
    expect(freshnessOf(null, undefined, NOW)).toBe('never');
    expect(freshnessOf(null, 0, NOW)).toBe('never');
    expect(freshnessOf(null, 300_000, NOW)).toBe('never');
  });

  it('is stale when staleAfter is unset: the host decided', () => {
    expect(freshnessOf(NOW, undefined, NOW)).toBe('stale');
    expect(freshnessOf(new Date(NOW - 1000), undefined, NOW)).toBe('stale');
  });

  it('is fresh up to and including since + staleAfter', () => {
    expect(freshnessOf(NOW - 300, 300, NOW)).toBe('fresh');
    expect(freshnessOf(NOW - 100, 300, NOW)).toBe('fresh');
  });

  it('is stale one millisecond after', () => {
    expect(freshnessOf(NOW - 301, 300, NOW)).toBe('stale');
  });

  it('reads Date and ISO string values', () => {
    expect(freshnessOf(new Date(NOW - 300), 300, NOW)).toBe('fresh');
    expect(freshnessOf(new Date(NOW - 300).toISOString(), 300, NOW)).toBe('fresh');
    expect(freshnessOf(new Date(NOW - 301).toISOString(), 300, NOW)).toBe('stale');
  });

  it('does not take 0 or an empty string for never', () => {
    expect(freshnessOf(0, undefined, NOW)).toBe('stale');
    expect(freshnessOf(0, 300, NOW)).toBe('stale');
    expect(freshnessOf('', undefined, NOW)).toBe('stale');
    expect(freshnessOf('', 300, NOW)).toBe('stale');
  });

  it('reads a since in the future as fresh with staleAfter, stale without', () => {
    expect(freshnessOf(NOW + 5000, 300, NOW)).toBe('fresh');
    expect(freshnessOf(NOW + 5000, undefined, NOW)).toBe('stale');
  });

  it('is stale, not never, for a since that does not parse', () => {
    expect(freshnessOf('garbage', 300, NOW)).toBe('stale');
    expect(freshnessOf('garbage', undefined, NOW)).toBe('stale');
    expect(freshnessOf(NaN, 300, NOW)).toBe('stale');
  });

  it('is fresh at the very moment with staleAfter 0, stale a millisecond later', () => {
    expect(freshnessOf(NOW, 0, NOW)).toBe('fresh');
    expect(freshnessOf(NOW - 1, 0, NOW)).toBe('stale');
  });
});
