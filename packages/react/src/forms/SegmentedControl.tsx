import { clsx } from 'clsx';
import {
  useId,
  useRef,
  type ElementType,
  type ReactNode,
  type Ref,
  type RefCallback,
  type RefObject,
} from 'react';
import { useFieldA11y, type FieldA11yProps } from './fieldA11y';
import { onRadioGroupKeyDown, radioTabIndex } from './radioGroupA11y';
import { Select } from './Select';
import { useControllableState } from '../hooks/useControllableState';
import { useIndicator } from '../hooks/useIndicator';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { SlidingIndicator } from '../ui/SlidingIndicator';
import { Tooltip } from '../ui/Tooltip';

export type SegmentOption<T extends string> = {
  /** The text of the option, and its name. */
  label: string;
  /** What `value` and `onChange` hold for this option. Unique in the group. */
  value: T;
  /** Icon before the label, or in its place with `iconOnly`. */
  icon?: ElementType;
  /**
   * A count or short text in a small pill after the label. It is part of the radio's accessible
   * name ("Active 4"). Not shown on an option that shows its icon alone (`iconOnly` and an `icon`).
   */
  badge?: ReactNode;
  /**
   * What the option says in the `Select` of `narrow="select"`, which shows text alone: put there
   * what the badge or the icon tells, "Terrain (warning)". Default: the `label`.
   */
  narrowLabel?: string;
  /**
   * Offered but not available: drawn greyed out, `aria-disabled`, and never checked, by a click or
   * an arrow key. It stays focusable, so an arrow key lands on it and the keyboard reaches its
   * `disabledReason`; the next arrow moves on.
   */
  disabled?: boolean;
  /**
   * Why a `disabled` option is not available, short: shown in a tooltip on hover and keyboard focus
   * and read as the radio's description. Under `narrow="select"`, the select's option is disabled
   * and the reason is not shown.
   */
  disabledReason?: string;
};

export type SegmentedControlProps<T extends string> = FieldA11yProps & {
  /** The options, in the order shown. */
  options: SegmentOption<T>[];
  /** Selected value, when controlled. */
  value?: T;
  /** Initial value, when uncontrolled. None selected when omitted. */
  defaultValue?: T;
  /**
   * Called with the `value` of the option clicked, or reached with an arrow key. A click on the
   * selected one calls it again.
   */
  onChange?: (v: T) => void;
  /**
   * `segments` (default) is a bordered row of joined segments. `pills` is a
   * rounded track holding separate pills, the selected one filled with the
   * accent.
   */
  appearance?: 'segments' | 'pills';
  /** Height and text size: `md` (default) or the more compact `sm`. */
  size?: 'sm' | 'md';
  /**
   * Draws each option as its `icon` alone, in a square segment: a grid / list switch. The `label`
   * stays the radio's accessible name, and shows as a tooltip on hover and keyboard focus (a
   * visual one: it is not read again as the description). An option with no `icon` keeps its text
   * and its `badge`. Default `false`.
   */
  iconOnly?: boolean;
  /** Icon shown in a cell before the first option, for the whole group. */
  icon?: ElementType;
  /**
   * Stretch the group to fill its parent (`flex w-full`). Default `false`: the
   * group sizes to its options.
   */
  fullWidth?: boolean;
  /**
   * What the control is below `sm` (640px). `row` (default) keeps the row of options. `select`
   * puts a `Select` in its place, with the same options, value and `onChange`, for a row too wide
   * for a phone. The `Select` lists each option's `narrowLabel`, or its `label`, without its icon or
   * badge, the group's `icon` is not drawn, and it shows an empty field while no option is
   * selected. The switch is a CSS one (`max-sm:`), so a server render and the first frame agree.
   * `className` goes to both; `ref` follows the one that shows; `id` stays on the row, hidden below
   * `sm`.
   */
  narrow?: 'row' | 'select';
  /**
   * Classes added to the row of options, and to the box of the `Select` that `narrow="select"` puts
   * in its place.
   */
  className?: string;
  /**
   * Ref to the segment `<button>` that is the group's tab stop: the selected
   * one, or the first when none is. It follows the selection. With `narrow="select"`, the
   * `<select>` below `sm`, where the row is hidden: it follows the width too. Type its ref object
   * `HTMLButtonElement | HTMLSelectElement` then, and the parameter of a callback, which gets the
   * `<select>` too.
   */
  // Not a `Ref` of the two: the parameter of an inline callback would widen, and one written for
  // the row's button would no longer compile.
  ref?:
    RefObject<HTMLButtonElement | HTMLSelectElement | null> | RefCallback<HTMLButtonElement> | null;
};

