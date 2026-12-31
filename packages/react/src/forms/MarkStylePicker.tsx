import { clsx } from 'clsx';
import { ChevronDown } from 'lucide-react';
import { useEffect, useId, useMemo, useRef, type ReactNode, type Ref } from 'react';
import { isProductionBuild, useControllableState } from '../hooks/useControllableState';
import { useLabels } from '../labels/labelsContext';
import { PICKER_SELECTED_BORDER, SelectedMark } from '../settings/SelectedMark';
import type { NodeGridFill, NodeGridIntent, NodeGridMark } from '../status/nodeGridModel';
import { StateMark } from '../status/StateMark';
import { FloatingPanel } from '../ui/FloatingPanel';
import { mergeRefs } from '../ui/mergeRefs';
import { useFieldA11y, type FieldA11yProps } from './fieldA11y';
import { FIELD_ICON_SIZE, FIELD_PAD_X, fieldClass, type FieldSize } from './fieldRecipe';
import { MARK_STYLE_PICKER_LABELS, type MarkStylePickerLabels } from './labels';
import { onRadioGroupKeyDown, radioTabIndex } from './radioGroupA11y';

/** How a mark looks: the part of a `NodeGridState` that is not its id or its label. */
export type MarkStyle = {
  /**
   * The color. In a style read back without one it is `neutral`; a color the picker doesn't know is
   * kept and drawn gray.
   */
  intent: NodeGridIntent;
  /** How the shape is filled. One missing or unknown is read as `solid`. */
  fill: NodeGridFill;
  /** The shape of the mark. One missing or unknown is read as `square`. */
  shape: NodeGridMark;
};

export type MarkStylePickerProps = FieldA11yProps & {
  /** The style, when controlled. */
  value?: MarkStyle;
  /** Default `{ intent: 'neutral', fill: 'solid', shape: 'square' }`. */
  defaultValue?: MarkStyle;
  /** Called with the whole style each time one of its parts is picked. */
  onChange?: (style: MarkStyle) => void;
  /** Whether the panel is open, when controlled. */
  open?: boolean;
  /** Whether the panel is open at first, when uncontrolled. */
  defaultOpen?: boolean;
  /** Called with the open state to move to. */
  onOpenChange?: (open: boolean) => void;
  /**
   * The colors offered. The meaning colors always come first, on a line of their own, then the
   * category colors; each line keeps the order given here. Default: all ten.
   */
  intents?: readonly NodeGridIntent[];
  /** The fills offered, in this order. Default: all five. */
  fills?: readonly NodeGridFill[];
  /** The shapes offered, in this order. Default: all three. */
  shapes?: readonly NodeGridMark[];
  /** As every field. Default `md`. */
  size?: FieldSize;
  /** Dims the trigger: the panel can't be opened. */
  disabled?: boolean;
  /** The texts it writes, over `LabelsProvider`'s `markStylePicker` and the English defaults. */
  labels?: Partial<MarkStylePickerLabels>;
  /** Classes added to the trigger button, not to the panel. */
  className?: string;
  /** Ref to the trigger button. */
  ref?: Ref<HTMLButtonElement>;
};

const DEFAULT_STYLE: MarkStyle = { intent: 'neutral', fill: 'solid', shape: 'square' };

// Every color in the order the panel lists them, with its line: the meaning colors of `Intent`,
// then the category colors. A new intent fails the typecheck until it has a line.
const INTENT_LINE: Record<NodeGridIntent, 'status' | 'category'> = {
  success: 'status',
  warning: 'status',
  danger: 'status',
  info: 'status',
  neutral: 'status',
  teal: 'category',
  violet: 'category',
  orange: 'category',
  pink: 'category',
  indigo: 'category',
};

const ALL_INTENTS = Object.keys(INTENT_LINE) as NodeGridIntent[];
const ALL_FILLS: readonly NodeGridFill[] = ['solid', 'hatched', 'half', 'hollow', 'dashed'];
const ALL_SHAPES: readonly NodeGridMark[] = ['square', 'diamond', 'circle'];

const PLACEMENT = { side: 'bottom', align: 'start', offset: 6 } as const;

// One width at each size, whatever the words: a trigger that grew with them would move in its row
// (a FormRow puts the control at the end) and the panel under it would move between two picks.
// Room for the longest style in English and in French ("Sarcelle, pointillé, losange"); longer
// words are cut, and the trigger's name keeps them whole.
const TRIGGER_WIDTH: Record<FieldSize, string> = {
  sm: 'w-64',
  md: 'w-72',
  lg: 'w-80',
};

