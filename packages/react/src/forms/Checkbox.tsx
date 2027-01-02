import { clsx } from 'clsx';
import { Check, Minus } from 'lucide-react';
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  type ChangeEvent,
  type ReactNode,
  type ComponentPropsWithRef,
} from 'react';
import { mergeRefs } from '../ui/mergeRefs';
import { FieldMessage } from './FieldMessage';
import { useControllableState } from '../hooks/useControllableState';

export type CheckboxSize = 'sm' | 'md';

// The mark grows from half its size as it fades in, over the fast duration easing out, and shrinks
// back as it fades out. At rest it is full size and opaque.
const MARK = 'transition-[opacity,scale] duration-(--cosmos-motion-fast) ease-(--cosmos-ease-out)';
const MARK_SHOWN = 'scale-none opacity-100';
const MARK_HIDDEN = 'scale-50 opacity-0';

export type CheckboxProps = Omit<
  ComponentPropsWithRef<'input'>,
  'size' | 'type' | 'onChange' | 'children'
> & {
  /**
   * The text beside the box, and its name. Without it, name the box with `aria-label` or
   * `aria-labelledby`.
   */
  label?: ReactNode;
  /** A muted line under the label. */
  description?: string;
  /** Called with the next checked state. */
  onChange?: (checked: boolean, e: ChangeEvent<HTMLInputElement>) => void;
  /** When true, renders the indeterminate (minus) icon. Overrides `checked` visually. */
  indeterminate?: boolean;
  /** `md` (default) is an 18px box with `text-sm`, `sm` a 16px one with `text-xs`. */
  size?: CheckboxSize;
};

const SIZE_CLASS: Record<CheckboxSize, { box: string; icon: string; label: string }> = {
  sm: { box: 'h-4 w-4', icon: 'h-3 w-3', label: 'text-xs' },
  md: { box: 'h-[18px] w-[18px]', icon: 'h-3.5 w-3.5', label: 'text-sm' },
};

export function Checkbox({
  label,
  description,
  checked,
  defaultChecked,
  indeterminate = false,
  onChange,
  disabled,
  size = 'md',
  id,
  className,
  ref,
  ...rest
}: CheckboxProps) {
  const generatedId = useId();
  const fieldId = id ?? rest.name ?? generatedId;
  const innerRef = useRef<HTMLInputElement>(null);
  const setInput = useMemo(() => mergeRefs(innerRef, ref), [ref]);
  const [checkedState, setChecked, isControlled] = useControllableState({
    value: checked,
    defaultValue: defaultChecked ?? false,
    onChange,
    name: 'Checkbox.checked',
  });
  const isChecked = !!checkedState;
  const showFilled = isChecked || indeterminate;

  // Sync the native indeterminate flag (no DOM API exposed via JSX).
  useEffect(() => {
    if (innerRef.current) innerRef.current.indeterminate = indeterminate;
  }, [indeterminate]);

  const sizes = SIZE_CLASS[size];

  return (
    <label
      htmlFor={fieldId}
      className={clsx(
        'inline-flex items-start gap-2',
        disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer',
        className
      )}
    >
      <span
        className={clsx(
          'relative inline-flex shrink-0 items-center justify-center',
          // The box is centred on the first line of the text, whatever the text size: the
          // wrapper is one line of the label tall, so the fixed-size box sits in its middle.
          (label || description) && clsx(sizes.label, 'h-lh')
        )}
      >
        <input
          ref={setInput}
          id={fieldId}
          type="checkbox"
          checked={isControlled ? isChecked : undefined}
          defaultChecked={!isControlled ? defaultChecked : undefined}
          disabled={disabled}
          onChange={(e) => setChecked(e.target.checked, e)}
          className="peer sr-only"
          {...rest}
        />
        <span
          aria-hidden
          className={clsx(
            'peer-focus-visible:focus-indicator relative flex items-center justify-center rounded-md border transition-colors duration-(--cosmos-motion-fast)',
            sizes.box,
            showFilled
              ? 'border-brand-500 bg-brand-500'
              : 'border-gray-300 bg-white dark:border-gray-600 dark:bg-gray-800'
          )}
        >
          {/* Always render both icons; toggle visibility via opacity to keep
              the box's intrinsic baseline stable (prevents text from
              shifting when checked/unchecked), and to let each one grow in and fade out. */}
          <Check
            className={clsx(
              'block text-white',
              MARK,
              sizes.icon,
              isChecked && !indeterminate ? MARK_SHOWN : MARK_HIDDEN
            )}
          />
          <Minus
            className={clsx(
              'absolute block text-white',
              MARK,
              sizes.icon,
              indeterminate ? MARK_SHOWN : MARK_HIDDEN
            )}
          />
        </span>
      </span>
      {(label || description) && (
        <span className="flex flex-col">
          {label && (
            <span className={clsx('text-gray-700 dark:text-gray-300', sizes.label)}>{label}</span>
          )}
          {description && (
            <span className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">{description}</span>
          )}
        </span>
      )}
    </label>
  );
}

