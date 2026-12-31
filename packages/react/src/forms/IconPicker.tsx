import { clsx } from 'clsx';
import { CircleDashed } from 'lucide-react';
import {
  createElement,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ComponentType,
  type KeyboardEvent,
  type Ref,
} from 'react';
import { useControllableState } from '../hooks/useControllableState';
import { useLabels } from '../labels/labelsContext';
import { Button } from '../ui/Button';
import { FloatingPanel } from '../ui/FloatingPanel';
import { iconButtonClass } from '../ui/IconButton';
import { mergeRefs } from '../ui/mergeRefs';
import { useFieldA11y, type FieldA11yProps } from './fieldA11y';
import {
  ICON_GRID_COLUMNS,
  filterIconNames,
  iconSearchList,
  mergeIconNames,
  type IconSearchEntry,
  moveInIconGrid,
} from './iconPickerModel';
import { ICON_PICKER_LABELS, type IconPickerLabels } from './labels';
import { SearchInput } from './SearchInput';

/** Icons by name: the name is what the picker stores, the component what it draws. */
export type IconMap = Record<string, ComponentType<{ className?: string }>>;

export type IconPickerProps = FieldA11yProps & {
  /** The picked icon's name, as keyed in the maps, when controlled. `''` for none. */
  value?: string;
  /** The icon picked at first, when uncontrolled. Default none (`''`). */
  defaultValue?: string;
  /** Called with the name of the icon picked. */
  onChange?: (name: string) => void;
  /** Whether the panel is open, when controlled. */
  open?: boolean;
  /** Whether the panel is open at first, when uncontrolled. */
  defaultOpen?: boolean;
  /** Called with the open state to move to. */
  onOpenChange?: (open: boolean) => void;
  /** The short list, 20 to 50 icons, in the order shown. */
  icons: IconMap;
  /**
   * The rest, loaded on demand: once, from the "All icons" button at the end of the grid, or on
   * mount when the value is in no icon of the short list. The app's function caches its own
   * import.
   */
  loadMore?: () => Promise<IconMap>;
  /** The texts it writes, over `LabelsProvider`'s `iconPicker` and the English defaults. */
  labels?: Partial<IconPickerLabels>;
  /** Dims the trigger: the panel can't be opened. */
  disabled?: boolean;
  /** Classes added to the trigger button, not to the panel. */
  className?: string;
  /** Ref to the trigger button. */
  ref?: Ref<HTMLButtonElement>;
};

type Load = { status: 'idle' | 'loading' | 'error' } | { status: 'loaded'; icons: IconMap };

const PLACEMENT = { side: 'bottom', align: 'start', offset: 6 } as const;

const hasIcon = (map: IconMap | undefined, name: string) =>
  map !== undefined && Object.hasOwn(map, name);

const CELL =
  'focus-visible:focus-indicator grid aspect-square place-items-center rounded-lg transition-colors duration-(--cosmos-motion-fast) focus-visible:ring-inset';
const CELL_PICKED = 'bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400';
const CELL_IDLE =
  'text-gray-700 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-white/10 dark:hover:text-white';
const STATUS = 'm-0 text-xs text-gray-500 dark:text-gray-400';

/**
 * IconPicker — a field that picks one icon from a list the app gives: a sidebar link's icon, a
 * category's. The trigger is an icon button that shows the picked icon (a dashed circle for none,
 * or for a name in no list). It is named by the field (a FormRow's label, the app's `aria-label`,
 * else "Icon"), then by the picked icon's name: "Icon house".
 *
 * It opens a panel: a search field, focused, then a grid of the icons, each a button named by its
 * icon's name, the picked one pressed. The search ignores case and reads a space as a hyphen
 * ("arrow down" finds `arrow-down`). The grid draws at most 240 icons and says how many match past
 * that. With `loadMore`, an "All icons" button ends the grid: it loads the rest once and adds it
 * after the short list, keeping the search; a failed load offers a retry.
 *
 * The grid is one tab stop: the arrow keys move by a cell and by a row (left and right follow the
 * reading direction), Home and End go to the first and the last icon, Enter or Space picks it,
 * closes the panel and gives the focus back to the trigger. Down from the search field enters the
 * grid. Escape, a click outside or the focus leaving it closes the panel.
 */
