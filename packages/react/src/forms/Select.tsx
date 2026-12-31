import { clsx } from 'clsx';
import { ChevronDown, CircleCheck } from 'lucide-react';
import {
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type ElementType,
} from 'react';
import { useFieldA11y } from './fieldA11y';
import {
  FIELD_ICON_END,
  FIELD_ICON_SIZE,
  FIELD_ICON_START,
  FIELD_PAD_START,
  FIELD_PAD_START_ICON,
  FIELD_PAD_END_ICON,
  fieldClass,
  type FieldSize,
} from './fieldRecipe';
import { FieldHelp } from './FieldHelp';
import { fieldHelp } from './fieldHelpModel';
import { RequiredMark } from './RequiredMark';
import { mergeRefs } from '../ui/mergeRefs';

export type SelectOption = {
  /**
   * What the `<select>` holds once the option is picked: `event.target.value` in `onChange`. Unique
   * in the list.
   */
  value: string;
  /** The text of the option. */
  label: string;
  /** Keeps the option in the list: it can't be picked. */
  disabled?: boolean;
  /**
   * Icon of the option (lucide-react). The closed field shows it at its start while the option is
   * picked, in place of the Select's `icon`. In the open list it is drawn before the label where
   * the browser draws that list from CSS (`appearance: base-select`, Chromium); the native list of
   * other browsers shows the label alone.
   */
  icon?: ElementType;
};

// The open list. A browser that can draw it itself (`appearance: base-select`, Chromium) gives it
// the look of the field listboxes (Combobox): the same panel, rows of `py-row-8 px-3`, a check
// mark on the picked one, the accent on the row under the pointer or the keyboard. The closed
// control keeps the one every browser shows, so its chevron stays ours and the text stays on the
// middle of the field. Any other browser keeps its native list, and none of these classes apply.
// Tailwind reads whole class names, so each one is written out.
const BASE_SELECT = [
  'not-supports-[appearance:base-select]:appearance-none',
  // The closed control: a flex row like the others, the text centred, the browser's own arrow off.
  'supports-[appearance:base-select]:[appearance:base-select]',
  'supports-[appearance:base-select]:inline-flex',
  'supports-[appearance:base-select]:items-center',
  'supports-[appearance:base-select]:[&::picker-icon]:hidden',
  // The panel, as FIELD_LISTBOX_PANEL draws it, 6px under the field. `dark:` comes before the
  // pseudo-element: the selector reads `.x:where(.dark *)::picker(select)`.
  'supports-[appearance:base-select]:[&::picker(select)]:[appearance:base-select]',
  'supports-[appearance:base-select]:[&::picker(select)]:my-1.5',
  'supports-[appearance:base-select]:[&::picker(select)]:max-h-60',
  'supports-[appearance:base-select]:[&::picker(select)]:overflow-auto',
  'supports-[appearance:base-select]:[&::picker(select)]:rounded-lg',
  'supports-[appearance:base-select]:[&::picker(select)]:border',
  'supports-[appearance:base-select]:[&::picker(select)]:border-gray-200',
  'supports-[appearance:base-select]:[&::picker(select)]:bg-white',
  'supports-[appearance:base-select]:[&::picker(select)]:py-1',
  'supports-[appearance:base-select]:[&::picker(select)]:shadow-lg',
  'supports-[appearance:base-select]:dark:[&::picker(select)]:border-gray-700',
  'supports-[appearance:base-select]:dark:[&::picker(select)]:bg-gray-800',
].join(' ');