// Tailwind's `sm`, as the `max-sm:hidden` and `sm:hidden` below read it.
const FROM_SM = '(min-width: 40rem)';

// What the first frame of a hydration goes by. The width decides no markup here, so it can be the
// real one: the app's own effects then find `ref` on the control that shows.
const startsFromSm = () => typeof window === 'undefined' || window.matchMedia(FROM_SM).matches;

export const SegmentedControl = <T extends string>({
  options,
  value: valueProp,
  defaultValue,
  onChange,
  appearance = 'segments',
  size = 'md',
  iconOnly = false,
  icon: GroupIcon,
  fullWidth = false,
  narrow = 'row',
  className,
  ref,
  ...a11y
}: SegmentedControlProps<T>) => {
  const fieldA11y = useFieldA11y(a11y);
  const reasonBase = useId();
  const [value, setValue] = useControllableState({
    value: valueProp,
    defaultValue,
    onChange,
    name: 'SegmentedControl.value',
  });
  // Which of the two controls the CSS shows, for `ref` alone: the markup is the same either way.
  const canNarrow = narrow === 'select';
  const fromSm = useMediaQuery(canNarrow ? FROM_SM : null, canNarrow && startsFromSm());
  const selectShown = canNarrow && !fromSm;
  const anyChecked = options.some((opt) => opt.value === value);
  const pills = appearance === 'pills';
  const sm = size === 'sm';
  // The accent fill of the selected option is one element that slides from option to option.
  const groupRef = useRef<HTMLDivElement>(null);
  const marker = useIndicator(groupRef, {
    active: '[role="radio"][aria-checked="true"]',
    options: '[role="radio"]',
  });
  // Until it is in place (server render, the first frame of a hydration) the option fills itself.
  const marked = marker.box !== null;
  const group = (
    <div
      ref={groupRef}
      role="radiogroup"
      {...fieldA11y}
      onKeyDown={onRadioGroupKeyDown}
      className={clsx(
        // `relative isolate`: the fill is placed against the group and sits behind the options.
        'relative isolate',
        fullWidth ? 'flex w-full' : 'inline-flex',
        narrow === 'select' && 'max-sm:hidden',
        'overflow-hidden rounded-lg border',
        pills
          ? clsx('items-center gap-1 border-[var(--color-border)]', sm ? 'h-ctrl-32' : 'h-ctrl-36')
          : 'border-gray-200 dark:border-gray-700',
        className
      )}
    >
      <SlidingIndicator
        marker={marker}
        axes="both"
        className={clsx('bg-brand-500', pills && 'rounded-md')}
      />
      {GroupIcon && (
        <span
          aria-hidden="true"
          className={clsx(
            'flex items-center self-stretch border-e bg-gray-50 dark:bg-gray-800/60',
            pills
              ? 'border-[var(--color-border)] px-2.5'
              : 'border-gray-200 px-3 dark:border-gray-700'
          )}
        >
          <GroupIcon
            className={clsx(
              'shrink-0 text-gray-400 dark:text-gray-500',
              pills || sm ? 'h-3.5 w-3.5' : 'h-4 w-4'
            )}
          />
        </span>
      )}
      {options.map((opt, i) => {
        const Icon = opt.icon;
        const isActive = opt.value === value;
        const tabIndex = radioTabIndex(isActive, i, anyChecked);
        // The segment shows its icon alone: its label is the name, and a tooltip.
        const glyph = iconOnly && Icon !== undefined;
        // The margin that sets the first and last pill in from the track's rounded ends.
        const edge = pills && clsx(i === 0 && 'ms-1.5', i === options.length - 1 && 'me-1.5');
        const off = opt.disabled === true;
        const reason = off && opt.disabledReason ? opt.disabledReason : undefined;
        const reasonId = reason === undefined ? undefined : `${reasonBase}-${i}-reason`;
        const segment = (
          <button
            key={opt.value}
            ref={tabIndex === 0 && !selectShown ? (ref as Ref<HTMLButtonElement>) : undefined}
            type="button"
            role="radio"
            aria-checked={isActive}
            aria-label={glyph ? opt.label : undefined}
            aria-disabled={off || undefined}
            aria-describedby={reasonId}
            tabIndex={tabIndex}
            // A disabled option takes focus, from a click or an arrow key, and is never checked.
            onClick={off ? undefined : () => setValue(opt.value)}
            className={clsx(
              'flex items-center font-medium transition-colors focus-visible:ring-inset',
              off && 'cursor-not-allowed opacity-50',
              glyph ? 'justify-center' : 'gap-1.5',
              pills
                ? clsx(
                    'rounded-md text-xs',
                    !glyph && edge,
                    glyph ? (sm ? 'h-6 w-6' : 'h-7 w-7') : sm ? 'h-6 px-2.5' : 'h-7 px-3'
                  )
                : clsx(
                    glyph
                      ? sm
                        ? 'h-ctrl-32 w-ctrl-32'
                        : 'h-ctrl-36 w-ctrl-36'
                      : sm
                        ? 'py-row-6 px-2.5 text-xs'
                        : 'py-row-8 px-3 text-sm',
                    i > 0 && 'border-s border-gray-200 dark:border-gray-700'
                  ),
              isActive
                ? clsx(
                    'focus-visible:focus-indicator-on-accent text-white',
                    !marked && 'bg-brand-500'
                  )
                : clsx(
                    'focus-visible:focus-indicator',
                    pills
                      ? clsx(
                          'text-[var(--color-text-muted)]',
                          !off && 'hover:bg-gray-100 dark:hover:bg-white/5'
                        )
                      : clsx(
                          'text-gray-500 dark:text-gray-400',
                          !off && 'hover:bg-gray-50 dark:hover:bg-white/5'
                        )
                  )
            )}
          >
            {Icon && <Icon className={sm ? 'h-3.5 w-3.5' : 'h-4 w-4'} />}
            {!glyph && opt.label}
            {!glyph && opt.badge !== undefined && (
              <span
                className={clsx(
                  'text-3xs rounded-full px-1.5 py-0.5 font-bold',
                  // The active segment is filled with the accent: a darker veil keeps white text
                  // above 4.5:1, which a lighter one does not.
                  isActive
                    ? 'bg-black/20 text-white'
                    : 'bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-200'
                )}
              >
                {opt.badge}
              </span>
            )}
            {/* The reason the radio reads as its description; the tooltip shows it. */}
            {reasonId && (
              <span id={reasonId} hidden>
                {reason}
              </span>
            )}
          </button>
        );
        if (!glyph && reason === undefined) return segment;
        return (
          <span key={opt.value} className={clsx('flex', glyph && edge)}>
            {/* The tooltip points `aria-describedby` at itself on the element it wraps. On the radio
                that would read the label, or the reason, a second time, as its description: it goes
                on a wrapper that draws nothing, and the tooltip stays what a sighted pointer or
                keyboard user gets. */}
            <Tooltip
              title={glyph && reason !== undefined ? opt.label : undefined}
              content={reason ?? opt.label}
            >
              <span className="contents">{segment}</span>
            </Tooltip>
          </span>
        );
      })}
    </div>
  );
  if (narrow === 'row') return group;
  return (
    <>
      {group}
      <div className={clsx('sm:hidden', className)}>
        <Select
          ref={selectShown ? (ref as Ref<HTMLSelectElement>) : undefined}
          // While nothing is picked the field shows an empty option, as the row shows no fill.
          options={[
            ...(anyChecked ? [] : [{ value: '', label: '', disabled: true }]),
            ...options.map((opt) => ({
              value: opt.value,
              label: opt.narrowLabel ?? opt.label,
              disabled: opt.disabled,
            })),
          ]}
          value={anyChecked ? value : ''}
          onChange={(event) => setValue(event.target.value as T)}
          size={size}
          fullWidth={fullWidth}
          aria-label={fieldA11y['aria-label']}
          aria-labelledby={fieldA11y['aria-labelledby']}
          aria-describedby={fieldA11y['aria-describedby']}
        />
      </div>
    </>
  );
};
