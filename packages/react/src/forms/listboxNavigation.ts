import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';

/** What a text-filtered listbox needs of its options. */
export type ListboxItem = { label: string; disabled?: boolean };

/** The options whose label contains the typed query, case-insensitive; all of them for an empty one. */
export const filterByLabel = <T extends ListboxItem>(options: T[], query: string): T[] => {
  if (!query) return options;
  const q = query.toLowerCase();
  return options.filter((o) => o.label.toLowerCase().includes(q));
};

/** `filterByLabel`, memoized on the options and the query. */
export const useFilteredOptions = <T extends ListboxItem>(options: T[], query: string): T[] =>
  useMemo(() => filterByLabel(options, query), [options, query]);

/**
 * Keeps the active option of a listbox in view: on opening, when it changes, and when the typed
 * `query` changes what is listed, from the top again when no option is active. Give `listRef` to
 * the element whose children are the options, and have the options call `pointAt` on
 * `onMouseMove`: an option chosen that way is under the pointer already, so the list does not move.
 * Not on `onMouseEnter`, which also fires when the list scrolls under a mouse at rest and would take
 * the active option back from the arrows.
 */
export const useActiveOptionInView = ({
  open,
  activeIndex,
  setActiveIndex,
  query,
}: {
  open: boolean;
  activeIndex: number;
  setActiveIndex: (index: number) => void;
  query?: string;
}) => {
  // State, not a ref object: a floating panel mounts the list a render after `open`, once its
  // anchor is measured, and the effect has to run again then.
  const [list, listRef] = useState<HTMLElement | null>(null);
  const pointed = useRef(false);
  const lastQuery = useRef(query);
  useEffect(() => {
    const byPointer = pointed.current;
    const typed = lastQuery.current !== query;
    pointed.current = false;
    lastQuery.current = query;
    if (!open || !list || byPointer) return;
    if (activeIndex >= 0) list.children[activeIndex]?.scrollIntoView({ block: 'nearest' });
    else if (typed) list.scrollTo({ top: 0 });
  }, [open, list, activeIndex, query]);

  const pointAt = (index: number) => {
    // Nothing changes, so the effect would not run and the mark would outlive this move.
    if (index === activeIndex) return;
    pointed.current = true;
    setActiveIndex(index);
  };

  return { listRef, pointAt };
};

type ListboxNavigationOptions<T extends ListboxItem> = {
  /** The options as listed (already filtered). */
  items: T[];
  open: boolean;
  /** The text the options are filtered by. */
  query: string;
  /** Asked to open or close the list; the caller drops a request that changes nothing. */
  setOpen: (open: boolean) => void;
  /** Enter on the active option. */
  onPick: (item: T) => void;
  /**
   * The active option before any arrow key. Default `0`; `-1` for a list that suggests and must
   * not take an Enter meant for the typed text.
   */
  initialIndex?: number;
};

/**
 * The keyboard handling of a listbox driven from its text input (Combobox, MultiSelect, TagInput,
 * PhoneInput's search), focus staying in the input with `aria-activedescendant`: arrows move the
 * active option over the disabled ones and stay put at either end, ArrowDown also opens the list,
 * Enter picks the active option of an open list, Tab closes it. The caller adds the keys of its own
 * to `onKeyDown`'s result, and resets the active option with `setActiveIndex(0)` when the query
 * changes.
 * `listRef` and `pointAt` keep the active option in view (`useActiveOptionInView`).
 */
export const useListboxNavigation = <T extends ListboxItem>({
  items,
  open,
  query,
  setOpen,
  onPick,
  initialIndex = 0,
}: ListboxNavigationOptions<T>) => {
  const [activeIndex, setActiveIndex] = useState(initialIndex);
  const { listRef, pointAt } = useActiveOptionInView({ open, activeIndex, setActiveIndex, query });

  const moveActive = (step: 1 | -1) =>
    setActiveIndex((i) => {
      let next = i + step;
      while (items[next]?.disabled) next += step;
      return items[next] ? next : i;
    });

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setOpen(true);
      moveActive(1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      moveActive(-1);
    } else if (e.key === 'Enter') {
      if (open && items[activeIndex]) {
        e.preventDefault();
        onPick(items[activeIndex]);
      }
    } else if (e.key === 'Tab') {
      setOpen(false);
    }
  };

  return { activeIndex, setActiveIndex, onKeyDown, listRef, pointAt };
};