// One row of that list. The check mark is Lucide's, as a mask so it takes the row's colour, and
// only the picked row has one.
const BASE_SELECT_OPTION = [
  'supports-[appearance:base-select]:flex',
  'supports-[appearance:base-select]:items-center',
  'supports-[appearance:base-select]:gap-2',
  'supports-[appearance:base-select]:px-3',
  'supports-[appearance:base-select]:py-row-8',
  'supports-[appearance:base-select]:text-gray-900',
  'supports-[appearance:base-select]:dark:text-gray-100',
  'supports-[appearance:base-select]:cursor-pointer',
  'supports-[appearance:base-select]:enabled:hover:bg-brand-500',
  'supports-[appearance:base-select]:enabled:hover:text-white',
  'supports-[appearance:base-select]:focus-visible:bg-brand-500',
  'supports-[appearance:base-select]:focus-visible:text-white',
  'supports-[appearance:base-select]:focus-visible:outline-hidden',
  'supports-[appearance:base-select]:disabled:cursor-not-allowed',
  'supports-[appearance:base-select]:disabled:opacity-50',
  'supports-[appearance:base-select]:[&::checkmark]:order-1',
  'supports-[appearance:base-select]:[&::checkmark]:ms-auto',
  'supports-[appearance:base-select]:[&::checkmark]:size-4',
  "supports-[appearance:base-select]:[&::checkmark]:content-['']",
  'supports-[appearance:base-select]:[&::checkmark]:bg-current',
  'supports-[appearance:base-select]:[&::checkmark]:[mask:url(data:image/svg+xml,%3Csvg%20xmlns=%27http://www.w3.org/2000/svg%27%20viewBox=%270%200%2024%2024%27%20fill=%27none%27%20stroke=%27black%27%20stroke-width=%272%27%20stroke-linecap=%27round%27%20stroke-linejoin=%27round%27%3E%3Cpath%20d=%27M20%206%209%2017l-5-5%27/%3E%3C/svg%3E)_center/contain_no-repeat]',
  'supports-[appearance:base-select]:[&:not(:checked)::checkmark]:hidden',
].join(' ');

// With the check icon beside the chevron: the icon sits one icon width plus a
// 6px gap before the chevron, and the text clears both with the chevron's 8px.
const FIELD_ICON_END_CHECK: Record<FieldSize, string> = {
  sm: 'inset-e-7.5',
  md: 'inset-e-8.5',
  lg: 'inset-e-10',
};

const FIELD_PAD_END_CHECK: Record<FieldSize, string> = {
  sm: 'pe-13',
  md: 'pe-14.5',
  lg: 'pe-17',
};

export type SelectProps = Omit<ComponentPropsWithRef<'select'>, 'children' | 'size'> & {
  /** The options, in the order listed, after the `placeholder`. */
  options: SelectOption[];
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
   * Message shown once the choice is valid: a green border and message, and a
   * check icon beside the chevron. The message is linked as the description,
   * after the `description`, and announced politely when it appears. `error`
   * wins when both are set.
   */
  success?: string;
  /**
   * Height and text size, aligned on Button's. Default `md`. Replaces the native
   * `size` attribute (the number of visible rows), which is omitted from the props.
   */
  size?: FieldSize;
  /**
   * Icon at the start of the field (lucide-react), as on Input. An option's own `icon` takes its
   * place while that option is picked.
   */
  icon?: ElementType;
  /** Marks the field required: an asterisk after the label, `required` and `aria-required` on the select. */
  required?: boolean;
  /**
   * Hint shown while nothing is picked: a disabled option with an empty value,
   * listed first. A Select without `value` or `defaultValue` starts on it; a
   * controlled one shows it while `value` is `''`.
   */
  placeholder?: string;
  /**
   * Fill the width of the parent. Default `true`. `false` makes the control as
   * wide as its widest option, inline with its siblings (a Select in a FormRow
   * or a toolbar).
   */
  fullWidth?: boolean;
};

/**
 * Select — styled native `<select>`. `onChange` receives the native change
 * event and `ref` the `<select>`, like any native field. `className` goes to
 * the `<select>` itself.
 *
 * The open list belongs to the browser. Where the browser can draw it from CSS
 * (`appearance: base-select`, Chromium for now) it takes the look of the
 * Combobox list, with rows as tall as its own and a check mark on the picked
 * one; everywhere else it stays the native list, and on a phone the native
 * picker. For a list that looks the same in every browser, use `Combobox`.
 *
 * `label`, `description` and `error` are rendered around it and wired through
 * `htmlFor` and `aria-describedby`. Without a `label`, it takes its name and
 * description from the enclosing FormRow instead, like the other bare controls;
 * a row description or an `aria-describedby` you pass is read after the
 * `description` and the `error`, never in place of them.
 */
