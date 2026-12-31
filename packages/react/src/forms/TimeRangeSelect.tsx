import { clsx } from 'clsx';
import { Pause, Play } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { isProductionBuild, useControllableState } from '../hooks/useControllableState';
import { useLabels } from '../labels/labelsContext';
import { Button } from '../ui/Button';
import type { FieldSize } from './fieldRecipe';
import { TIME_RANGE_SELECT_LABELS, type TimeRangeSelectLabels } from './labels';
import { Select } from './Select';
import { rangeParts, TIME_RANGES, type TimeRangeOption } from './timeRangeOptions';

export type TimeRangeSelectProps = {
  /** Default `TIME_RANGES`: 5 and 15 and 30 minutes, 1 and 6 and 24 hours, 7 days. */
  ranges?: readonly TimeRangeOption[];
  /** The picked range's `value`, when controlled. It must be one of `ranges`. */
  value?: string;
  /** Default: the first range. It must be one of `ranges`. */
  defaultValue?: string;
  /** Called with the `value` of the range picked. */
  onChange?: (value: string) => void;
  /**
   * Whether the data is paused, when controlled. The Pause button shows when `paused`,
   * `defaultPaused` or `onPausedChange` is given.
   */
  paused?: boolean;
  /** Whether the data is paused at first, when uncontrolled. Default `false`. */
  defaultPaused?: boolean;
  /** Called with the state to move to when the Pause button is pressed. */
  onPausedChange?: (paused: boolean) => void;
  /** As every field. Default `md`. */
  size?: FieldSize;
  /** The texts it writes, over `LabelsProvider`'s `timeRangeSelect` and the English defaults. */
  labels?: Partial<TimeRangeSelectLabels>;
  className?: string;
};

/**
 * TimeRangeSelect — the window of a chart or a page: a select of relative ranges ("Last 6
 * hours") and, optionally, a Pause button for the data behind it. The range and the pause are
 * each a controlled or uncontrolled pair. The range can change while paused. The two wrap on a
 * narrow screen. `TIME_RANGES` is exported, so a host finds the `ms` of a value it got from a URL.
 */
export function TimeRangeSelect({
  ranges = TIME_RANGES,
  value: valueProp,
  defaultValue,
  onChange,
  paused: pausedProp,
  defaultPaused,
  onPausedChange,
  size = 'md',
  labels: labelsProp,
  className,
}: TimeRangeSelectProps) {
  const labels = useLabels('timeRangeSelect', TIME_RANGE_SELECT_LABELS, labelsProp);
  const [value, setValue] = useControllableState<string>({
    value: valueProp,
    defaultValue: defaultValue ?? ranges[0]?.value ?? '',
    onChange,
    name: 'TimeRangeSelect.value',
  });
  const [paused, setPaused] = useControllableState<boolean>({
    value: pausedProp,
    defaultValue: defaultPaused ?? false,
    onChange: onPausedChange,
    name: 'TimeRangeSelect.paused',
  });
  // A value that is no range leaves the native select on its first option while the state holds
  // the unknown one: say so, once, in development.
  const warned = useRef(false);
  const unknown = !ranges.some((range) => range.value === value);
  useEffect(() => {
    if (isProductionBuild || warned.current || !unknown) return;
    warned.current = true;
    console.warn(
      `Cosmos: TimeRangeSelect got the value "${value}", which is none of its \`ranges\`. ` +
        'The select shows the first range while the value stays unchanged.'
    );
  }, [unknown, value]);
  const hasPause =
    pausedProp !== undefined || defaultPaused !== undefined || onPausedChange !== undefined;
  const options = ranges.map((range) => {
    const { count, unit } = rangeParts(range.ms);
    return { value: range.value, label: range.label ?? labels.last(count, unit) };
  });
  return (
    <div className={clsx('flex flex-wrap items-center gap-2', className)}>
      <Select
        size={size}
        fullWidth={false}
        aria-label={labels.range}
        options={options}
        value={value}
        onChange={(event) => setValue(event.target.value)}
      />
      {hasPause && (
        <Button
          variant="secondary"
          size={size}
          icon={paused ? Play : Pause}
          onClick={() => setPaused(!paused)}
        >
          {paused ? labels.resume : labels.pause}
        </Button>
      )}
    </div>
  );
}
