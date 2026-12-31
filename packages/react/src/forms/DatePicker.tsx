import { clsx } from 'clsx';
import { Calendar as CalendarIcon } from 'lucide-react';
import {
  useCallback,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type Ref,
} from 'react';
import { useLabels, useLocale } from '../labels/labelsContext';
import { FloatingPanel } from '../ui/FloatingPanel';
import { setRef } from '../ui/mergeRefs';
import { Calendar, type CalendarProps } from './Calendar';
import { useControllableState } from '../hooks/useControllableState';
import { FIELD_ICON_SIZE, FIELD_PAD_X, fieldClass, type FieldSize } from './fieldRecipe';
import { FieldHelp } from './FieldHelp';
import { fieldHelp } from './fieldHelpModel';
import { DATE_PICKER_LABELS, type DatePickerLabels } from './labels';
import { RequiredMark } from './RequiredMark';
import { outsideBounds, resolvePreset, sameRange, startOfDay } from './rangePresets';

export type DateRange = {
  /** The first day, included. `undefined` while none is picked. */
  from: Date | undefined;
  /** The last day, included. `undefined` until it is picked. */
  to: Date | undefined;
};

export type DatePickerMode = 'single' | 'range';

/** A button of the range picker that sets the range in one click. */
export type DateRangePreset = {
  /** The text of the button: "Last 7 days". */
  label: string;
  /**
   * The range it sets: fixed, or a function of today (see `today`) for one that moves with the
   * date: `(today) => ({ from: subDays(today, 6), to: today })`.
   */
  range: DateRange | ((today: Date) => DateRange);
};

// Discriminated union — the `mode` prop changes the shape of `value`,
// `defaultValue`, and `onChange`. Without a union TypeScript would force
// consumers to type-narrow at every call site.
type SingleProps = {
  /** One date, picked from one trigger: what the picker does when `mode` is omitted. */
  mode?: 'single';
  /**
   * The date, when controlled. `null` is an empty date the app holds. `undefined` after a date
   * empties the field too, so the `undefined` of `onChange` can be passed back; a field that has
   * only had `undefined` keeps its own date.
   */
  value?: Date | null;
  /** The date picked at first, when uncontrolled. None when omitted. */
  defaultValue?: Date;
  /**
   * Called with the date picked, and with `undefined` when the picked day is clicked again, which
   * clears it.
   */
  onChange?: (date: Date | undefined) => void;
  /** Placeholder for the (single) trigger. Default `labels.placeholder`. */
  placeholder?: string;
};

type RangeProps = {
  /** A start and an end, each with its trigger, picked in the same calendar. */
  mode: 'range';
  /** The range, when controlled. `{ from: undefined, to: undefined }` is the empty one. */
  value?: DateRange;
  /** The range at first, when uncontrolled. Empty when omitted. */
  defaultValue?: DateRange;
  /** Called with the range. After the first day picked in the calendar `to` is `undefined`. */
  onChange?: (range: DateRange) => void;
  /** Placeholder for the FROM trigger. Default `labels.fromPlaceholder`. */
  fromPlaceholder?: string;
  /** Placeholder for the TO trigger. Default `labels.toPlaceholder`. */
  toPlaceholder?: string;
  /**
   * Buttons beside the calendar that set the range in one click ("Last 7 days", "This month").
   * Picking one sets the range, as picking its two days would, and closes the calendar. The one
   * whose days are the current range is marked `aria-current`, and one that falls outside `fromDate` or
   * `toDate` is disabled. Below `sm` they sit under the calendar and wrap; from `sm` up they
   * are a column at its end, after it in the tab order at every width.
   */
  presets?: DateRangePreset[];
  /**
   * The date `presets` count from, and the one the calendar marks as today. Default now. Pass a
   * fixed date to test the dates a preset makes. A preset gets it at the start of its day.
   */
  today?: Date;
};