export const IconPicker = ({
  value: valueProp,
  defaultValue = '',
  onChange,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  icons,
  loadMore,
  labels: ownLabels,
  disabled = false,
  className,
  ref,
  ...fieldProps
}: IconPickerProps) => {
  const labels = useLabels('iconPicker', ICON_PICKER_LABELS, ownLabels);
  const a11y = useFieldA11y(fieldProps);
  const baseId = useId();
  const triggerId = a11y.id ?? `${baseId}-trigger`;
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const setTrigger = useMemo(() => mergeRefs(triggerRef, ref), [ref]);

  const [value, setValue] = useControllableState({
    value: valueProp,
    defaultValue,
    onChange,
    name: 'IconPicker.value',
  });
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
    name: 'IconPicker.open',
  });

  // The rest of the icons: loaded once per picker. A failed load can be tried again.
  const [load, setLoad] = useState<Load>({ status: 'idle' });
  const loadStarted = useRef(false);
  const latestLoadMore = useRef(loadMore);
  useEffect(() => {
    latestLoadMore.current = loadMore;
  });
  const startLoad = useCallback(() => {
    const fetchRest = latestLoadMore.current;
    if (!fetchRest || loadStarted.current) return;
    loadStarted.current = true;
    setLoad({ status: 'loading' });
    Promise.resolve()
      .then(fetchRest)
      .then(
        (rest) => setLoad({ status: 'loaded', icons: rest }),
        () => {
          loadStarted.current = false;
          setLoad({ status: 'error' });
        }
      );
  }, []);

  const rest = load.status === 'loaded' ? load.icons : undefined;
  const known = hasIcon(icons, value) || hasIcon(rest, value);
  // A value from the rest, picked last time, shows its icon: the rest is loaded for it at once.
  const loadForValue = value !== '' && !known && loadMore !== undefined && load.status === 'idle';
  useEffect(() => {
    if (loadForValue) startLoad();
  }, [loadForValue, startLoad]);

  // Every name, ready to search: matched as typed once per list, not on each keystroke.
  const entries = useMemo(
    () => iconSearchList(mergeIconNames(Object.keys(icons), rest && Object.keys(rest))),
    [icons, rest]
  );
  const iconOf = (name: string) => (hasIcon(icons, name) ? icons[name] : rest?.[name]);
  const Picked = (known && iconOf(value)) || CircleDashed;

  // The field's name: a FormRow's label or the host's `aria-labelledby`, by id; else the host's
  // `aria-label` or `labels.label`. The trigger reads it, then the picked icon: by its own id when
  // it names itself, which gives its `aria-label`. The panel is a dialog named by the field alone.
  const labelledBy = a11y['aria-labelledby'];
  const ownName = labelledBy ? undefined : (a11y['aria-label'] ?? labels.label);
  const valueId = `${baseId}-value`;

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
        aria-labelledby={`${labelledBy ?? triggerId} ${valueId}`}
        aria-describedby={a11y['aria-describedby']}
        onClick={() => setOpen(!open)}
        className={clsx(
          iconButtonClass({ variant: 'outline' }),
          'disabled:cursor-not-allowed disabled:opacity-50',
          className
        )}
      >
        {/* Looked up by name, not declared here: `createElement` says so to the hooks lint. */}
        {createElement(Picked, { className: 'size-4' })}
        <span id={valueId} className="sr-only">
          {labels.value(value)}
        </span>
      </button>
      <FloatingPanel
        open={open}
        onClose={() => setOpen(false)}
        triggerRef={triggerRef}
        placement={PLACEMENT}
        // The search field, focused without scrolling the page; the panel's own focus then finds
        // it focused already.
        initialFocus={(panel) => {
          const search = panel.querySelector<HTMLElement>('input');
          search?.focus({ preventScroll: true });
          return search;
        }}
        role="dialog"
        tabIndex={-1}
        aria-label={ownName}
        aria-labelledby={labelledBy}
        className="grid w-80 max-w-[calc(100vw-2rem)] gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-panel)] p-3 shadow-xl outline-none"
      >
        <IconPanel
          entries={entries}
          iconOf={iconOf}
          value={value}
          labels={labels}
          load={loadMore ? load.status : undefined}
          onLoad={startLoad}
          onPick={(name) => {
            setValue(name);
            setOpen(false);
          }}
        />
      </FloatingPanel>
    </>
  );
};

