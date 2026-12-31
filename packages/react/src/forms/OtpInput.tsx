import { clsx } from 'clsx';
import {
  useEffect,
  useRef,
  type ChangeEvent,
  type ClipboardEvent,
  type KeyboardEvent,
  type Ref,
} from 'react';
import { setRef } from '../ui/mergeRefs';
import { useControllableState } from '../hooks/useControllableState';
import { useLabels } from '../labels/labelsContext';
import { fieldStateClass } from './fieldRecipe';
import { OTP_INPUT_LABELS, type OtpInputLabels } from './labels';

export type OtpInputProps = {
  /** Number of cells. Default 6. */
  length?: number;
  /** Current value, when controlled. Length should be ≤ `length`. */
  value?: string;
  /** Initial value, when uncontrolled. Default empty. */
  defaultValue?: string;
  /** Called with the characters typed so far, as one string, each time a cell changes. */
  onChange?: (value: string) => void;
  /** Fired when the user reaches `length` characters. */
  onComplete?: (value: string) => void;
  /** Disables every cell. */
  disabled?: boolean;
  /** Red border on every cell. Wins over `success`. */
  error?: boolean;
  /**
   * Green border on every cell, once the code is accepted. No tint, as `error` has none. The
   * component has no message of its own: write "Code verified" next to it.
   */
  success?: boolean;
  /** Allow letters in addition to digits. Default `false` (digits only). */
  alphanumeric?: boolean;
  /** Render each filled cell as a `•` instead of the actual character. */
  mask?: boolean;
  /** Focuses the first cell on mount, without scrolling the page to it. */
  autoFocus?: boolean;
  /** Hidden input `name` for native form submission. */
  name?: string;
  className?: string;
  /** Name of the group of cells. Default `labels.code`, "Verification code". */
  ariaLabel?: string;
  /** The texts it writes, over `LabelsProvider`'s `otpInput` and the English defaults. */
  labels?: Partial<OtpInputLabels>;
  /**
   * Ref to the first cell's `<input>`, where focus belongs on a validation
   * error. The other cells are not exposed.
   */
  ref?: Ref<HTMLInputElement>;
};

const sanitize = (raw: string, alphanumeric: boolean): string => {
  const re = alphanumeric ? /[^A-Za-z0-9]/g : /\D/g;
  return raw.replace(re, '');
};

export const OtpInput = ({
  length = 6,
  value: valueProp,
  defaultValue = '',
  onChange,
  onComplete,
  disabled = false,
  error = false,
  success = false,
  alphanumeric = false,
  mask = false,
  autoFocus = false,
  name,
  className,
  ariaLabel: ariaLabelProp,
  labels: ownLabels,
  ref,
}: OtpInputProps) => {
  const labels = useLabels('otpInput', OTP_INPUT_LABELS, ownLabels);
  const ariaLabel = ariaLabelProp ?? labels.code;
  const refs = useRef<Array<HTMLInputElement | null>>([]);
  const [value, setValue] = useControllableState({
    value: valueProp,
    defaultValue,
    onChange,
    name: 'OtpInput.value',
  });

  // Focus without scrolling: a field focused on mount shouldn't yank the page
  // (or a docs page embedding it) down to where it sits.
  useEffect(() => {
    if (autoFocus) refs.current[0]?.focus({ preventScroll: true });
  }, [autoFocus]);

  const setCell = (idx: number, char: string) => {
    const cleaned = sanitize(char, alphanumeric).slice(0, 1);
    const arr = value.padEnd(length, ' ').split('');
    arr[idx] = cleaned || ' ';
    // Trim trailing spaces but keep internal positions intact while building.
    const finalValue = arr
      .map((c) => (c === ' ' ? '' : c))
      .join('')
      .slice(0, length);
    setValue(finalValue);
    if (finalValue.length === length) onComplete?.(finalValue);
    return cleaned;
  };

  const focusCell = (idx: number) => {
    const target = refs.current[Math.max(0, Math.min(length - 1, idx))];
    target?.focus();
    target?.select();
  };

  const handleChange = (idx: number) => (e: ChangeEvent<HTMLInputElement>) => {
    const inserted = setCell(idx, e.target.value);
    if (inserted) focusCell(idx + 1);
  };

  const handleKeyDown = (idx: number) => (e: KeyboardEvent<HTMLInputElement>) => {
    const cell = value[idx] ?? '';
    if (e.key === 'Backspace') {
      if (cell.length === 0 && idx > 0) {
        e.preventDefault();
        // Clear previous cell and move focus there.
        const arr = value.split('');
        arr[idx - 1] = '';
        setValue(arr.join(''));
        focusCell(idx - 1);
      } else if (cell.length > 0) {
        // Default behaviour also wipes — but we ensure the parent state stays consistent.
        const arr = value.split('');
        arr[idx] = '';
        setValue(arr.join(''));
      }
      return;
    }
    if (e.key === 'ArrowLeft' && idx > 0) {
      e.preventDefault();
      focusCell(idx - 1);
    }
    if (e.key === 'ArrowRight' && idx < length - 1) {
      e.preventDefault();
      focusCell(idx + 1);
    }
  };

  const handlePaste = (idx: number) => (e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const raw = e.clipboardData.getData('text');
    const cleaned = sanitize(raw, alphanumeric).slice(0, length - idx);
    if (!cleaned) return;
    const arr = value.padEnd(length, ' ').split('');
    cleaned.split('').forEach((c, i) => {
      arr[idx + i] = c;
    });
    const finalValue = arr
      .map((c) => (c === ' ' ? '' : c))
      .join('')
      .slice(0, length);
    setValue(finalValue);
    const nextFocus = Math.min(length - 1, idx + cleaned.length);
    focusCell(nextFocus);
    if (finalValue.length === length) onComplete?.(finalValue);
  };

  return (
    <div className={clsx('flex items-center gap-2', className)} role="group" aria-label={ariaLabel}>
      {/* A code reads left to right in any page: the cells are an island, so the first digit is on
          the left, ArrowRight and the auto-advance go right, and the row still sits at the start
          of the group (a `className` that centers or fills the group works as before). */}
      <div dir="ltr" className="flex min-w-0 items-center gap-2">
        {Array.from({ length }).map((_, i) => {
          const cellChar = value[i] ?? '';
          const display = mask && cellChar ? '•' : cellChar;
          return (
            <input
              key={i}
              ref={(el) => {
                refs.current[i] = el;
                // The consumer's ref points at the first cell only.
                if (i === 0) setRef(ref, el);
              }}
              type="text"
              inputMode={alphanumeric ? 'text' : 'numeric'}
              pattern={alphanumeric ? '[A-Za-z0-9]*' : '[0-9]*'}
              maxLength={1}
              autoComplete={i === 0 ? 'one-time-code' : 'off'}
              value={display}
              disabled={disabled}
              aria-label={labels.digit(ariaLabel, i + 1)}
              onChange={handleChange(i)}
              onKeyDown={handleKeyDown(i)}
              onPaste={handlePaste(i)}
              onFocus={(e) => e.target.select()}
              className={clsx(
                // 2.5rem wide, narrower when the row doesn't fit (eight cells on a phone).
                'h-ctrl-48 w-10 min-w-0 rounded-lg border bg-white text-center text-lg font-semibold text-gray-900 tabular-nums transition-colors disabled:cursor-not-allowed disabled:opacity-50 dark:bg-gray-800 dark:text-white',
                fieldStateClass({ invalid: error, success })
              )}
            />
          );
        })}
      </div>
      {name && <input type="hidden" name={name} value={value} />}
    </div>
  );
};