type CommonProps = {
  /** The field's name, above it. In a range it points at the start trigger. */
  label?: string;
  /** A hint under the field. It stays when there is an error, above it. */
  description?: string;
  /** The error, under the description: a red message, and `aria-invalid` on the field. */
  error?: string;
  /** Height and text size of the trigger(s), aligned on Button's. Default `md`. */
  size?: FieldSize;
  /**
   * Marks the field required: an asterisk after the label. A button can't carry
   * `aria-required`, so the label also tells assistive technology ("required").
   */
  required?: boolean;
  /** Dims the trigger, both of them in a range: the calendar can't be opened. */
  disabled?: boolean;
  /** Earliest selectable date (inclusive). */
  fromDate?: Date;
  /** Latest selectable date (inclusive). */
  toDate?: Date;
  /**
   * First year the calendar goes to, from January. Not read when `fromDate` is set. Default: ten
   * years before this one.
   */
  fromYear?: number;
  /**
   * Last year the calendar goes to, through December. Not read when `toDate` is set. Default: ten
   * years after this one.
   */
  toYear?: number;
  /** Caption style. `dropdown` (default) shows month + year as `<select>`s. */
  captionLayout?: 'dropdown' | 'dropdown-months' | 'dropdown-years' | 'label';
  /** Single mode only — show a `labels.today` shortcut button below the calendar. Default `true`. */
  showTodayButton?: boolean;
  /**
   * Custom formatter for displayed dates. Default `DD MMM YYYY` in `LabelsProvider`'s `locale`
   * (the browser's without one).
   */
  format?: (date: Date) => string;
  /**
   * The calendar's locale, a date-fns `Locale` (`import { fr } from 'react-day-picker/locale'`): the
   * names of the months and weekdays, and the first day of the week. Default English.
   */
  calendarLocale?: CalendarProps['locale'];
  /**
   * The first day of the calendar's week, from 0 (Sunday) to 6 (Saturday): `1` starts it on Monday,
   * as `EventCalendar` does. Wins over `calendarLocale`'s. Default: `calendarLocale`'s, Sunday in
   * English.
   */
  weekStartsOn?: CalendarProps['weekStartsOn'];
  /** Single mode only — fully replace the default footer (Today button) with custom JSX. */
  calendarFooter?: ReactNode;
  /** The texts it writes, over `LabelsProvider`'s `datePicker` and the English defaults. */
  labels?: Partial<DatePickerLabels>;
  /** Stretch the trigger(s) to fill the parent. */
  fullWidth?: boolean;
  /**
   * Ids of more elements that describe the trigger(s), read after the field's own `error` or
   * `description`.
   */
  'aria-describedby'?: string;
  className?: string;
  /**
   * Open state of the calendar, when controlled. Opened this way, it anchors to the
   * trigger the label points at, as a click on it does.
   */
  open?: boolean;
  /** Initial open state of the calendar, when uncontrolled. Default `false`. */
  defaultOpen?: boolean;
  /** Called with the open state to move to. */
  onOpenChange?: (open: boolean) => void;
  /**
   * Ref to the trigger `<button>` the label points at: the only one in `single`
   * mode, the start date's in `range` mode.
   */
  ref?: Ref<HTMLButtonElement>;
};

export type DatePickerProps = (SingleProps | RangeProps) & CommonProps;

const formatIn =
  (locale: string | undefined) =>
  (d: Date): string =>
    d.toLocaleDateString(locale, { day: '2-digit', month: 'short', year: 'numeric' });

const EMPTY_RANGE: DateRange = { from: undefined, to: undefined };

