import { clsx } from 'clsx';
import { ChevronDown, ChevronUp } from 'lucide-react';
import type { ReactNode, Ref } from 'react';
import { useLabels } from '../labels/labelsContext';
import { useFieldA11y, type FieldA11yProps } from './fieldA11y';
import { NUMBER_INPUT_LABELS, type NumberInputLabels } from './labels';
import { useNumberDraft } from './numberDraft';
import { useControllableState } from '../hooks/useControllableState';
import {
  FIELD_PAD_END,
  FIELD_PAD_START,
  FIELD_TEXT,
  fieldClass,
  type FieldSize,
} from './fieldRecipe';

export type NumberInputProps = FieldA11yProps & {
  /** Name of the input in the form it is submitted with. Not submitted when omitted. */
  name?: string;
  /** Value, when controlled. */
  value?: number;
  /** Initial value, when uncontrolled. Default `0`, brought within `min`…`max`. */
  defaultValue?: number;
  /**
   * Called with the number while it is typed, if it is within `min` and `max`, and by the step
   * buttons. Leaving the field or pressing Enter brings a number out of bounds back to the nearest
   * one, and calls it then.
   */
  onChange?: (v: number) => void;
  /** Lowest value. The button that lowers it is disabled there. No limit when omitted. */
  min?: number;
  /** Highest value. The button that raises it is disabled there. No limit when omitted. */
  max?: number;
  /** What the buttons and the arrow keys add or take away. */
  step?: number;
  /**
   * A whole-number field. Only a whole number reaches `onChange` while typing ("1.5" does not);
   * leaving the field or pressing Enter rounds a decimal to the nearest whole number, then clamps
   * it to `min`…`max`. The input takes `inputMode="numeric"`. `step` stays yours: give a whole one.
   */
  integer?: boolean;
  /** Text after the value, inside the border: `s`, `ms`, `kg`. */
  unit?: string;
  /**
   * Text before the value, inside the border, as `unit` follows it: a currency sign (`$`, `€`),
   * a protocol. It sits on the start edge, so it moves to the right in right to left.
   */
  prefix?: ReactNode;
  /** Height and text size, aligned on Button's. Default `md`. */
  size?: FieldSize;
  /** Sets `aria-required` on the input. It has no label of its own to carry an asterisk. */
  required?: boolean;
  /**
   * Marks the field invalid: a red border and `aria-invalid`. It carries no message: write it
   * under the field and point `aria-describedby` at it.
   */
  error?: boolean;
  /**
   * Where the step buttons sit. `sides` (default): `−` / `+` on the outer edges,
   * centered text. `stacked`: ↑ / ↓ arrows stacked in a column inside the end
   * edge, start-aligned text: the compact form for settings panels. `none`: no
   * button, start-aligned text, for a price or an amount where a step of one means
   * nothing; the arrow keys of the field still step.
   */
  controls?: 'sides' | 'stacked' | 'none';
  /**
   * Tailwind width class for the inner input — default `w-20`. The buttons, the prefix and the
   * unit come on top of it, so two fields with the same `width` and different units differ in
   * width: use `controlWidth` to line fields up.
   */
  width?: string;
  /**
   * Tailwind width class for the whole control, buttons, prefix and unit included (`w-40`): the
   * input takes what they leave, and `width` is not read. Fields with the same `controlWidth` line
   * up whatever their unit. Default none: the control sizes to its content. `fullWidth` wins over it.
   */
  controlWidth?: string;
  /**
   * Stretch the whole control to fill its parent (`flex w-full`). Default
   * `false` — the control sizes to its content (buttons + input width + unit).
   * Use `fullWidth` for form grids where the column should be filled.
   */
  fullWidth?: boolean;
  /** The texts it writes (the step buttons), over `LabelsProvider`'s `numberInput` and the English defaults. */
  labels?: Partial<NumberInputLabels>;
  /** Dims the field and its buttons: the value can't be changed. */
  disabled?: boolean;
  className?: string;
  /** Ref to the number `<input>`, not to the step buttons. */
  ref?: Ref<HTMLInputElement>;
};