type IconPanelProps = {
  entries: readonly IconSearchEntry[];
  iconOf: (name: string) => IconMap[string] | undefined;
  value: string;
  labels: IconPickerLabels;
  /** The state of the rest, or `undefined` without `loadMore`. */
  load: Load['status'] | undefined;
  onLoad: () => void;
  onPick: (name: string) => void;
};

// The content of the open panel: mounted on each opening, so the search starts empty.
const IconPanel = ({ entries, iconOf, value, labels, load, onLoad, onPick }: IconPanelProps) => {
  const [search, setSearch] = useState('');
  const [active, setActive] = useState<string | undefined>(undefined);
  const searchRef = useRef<HTMLInputElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const { shown, count } = useMemo(() => filterIconNames(entries, search), [entries, search]);

  // The grid's tab stop: the icon last moved to, else the picked one, else the first.
  const indexOf = (name: string | undefined) => (name === undefined ? -1 : shown.indexOf(name));
  const activeIndex = Math.max(indexOf(active) === -1 ? indexOf(value) : indexOf(active), 0);

  const focusCell = (index: number) =>
    gridRef.current?.querySelector<HTMLElement>(`[data-index="${index}"]`)?.focus();

  const onGridKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const from = Number((event.target as HTMLElement).dataset.index ?? activeIndex);
    const rtl = getComputedStyle(event.currentTarget).direction === 'rtl';
    const next = moveInIconGrid(from, event.key, {
      count: shown.length,
      columns: ICON_GRID_COLUMNS,
      rtl,
    });
    if (next === undefined) return;
    event.preventDefault();
    setActive(shown[next]);
    focusCell(next);
  };

  // A load started from the panel leaves the focus in the search field, where the search goes on
  // over the loaded icons; the button that started it goes away.
  const loadFromPanel = () => {
    searchRef.current?.focus({ preventScroll: true });
    onLoad();
  };

  const status =
    shown.length === 0
      ? labels.noResults
      : count > shown.length
        ? labels.moreMatches(count)
        : undefined;

  return (
    <>
      <div
        onKeyDown={(event) => {
          if (event.key !== 'ArrowDown' || shown.length === 0) return;
          event.preventDefault();
          focusCell(activeIndex);
        }}
      >
        <SearchInput
          ref={searchRef}
          size="sm"
          value={search}
          onChange={setSearch}
          aria-label={labels.search}
          placeholder={labels.search}
        />
      </div>
      {shown.length > 0 && (
        <div
          ref={gridRef}
          onKeyDown={onGridKeyDown}
          className="grid max-h-64 grid-cols-8 gap-1 overflow-y-auto"
        >
          {shown.map((name, index) => {
            const Icon = iconOf(name) ?? CircleDashed;
            const picked = name === value;
            return (
              <button
                key={name}
                type="button"
                data-index={index}
                tabIndex={index === activeIndex ? 0 : -1}
                aria-label={name}
                aria-pressed={picked}
                title={name}
                onFocus={() => setActive(name)}
                onClick={() => onPick(name)}
                className={clsx(CELL, picked ? CELL_PICKED : CELL_IDLE)}
              >
                <Icon className="size-5" />
              </button>
            );
          })}
        </div>
      )}
      {/* Always there, so a screen reader hears what comes in; out of the grid's flow when empty. */}
      <div role="status" className={clsx(STATUS, 'empty:absolute')}>
        {status !== undefined && <p className="m-0">{status}</p>}
        {load === 'loading' && <p className="m-0">{labels.loading}</p>}
        {load === 'error' && <p className="m-0">{labels.loadError}</p>}
      </div>
      {(load === 'idle' || load === 'error') && (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => loadFromPanel()}
          className="justify-self-start"
        >
          {load === 'error' ? labels.retry : labels.allIcons}
        </Button>
      )}
    </>
  );
};
