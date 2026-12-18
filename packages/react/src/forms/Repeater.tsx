import { clsx } from 'clsx';
import { Plus, Trash2 } from 'lucide-react';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { useControllableState } from '../hooks/useControllableState';
import { useLabels } from '../labels/labelsContext';
import { Button } from '../ui/Button';
import { REPEATER_LABELS, type RepeaterLabels } from './labels';
import { focusAfterRemove } from './lineItems';
import { canAddRow, FIRST_FIELD, reconcileKeys } from './repeaterModel';

type FocusRequest = { to: { key: string; target: 'field' | 'remove' } | 'add' };

/** What the render function of a row gets, next to the row's item. */
export type RepeaterRow<T> = {
  /** Where the row is, from 0. */
  index: number;
  /** The row's name: `rowLabel`, or `Row 2`. Put it in the names of the row's fields. */
  label: string;
  /** Replaces the row's item, or updates it from the current one. */
  update: (next: T | ((current: T) => T)) => void;
  /** Removes the row, as its remove button does. */
  remove: () => void;
};

export type RepeaterProps<T> = {
  /** The rows, when controlled. An empty list is `[]`: only `undefined` means uncontrolled. */
  value?: T[];
  /** The rows to start from, when uncontrolled. Default none: the empty state. */
  defaultValue?: T[];
  /** Called with the rows after every change: an edit, a row added or removed. */
  onChange?: (items: T[]) => void;
  /** The item of a new row, called each time "Add" is clicked. */
  create: () => T;
  /** The fields of a row, for its item. The repeater adds the remove button after them. */
  children: (item: T, row: RepeaterRow<T>) => ReactNode;
  /** The name of a row (a link's name), said by its remove button and its group. Default `Row 2`. */
  rowLabel?: (item: T, index: number) => string;
  /** The most rows: "Add" is disabled once they are there. Default no limit. */
  max?: number;
  /** Disables "Add" and every remove button. The fields are the host's to disable. */
  disabled?: boolean;
  /** The texts it writes, over `LabelsProvider`'s `repeater` and the English defaults. */
  labels?: Partial<RepeaterLabels>;
  className?: string;
};

/**
 * Repeater — a list of rows of the host's fields, each with a remove button, and an "Add" button
 * under them: links of a menu, headers of a request, environment variables.
 *
 * The rows are controlled (`value`, `onChange`) or not (`defaultValue`), of any item type. "Add"
 * appends `create()` and moves the focus to the first field of the new row. A removed row hands
 * the focus to the remove button of the row that took its place, or of the new last row, or to
 * "Add" when none is left, so a keyboard user keeps their place. Both are said in a live region.
 *
 * The row's fields are the host's: name them with the row's `label` ("Name, Wiki") so two rows
 * don't read the same.
 *
 * @example
 * ```tsx
 * <Repeater
 *   value={links}
 *   onChange={setLinks}
 *   create={() => ({ name: '', url: 'https://' })}
 *   rowLabel={(link, i) => link.name || `Link ${i + 1}`}
 *   labels={{ add: 'Add a link', empty: 'No custom link' }}
 * >
 *   {(link, { label, update }) => (
 *     <div className="flex gap-2">
 *       <Input aria-label={`Name, ${label}`} value={link.name}
 *         onChange={(e) => update({ ...link, name: e.target.value })} />
 *       <Input aria-label={`URL, ${label}`} value={link.url}
 *         onChange={(e) => update({ ...link, url: e.target.value })} />
 *     </div>
 *   )}
 * </Repeater>
 * ```
 */