const sideButton =
  'flex h-full items-center justify-center px-2 text-gray-400 transition-colors hover:bg-gray-50 hover:text-gray-600 disabled:cursor-not-allowed disabled:opacity-40 dark:text-gray-500 dark:hover:bg-white/5 dark:hover:text-gray-300';

const stackedButton =
  'flex flex-1 items-center justify-center text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-700 active:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent dark:text-gray-400 dark:hover:bg-white/10 dark:hover:text-gray-200 dark:active:bg-white/15';

/**
 * NumberInput — number field with step buttons. Replaces native
 * `<input type="number">` spinners for cross-browser consistency. `controls`
 * picks the layout: `−` / `+` on the outside edges (`sides`, the default) or
 * stacked ↑ / ↓ arrows embedded inside the right edge (`stacked`).
 *
 * Typing can pass through an empty field or a value outside `min`…`max`;
 * only valid values reach `onChange`, and leaving the field, or Enter, clamps.
 */
export const NumberInput = ({
  value: valueProp,
  defaultValue,
  onChange,
  min = -Infinity,
  max = Infinity,
  step = 1,
  integer = false,
  unit,
  prefix,
  size = 'md',
  required,
  error = false,
  controls = 'sides',
  width = 'w-20',
  controlWidth,
  fullWidth = false,
  labels: ownLabels,
  disabled = false,
  className,
  name,
  ref,
  ...a11y
}: NumberInputProps) => {
  const labels = useLabels('numberInput', NUMBER_INPUT_LABELS, ownLabels);
  const fieldA11y = useFieldA11y(a11y);
  const clamp = (v: number) => Math.min(max, Math.max(min, v));
  const [value, setValue] = useControllableState({
    value: valueProp,
    defaultValue: () => defaultValue ?? clamp(0),
    onChange,
    name: 'NumberInput.value',
  });
  const draft = useNumberDraft({ value, onChange: setValue, min, max, integer });
  // `stacked` and `none` lay the value out the same way, start-aligned; only `stacked` has arrows.
  const startAligned = controls !== 'sides';
  // The arrows close the field; without them the end of the value takes the field's padding.
  const endPad = controls === 'stacked' || unit ? 'pe-1' : FIELD_PAD_END[size];
  // The width of the whole control, when the host sets one: the input then fills what is left.
  const outerWidth = fullWidth ? 'w-full' : controlWidth;
  const fills = outerWidth !== undefined;

  return (
    <div
      // The unit is dimmed with the disabled field: aria-disabled tells axe it
      // belongs to an inactive control, exempt from contrast (WCAG 1.4.3).
      aria-disabled={disabled || undefined}
      className={clsx(
        // `inline-flex` so the control sizes to its content by default; opt into
        // `flex w-full` via `fullWidth` for form grids that need the column, or a fixed
        // width via `controlWidth`.
        fullWidth ? 'flex' : 'inline-flex',
        outerWidth,
        'overflow-hidden',
        fieldClass({ size, within: true, invalid: error }),
        disabled && 'opacity-50',
        className
      )}
    >
      {startAligned ? (
        <>
          {prefix !== undefined && (
            <span
              className={clsx(
                'flex shrink-0 items-center text-xs text-gray-500 select-none dark:text-gray-400',
                FIELD_PAD_START[size]
              )}
            >
              <bdi>{prefix}</bdi>
            </span>
          )}
          <input
            ref={ref}
            type="number"
            name={name}
            {...fieldA11y}
            {...draft}
            aria-required={required || undefined}
            aria-invalid={error || undefined}
            disabled={disabled}
            min={min}
            max={max}
            step={step}
            inputMode={integer ? 'numeric' : undefined}
            className={clsx(
              // min-w-0: in a narrower container the input gives way, not the arrows.
              'h-full min-w-0 [appearance:textfield] bg-transparent font-medium text-gray-700 focus:outline-none disabled:cursor-not-allowed dark:text-gray-200 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none',
              FIELD_TEXT[size],
              // The prefix carries the start padding, and the value sits close to it.
              prefix !== undefined ? 'ps-1' : FIELD_PAD_START[size],
              endPad,
              // The input takes the room a wider field leaves (`fullWidth`, `controlWidth`, or a
              // width in `className`), so the arrows stay on the end edge. `grow` leaves its size
              // alone.
              fills ? 'flex-1' : clsx(width, 'grow')
            )}
          />
          {unit && (
            <span
              className={clsx(
                'flex shrink-0 items-center text-xs text-gray-500 select-none dark:text-gray-400',
                controls === 'stacked' ? 'pe-1.5' : FIELD_PAD_END[size]
              )}
            >
              {unit}
            </span>
          )}
          {/* Fixed width keeps the chevrons clear of the rounded corner. */}
          {controls === 'stacked' && (
            <div className="flex w-7 shrink-0 flex-col border-s border-gray-200 dark:border-gray-700">
              <button
                type="button"
                onClick={() => setValue(clamp(value + step))}
                disabled={disabled || value >= max}
                tabIndex={-1}
                aria-label={labels.increase}
                className={stackedButton}
              >
                <ChevronUp className="h-3 w-3" strokeWidth={2.25} aria-hidden />
              </button>
              <button
                type="button"
                onClick={() => setValue(clamp(value - step))}
                disabled={disabled || value <= min}
                tabIndex={-1}
                aria-label={labels.decrease}
                className={clsx('border-t border-gray-200 dark:border-gray-700', stackedButton)}
              >
                <ChevronDown className="h-3 w-3" strokeWidth={2.25} aria-hidden />
              </button>
            </div>
          )}
        </>
      ) : (
        <>
          <button
            type="button"
            onClick={() => setValue(clamp(value - step))}
            disabled={disabled || value <= min}
            tabIndex={-1}
            aria-label={labels.decrease}
            className={clsx('border-e border-gray-200 dark:border-gray-700', sideButton)}
          >
            <span className="text-base leading-none font-semibold text-gray-500 dark:text-gray-400">
              −
            </span>
          </button>
          {/* The value, its prefix and its unit take the room a wider field leaves, centred
              between the buttons, so the `+` stays on the end edge. */}
          <div
            className={clsx('flex items-center justify-center', fills ? 'min-w-0 flex-1' : 'grow')}
          >
            {prefix !== undefined && (
              <span className="ps-1.5 text-xs text-gray-500 select-none dark:text-gray-400">
                <bdi>{prefix}</bdi>
              </span>
            )}
            <input
              ref={ref}
              type="number"
              name={name}
              {...fieldA11y}
              {...draft}
              aria-required={required || undefined}
              aria-invalid={error || undefined}
              disabled={disabled}
              min={min}
              max={max}
              step={step}
              inputMode={integer ? 'numeric' : undefined}
              className={clsx(
                'h-full [appearance:textfield] border-0 bg-transparent text-center font-medium text-gray-700 focus:outline-none disabled:cursor-not-allowed dark:text-gray-200 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none',
                FIELD_TEXT[size],
                fills ? 'min-w-0 flex-1' : width
              )}
            />
            {unit && (
              // shrink-0: in a fixed width the input gives way, and the unit stays on one line.
              <span className="shrink-0 pe-1.5 text-xs text-gray-500 dark:text-gray-400">
                {unit}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={() => setValue(clamp(value + step))}
            disabled={disabled || value >= max}
            tabIndex={-1}
            aria-label={labels.increase}
            className={clsx('border-s border-gray-200 dark:border-gray-700', sideButton)}
          >
            <span className="text-base leading-none font-semibold text-gray-500 dark:text-gray-400">
              +
            </span>
          </button>
        </>
      )}
    </div>
  );
};
