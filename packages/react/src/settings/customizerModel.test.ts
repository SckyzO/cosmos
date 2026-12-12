import { describe, expect, it } from 'vitest';
import { sliderStops, systemSwitchTheme } from './customizerModel';

const SIZES = [{ id: 'sm' }, { id: 'md' }, { id: 'lg' }, { id: 'xl' }] as const;

describe('sliderStops', () => {
  it('finds the stop of the value and of the reference', () => {
    expect(sliderStops(SIZES, 'xl', 'md')).toEqual({ at: 3, reference: 1 });
    expect(sliderStops(SIZES, 'sm', 'sm')).toEqual({ at: 0, reference: 0 });
  });

  it('has no reference when the list does not hold it', () => {
    expect(sliderStops(SIZES.slice(2), 'lg', 'md')).toEqual({ at: 0, reference: undefined });
    expect(sliderStops(SIZES, 'lg', undefined)).toEqual({ at: 2, reference: undefined });
  });

  it('puts a value the list does not hold on the reference, else on the first stop', () => {
    expect(sliderStops(SIZES.slice(1), 'sm', 'lg')).toEqual({ at: 1, reference: 1 });
    expect(sliderStops(SIZES.slice(1), 'sm', 'sm')).toEqual({ at: 0, reference: undefined });
    expect(sliderStops(SIZES, undefined, undefined)).toEqual({ at: 0, reference: undefined });
  });
});

describe('systemSwitchTheme', () => {
  it('sets system when the switch turns on', () => {
    expect(systemSwitchTheme(true, false)).toBe('system');
    expect(systemSwitchTheme(true, true, { light: 'sand', dark: 'deep-blue' })).toBe('system');
  });

  it('sets the theme the system resolves to when it turns off', () => {
    expect(systemSwitchTheme(false, false)).toBe('light');
    expect(systemSwitchTheme(false, true)).toBe('dark');
    expect(systemSwitchTheme(false, false, { light: 'sand', dark: 'deep-blue' })).toBe('sand');
    expect(systemSwitchTheme(false, true, { light: 'sand', dark: 'deep-blue' })).toBe('deep-blue');
  });
});
