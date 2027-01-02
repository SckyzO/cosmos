import { clsx } from 'clsx';
import {
  useId,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type ClipboardEvent,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { useLabels } from '../labels/labelsContext';
import { FloatingPanel } from '../ui/FloatingPanel';
import { mergeRefs } from '../ui/mergeRefs';
import { Tag } from '../ui/Tag';
import { useControllableState } from '../hooks/useControllableState';
import { FIELD_LISTBOX_HEIGHT, FIELD_LISTBOX_PANEL, type FieldSize } from './fieldRecipe';
import { TAG_INPUT_LABELS, type TagInputLabels } from './labels';
import { filterByLabel, useListboxNavigation } from './listboxNavigation';
import { RequiredMark } from './RequiredMark';
import {
  LiveRegion,
  TAG_SIZE,
  TagFieldDescription,
  focusInputOnBoxPress,
  tagFieldClass,
  tagInputClass,
  useAnnouncer,
} from './tagField';

export type TagInputProps = {
  /** The field's name, above it, and the only one its input takes. */
  label?: ReactNode;
  /** The tags, when controlled. */
  value?: string[];
  /** Initial tags, when uncontrolled. None when omitted. */
  defaultValue?: string[];
  /** Called with the whole list of tags after one is added or removed. */
  onChange?: (values: string[]) => void;
  /**
   * Called with the text being typed each time it changes, `''` when it becomes a tag or is
   * cleared. For an app that must know a text was typed and not entered, such as a form about to be
   * sent without it.
   */
  onInputChange?: (text: string) => void;
  /** Shown in the field while it holds no tag. None when omitted. */
  placeholder?: string;
  /** Texts offered in a list under the field while typing; the ones already added are left out. */
  suggestions?: string[];
  /**
   * Called with the trimmed text of a tag about to be added. Return `false` to reject it: the field
   * shows `invalidMessage`. A typed text stays in the input, and the message with it until the text
   * changes. A pasted list stops there and is not kept in the input, nor is a suggestion: the
   * message goes when the tags or the typed text change.
   */
  validate?: (text: string) => boolean;
  /** Shown when `validate` rejects a text. Default `labels.invalid`, `"<text>" is not a valid tag.` */
  invalidMessage?: string;
  /**
   * The keys that add the typed text as a tag: `KeyboardEvent.key` values, so `Enter`, `Tab`, or
   * a character such as `,`, `;` or a space. Default `['Enter', ',']`. A pasted text is split on
   * the characters among them (and on line breaks when `Enter` is one).
   */
  separators?: string[];
  /**
   * The most tags the field holds. No limit when omitted. The count shows at the end of the
   * helper line (`labels.count`, `3 / 5`), and `labels.limit` replaces it once the limit is reached.
   */
  maxTags?: number;
  /** Disable the field: the tags cannot be removed. */
  disabled?: boolean;
  /** Helper text under the field. Default `labels.helper`, which names the `separators` ("Press Enter or comma to add a tag."). */
  helperText?: string;
  /** The texts it writes, over `LabelsProvider`'s `tagInput` and the English defaults. */
  labels?: Partial<TagInputLabels>;
  /** Error message, shown in place of the helper text and of `invalidMessage`. */
  error?: string;
  /** Height and text size, aligned on Button's. Default `md`. */
  size?: FieldSize;
  /** Marks the field required: an asterisk after the label and `aria-required` on the input. */
  required?: boolean;
  className?: string;
  /** Ref to the `<input>`. */
  ref?: Ref<HTMLInputElement>;
  /** Open state of the suggestions, when controlled. */
  open?: boolean;
  /** Initial open state of the suggestions, when uncontrolled. Default `false`. */
  defaultOpen?: boolean;
  /** Called with the open state to move to. */
  onOpenChange?: (open: boolean) => void;
};

const NONE: string[] = [];
const DEFAULT_SEPARATORS = ['Enter', ','];

// A character inside a RegExp class.
const escapeClass = (c: string) => c.replace(/[\\\]^-]/g, '\\$&');

