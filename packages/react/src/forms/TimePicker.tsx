import { clsx } from 'clsx';
import { Clock } from 'lucide-react';
import {
  useId,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type ComponentPropsWithRef,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
} from 'react';
import { useControllableState } from '../hooks/useControllableState';
import { useLocale } from '../labels/labelsContext';
import { FloatingPanel } from '../ui/FloatingPanel';
import { mergeRefs } from '../ui/mergeRefs';
import {
  FIELD_HEIGHT,
  FIELD_ICON_START,
  FIELD_ICON_SIZE,
  FIELD_LISTBOX_HEIGHT,
  FIELD_LISTBOX_PANEL,
  FIELD_PAD_START_ICON,
  FIELD_PAD_END,
  FIELD_PLACEHOLDER,
  FIELD_PLAINTEXT,
  fieldClass,
  type FieldSize,
} from './fieldRecipe';
import { FieldHelp } from './FieldHelp';
import { fieldHelp } from './fieldHelpModel';
import { useActiveOptionInView } from './listboxNavigation';
import { RequiredMark } from './RequiredMark';
import { createTimeText, localeHourCycle, optionNear, timeOptions } from './timeText';

export type TimePickerProps = Omit<
  ComponentPropsWithRef<'input'>,
  'type' | 'value' | 'onChange' | 'size'
> & {
  /** The field's name, above it. Without it, give `aria-label`. */
  label?: string;
  /** A hint under the field. It stays when there is an error, above it. */
  description?: string;
  /** The error, under the description: a red message, and `aria-invalid` on the field. */
  error?: string;
  /**
   * Height and text size, aligned on Button's. Default `md`. Replaces the native
   * `size` attribute, which is omitted from the props.
   */
  size?: FieldSize;
  /** Marks the field required: an asterisk after the label, `required` and `aria-required` on the input. */
  required?: boolean;
  /** HH:MM (24h) string. `''` for no time. */
  value?: string;
  /** The time at first, when uncontrolled, as HH:MM (24h). None when omitted. */
  defaultValue?: string;
  /**
   * Called with the new HH:MM time (`''` once the field is emptied) and the input's change event:
   * when what is typed reads as a time, when a time of the list is picked, and when the field is
   * left on a bare hour (`8` becomes 08:00).
   */
  onChange?: (time: string, e: ChangeEvent<HTMLInputElement>) => void;
  /**
   * Minute granularity of the list: every `step` minutes from 15 up, every 30 minutes below (the
   * first multiple of `step` from 30). Default 1, which lists every 30 minutes. A typed time is
   * taken to the minute.
   */
  step?: number;
  /** Earliest time the list offers (HH:MM). Its steps count from it. */
  min?: string;
  /** Latest time the list offers (HH:MM). Before `min`, the list runs over midnight. */
  max?: string;
  /**
   * The clock the field writes on: `h23` (`08:30`, `20:30`) or `h12` (`8:30 AM`, `8:30 PM`), the
   * same in every browser. Default: the clock of `LabelsProvider`'s `locale`, else the browser's.
   * The value stays HH:MM on 24 hours, and a day period is read in either (`8:30 pm`).
   */
  hourCycle?: 'h12' | 'h23';
  /**
   * Keeps the room of a label above a field that has none, so that it lines up with a labelled
   * field beside it (a time next to its date). Name the field with `aria-label`.
   */
  labelSpace?: boolean;
  /**
   * Stretch the input to fill its parent (`w-full`). Default `false` —
   * the input sizes itself with a sensible `min-w-[140px]`. Use `fullWidth`
   * in form grids that should fill the column.
   */
  fullWidth?: boolean;
};

// The native setter of an input's value: React does not see a value set through it, so the input
// event that follows reaches `onChange` as a person's typing does.
const setNativeValue = (input: HTMLInputElement, text: string) => {
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(input, text);
  input.dispatchEvent(new Event('input', { bubbles: true }));
};

/**
 * A time field that writes its own text, on the clock of `hourCycle` whatever the browser's
 * language, and reads what is typed (`830`, `8:30`, `20h30`, `8:30 pm`). A click, or the Up and
 * Down arrows, open the list of the times of the day (every `step`, from `min` to `max`); the focus
 * stays in the field, the arrows move in the list, Enter picks, Escape closes. The value is HH:MM on
 * 24 hours, and with `name` a form gets it as that.
 */