export const Repeater = <T,>({
  value: valueProp,
  defaultValue,
  onChange,
  create,
  children,
  rowLabel,
  max,
  disabled = false,
  labels: ownLabels,
  className,
}: RepeaterProps<T>) => {
  const labels = useLabels('repeater', REPEATER_LABELS, ownLabels);
  const baseId = useId();
  const [items, setItems] = useControllableState<T[]>({
    value: valueProp,
    defaultValue: () => defaultValue ?? [],
    onChange,
    name: 'Repeater.value',
  });

  // A key per row, which follows the rows the repeater adds and removes. Rows the host brings in
  // take one from their position.
  const [keyState, setKeyState] = useState({ keys: [] as string[], serial: 0 });
  const keys = reconcileKeys(keyState.keys, items.length, (index) => `${baseId}-at-${index}`);

  const nameOf = (item: T, index: number) => rowLabel?.(item, index) || labels.row(index + 1);

  // ── Focus and announcements ────────────────────────────────────────────────

  const [message, setMessage] = useState('');
  const rows = useRef(new Map<string, HTMLElement>());
  const addButton = useRef<HTMLButtonElement>(null);
  // Where the focus goes once the render that adds or removes a row has drawn it: a new object for
  // each add or remove, so the effect runs once for it.
  const [focusRequest, setFocusRequest] = useState<FocusRequest | null>(null);

  useEffect(() => {
    const request = focusRequest?.to;
    if (!request) return;
    if (request === 'add') {
      addButton.current?.focus();
      return;
    }
    const row = rows.current.get(request.key);
    const target =
      request.target === 'remove'
        ? row?.querySelector<HTMLElement>('[data-repeater-remove]')
        : (row?.querySelector<HTMLElement>(FIRST_FIELD) ??
          row?.querySelector<HTMLElement>('[data-repeater-remove]'));
    target?.focus();
  }, [focusRequest]);

  // ── Edits ──────────────────────────────────────────────────────────────────

  const canAdd = !disabled && canAddRow(items.length, max);

  const add = () => {
    if (!canAdd) return;
    const key = `${baseId}-new-${keyState.serial}`;
    setKeyState({ keys: [...keys, key], serial: keyState.serial + 1 });
    const item = create();
    setItems([...items, item]);
    setFocusRequest({ to: { key, target: 'field' } });
    setMessage(labels.added(nameOf(item, items.length)));
  };

  const remove = (index: number) => {
    if (disabled) return;
    const name = nameOf(items[index], index);
    const nextKeys = keys.filter((_, i) => i !== index);
    setKeyState({ keys: nextKeys, serial: keyState.serial });
    setItems(items.filter((_, i) => i !== index));
    const target = focusAfterRemove(index, items.length);
    setFocusRequest({
      to: target === 'add' ? 'add' : { key: nextKeys[target.line], target: 'remove' },
    });
    setMessage(labels.removed(name, items.length - 1));
  };

  const update = (index: number, next: T | ((current: T) => T)) =>
    setItems((current) =>
      current.map((item, i) =>
        i === index ? (typeof next === 'function' ? (next as (c: T) => T)(item) : next) : item
      )
    );

  const maxId = `${baseId}-max`;
  const atMax = max !== undefined && items.length >= max;

  return (
    <div className={clsx('w-full', className)}>
      <div role="status" className="sr-only">
        {message}
      </div>

      {items.length === 0 ? (
        <p className="text-sm text-[var(--color-text-secondary)]">{labels.empty}</p>
      ) : (
        <ul role="list" className="space-y-2">
          {items.map((item, index) => {
            const key = keys[index];
            const label = nameOf(item, index);
            return (
              <li
                key={key}
                ref={(element) => {
                  if (element) rows.current.set(key, element);
                  return () => {
                    rows.current.delete(key);
                  };
                }}
              >
                <div role="group" aria-label={label} className="flex items-start gap-2">
                  <div className="min-w-0 flex-1">
                    {children(item, {
                      index,
                      label,
                      update: (next) => update(index, next),
                      remove: () => remove(index),
                    })}
                  </div>
                  <Button
                    variant="ghost"
                    shape="square"
                    icon={Trash2}
                    aria-label={labels.remove(label)}
                    data-repeater-remove=""
                    disabled={disabled}
                    onClick={() => remove(index)}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-3">
        <Button
          ref={addButton}
          variant="secondary"
          size="sm"
          icon={Plus}
          disabled={!canAdd}
          aria-describedby={atMax ? maxId : undefined}
          onClick={add}
        >
          {labels.add}
        </Button>
        {atMax && (
          <span id={maxId} className="text-xs text-[var(--color-text-secondary)]">
            {labels.maxReached(max)}
          </span>
        )}
      </div>
    </div>
  );
};