// The suggestions as listbox items, filtered by the typed text.
const suggestionItems = (suggestions: string[] | undefined, query: string) =>
  filterByLabel(
    (suggestions ?? []).map((label) => ({ label })),
    query
  );

const sameTag = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

// The same list by content: an app may pass a new array of the same tags at each render.
const sameTags = (a: string[], b: string[]) =>
  a.length === b.length && a.every((tag, i) => tag === b[i]);

/**
 * A text `validate` turned down that is not in the input, from a paste or a suggestion: its error is
 * about `tags`.
 */
type RefusedOutside = {
  text: string;
  /** The tags the error was shown with: once they change, it goes. */
  tags: string[];
  /** The paste also added tags, and they have not come back in `value` yet. */
  awaitsOwnTags: boolean;
};

/**
 * TagInput — free-text tags. Each tag is a removable `Tag` in the field, wrapping onto more lines
 * as they come, with a borderless input after them. Enter and comma (`separators`) turn the typed
 * text into a tag, a pasted list adds each of its items, a text already added is skipped, and
 * Backspace in an empty input removes the last tag. `suggestions` offer ready texts in a list,
 * `validate` rejects the others, and a live region announces every addition and removal.
 */
export const TagInput = ({
  label,
  value: valueProp,
  defaultValue = NONE,
  onChange,
  onInputChange,
  placeholder,
  suggestions,
  validate,
  invalidMessage,
  separators = DEFAULT_SEPARATORS,
  maxTags,
  disabled = false,
  helperText,
  labels: ownLabels,
  error,
  size = 'md',
  required,
  className,
  ref,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
}: TagInputProps) => {
  const labels = useLabels('tagInput', TAG_INPUT_LABELS, ownLabels);
  const id = useId();
  const listboxId = `${id}-listbox`;
  const descId = `${id}-desc`;
  const countId = `${id}-count`;
  const [values, setValues] = useControllableState({
    value: valueProp,
    defaultValue,
    onChange,
    name: 'TagInput.value',
  });
  const [open, setOpenState] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
    name: 'TagInput.open',
  });
  const setOpen = (next: boolean) => {
    if (next !== open && !(next && disabled)) setOpenState(next);
  };
  const [query, setQuery] = useState('');
  // The typed text `validate` turned down, for as long as it is in the input.
  const [refusedTyped, setRefusedTyped] = useState<string | null>(null);
  const [refusedOutside, setRefusedOutside] = useState<RefusedOutside | null>(null);
  if (refusedOutside && !sameTags(refusedOutside.tags, values)) {
    // The first change that makes the list longer is taken for the tags the paste added: the app may
    // write them its own way. Any other change makes the error moot.
    const ownTags = refusedOutside.awaitsOwnTags && values.length > refusedOutside.tags.length;
    setRefusedOutside(ownTags ? { ...refusedOutside, tags: values, awaitsOwnTags: false } : null);
  }
  const rejected = refusedOutside?.text ?? refusedTyped;
  const { message, announce } = useAnnouncer();
  const fieldRef = useRef<HTMLDivElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const setInput = useMemo(() => mergeRefs(inputRef, ref), [ref]);

  // The names of the separators, as the helper line says them: "Enter", "comma"…
  const keyName: Record<string, string> = {
    ',': labels.comma,
    ';': labels.semicolon,
    ' ': labels.space,
  };
  const helper =
    helperText ??
    (separators.length === 0 ? undefined : labels.helper(separators.map((s) => keyName[s] ?? s)));
  const errorText =
    error ?? (rejected !== null ? (invalidMessage ?? labels.invalid(rejected)) : undefined);
  const description = errorText ?? helper;

  const available = suggestions?.filter((s) => !values.some((v) => sameTag(v, s)));
  const matches = suggestionItems(available, query);

  /** Every change of the typed text goes through here. */
  const changeQuery = (text: string) => {
    if (text === query) return;
    setQuery(text);
    setRefusedTyped(null);
    setRefusedOutside(null);
    onInputChange?.(text);
  };

  /** Every change of the tags made here. The app may never pass it back: the error goes now. */
  const changeTags = (next: string[]) => {
    setValues(next);
    setRefusedOutside(null);
  };

  const refuseTyped = (text: string) => {
    setRefusedTyped(text);
    setRefusedOutside(null);
  };

  /**
   * Adds the texts as tags, in order: an empty one, one already there and one past `maxTags` are
   * skipped, and the first one `validate` turns down stops the run. Returns that one as `rejected`,
   * for the caller to show its error, and whether tags were `added`.
   */
  const add = (texts: string[]): { rejected?: string; added: boolean } => {
    const next = [...values];
    const notes: string[] = [];
    let turnedDown: string | undefined;
    for (const raw of texts) {
      const text = raw.trim();
      if (!text) continue;
      if (next.some((v) => sameTag(v, text))) {
        notes.push(labels.alreadyAdded(text));
      } else if (maxTags !== undefined && next.length >= maxTags) {
        notes.push(labels.maxReached(maxTags));
        break;
      } else if (validate && !validate(text)) {
        turnedDown = text;
        break;
      } else {
        next.push(text);
      }
    }
    const added = next.slice(values.length);
    if (added.length > 0) changeTags(next);
    if (turnedDown !== undefined) notes.push(invalidMessage ?? labels.invalid(turnedDown));
    const said = [...(added.length > 0 ? [labels.added(added, next.length)] : []), ...notes];
    if (said.length > 0) announce(said.join('. '));
    return { rejected: turnedDown, added: added.length > 0 };
  };

  const remove = (v: string) => {
    changeTags(values.filter((x) => x !== v));
    announce(labels.removed(v, values.length - 1));
    inputRef.current?.focus();
  };

  const commitTyped = () => {
    const { rejected: turnedDown } = add([query]);
    if (turnedDown === undefined) changeQuery('');
    else refuseTyped(turnedDown);
  };

  const pickSuggestion = (item: { label: string }) => {
    const { rejected: turnedDown } = add([item.label]);
    changeQuery('');
    if (turnedDown !== undefined) {
      setRefusedOutside({ text: turnedDown, tags: values, awaitsOwnTags: false });
    }
    setActiveIndex(-1);
  };

  const {
    activeIndex,
    setActiveIndex,
    onKeyDown: onListKeyDown,
    listRef,
    pointAt,
  } = useListboxNavigation({
    items: matches,
    open,
    query,
    setOpen,
    onPick: pickSuggestion,
    initialIndex: -1,
  });

  const splitChars = separators.filter((s) => s.length === 1);
  const splitText = (text: string) => {
    const breaks = separators.includes('Enter') ? [...splitChars, '\n', '\r'] : splitChars;
    return breaks.length === 0
      ? [text]
      : text.split(new RegExp(`[${breaks.map(escapeClass).join('')}]`));
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    // Enter that confirms an IME composition is not ours.
    if (e.nativeEvent.isComposing) return;
    if (suggestions) {
      onListKeyDown(e);
      if (e.defaultPrevented) return;
    }
    if (e.key === 'Backspace' && !query && values.length > 0) {
      remove(values[values.length - 1]!);
    } else if (separators.includes(e.key) && query.trim()) {
      e.preventDefault();
      commitTyped();
    } else if (e.key === ',' && separators.includes(',')) {
      // Nothing typed: the comma adds nothing and is not typed either.
      e.preventDefault();
    }
  };

  const onPaste = (e: ClipboardEvent<HTMLInputElement>) => {
    const text = e.clipboardData.getData('text');
    const parts = splitText(text);
    if (parts.length < 2) return;
    e.preventDefault();
    const { rejected: turnedDown, added } = add(parts);
    if (turnedDown !== undefined) {
      setRefusedOutside({ text: turnedDown, tags: values, awaitsOwnTags: added });
    }
  };

  // Keyboards that report no key (`Unidentified`) still type the separator: split what came in.
  const onType = (e: ChangeEvent<HTMLInputElement>) => {
    const text = e.target.value;
    setActiveIndex(-1);
    setOpen(true);
    const parts = splitText(text);
    if (parts.length > 1) {
      // A turned-down text stays in the input for the user to fix.
      const { rejected: turnedDown } = add(parts.slice(0, -1));
      changeQuery(turnedDown ?? parts[parts.length - 1]!);
      if (turnedDown !== undefined) refuseTyped(turnedDown);
    } else {
      changeQuery(text);
    }
  };

  const countText =
    maxTags !== undefined
      ? labels.tagCountOfMax(values.length, maxTags)
      : labels.tagCount(values.length);
  const listOpen = open && matches.length > 0;

  return (
    <div
      ref={wrapperRef}
      className={clsx('w-full', className)}
      onBlur={(e) => {
        if (!wrapperRef.current?.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      {label && (
        <label
          htmlFor={id}
          className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300"
        >
          {label}
          {required && <RequiredMark />}
        </label>
      )}
      <span id={countId} className="sr-only">
        {countText}
      </span>
      <div
        ref={fieldRef}
        onMouseDown={(e) => !disabled && focusInputOnBoxPress(e, inputRef.current)}
        className={tagFieldClass({ size, invalid: !!errorText, disabled })}
      >
        {values.map((v) => (
          <Tag
            key={v}
            size={TAG_SIZE[size]}
            inField
            disabled={disabled}
            onRemove={() => remove(v)}
            className="shrink-0"
          >
            {v}
          </Tag>
        ))}
        <input
          ref={setInput}
          id={id}
          type="text"
          role={suggestions ? 'combobox' : undefined}
          aria-expanded={suggestions ? listOpen : undefined}
          aria-controls={suggestions ? listboxId : undefined}
          aria-autocomplete={suggestions ? 'list' : undefined}
          aria-activedescendant={
            listOpen && matches[activeIndex] ? `${id}-opt-${activeIndex}` : undefined
          }
          aria-describedby={clsx(description && descId, countId)}
          aria-invalid={errorText ? true : undefined}
          aria-required={required || undefined}
          disabled={disabled}
          value={query}
          placeholder={values.length === 0 ? placeholder : undefined}
          onChange={onType}
          onFocus={() => suggestions && setOpen(true)}
          onKeyDown={onKeyDown}
          onPaste={onPaste}
          className={tagInputClass(size)}
        />
      </div>
      {suggestions && (
        <FloatingPanel
          open={listOpen}
          onClose={() => setOpen(false)}
          triggerRef={wrapperRef}
          anchorRef={fieldRef}
          placement={{
            side: 'bottom',
            align: 'start',
            offset: 4,
            matchWidth: true,
            keepClear: true,
          }}
          moveFocus={false}
        >
          <ul
            ref={listRef}
            id={listboxId}
            role="listbox"
            aria-label={labels.suggestions}
            className={clsx('w-full text-sm', FIELD_LISTBOX_HEIGHT, FIELD_LISTBOX_PANEL)}
          >
            {matches.map((item, i) => (
              <li
                id={`${id}-opt-${i}`}
                key={item.label}
                role="option"
                aria-selected={i === activeIndex}
                onMouseMove={() => pointAt(i)}
                onMouseDown={(e) => {
                  // mousedown fires before the input blurs: keep the focus where it is.
                  e.preventDefault();
                  pickSuggestion(item);
                }}
                className={clsx(
                  'py-row-8 cursor-pointer truncate px-3 text-gray-900 select-none dark:text-gray-100',
                  i === activeIndex && 'bg-gray-50 dark:bg-white/5'
                )}
              >
                {item.label}
              </li>
            ))}
          </ul>
        </FloatingPanel>
      )}
      {(description || maxTags !== undefined) && (
        <TagFieldDescription
          id={descId}
          error={!!errorText}
          end={
            maxTags === undefined
              ? undefined
              : values.length >= maxTags
                ? labels.limit
                : labels.count(values.length, maxTags)
          }
        >
          {description}
        </TagFieldDescription>
      )}
      <LiveRegion message={message} />
    </div>
  );
};