export function TimePicker({
  label,
  description,
  error,
  size = 'md',
  required,
  value,
  defaultValue,
  onChange,
  step,
  min,
  max,
  hourCycle: ownHourCycle,
  labelSpace = false,
  disabled,
  id,
  name,
  fullWidth = false,
  className,
  ref,
  onKeyDown,
  onBlur,
  onClick,
  'aria-describedby': describedBy,
  'aria-label': ariaLabel,
  ...rest
}: TimePickerProps) {
  const generatedId = useId();
  const fieldId = id ?? name ?? generatedId;
  const labelId = `${generatedId}-label`;
  const listboxId = `${generatedId}-times`;
  const help = fieldHelp(generatedId, { description, error });

  const locale = useLocale();
  const hourCycle = ownHourCycle ?? localeHourCycle(locale);
  const text = useMemo(() => createTimeText(locale, hourCycle), [locale, hourCycle]);
  const times = useMemo(() => timeOptions(step ?? 1, min, max), [step, min, max]);

  const [timeState, setTime] = useControllableState({
    value,
    defaultValue: defaultValue ?? '',
    onChange,
    name: 'TimePicker.value',
  });
  const time = timeState ?? '';

  // What the field shows: the time as the field writes it, or the text being typed. The text a
  // person is typing stays while it still reads as the time; a time set from outside, or a change
  // of clock, rewrites the field.
  const shown = text.format(time);
  const [draft, setDraft] = useState(shown);
  const [editing, setEditing] = useState(false);
  const [lastShown, setLastShown] = useState(shown);
  if (shown !== lastShown) {
    setLastShown(shown);
    if (!editing || text.parse(draft, false) !== time) setDraft(shown);
  }

  const inputRef = useRef<HTMLInputElement>(null);
  const inputRefs = useMemo(() => mergeRefs(inputRef, ref), [ref]);
  // The label, the field and its message: a mousedown there is not outside the list.
  const wrapperRef = useRef<HTMLDivElement>(null);
  const fieldRef = useRef<HTMLDivElement>(null);

  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  // Whether the person chose the active option (an arrow, the pointer) since the text last changed:
  // only then does Enter take it rather than what was typed.
  const [chosen, setChosen] = useState(false);
  const openList = (byArrow: boolean) => {
    if (disabled || rest.readOnly || times.length === 0) return;
    setActive(time ? optionNear(times, time) : 0);
    setChosen(byArrow);
    setOpen(true);
  };

  // The active option stays in view in the list, which scrolls.
  const { listRef, pointAt } = useActiveOptionInView({
    open,
    activeIndex: active,
    setActiveIndex: setActive,
  });

  // Every change goes through the input's own change event: typed, picked or completed on leaving.
  // What the field enters itself is not the person typing.
  const entering = useRef(false);
  const enterText = (next: string) => {
    if (!inputRef.current) return;
    entering.current = true;
    setNativeValue(inputRef.current, next);
    entering.current = false;
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const typed = e.target.value;
    setDraft(typed);
    if (!entering.current) setEditing(true);
    setChosen(false);
    const read = text.parse(typed, true);
    if (read === null) return;
    if (read !== time) setTime(read, e);
    if (read && open) setActive(optionNear(times, read));
  };

  const pick = (option: string) => {
    enterText(text.format(option));
    setOpen(false);
  };

  // Leaving the field (or Enter on it) settles the text: a bare hour is a time now, what is no
  // time goes back to the value, and a time is written as the field writes it.
  const settle = () => {
    setEditing(false);
    const read = text.parse(draft, false);
    if (read !== null && read !== time) enterText(text.format(read));
    else setDraft(shown);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(e);
    if (e.defaultPrevented) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) openList(true);
      else {
        setChosen(true);
        setActive((index) =>
          Math.min(Math.max(index + (e.key === 'ArrowDown' ? 1 : -1), 0), times.length - 1)
        );
      }
    } else if (e.key === 'Enter') {
      if (open && chosen && times[active] !== undefined) {
        e.preventDefault();
        pick(times[active]);
      } else {
        // What is no time goes back to the value: a form must not leave with it unseen.
        if (text.parse(draft, false) === null) e.preventDefault();
        settle();
        setOpen(false);
      }
    } else if (e.key === 'Tab') {
      setOpen(false);
    }
  };

  const handleBlur = (e: FocusEvent<HTMLInputElement>) => {
    setOpen(false);
    settle();
    onBlur?.(e);
  };

  const handleClick = (e: MouseEvent<HTMLInputElement>) => {
    onClick?.(e);
    if (!e.defaultPrevented && !open) openList(false);
  };

  return (
    <div ref={wrapperRef} className="block">
      {label ? (
        <label
          id={labelId}
          htmlFor={fieldId}
          className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300"
        >
          {label}
          {required && <RequiredMark />}
        </label>
      ) : (
        labelSpace && (
          // The height of a label's line, with nothing to read.
          <span aria-hidden className="mb-1.5 block text-sm font-medium">
            {'\u00a0'}
          </span>
        )
      )}
      <div
        ref={fieldRef}
        className={clsx(
          'relative inline-flex items-center',
          FIELD_HEIGHT[size],
          fullWidth ? 'w-full' : 'min-w-[140px]'
        )}
      >
        <Clock
          aria-hidden
          className={clsx(
            'pointer-events-none absolute text-gray-400',
            FIELD_ICON_START[size],
            FIELD_ICON_SIZE[size]
          )}
        />
        <input
          {...rest}
          ref={inputRefs}
          id={fieldId}
          type="text"
          role="combobox"
          inputMode={hourCycle === 'h23' ? 'numeric' : undefined}
          autoComplete="off"
          // An empty field shows its format, as the browser's time field did: `--:--`, `--:-- --`.
          placeholder={rest.placeholder ?? text.format('12:00').replace(/[\p{L}\d]/gu, '-')}
          // The width comes from the field's `min-w-[140px]`, not a text input's 20 characters.
          size={1}
          aria-label={ariaLabel}
          aria-expanded={open}
          aria-controls={listboxId}
          aria-autocomplete="none"
          aria-activedescendant={
            open && times[active] !== undefined ? `${listboxId}-${active}` : undefined
          }
          // Without `error`, the caller's own: one message can cover several fields.
          aria-invalid={error ? true : rest['aria-invalid']}
          aria-describedby={
            [...help.describedBy, describedBy].filter(Boolean).join(' ') || undefined
          }
          aria-required={required || undefined}
          required={required}
          disabled={disabled}
          value={draft}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onBlur={handleBlur}
          onClick={handleClick}
          className={clsx(
            'h-full w-full tabular-nums',
            fieldClass({ size, invalid: !!error, fixedHeight: false }),
            FIELD_PLACEHOLDER,
            FIELD_PLAINTEXT,
            FIELD_PAD_START_ICON[size],
            FIELD_PAD_END[size],
            className
          )}
        />
        {name !== undefined && (
          // The form's value, HH:MM, sent as the field would be: not while disabled, and to the
          // form the field names.
          <input type="hidden" name={name} value={time} disabled={disabled} form={rest.form} />
        )}
      </div>
      {/* Focus stays in the input (aria-activedescendant); Escape closes the list as the top
          overlay of the stack, so a dialog around the field stays open. */}
      <FloatingPanel
        open={open}
        onClose={() => setOpen(false)}
        triggerRef={wrapperRef}
        anchorRef={fieldRef}
        placement={{ side: 'bottom', align: 'start', offset: 4, matchWidth: true, keepClear: true }}
        moveFocus={false}
      >
        <ul
          ref={listRef}
          id={listboxId}
          role="listbox"
          aria-labelledby={label ? labelId : undefined}
          aria-label={label ? undefined : ariaLabel}
          className={clsx('w-full text-sm', FIELD_LISTBOX_HEIGHT, FIELD_LISTBOX_PANEL)}
        >
          {times.map((option, index) => (
            <li
              id={`${listboxId}-${index}`}
              key={option}
              role="option"
              aria-selected={option === time}
              onMouseMove={() => {
                pointAt(index);
                setChosen(true);
              }}
              onMouseDown={(e) => {
                // Before the input's blur: the focus stays in the field.
                e.preventDefault();
                pick(option);
              }}
              className={clsx(
                'py-row-8 cursor-pointer px-3 tabular-nums select-none',
                index === active ? 'bg-brand-500 text-white' : 'text-gray-900 dark:text-gray-100'
              )}
            >
              <bdi>{text.format(option)}</bdi>
            </li>
          ))}
        </ul>
      </FloatingPanel>
      <FieldHelp help={help} description={description} />
    </div>
  );
}