export const DatePicker = (props: DatePickerProps) => {
  const {
    label,
    description,
    error,
    size = 'md',
    required,
    disabled = false,
    fromDate,
    toDate,
    fromYear,
    toYear,
    captionLayout = 'dropdown',
    showTodayButton = true,
    format: ownFormat,
    calendarLocale,
    weekStartsOn,
    calendarFooter,
    labels: ownLabels,
    fullWidth = false,
    className,
    'aria-describedby': describedBy,
    ref,
    open: openProp,
    defaultOpen = false,
    onOpenChange,
  } = props;
  const labels = useLabels('datePicker', DATE_PICKER_LABELS, ownLabels);
  const appLocale = useLocale();
  const format = ownFormat ?? formatIn(appLocale);

  const isRange = props.mode === 'range';
  const fieldId = useId();
  // The lines under the field (the description, then the error) describe the trigger(s), and the
  // host's own ids follow them.
  const help = fieldHelp(fieldId, { description, error });
  const triggerDescribedBy =
    [...help.describedBy, describedBy].filter(Boolean).join(' ') || undefined;
  const fromRef = useRef<HTMLButtonElement>(null);
  const toRef = useRef<HTMLButtonElement>(null);
  // The consumer's `ref` gets the same trigger as `fromRef`, the one the label points at.
  const setFromTrigger = useCallback(
    (node: HTMLButtonElement | null) => {
      fromRef.current = node;
      setRef(ref, node);
    },
    [ref]
  );
  // The trigger that opened the calendar: focus goes back to it on close, and the
  // calendar stays anchored under it.
  const openerRef = useRef<HTMLButtonElement | null>(null);
  const [openerSide, setOpenerSide] = useState<'from' | 'to'>('from');
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
    name: 'DatePicker.open',
  });

  // ── Value plumbing (controlled vs uncontrolled) ─────────────────────────────
  // One state per mode: each only reads the props of its own mode.
  const single = isRange ? undefined : (props as SingleProps);
  const range = isRange ? (props as RangeProps) : undefined;
  const [singleState, setSingle] = useControllableState<Date | null | undefined>({
    value: single?.value,
    defaultValue: single?.defaultValue,
    onChange: (date) => single?.onChange?.(date ?? undefined),
    name: 'DatePicker.value',
    undefinedAsEmpty: true,
  });
  const [rangeState, setRange] = useControllableState<DateRange>({
    value: range?.value,
    defaultValue: range?.defaultValue ?? EMPTY_RANGE,
    onChange: range?.onChange,
    name: 'DatePicker.value',
  });

  const selectedSingle = isRange ? undefined : (singleState ?? undefined);
  const selectedRange = isRange ? (rangeState ?? EMPTY_RANGE) : EMPTY_RANGE;

  // ── Calendar bounds ─────────────────────────────────────────────────────────
  const currentYear = new Date().getFullYear();
  const startMonth = fromDate ?? new Date(fromYear ?? currentYear - 10, 0, 1);
  const endMonth = toDate ?? new Date(toYear ?? currentYear + 10, 11, 31);
  const initialMonth = isRange
    ? (selectedRange.from ?? selectedRange.to ?? range?.today ?? new Date())
    : (selectedSingle ?? new Date());
  const [month, setMonth] = useState<Date>(initialMonth);

  // ── Popover open/close ──────────────────────────────────────────────────────
  // What opening does: remember the trigger focus goes back to, anchor the panel
  // to it and show the month of the selection.
  const prepareOpen = (side: 'from' | 'to') => {
    openerRef.current = side === 'to' ? toRef.current : fromRef.current;
    setOpenerSide(side);
    setMonth(initialMonth);
  };
  // Whether this opening is set up, by a trigger click or below.
  const preparedRef = useRef(false);

  const toggle = (next: boolean, side: 'from' | 'to' = 'from') => {
    if (next) {
      prepareOpen(side);
      preparedRef.current = true;
    }
    setOpen(next);
  };

  // Opened without a trigger click (`open`, `defaultOpen`): set up as a click on
  // the start trigger would.
  useLayoutEffect(() => {
    if (!open) {
      preparedRef.current = false;
      return;
    }
    if (preparedRef.current) return;
    preparedRef.current = true;
    prepareOpen('from');
  });

  // ── Selection commit ────────────────────────────────────────────────────────
  const commitSingle = (date: Date | undefined) => {
    setSingle(date);
    if (date) setOpen(false);
  };

  const commitRange = (next: DateRange) => {
    setRange(next);
    if (next.from && next.to) setOpen(false);
  };

  // ── Presets (range mode) ────────────────────────────────────────────────────
  // Each preset with the range it makes today, whether that is the current range, and whether
  // the bounds rule it out. A preset counts from the start of the day, as a day picked in the
  // calendar is: `to: today` at the time the page was drawn would drop the rest of that day.
  const presetToday = startOfDay(range?.today ?? new Date());
  const presets = (range?.presets ?? []).map((preset) => {
    const made = resolvePreset(preset.range, presetToday);
    return {
      label: preset.label,
      made,
      current: sameRange(selectedRange, made),
      unavailable: outsideBounds(made, fromDate, toDate),
    };
  });
  const pickPreset = (made: DateRange) => {
    if (made.from) setMonth(made.from);
    commitRange(made);
  };

  // ── Footer (single mode) ────────────────────────────────────────────────────
  const handleToday = () => {
    const today = new Date();
    setMonth(today);
    commitSingle(today);
  };

  const singleFooter =
    calendarFooter ??
    (showTodayButton ? (
      <button
        type="button"
        onClick={handleToday}
        className="text-brand-600 hover:bg-brand-50 dark:text-brand-400 dark:hover:bg-brand-500/10 focus-visible:focus-indicator h-ctrl-28 inline-flex items-center rounded-md px-3 text-xs font-medium transition-colors"
      >
        {labels.today}
      </button>
    ) : undefined);

  // Range mode always exposes Clear + Done — closing without picking the
  // second bound shouldn't be a dead end.
  const rangeFooter = (
    <div className="flex items-center justify-between gap-2 pt-2">
      <button
        type="button"
        onClick={() => commitRange(EMPTY_RANGE)}
        className="focus-visible:focus-indicator h-ctrl-28 inline-flex items-center rounded-md px-3 text-xs font-medium text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-white/5 dark:hover:text-gray-200"
      >
        {labels.clear}
      </button>
      <button
        type="button"
        onClick={() => setOpen(false)}
        className="bg-brand-500 hover:bg-brand-600 focus-visible:focus-indicator h-ctrl-28 inline-flex items-center rounded-md px-3 text-xs font-medium text-white transition-colors"
      >
        {labels.done}
      </button>
    </div>
  );

  // `resetOnSelect`: the first click starts the range (`to` unset) and the calendar stays open, the
  // second finishes it and closes it; on a finished range a click starts another. Without it
  // react-day-picker answers the first click with a one-day range, which closed the calendar.
  const rangeCalendar = (
    <Calendar
      mode="range"
      locale={calendarLocale}
      weekStartsOn={weekStartsOn}
      resetOnSelect
      selected={selectedRange.from || selectedRange.to ? selectedRange : undefined}
      onSelect={(r) => commitRange({ from: r?.from, to: r?.to })}
      month={month}
      onMonthChange={setMonth}
      today={range?.today}
      captionLayout={captionLayout}
      startMonth={startMonth}
      endMonth={endMonth}
      disabled={
        fromDate || toDate
          ? [...(fromDate ? [{ before: fromDate }] : []), ...(toDate ? [{ after: toDate }] : [])]
          : undefined
      }
      footer={rangeFooter}
    />
  );

  // ── Trigger rendering ───────────────────────────────────────────────────────
  const triggerClass = clsx(
    'items-center gap-2 text-start',
    fieldClass({ size, invalid: !!error }),
    FIELD_PAD_X[size]
  );

  const renderTrigger = (
    id: string | undefined,
    side: 'from' | 'to',
    date: Date | undefined,
    placeholder: string
  ) => (
    <button
      ref={side === 'from' ? setFromTrigger : toRef}
      id={id}
      type="button"
      disabled={disabled}
      aria-haspopup="dialog"
      aria-expanded={open}
      aria-invalid={error ? true : undefined}
      aria-describedby={triggerDescribedBy}
      onClick={() => toggle(!open, side)}
      className={clsx(
        fullWidth
          ? // A range's two triggers share a flex row and grow in it; a single one has to ask.
            isRange
            ? 'flex flex-1'
            : 'flex w-full'
          : isRange
            ? 'inline-flex min-w-[180px]'
            : 'inline-flex min-w-[200px]',
        triggerClass
      )}
    >
      <CalendarIcon className={clsx('shrink-0 text-gray-400', FIELD_ICON_SIZE[size])} aria-hidden />
      <span
        className={clsx(
          'flex-1 truncate',
          date ? 'text-gray-900 dark:text-white' : 'text-gray-500 dark:text-gray-400'
        )}
      >
        <bdi>{date ? format(date) : placeholder}</bdi>
      </span>
    </button>
  );

  // ── Render ──────────────────────────────────────────────────────────────────
  return (
    <div className={clsx('block', className)}>
      {label && (
        <label
          htmlFor={fieldId}
          className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300"
        >
          {label}
          {required && <RequiredMark srText={` ${labels.required}`} />}
        </label>
      )}

      {isRange ? (
        // Two dates side by side don't fit a phone: the end date goes under the start date.
        <div
          className={clsx('flex flex-wrap items-center gap-2', !fullWidth && 'w-fit max-w-full')}
        >
          {renderTrigger(
            fieldId,
            'from',
            selectedRange.from,
            (props as RangeProps).fromPlaceholder ?? labels.fromPlaceholder
          )}
          <span className="text-xs font-medium text-gray-500 dark:text-gray-400">{labels.to}</span>
          {renderTrigger(
            undefined,
            'to',
            selectedRange.to,
            (props as RangeProps).toPlaceholder ?? labels.toPlaceholder
          )}
        </div>
      ) : (
        renderTrigger(
          fieldId,
          'from',
          selectedSingle,
          (props as SingleProps).placeholder ?? labels.placeholder
        )
      )}

      <FieldHelp help={help} description={description} />

      {/* Kept under the trigger that opened it while the page scrolls or resizes. A
          ref object per side, so switching sides re-measures. */}
      <FloatingPanel
        open={open}
        onClose={() => setOpen(false)}
        triggerRef={openerRef}
        anchorRef={openerSide === 'to' ? toRef : fromRef}
        placement={{ side: 'bottom', align: 'start', offset: 6 }}
        role="dialog"
        tabIndex={-1}
        aria-label={label ? labels.calendarOf(label) : labels.calendar}
        className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xl outline-none dark:border-gray-700 dark:bg-gray-900"
      >
        {isRange ? (
          presets.length > 0 ? (
            <div className="flex flex-col sm:flex-row">
              {rangeCalendar}
              {/* On a phone the calendar alone sets the width of the panel (`w-0 min-w-full`), and the
                  presets wrap under it: counted in, they stretched it and left it an empty side. */}
              <div
                role="group"
                aria-label={labels.presets}
                className="flex w-0 min-w-full flex-wrap gap-1 border-t border-gray-200 p-3 sm:w-44 sm:min-w-0 sm:flex-col sm:flex-nowrap sm:border-s sm:border-t-0 dark:border-gray-700"
              >
                {presets.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    disabled={preset.unavailable}
                    aria-current={preset.current || undefined}
                    onClick={() => pickPreset(preset.made)}
                    className={clsx(
                      'focus-visible:focus-indicator min-h-ctrl-32 inline-flex items-center rounded-md px-3 text-start text-sm font-medium transition-colors focus-visible:ring-inset disabled:cursor-not-allowed disabled:opacity-40 max-sm:wrap-anywhere sm:whitespace-nowrap',
                      preset.current
                        ? 'bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300'
                        : 'text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-white/5'
                    )}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            rangeCalendar
          )
        ) : (
          <Calendar
            mode="single"
            locale={calendarLocale}
            weekStartsOn={weekStartsOn}
            selected={selectedSingle}
            onSelect={commitSingle}
            month={month}
            onMonthChange={setMonth}
            captionLayout={captionLayout}
            startMonth={startMonth}
            endMonth={endMonth}
            disabled={
              fromDate || toDate
                ? [
                    ...(fromDate ? [{ before: fromDate }] : []),
                    ...(toDate ? [{ after: toDate }] : []),
                  ]
                : undefined
            }
            footer={singleFooter}
          />
        )}
      </FloatingPanel>
    </div>
  );
};