// An app stores its styles and reads them back (from JSON): a part can be missing, or be one of a
// later version. The picker reads such a style as NodeGrid draws such a state: a missing or
// unknown fill as solid, a shape as square, a missing color as gray. An unknown color stays in
// the value, written as its key and drawn gray.
const readStyle = (style: Partial<MarkStyle> | null | undefined): MarkStyle => ({
  intent: style?.intent ?? DEFAULT_STYLE.intent,
  fill: style?.fill !== undefined && ALL_FILLS.includes(style.fill) ? style.fill : 'solid',
  shape: style?.shape !== undefined && ALL_SHAPES.includes(style.shape) ? style.shape : 'square',
});

const isKnownIntent = (intent: string) => Object.hasOwn(INTENT_LINE, intent);

// The word of a part, or its key when the labels have none: an unknown color, or labels that
// leave a key out. The trigger then still says what the host passed.
const wordOf = (words: Readonly<Record<string, string>>, key: string) =>
  Object.hasOwn(words, key) ? words[key]! : key;

// What the warning says of a part of the stored value: missing, unknown, or left out of its list.
const partIssue = (part: string, raw: string | undefined, offered: readonly string[]) =>
  raw === undefined ? `no ${part}` : offered.includes(raw) ? undefined : `${part} "${raw}"`;

const HEADING = 'm-0 text-xs font-semibold text-gray-700 dark:text-gray-300';
const LINE_HEADING = 'm-0 text-2xs text-gray-500 dark:text-gray-400';

// The options of a group, at least 3.25rem wide: five to a line in the panel's 20rem, fewer on a
// narrower one, where they wrap. The colors, the fills and the shapes line up in the same columns.
const OPTIONS = 'grid grid-cols-[repeat(auto-fill,minmax(3.25rem,1fr))] gap-1.5';

// The selected frame of the settings pickers (OptionCard's): the brand border and tint, and the
// check badge. Here on the corner, over the border, so it never covers the mark of a small option.
const OPTION =
  'focus-visible:focus-indicator relative flex flex-col items-center justify-center gap-1 rounded-lg border-2 px-1 transition-colors duration-(--cosmos-motion-fast)';
const OPTION_CHECKED = clsx(PICKER_SELECTED_BORDER, 'bg-brand-50 dark:bg-brand-500/10');
const OPTION_IDLE =
  'border-gray-200 hover:border-gray-300 dark:border-gray-700 dark:hover:border-gray-600';
const CHECK_PLACE = 'absolute -top-1 -inset-e-1';

type OptionProps = {
  checked: boolean;
  tabIndex: number;
  onPick: () => void;
  /** The style its mark is drawn in, at the size of NodeGrid's marks. */
  look: MarkStyle;
  /** The visible name under the mark; without it, `name` names the option and shows on hover. */
  caption?: string;
  name?: string;
};

const Option = ({ checked, tabIndex, onPick, look, caption, name }: OptionProps) => (
  <button
    type="button"
    role="radio"
    aria-checked={checked}
    aria-label={name}
    title={name}
    tabIndex={tabIndex}
    onClick={() => onPick()}
    className={clsx(
      OPTION,
      caption === undefined ? 'h-ctrl-36' : 'py-1.5',
      checked ? OPTION_CHECKED : OPTION_IDLE
    )}
  >
    <StateMark state={look} size="xl" />
    {caption !== undefined && (
      <span
        className={clsx(
          'text-2xs leading-tight font-medium',
          checked ? 'text-brand-600 dark:text-brand-400' : 'text-gray-700 dark:text-gray-300'
        )}
      >
        {caption}
      </span>
    )}
    {checked && <SelectedMark className={CHECK_PLACE} />}
  </button>
);

const Part = ({ id, heading, children }: { id: string; heading: string; children: ReactNode }) => (
  <div className="grid gap-1.5">
    <p id={id} className={HEADING}>
      {heading}
    </p>
    {children}
  </div>
);