// ── CheckboxGroup ────────────────────────────────────────────────────────────

export type CheckboxGroupOption = {
  /** What `value` and `onChange` hold for this option. Unique in the group. */
  value: string;
  /** The text beside the box, and its name. */
  label: string;
  /** A muted line under the option's label. */
  description?: string;
  /**
   * Dims this option alone: it can't be checked or unchecked, and stays in the value if it was
   * there.
   */
  disabled?: boolean;
};

export type CheckboxGroupProps = {
  /** The question the boxes answer, above them: the `<legend>` that names the group. */
  legend?: string;
  /** A muted line under the legend, above the boxes. */
  description?: string;
  /** The `value` of each checked option, when controlled. */
  value?: string[];
  /** The options checked at first, when uncontrolled. None when omitted. */
  defaultValue?: string[];
  /**
   * Called with the whole list after a box is checked or unchecked. An option just checked comes
   * last, whatever its place in `options`.
   */
  onChange?: (value: string[]) => void;
  /** The boxes, in the order shown. */
  options: CheckboxGroupOption[];
  /** `vertical` puts one option per line, `horizontal` puts them in a row that wraps. */
  orientation?: 'vertical' | 'horizontal';
  /** Error message in red, under the options. It changes nothing on the boxes themselves. */
  error?: string;
  /** Shared `name` attribute for all checkboxes. */
  name?: string;
  /** Size of every box and of its label, as `Checkbox`'s. */
  size?: CheckboxSize;
  className?: string;
};

export const CheckboxGroup = ({
  legend,
  description,
  value,
  defaultValue = [],
  onChange,
  options,
  orientation = 'vertical',
  error,
  name,
  size = 'md',
  className,
}: CheckboxGroupProps) => {
  const [current, setCurrent] = useControllableState({
    value,
    defaultValue,
    onChange,
    name: 'CheckboxGroup.value',
  });

  const toggle = (v: string) =>
    setCurrent((prev) => (prev.includes(v) ? prev.filter((x) => x !== v) : [...prev, v]));

  return (
    <fieldset className={clsx('block', className)}>
      {legend && (
        <legend className="mb-1.5 text-sm font-medium text-gray-700 dark:text-gray-300">
          {legend}
        </legend>
      )}
      {description && (
        <p className="mb-2 text-xs text-gray-500 dark:text-gray-400">{description}</p>
      )}
      <div
        className={clsx(
          orientation === 'horizontal'
            ? 'flex flex-wrap gap-x-6 gap-y-2'
            : 'flex flex-col items-start gap-2'
        )}
      >
        {options.map((opt) => (
          <Checkbox
            key={opt.value}
            label={opt.label}
            description={opt.description}
            disabled={opt.disabled}
            name={name}
            value={opt.value}
            size={size}
            checked={current.includes(opt.value)}
            onChange={() => toggle(opt.value)}
          />
        ))}
      </div>
      <FieldMessage show={!!error} as="p" className="mt-1.5 text-xs text-red-700 dark:text-red-400">
        {error}
      </FieldMessage>
    </fieldset>
  );
};