export function Select({
  options,
  label,
  description,
  error,
  success,
  placeholder,
  size = 'md',
  required,
  fullWidth = true,
  icon: FieldIcon,
  className,
  id,
  ref,
  onChange,
  'aria-label': ariaLabel,
  'aria-labelledby': labelledBy,
  'aria-describedby': describedBy,
  ...rest
}: SelectProps) {
  const generatedId = useId();
  const selectId = id ?? rest.name ?? generatedId;
  const successText = error ? undefined : success || undefined;
  const help = fieldHelp(selectId, { description, error, success: successText });
  const fieldA11y = useFieldA11y(
    { 'aria-label': ariaLabel, 'aria-labelledby': labelledBy, 'aria-describedby': describedBy },
    { ownLabel: !!label }
  );
  // The description and the message under the select, then whatever the caller or the row adds.
  const describedByIds =
    [...help.describedBy, fieldA11y['aria-describedby']].filter(Boolean).join(' ') || undefined;
  // A disabled first option is skipped by the browser's initial selection:
  // without a default value the placeholder would never show.
  const defaultValue =
    rest.defaultValue ?? (placeholder && rest.value === undefined ? '' : undefined);
  // The icon of the closed field is the picked option's. Uncontrolled, the select alone knows which
  // that is: it is read once mounted and when the options change (the browser's own pick when no
  // default matches, or when the picked option leaves the list), on each change, and after a reset
  // of its form.
  const anyIcon = FieldIcon !== undefined || options.some((opt) => opt.icon !== undefined);
  const selectRef = useRef<HTMLSelectElement>(null);
  const [ownPick, setOwnPick] = useState(() =>
    defaultValue === undefined ? options.find((opt) => !opt.disabled)?.value : String(defaultValue)
  );
  useLayoutEffect(() => {
    const shown = selectRef.current?.value;
    if (anyIcon && shown !== undefined && shown !== ownPick) setOwnPick(shown);
  }, [anyIcon, ownPick, options]);
  useEffect(() => {
    const form = selectRef.current?.form;
    if (!anyIcon || !form) return;
    // The reset event comes before the reset: the value is read once it is done.
    let timer: ReturnType<typeof setTimeout> | undefined;
    const onReset = () => {
      timer = setTimeout(() => selectRef.current && setOwnPick(selectRef.current.value));
    };
    form.addEventListener('reset', onReset);
    return () => {
      form.removeEventListener('reset', onReset);
      clearTimeout(timer);
    };
  }, [anyIcon]);
  // One callback for the life of the caller's ref: a new one each render would detach and attach
  // the caller's ref again.
  const selectRefs = useMemo(() => mergeRefs(selectRef, ref), [ref]);
  const picked = rest.value === undefined ? ownPick : String(rest.value);
  const ShownIcon = options.find((opt) => opt.value === picked)?.icon ?? FieldIcon;
  return (
    <div className={fullWidth ? 'block' : 'inline-block'}>
      {label && (
        <label
          htmlFor={selectId}
          className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300"
        >
          {label}
          {required && <RequiredMark />}
        </label>
      )}
      <div className="relative">
        {ShownIcon && (
          <ShownIcon
            aria-hidden
            className={clsx(
              'pointer-events-none absolute top-1/2 -translate-y-1/2 text-gray-400',
              FIELD_ICON_START[size],
              FIELD_ICON_SIZE[size]
            )}
          />
        )}
        <select
          ref={selectRefs}
          id={selectId}
          aria-label={fieldA11y['aria-label']}
          aria-labelledby={fieldA11y['aria-labelledby']}
          aria-describedby={describedByIds}
          aria-invalid={error ? true : undefined}
          aria-required={required || undefined}
          required={required}
          className={clsx(
            BASE_SELECT,
            fieldClass({ size, invalid: !!error, success: !!successText }),
            successText ? FIELD_PAD_END_CHECK[size] : FIELD_PAD_END_ICON[size],
            anyIcon ? FIELD_PAD_START_ICON[size] : FIELD_PAD_START[size],
            fullWidth && 'w-full',
            className
          )}
          {...rest}
          onChange={(event) => {
            if (anyIcon) setOwnPick(event.target.value);
            onChange?.(event);
          }}
          defaultValue={defaultValue}
        >
          {placeholder && (
            <option value="" disabled className={BASE_SELECT_OPTION}>
              {placeholder}
            </option>
          )}
          {options.map(({ value, label: text, disabled, icon: OptionIcon }) => (
            <option key={value} value={value} disabled={disabled} className={BASE_SELECT_OPTION}>
              {OptionIcon && <OptionIcon aria-hidden className="h-4 w-4 shrink-0" />}
              {text}
            </option>
          ))}
        </select>
        {successText && (
          <CircleCheck
            aria-hidden
            className={clsx(
              'pointer-events-none absolute top-1/2 -translate-y-1/2 text-green-600 dark:text-green-400',
              FIELD_ICON_END_CHECK[size],
              FIELD_ICON_SIZE[size]
            )}
          />
        )}
        <ChevronDown
          className={clsx(
            'pointer-events-none absolute top-1/2 -translate-y-1/2 text-gray-400',
            FIELD_ICON_END[size],
            FIELD_ICON_SIZE[size]
          )}
        />
      </div>
      <FieldHelp help={help} description={description} />
    </div>
  );
}