/**
 * MarkStylePicker — a field that shows how a NodeGrid mark looks (a color, a fill, a shape) and
 * opens a panel to change it. Made for an app's settings page, one picker per state of a map: a
 * picked style spreads into a state as it is, `{ id: 'mixed', label: 'Mixed', ...style }`.
 *
 * The trigger is drawn with the field recipe, so it lines up with the other fields of a FormRow.
 * It holds the mark as NodeGrid draws it and the style in words ("Teal, half, square"), so the
 * field reads without the color; its name is the field's label, then those words. The panel is a
 * dialog with three radio groups, each one tab stop with the arrow keys inside: the colors (the
 * meaning colors on a line, the category colors on the next), the fills drawn in the current color
 * and shape, the shapes drawn in the current color and fill. A pick sets the value at once and the
 * panel stays open; Escape, a click outside or the focus leaving it closes it.
 *
 * `intents`, `fills` and `shapes` restrict the options. A value outside them is still shown on
 * the trigger, no option of that part is checked, and development builds warn once.
 */
export const MarkStylePicker = ({
  value: valueProp,
  defaultValue = DEFAULT_STYLE,
  onChange,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  intents = ALL_INTENTS,
  fills = ALL_FILLS,
  shapes = ALL_SHAPES,
  size = 'md',
  disabled = false,
  labels: ownLabels,
  className,
  ref,
  ...fieldProps
}: MarkStylePickerProps) => {
  const labels = useLabels('markStylePicker', MARK_STYLE_PICKER_LABELS, ownLabels);
  const a11y = useFieldA11y(fieldProps);
  const baseId = useId();
  const triggerId = a11y.id ?? `${baseId}-trigger`;
  const wordsId = `${baseId}-words`;
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const setTrigger = useMemo(() => mergeRefs(triggerRef, ref), [ref]);
  const colorsRef = useRef<HTMLDivElement>(null);

  const [stored, setValue] = useControllableState({
    value: valueProp,
    defaultValue,
    onChange,
    name: 'MarkStylePicker.value',
  });
  // What the host passed may lack a part: `raw` is read for the warning, `value` for the rest.
  const raw = stored as Partial<MarkStyle> | null | undefined;
  const value = readStyle(raw);
  // The color the marks are drawn in: an unknown one is drawn gray.
  const drawnIntent = isKnownIntent(value.intent) ? value.intent : 'neutral';
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
    name: 'MarkStylePicker.open',
  });
  // A pick gives a whole style: the parts read as above, then the one picked.
  const pick = (part: Partial<MarkStyle>) =>
    setValue((current) => ({ ...readStyle(current), ...part }));

  // A value with a part missing, unknown or outside the lists is the host's bug: it is drawn as
  // above, no option of that part is checked when it is outside its list, and the picker says so
  // once.
  const warned = useRef(false);
  const [rawIntent, rawFill, rawShape] = [raw?.intent, raw?.fill, raw?.shape];
  useEffect(() => {
    if (isProductionBuild || warned.current) return;
    const issues = [
      partIssue('intent', rawIntent, intents),
      partIssue('fill', rawFill, fills),
      partIssue('shape', rawShape, shapes),
    ].filter(Boolean);
    if (issues.length === 0) return;
    warned.current = true;
    console.warn(
      `Cosmos: MarkStylePicker's value has ${issues.join(', ')}. A missing or unknown fill ` +
        'reads as solid and a shape as square, and an unknown color is drawn gray; a part that ' +
        '`intents`, `fills` or `shapes` leave out is shown on the trigger, and no option of it ' +
        'is checked.'
    );
  }, [rawIntent, rawFill, rawShape, intents, fills, shapes]);

  // The field's name: a FormRow's label or the host's `aria-labelledby`, by id; else the host's
  // `aria-label` or `labels.label`. The trigger reads it, then the words: by its own id when it
  // names itself, which gives its `aria-label`.
  const labelledBy = a11y['aria-labelledby'];
  const ownName = labelledBy ? undefined : (a11y['aria-label'] ?? labels.label);

  const statusLine = intents.filter((intent) => INTENT_LINE[intent] === 'status');
  const categoryLine = intents.filter((intent) => INTENT_LINE[intent] === 'category');
  // The arrow keys go through one line, then the other: `offset` is where a line starts in that
  // order, for the group's tab stop.
  const lines = [
    { key: 'status', heading: labels.statusColors, intents: statusLine, offset: 0 },
    {
      key: 'category',
      heading: labels.categoryColors,
      intents: categoryLine,
      offset: statusLine.length,
    },
  ].filter((line) => line.intents.length > 0);
  const anyColor = intents.includes(value.intent);
  const anyFill = fills.includes(value.fill);
  const anyShape = shapes.includes(value.shape);

  return (
    <>
      <button
        ref={setTrigger}
        id={triggerId}
        type="button"
        disabled={disabled}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={ownName}
        aria-labelledby={`${labelledBy ?? triggerId} ${wordsId}`}
        aria-describedby={a11y['aria-describedby']}
        onClick={() => setOpen(!open)}
        className={clsx(
          'inline-flex max-w-full items-center gap-2 text-start',
          TRIGGER_WIDTH[size],
          fieldClass({ size }),
          FIELD_PAD_X[size],
          className
        )}
      >
        <StateMark state={{ ...value, intent: drawnIntent }} size="xl" />
        <span id={wordsId} className="min-w-0 flex-1 truncate text-gray-900 dark:text-white">
          {labels.value(
            wordOf(labels.intents, value.intent),
            wordOf(labels.fills, value.fill),
            wordOf(labels.shapes, value.shape)
          )}
        </span>
        <ChevronDown
          aria-hidden="true"
          className={clsx(
            'shrink-0 text-gray-500 transition-transform duration-(--cosmos-motion-base) ease-(--cosmos-ease-in-out) dark:text-gray-400',
            FIELD_ICON_SIZE[size],
            open && 'rotate-180'
          )}
        />
      </button>
      <FloatingPanel
        open={open}
        onClose={() => setOpen(false)}
        triggerRef={triggerRef}
        placement={PLACEMENT}
        // The checked color, else the first: the color group's tab stop, focused without scrolling
        // the page. The panel's own focus then finds it focused already.
        initialFocus={() => {
          const radio = colorsRef.current?.querySelector<HTMLElement>('[tabindex="0"]');
          radio?.focus({ preventScroll: true });
          return radio;
        }}
        role="dialog"
        tabIndex={-1}
        aria-label={ownName}
        aria-labelledby={labelledBy}
        className="grid w-80 max-w-[calc(100vw-2rem)] gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-panel)] p-3 shadow-xl outline-none"
      >
        <Part id={`${baseId}-color`} heading={labels.color}>
          <div
            ref={colorsRef}
            role="radiogroup"
            aria-labelledby={`${baseId}-color`}
            onKeyDown={onRadioGroupKeyDown}
            className="grid gap-2"
          >
            {lines.map((line) => (
              <div
                key={line.key}
                role="group"
                aria-labelledby={`${baseId}-${line.key}`}
                className="grid gap-1"
              >
                <p id={`${baseId}-${line.key}`} className={LINE_HEADING}>
                  {line.heading}
                </p>
                <div className={OPTIONS}>
                  {line.intents.map((intent, index) => {
                    const checked = intent === value.intent;
                    return (
                      <Option
                        key={intent}
                        checked={checked}
                        tabIndex={radioTabIndex(checked, line.offset + index, anyColor)}
                        onPick={() => pick({ intent })}
                        look={{ intent, fill: 'solid', shape: 'square' }}
                        name={wordOf(labels.intents, intent)}
                      />
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </Part>
        <Part id={`${baseId}-fill`} heading={labels.fill}>
          <div
            role="radiogroup"
            aria-labelledby={`${baseId}-fill`}
            onKeyDown={onRadioGroupKeyDown}
            className={OPTIONS}
          >
            {fills.map((fill, index) => {
              const checked = fill === value.fill;
              return (
                <Option
                  key={fill}
                  checked={checked}
                  tabIndex={radioTabIndex(checked, index, anyFill)}
                  onPick={() => pick({ fill })}
                  look={{ ...value, intent: drawnIntent, fill }}
                  caption={wordOf(labels.fills, fill)}
                />
              );
            })}
          </div>
        </Part>
        <Part id={`${baseId}-shape`} heading={labels.shape}>
          <div
            role="radiogroup"
            aria-labelledby={`${baseId}-shape`}
            onKeyDown={onRadioGroupKeyDown}
            className={OPTIONS}
          >
            {shapes.map((shape, index) => {
              const checked = shape === value.shape;
              return (
                <Option
                  key={shape}
                  checked={checked}
                  tabIndex={radioTabIndex(checked, index, anyShape)}
                  onPick={() => pick({ shape })}
                  look={{ ...value, intent: drawnIntent, shape }}
                  caption={wordOf(labels.shapes, shape)}
                />
              );
            })}
          </div>
        </Part>
      </FloatingPanel>
    </>
  );
};
