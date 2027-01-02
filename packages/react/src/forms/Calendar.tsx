import { clsx } from 'clsx';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  createContext,
  use,
  useContext,
  type CSSProperties,
  type ReactNode,
  type RefCallback,
  useMemo,
} from 'react';
import {
  Day,
  DayButton,
  DayPicker,
  getDefaultClassNames,
  type DayButtonProps,
  type DayPickerProps,
  type DayProps,
  type RootProps,
} from 'react-day-picker';
import { useParentDirection } from '../hooks/direction';
import { definedLabels, LabelsContext, useLabels } from '../labels/labelsContext';
import { mergeRefs } from '../ui/mergeRefs';
import { dayButtonName, dayPickerLabels } from './calendarLabels';
import { CALENDAR_LABELS, type CalendarLabels } from './labels';

export type CalendarProps = DayPickerProps & {
  /**
   * The texts it writes (the names of the month buttons and dropdowns, of a day), over
   * `LabelsProvider`'s `calendar` and the English defaults. They reach react-day-picker as its
   * `labels`. The month and weekday names come from `locale`, not from here. react-day-picker's
   * own `labels` (`labelNext`, `labelDayButton`…) go in the same prop and win over these.
   */
  labels?: Partial<CalendarLabels>;
  /** Classes added to the root of the calendar, after its padding and text size. */
  className?: string;
};

// A day shows its number and is named by the full date of the calendar's locale.
// The number goes in front of that name when the date holds it only as part of a
// word ("1st"), so the visible text is in the name (WCAG 2.5.3). The cell of a
// calendar with no `mode` is named too, and holds the number as text; one with a
// `mode` holds a button, named by `NamedDayButton`.
const nameOfDay = (label: string | undefined, content: ReactNode) =>
  typeof content === 'string' || typeof content === 'number'
    ? dayButtonName(label, String(content))
    : label;

const NamedDayButton = ({ children, ...props }: DayButtonProps) => (
  <DayButton {...props} aria-label={nameOfDay(props['aria-label'], children)}>
    {children}
  </DayButton>
);

const NamedDay = ({ children, ...props }: DayProps) => (
  <Day {...props} aria-label={nameOfDay(props['aria-label'], children)}>
    {children}
  </Day>
);

// DayPicker takes its direction from a `dir` prop (the arrow keys, the side of the previous and
// next month chevrons), not from the page. Its root is where `Calendar` measures the direction it
// sits in, and it gives it back as that prop.
const DirectionRef = createContext<RefCallback<HTMLDivElement> | null>(null);

// While the month changes, the library keeps a copy of the month it leaves, marked `aria-hidden`,
// until its slide has played. A copy of a live month holds days a keyboard can still reach, so it
// is made inert the moment it appears; the library removes it when the slide is over.
const keepLeavingMonthInert: RefCallback<HTMLDivElement> = (root) => {
  if (!root) return;
  const observer = new MutationObserver(() => {
    for (const month of root.querySelectorAll('[data-animated-month][aria-hidden="true"]')) {
      month.setAttribute('inert', '');
    }
  });
  observer.observe(root, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['aria-hidden'],
  });
  return () => observer.disconnect();
};

const CalendarRoot = ({ rootRef, ...props }: RootProps) => {
  const directionRef = use(DirectionRef);
  const setRoot = useMemo(
    () => mergeRefs(rootRef, directionRef, keepLeavingMonthInert),
    [rootRef, directionRef]
  );
  return <div {...props} ref={setRoot} />;
};

/**
 * Thin Cosmos wrapper around react-day-picker's `<DayPicker>`. All DayPicker
 * props are accepted (see https://daypicker.dev). Cosmos applies its own
 * Tailwind class names on top of the defaults so the calendar matches the
 * rest of the design system.
 *
 * A day is named by the full date in the calendar's `locale`, prefixed with the
 * number it shows when the date writes it as an ordinal ("1, Thursday, October
 * 1st, 2026"), so a voice user can say "click 1". Pass your own `components.Day`
 * and `components.DayButton` to name the days yourself.
 *
 * The month slides when it changes, through react-day-picker's own `animate` option, over the
 * theme's base duration and in-out easing; the reduced setting stops it (the durations are 0).
 * Pass `animate={false}` to switch it off.
 *
 * react-day-picker's structural styles are not imported here (a CSS import in
 * the bundle breaks `require` in Node): load `@sckyzo/cosmos-react/calendar.css`
 * once in your app.
 */
