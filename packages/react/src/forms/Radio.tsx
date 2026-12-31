import { clsx } from 'clsx';
import { useId, type ChangeEvent, type ReactNode, type ComponentPropsWithRef } from 'react';
import { FieldMessage } from './FieldMessage';
import { useControllableState } from '../hooks/useControllableState';

export type RadioSize = 'sm' | 'md';

// The dot grows from half its size as it fades in, over the fast duration easing out, and shrinks
// back as it fades out. At rest it is full size and opaque.
const DOT = 'transition-[opacity,scale] duration-(--cosmos-motion-fast) ease-(--cosmos-ease-out)';

export type RadioProps = Omit<
  ComponentPropsWithRef<'input'>,
  'size' | 'type' | 'onChange' | 'children'
> & {
  /**
   * The text beside the dot, and its name. Without it, name the radio with `aria-label` or
   * `aria-labelledby`.
   */
  label?: ReactNode;
  /**
   * A line under the label. It is the radio's description (`aria-describedby`), not part of its
   * name: a disabled choice's reason ("c301 is not in maintenance.") is read after the choice.
   */
  description?: string;
  /** Called with the next checked state (true when this radio becomes selected). */
  onChange?: (checked: boolean, e: ChangeEvent<HTMLInputElement>) => void;
  /** `md` is an 18px dot with `text-sm`, `sm` a 16px one with `text-xs`. */
  size?: RadioSize;
};

const SIZE_CLASS: Record<RadioSize, { box: string; dot: string; label: string }> = {
  sm: { box: 'h-4 w-4', dot: 'h-1.5 w-1.5', label: 'text-xs' },
  md: { box: 'h-[18px] w-[18px]', dot: 'h-2 w-2', label: 'text-sm' },
};

export function Radio({
  label,
  description,
  checked,
  defaultChecked,
  onChange,
  disabled,
  size = 'md',
  id,
  className,
  ref,
  'aria-label': ariaLabel,
  'aria-labelledby': labelledBy,
  'aria-describedby': describedBy,
  ...rest
}: RadioProps) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  // The `<label>` wraps the text and the description, so a click on either picks the radio. With a
  // description the name points at the label's text alone, and the description is linked as one.
  const labelId = `${fieldId}-label`;
  const descriptionId = `${fieldId}-desc`;
  const nameFromText = !!label && !!description && !ariaLabel && !labelledBy;
  const [checkedState, setChecked, isControlled] = useControllableState({
    value: checked,
    defaultValue: defaultChecked ?? false,
    onChange,
    name: 'Radio.checked',
  });
  const isChecked = !!checkedState;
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
          ref={ref}
          id={fieldId}
          type="radio"
          checked={isControlled ? isChecked : undefined}
          defaultChecked={!isControlled ? defaultChecked : undefined}
          disabled={disabled}
          onChange={(e) => setChecked(e.target.checked, e)}
          aria-label={ariaLabel}
          aria-labelledby={labelledBy ?? (nameFromText ? labelId : undefined)}
          aria-describedby={
            [description && descriptionId, describedBy].filter(Boolean).join(' ') || undefined
          }
          className="peer sr-only"
          {...rest}
        />
        <span
          aria-hidden
          className={clsx(
            'peer-focus-visible:focus-indicator flex items-center justify-center rounded-full border transition-colors duration-(--cosmos-motion-fast)',
            sizes.box,
            isChecked
              ? 'border-brand-500 bg-white dark:bg-gray-800'
              : 'border-gray-300 bg-white dark:border-gray-600 dark:bg-gray-800'
          )}
        >
          {/* Always rendered, so the dot can fade out as well as in. */}
          <span
            className={clsx(
              'bg-brand-500 rounded-full',
              DOT,
              sizes.dot,
              isChecked ? 'scale-none opacity-100' : 'scale-50 opacity-0'
            )}
          />
        </span>
      </span>
      {(label || description) && (
        <span className="flex flex-col">
          {label && (
            <span id={labelId} className={clsx('text-gray-700 dark:text-gray-300', sizes.label)}>
              {label}
            </span>
          )}
          {description && (
            <span id={descriptionId} className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
              {description}
            </span>
          )}
        </span>
      )}
    </label>
  );
}

// ── RadioGroup ───────────────────────────────────────────────────────────────

export type RadioGroupOption = {
  /** What `value` and `onChange` hold for this option. Unique in the group. */
  value: string;
  /** The text beside the dot, and its name. */
  label: string;
  /** A line under the option's label, read as its description. */
  description?: string;
  /** Dims this option alone: it can't be picked. */
  disabled?: boolean;
};

export type RadioGroupProps = {
  /** The question the options answer, above them: the `<legend>` that names the group. */
  legend?: string;
  /** A muted line under the legend, above the options. */
  description?: string;
  /**
   * The `value` of the option picked, when controlled. One that matches no option (`''`) picks
   * none.
   */
  value?: string;
  /** The option picked at first, when uncontrolled. None when omitted. */
  defaultValue?: string;
  /** Called with the `value` of the option just picked. */
  onChange?: (value: string) => void;
  /** The choices, in the order shown. */
  options: RadioGroupOption[];
  /** `vertical` puts one option per line, `horizontal` puts them in a row that wraps. */
  orientation?: 'vertical' | 'horizontal';
  /** Error message in red, under the options. It changes nothing on the radios themselves. */
  error?: string;
  /** Shared `name` for the radios (auto-generated via useId if omitted). */
  name?: string;
  /** Size of every dot and of its label, as `Radio`'s. */
  size?: RadioSize;
  className?: string;
};

export const RadioGroup = ({
  legend,
  description,
  value,
  defaultValue,
  onChange,
  options,
  orientation = 'vertical',
  error,
  name,
  size = 'md',
  className,
}: RadioGroupProps) => {
  const generatedName = useId();
  const groupName = name ?? generatedName;
  const [current, select] = useControllableState({
    value,
    defaultValue,
    onChange,
    name: 'RadioGroup.value',
  });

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
          <Radio
            key={opt.value}
            label={opt.label}
            description={opt.description}
            disabled={opt.disabled}
            name={groupName}
            value={opt.value}
            size={size}
            checked={current === opt.value}
            onChange={(checked) => {
              if (checked) select(opt.value);
            }}
          />
        ))}
      </div>
      <FieldMessage show={!!error} as="p" className="mt-1.5 text-xs text-red-700 dark:text-red-400">
        {error}
      </FieldMessage>
    </fieldset>
  );
};
