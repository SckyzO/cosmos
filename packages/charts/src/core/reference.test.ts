import { ReferenceArea, ReferenceLine } from 'recharts';
import { describe, expect, it } from 'vitest';
import { INTENT_COLORS } from './colors';
import { referenceMarks, referenceRows } from './reference';

const props = (mark: { props: unknown }) => mark.props as Record<string, unknown>;

describe('referenceMarks', () => {
  it('draws the bands first, then the lines', () => {
    const marks = referenceMarks({
      referenceLines: [{ value: 80 }],
      referenceBands: [{ from: 10, to: 20 }],
    });
    expect(marks.map((m) => m.type)).toEqual([ReferenceArea, ReferenceLine]);
  });

  it('puts the value on y, or on x for horizontal bars', () => {
    const [line] = referenceMarks({ referenceLines: [{ value: 5 }] });
    expect(props(line)).toMatchObject({ y: 5 });
    expect(props(line)).not.toHaveProperty('x');
    const [band] = referenceMarks({ referenceBands: [{ from: 2, to: 4 }], axis: 'x' });
    expect(props(band)).toMatchObject({ x1: 2, x2: 4 });
    expect(props(band)).not.toHaveProperty('y1');
  });

  it('orders the ends of a band', () => {
    const [band] = referenceMarks({ referenceBands: [{ from: 9, to: 3 }] });
    expect(props(band)).toMatchObject({ y1: 3, y2: 9 });
  });

  it('takes its color from the intent, neutral by default', () => {
    const [plain, danger] = referenceMarks({
      referenceLines: [{ value: 1 }, { value: 2, intent: 'danger' }],
    });
    expect(props(plain).stroke).toBe(INTENT_COLORS.neutral);
    expect(props(danger).stroke).toBe(INTENT_COLORS.danger);
  });

  it('dashes a line only when asked', () => {
    const [solid, dashed] = referenceMarks({
      referenceLines: [{ value: 1 }, { value: 2, dashed: true }],
    });
    expect(props(solid).strokeDasharray).toBeUndefined();
    expect(props(dashed).strokeDasharray).toBeTruthy();
  });

  it('reads another axis by id', () => {
    const [line] = referenceMarks({ referenceLines: [{ value: 1 }], axisId: 'right' });
    expect(props(line)).toMatchObject({ yAxisId: 'right' });
  });

  it('draws a label only when there is one', () => {
    const [bare, labelled] = referenceMarks({
      referenceLines: [{ value: 1 }, { value: 2, label: 'Limit' }],
    });
    expect(props(bare).label).toBeUndefined();
    expect(props(labelled).label).toMatchObject({ value: 'Limit' });
  });

  it('draws a line at 1.5 wide, dashed 6 4, extending the scale, with no opacity by default', () => {
    const [solid, dashed] = referenceMarks({
      referenceLines: [{ value: 1 }, { value: 2, dashed: true }],
    });
    for (const line of [solid, dashed]) {
      expect(props(line)).toMatchObject({ strokeWidth: 1.5, ifOverflow: 'extendDomain' });
      expect(props(line).strokeOpacity).toBeUndefined();
    }
    expect(props(dashed).strokeDasharray).toBe('6 4');
  });

  it('draws a compact line thin, dashed 3 3, and faint', () => {
    const [solid, dashed] = referenceMarks({
      referenceLines: [{ value: 1 }, { value: 2, dashed: true }],
      compact: true,
    });
    for (const line of [solid, dashed]) {
      expect(props(line)).toMatchObject({ strokeWidth: 1, strokeOpacity: 0.75 });
    }
    expect(props(solid).strokeDasharray).toBeUndefined();
    expect(props(dashed).strokeDasharray).toBe('3 3');
  });

  it('discards a line outside the scale when asked, and leaves bands alone', () => {
    const [band, line] = referenceMarks({
      referenceLines: [{ value: 1 }],
      referenceBands: [{ from: 1, to: 2 }],
      compact: true,
      overflow: 'discard',
    });
    expect(props(line)).toMatchObject({ ifOverflow: 'discard' });
    expect(props(band)).toMatchObject({ ifOverflow: 'extendDomain', fillOpacity: 0.14 });
  });
});

describe('referenceRows', () => {
  const referenceLines = [
    { value: 90, name: 'Warning', label: 'Warning 90 %', intent: 'warning', dashed: true },
    { value: 95, label: 'Critical', intent: 'danger' },
    { value: 50 },
  ] as const;

  it('gives no row unless the chart asks for them', () => {
    expect(referenceRows({ referenceLines: [...referenceLines] }, 'Reference line')).toEqual([]);
  });

  it('gives no row to a chart with no line', () => {
    expect(referenceRows({ referenceLinesInTooltip: true }, 'Reference line')).toEqual([]);
  });

  it('names each line by its name, its label, then the fallback, with its color and value', () => {
    const rows = referenceRows(
      { referenceLines: [...referenceLines], referenceLinesInTooltip: true },
      'Reference line',
      (v) => `${v} %`
    );
    expect(rows).toEqual([
      { name: 'Warning', value: '90 %', color: INTENT_COLORS.warning, stroke: 'dashed' },
      { name: 'Critical', value: '95 %', color: INTENT_COLORS.danger, stroke: 'solid' },
      { name: 'Reference line', value: '50 %', color: INTENT_COLORS.neutral, stroke: 'solid' },
    ]);
  });
});