export const Calendar = ({
  classNames,
  components,
  className,
  style,
  labels: ownLabels,
  ...rest
}: CalendarProps) => {
  const labels = useLabels('calendar', CALENDAR_LABELS, ownLabels);
  // What the app set, from its provider and this prop: react-day-picker keeps its own for the rest.
  const given = {
    ...definedLabels(useContext(LabelsContext).labels.calendar),
    ...definedLabels(ownLabels),
  };
  const def = getDefaultClassNames();
  const [direction, directionRef] = useParentDirection<HTMLDivElement>();
  const showLabel = (rest.captionLayout ?? 'label') === 'label';
  return (
    <DirectionRef value={directionRef}>
      <DayPicker
        // The month slides. Its duration and timing are variables of the library's own stylesheet,
        // which loads unlayered and would beat a utility class on the root: they are set inline, from
        // the theme's tokens, so the reduced setting (0 ms) and the real `prefers-reduced-motion`
        // reach it. The library plays the animation whatever the duration; at 0 it ends at once.
        animate
        style={
          {
            '--rdp-animation_duration': 'var(--cosmos-motion-base, 200ms)',
            '--rdp-animation_timing': 'var(--cosmos-ease-in-out, cubic-bezier(0.4, 0, 0.2, 1))',
            ...style,
          } as CSSProperties
        }
        // Left alone in left to right, so that markup is what it was.
        dir={direction === 'rtl' ? 'rtl' : undefined}
        classNames={{
          root: clsx(def.root, 'p-3 text-sm', className),
          months: clsx(def.months, 'gap-4'),
          month: clsx(
            def.month,
            'space-y-2',
            // Dropdown captions: the month that is leaving fades out over the one coming in, two
            // sets of dropdowns on top of each other for the length of the slide. Its caption goes
            // at once instead (the library marks the leaving month `aria-hidden`; its animation
            // still plays, the library waits for its end to clean up).
            !showLabel && '[&[aria-hidden=true]_[data-animated-caption]]:invisible'
          ),
          // Reserve horizontal padding so the absolute Nav prev/next chevrons sit
          // OUTSIDE of the caption content (dropdowns or label), never overlapping.
          month_caption: clsx(
            def.month_caption,
            'min-h-ctrl-36 flex items-center justify-center px-9'
          ),
          // The `label` layout (the default) shows the month and year here. A dropdown
          // layout shows them in its selects, so the raw label would double them: it
          // stays for screen readers only (`sr-only`).
          caption_label: showLabel
            ? 'text-sm font-medium text-gray-700 select-none dark:text-gray-200'
            : 'sr-only',
          // Nav stays absolutely positioned but vertically centered with the caption
          // (top-1.5 lines up with the caption baseline; pointer-events-none on wrapper
          //  keeps the inner space click-through, then re-enables on the buttons).
          nav: clsx(
            def.nav,
            'pointer-events-none absolute inset-x-0 top-1 flex items-center justify-between px-1'
          ),
          // At its first or last month react-day-picker sets `aria-disabled`, not
          // `disabled`: the dimming has to follow both.
          button_previous:
            'pointer-events-auto inline-flex h-ctrl-28 w-7 items-center justify-center rounded-md text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-700 focus-visible:focus-indicator disabled:opacity-30 aria-disabled:opacity-30 dark:text-gray-400 dark:hover:bg-white/5 dark:hover:text-gray-200',
          button_next:
            'pointer-events-auto inline-flex h-ctrl-28 w-7 items-center justify-center rounded-md text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-700 focus-visible:focus-indicator disabled:opacity-30 aria-disabled:opacity-30 dark:text-gray-400 dark:hover:bg-white/5 dark:hover:text-gray-200',
          // Caption dropdowns (when `captionLayout="dropdown"` etc.)
          // The `dropdown` key targets the actual `<select>` element. `appearance-none`
          // hides the browser-native chevron; we layer a Lucide ChevronDown via a
          // background-image SVG so the chevron matches the rest of the design system.
          dropdowns: 'flex items-center justify-center gap-1.5',
          dropdown_root: 'relative inline-flex items-center',
          dropdown: clsx(
            'py-row-4 cursor-pointer appearance-none rounded-md border border-gray-200 bg-white ps-2.5 pe-6 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50',
            'focus:field-focus',
            'dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700',
            // Custom chevron-down via inline SVG (gray-400: one neutral color for every theme).
            // `%20`: a space would cut the class in pieces, and Tailwind would drop it. `%27`: an
            // unquoted `url()` takes no raw quote.
            'bg-[url(data:image/svg+xml,%3Csvg%20xmlns=%27http://www.w3.org/2000/svg%27%20width=%2712%27%20height=%2712%27%20viewBox=%270%200%2024%2024%27%20fill=%27none%27%20stroke=%27%239ca3af%27%20stroke-width=%272.5%27%20stroke-linecap=%27round%27%20stroke-linejoin=%27round%27%3E%3Cpath%20d=%27m6%209%206%206%206-6%27/%3E%3C/svg%3E)] bg-[length:12px] bg-[position:right_6px_center] bg-no-repeat rtl:bg-[position:left_6px_center]'
          ),
          // The caption with its two lists is wider than the days: they sit in the middle under it.
          month_grid: clsx(def.month_grid, 'mx-auto'),
          months_dropdown: '',
          years_dropdown: '',
          weekdays: clsx(def.weekdays, ''),
          weekday:
            'h-ctrl-32 w-8 text-center text-2xs font-medium text-gray-500 dark:text-gray-400',
          week: clsx(def.week, ''),
          day: 'h-ctrl-32 w-8 p-0 text-center align-middle',
          day_button:
            'inline-flex h-ctrl-32 w-8 items-center justify-center rounded-md text-sm text-gray-700 transition-colors hover:bg-gray-100 focus-visible:ring-inset focus-visible:focus-indicator dark:text-gray-200 dark:hover:bg-white/5',
          today: 'font-semibold text-brand-600 dark:text-brand-400',
          selected:
            '[&_button]:bg-brand-500 [&_button]:text-white [&_button]:hover:bg-brand-600 dark:[&_button]:hover:bg-brand-400 [&_button:focus-visible]:-outline-offset-4 [&_button:focus-visible]:outline-white',
          outside: 'text-gray-300 dark:text-gray-600',
          disabled: 'opacity-30',
          range_start: '[&_button]:rounded-e-none',
          range_end: '[&_button]:rounded-s-none',
          // The days between the ends are `selected` too: `!` puts the tint and its
          // text over the solid fill, or white text landed on the light tint.
          range_middle:
            '[&_button]:bg-brand-500/15! [&_button]:text-brand-700! [&_button]:hover:bg-brand-500/25! [&_button]:rounded-none dark:[&_button]:text-brand-300! [&_button:focus-visible]:-outline-offset-2! [&_button:focus-visible]:outline-brand-500!',
          footer: 'pt-2 text-center text-xs text-gray-500 dark:text-gray-400',
          ...classNames,
        }}
        components={{
          Root: CalendarRoot,
          Day: NamedDay,
          DayButton: NamedDayButton,
          // The default navigation always asks for `left` on the previous month and `right` on the
          // next one, and leaves it to react-day-picker's own stylesheet to turn them around in
          // right to left. Cosmos draws its own icons, so it turns them. With `navLayout="around"`
          // the library already swaps the orientation itself.
          Chevron: ({ orientation }) => {
            const Icon = orientation === 'left' ? ChevronLeft : ChevronRight;
            return (
              <Icon
                className={clsx('h-4 w-4', rest.navLayout !== 'around' && 'rtl:-scale-x-100')}
              />
            );
          },
          ...components,
        }}
        labels={dayPickerLabels(labels, given, ownLabels)}
        {...rest}
      />
    </DirectionRef>
  );
};
