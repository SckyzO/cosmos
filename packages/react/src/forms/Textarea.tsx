import { clsx } from 'clsx';
import {
  useId,
  useMemo,
  useRef,
  type ChangeEvent,
  type ComponentPropsWithRef,
  type ReactNode,
} from 'react';
import { useAutoGrow } from '../hooks/useAutoGrow';
import { useControllableState } from '../hooks/useControllableState';
import { mergeRefs } from '../ui/mergeRefs';
import {
  FIELD_PAD_X,
  FIELD_PAD_Y,
  FIELD_PLACEHOLDER,
  FIELD_PLAINTEXT,
  fieldClass,
  type FieldSize,
} from './fieldRecipe';
import { useFieldA11y } from './fieldA11y';
import { FieldHelp } from './FieldHelp';
import { fieldHelp } from './fieldHelpModel';
import { RequiredMark } from './RequiredMark';

export type TextareaResize = 'none' | 'vertical' | 'horizontal' | 'both';

export type TextareaProps = ComponentPropsWithRef<'textarea'> & {
  /**
   * The field's name, above it. Without it, give `aria-label`, or put the field in a `FormRow`,
   * whose label it takes.
   */
  label?: string;
  /** A hint under the field. It stays when there is an error or a success message, above it. */
  description?: string;
  /** The error, under the description: a red border and message, and `aria-invalid`. */
  error?: string;
  /**
   * Message shown once the text is valid: a green border and message, no icon. The message is
   * linked as the description, after the `description`, and announced politely when it appears.
   * `error` wins when both are set, and so does going over `maxLength`.
   */
  success?: string;
  /** Text size and padding, aligned on Button's. Default `md`. The height follows `rows`. */
  size?: FieldSize;
  /** Marks the field required: an asterisk after the label, `required` and `aria-required` on the textarea. */
  required?: boolean;
  /**
   * Shows a text that can't be edited: a muted surface instead of the white one, as on `Input`.
   * Unlike `disabled`, the field stays focusable and is submitted.
   */
  readOnly?: boolean;
  /** Slot rendered next to the label text (e.g. a TooltipHelp). */
  labelTrailing?: ReactNode;
  /** Resize behaviour. Default `vertical`; with `autoResize` the handle goes and this is ignored. */
  resize?: TextareaResize;
  /**
   * Grow with the content: `rows` becomes the minimum height, and the field scrolls past `maxRows`
   * (never, by default). Default `false`.
   */
  autoResize?: boolean;
  /** With `autoResize`, the number of rows the field grows to before it scrolls. */
  maxRows?: number;
  /** Show a `<used> / <max>` counter below the field. Default: auto when `maxLength` is set. */
  showCount?: boolean;
};

const RESIZE_CLASS: Record<TextareaResize, string> = {
  none: 'resize-none',
  vertical: 'resize-y',
  horizontal: 'resize-x',
  both: 'resize',
};

export function Textarea({
  label,
  description,
  error,
  success,
  size = 'md',
  required,
  readOnly,
  labelTrailing,
  resize = 'vertical',
  autoResize = false,
  maxRows,
  showCount,
  rows = 4,
  maxLength,
  className,
  id,
  value,
  defaultValue,
  onChange,
  ref,
  'aria-label': ariaLabel,
  'aria-labelledby': labelledBy,
  'aria-describedby': describedBy,
  ...rest
}: TextareaProps) {
  const generatedId = useId();
  // In a FormRow the row's label names the field, unless it has a name of its own, and the row's
  // description comes after its own message and the ids the host passes.
  const row = useFieldA11y(
    { 'aria-label': ariaLabel, 'aria-labelledby': labelledBy },
    { ownLabel: !!label }
  );
  const fieldId = id ?? rest.name ?? generatedId;
  // Tracks the text for the counter; the native field keeps its own value and default.
  const [currentValue, setCurrentValue] = useControllableState({
    value: value === undefined ? undefined : String(value ?? ''),
    defaultValue: typeof defaultValue === 'string' ? defaultValue : '',
    onChange: (_text: string, e: ChangeEvent<HTMLTextAreaElement>) => onChange?.(e),
    name: 'Textarea.value',
  });
  const inner = useRef<HTMLTextAreaElement | null>(null);
  const setField = useMemo(() => mergeRefs(inner, ref), [ref]);
  useAutoGrow(inner, { value: currentValue, enabled: autoResize, maxRows });
  const counterEnabled = showCount ?? maxLength !== undefined;
  const overLimit = maxLength !== undefined && currentValue.length > maxLength;
  const successText = error || overLimit ? undefined : success || undefined;
  const help = fieldHelp(fieldId, { description, error, success: successText });

  return (
    <div className="block">
      {label && (
        <label
          htmlFor={fieldId}
          className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-gray-700 dark:text-gray-300"
        >
          {required ? (
            <span>
              {label}
              <RequiredMark />
            </span>
          ) : (
            label
          )}
          {labelTrailing}
        </label>
      )}
      <textarea
        ref={setField}
        id={fieldId}
        rows={rows}
        maxLength={maxLength}
        readOnly={readOnly}
        value={value}
        defaultValue={defaultValue}
        onChange={(e) => setCurrentValue(e.target.value, e)}
        aria-label={row['aria-label']}
        aria-labelledby={row['aria-labelledby']}
        aria-describedby={
          [...help.describedBy, describedBy, row['aria-describedby']].filter(Boolean).join(' ') ||
          undefined
        }
        aria-invalid={error || overLimit ? true : undefined}
        aria-required={required || undefined}
        required={required}
        className={clsx(
          'block w-full',
          fieldClass({
            size,
            invalid: !!(error || overLimit),
            success: !!successText,
            readOnly,
            fixedHeight: false,
          }),
          FIELD_PAD_X[size],
          FIELD_PAD_Y[size],
          FIELD_PLACEHOLDER,
          FIELD_PLAINTEXT,
          RESIZE_CLASS[autoResize ? 'none' : resize],
          className
        )}
        {...rest}
      />
      {counterEnabled ? (
        <div className="mt-1 flex items-start justify-between gap-2">
          <span className="flex flex-col">
            <FieldHelp help={help} description={description} motion="static" />
          </span>
          {/* A count is a code: "12 / 100" reads in this order whatever the page's direction. */}
          <span
            dir="ltr"
            aria-live="polite"
            className={clsx(
              'shrink-0 font-mono text-xs tabular-nums',
              overLimit ? 'text-red-700 dark:text-red-400' : 'text-gray-500 dark:text-gray-400'
            )}
          >
            {currentValue.length}
            {maxLength !== undefined && <> / {maxLength}</>}
          </span>
        </div>
      ) : (
        <FieldHelp help={help} description={description} />
      )}
    </div>
  );
}
