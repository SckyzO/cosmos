import { clsx } from 'clsx';
import { Lock } from 'lucide-react';
import { useEffect, useId, useMemo, useRef, useState, type Ref } from 'react';
import { useControllableState } from '../hooks/useControllableState';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { FIELD_PLAINTEXT } from '../forms/fieldRecipe';
import { SegmentedControl } from '../forms/SegmentedControl';
import { Textarea } from '../forms/Textarea';
import { useLabels } from '../labels/labelsContext';
import { Button } from '../ui/Button';
import { mergeRefs } from '../ui/mergeRefs';
import { flattenLines, submitTaken } from './commentComposerModel';
import { COMMENT_COMPOSER_LABELS, type CommentComposerLabels } from './labels';

// A device used with a finger first, whose on-screen keyboard has no Shift+Enter. Not a width: a
// narrow window on a computer still has the key.
const TOUCH_FIRST = '(pointer: coarse)';

/** One thing the composer can write: a reply to the customer, an internal note. */
export type CommentComposerMode = {
  /** What `onSubmit` and `onModeChange` receive. */
  value: string;
  /** The segment's text. */
  label: string;
  /**
   * A note only the team sees. Tints the field and the submit button the way
   * `variant="internal"` tints a comment, and says so in words, so it is not sent to a customer
   * by mistake. Default `false`.
   */
  internal?: boolean;
  /** Placeholder while this mode is selected. Default: `labels.placeholder`. */
  placeholder?: string;
  /** Submit button text while this mode is selected. Default: `labels.submit`. */
  submitLabel?: string;
};

export type CommentComposerProps = {
  /**
   * Called with the trimmed text when the user submits a non-empty comment, and with the selected
   * mode's `value` when the composer has `modes` (the text alone otherwise).
   *
   * What it returns says whether the comment was taken. Nothing (or anything but `false`): taken,
   * the field empties for the next one. `false`: refused, the text stays to be fixed and the focus
   * goes back to the field, unless the user has moved on to something outside the composer; say why
   * with `error`. A promise: the composer is sending until it settles (as with `submitting`), then
   * empties if it resolves, and keeps the text if it rejects or resolves to `false`. The rejection
   * is the answer: the composer does not report it.
   */
  onSubmit: (text: string, mode?: string) => void | boolean | PromiseLike<unknown>;
  /**
   * What the text can be (Reply, Internal note), as a segmented control above the field. Without
   * it the composer has no control and `onSubmit` gets the text alone.
   */
  modes?: CommentComposerMode[];
  /** The selected mode's `value`, when the host controls it. Only `undefined` means uncontrolled. */
  mode?: string;
  /** The mode selected first when uncontrolled. Default: the first of `modes`. */
  defaultMode?: string;
  /** Called with the new mode's `value`, in both modes. */
  onModeChange?: (mode: string) => void;
  /**
   * Shows a Cancel button and lets Escape cancel. Without it neither exists, which is right for
   * the composer at the bottom of a thread.
   */
  onCancel?: () => void;
  /** The text, when the host controls it. Only `undefined` means uncontrolled. */
  value?: string;
  /** The starting text when uncontrolled: the comment being edited. Default `''`. */
  defaultValue?: string;
  /** Called on every change with the new text, in both modes. */
  onChange?: (value: string) => void;
  /**
   * The comment is being sent: the submit button shows a spinner and does nothing, and the field
   * is read-only. The host clears `value` (or unmounts the composer) when it is done.
   */
  submitting?: boolean;
  /**
   * Message under the field, which is marked invalid: why the host refused the comment. The host
   * clears it, from `onChange` once the text changes for instance.
   */
  error?: string;
  /**
   * Most characters of the text, with a counter (`labels.count`, `12 / 1000`) next to the
   * buttons. Typing stops at the limit and a paste is cut there; a starting text over it is kept,
   * flagged, and cannot be sent until it is cut below.
   */
  maxLength?: number;
  /**
   * The comment is one line: Enter sends (Shift+Enter does nothing), a line break typed or pasted
   * becomes a space, and the text sent has none. The field starts on one row and grows as the
   * text wraps. Default `false`: Enter adds a line, Ctrl/Cmd+Enter sends.
   */
  singleLine?: boolean;
  /**
   * The keys of a chat field: Enter sends, Shift+Enter adds a line, and the text sent keeps its
   * lines. Ctrl/Cmd+Enter still sends. On a touch screen, whose keyboard has no Shift+Enter, Enter
   * adds a line and the button sends. `singleLine` wins over it. Default `false`: Enter adds a
   * line, Ctrl/Cmd+Enter sends.
   */
  submitOnEnter?: boolean;
  /** Accessible name of the field. Default `labels.field`, `Comment`. */
  label?: string;
  /** The texts it writes, over `LabelsProvider`'s `commentComposer` and the English defaults. */
  labels?: Partial<CommentComposerLabels>;
  /** Rows the field starts with before it grows. Default `2`, `1` with `singleLine`. */
  rows?: number;
  /** Rows the field grows to before it scrolls. Default `10`. */
  maxRows?: number;
  /** Put the focus in the field when the composer appears, the caret at the end. Default `false`. */
  autoFocus?: boolean;
  className?: string;
  /** Ref to the `<textarea>`. */
  ref?: Ref<HTMLTextAreaElement>;
};

/**
 * The field to write, reply to or edit a comment. Enter adds a line (a comment is not a chat
 * message), unless `singleLine` or `submitOnEnter`; the submit button, or Ctrl/Cmd+Enter, sends.
 * Built on `Textarea` with `autoResize`. Submit stays disabled while the text is empty, over
 * `maxLength` or being sent. `onSubmit` may refuse the comment, which keeps the text. `modes` adds
 * a segmented control to choose what is being written.
 */
export function CommentComposer({
  onSubmit,
  modes,
  mode: modeProp,
  defaultMode,
  onModeChange,
  onCancel,
  value,
  defaultValue = '',
  onChange,
  submitting = false,
  error,
  maxLength,
  singleLine = false,
  submitOnEnter = false,
  label,
  labels: ownLabels,
  rows = singleLine ? 1 : 2,
  maxRows = 10,
  autoFocus = false,
  className,
  ref,
}: CommentComposerProps) {
  const labels = useLabels('commentComposer', COMMENT_COMPOSER_LABELS, ownLabels);
  const [text, setText] = useControllableState<string>({
    value,
    defaultValue,
    onChange,
    name: 'CommentComposer.value',
  });
  const [mode, setMode] = useControllableState<string>({
    value: modeProp,
    defaultValue: defaultMode ?? modes?.[0]?.value ?? '',
    onChange: onModeChange,
    name: 'CommentComposer.mode',
  });
  const activeMode = modes?.find((m) => m.value === mode);
  const internal = activeMode?.internal === true;
  const root = useRef<HTMLDivElement | null>(null);
  const field = useRef<HTMLTextAreaElement | null>(null);
  const setField = useMemo(() => mergeRefs(field, ref), [ref]);
  const counterId = useId();
  // A promise `onSubmit` returned and that has not settled yet.
  const [pending, setPending] = useState(false);
  // Bumped when the host refuses a comment, to give the field the focus once `error` is rendered.
  const [refused, setRefused] = useState(0);
  const mounted = useRef(true);
  const touchFirst = useMediaQuery(submitOnEnter ? TOUCH_FIRST : null, false);
  const enterSends = singleLine || (submitOnEnter && !touchFirst);
  const busy = submitting || pending;
  const overLimit = maxLength !== undefined && text.length > maxLength;
  const canSubmit = !busy && !overLimit && text.trim() !== '';

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  useEffect(() => {
    if (refused === 0) return;
    // The answer may come late, when the user is already typing somewhere else: the focus comes
    // back only from the composer itself, or from what holds it (`body` once the disabled submit
    // button lost it, a dialog's panel), which is no control in use.
    const active = document.activeElement;
    const inUseElsewhere =
      active !== null && !root.current?.contains(active) && !active.contains(root.current);
    if (!inUseElsewhere) field.current?.focus();
  }, [refused]);

  useEffect(() => {
    if (!autoFocus) return;
    const el = field.current;
    el?.focus();
    el?.setSelectionRange(el.value.length, el.value.length);
    // Once, when the composer appears.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const settle = (taken: boolean) => {
    // Taken: ready for the next comment (a controlled host gets `onChange('')`). Refused: the text
    // stays, and the field takes the focus back to fix it, unless it is in use elsewhere.
    if (taken) setText('');
    else setRefused((n) => n + 1);
  };

  const submit = () => {
    if (!canSubmit) return;
    const sent = (singleLine ? flattenLines(text) : text).trim();
    const taken = submitTaken(modes ? onSubmit(sent, mode) : onSubmit(sent));
    if (typeof taken === 'boolean') {
      settle(taken);
      return;
    }
    setPending(true);
    void taken.then((ok) => {
      // Gone meanwhile (the host closed it): nothing left to clear or focus.
      if (!mounted.current) return;
      setPending(false);
      settle(ok);
    });
  };

  return (
    <div ref={root} className={clsx('flex flex-col', className)}>
      {modes && (
        <SegmentedControl
          size="sm"
          aria-label={labels.modeLabel}
          className="mb-2 max-w-full self-start"
          options={modes.map((m) => ({
            value: m.value,
            label: m.label,
            icon: m.internal ? Lock : undefined,
          }))}
          value={mode}
          onChange={setMode}
        />
      )}
      {/* The tint reaches the field from here: it sets its own white surface, and a class passed
          to it would only fight that one by order. */}
      <div
        className={clsx(
          internal &&
            '[&_textarea]:border-amber-200 [&_textarea]:bg-amber-50 dark:[&_textarea]:border-amber-500/30 dark:[&_textarea]:bg-amber-500/10'
        )}
      >
        <Textarea
          ref={setField}
          value={text}
          onChange={(e) => setText(singleLine ? flattenLines(e.target.value) : e.target.value)}
          aria-label={label ?? labels.field}
          aria-keyshortcuts={enterSends ? 'Enter' : 'Control+Enter Meta+Enter'}
          aria-busy={busy || undefined}
          aria-describedby={maxLength !== undefined ? counterId : undefined}
          placeholder={activeMode?.placeholder ?? labels.placeholder}
          rows={rows}
          maxRows={maxRows}
          maxLength={maxLength}
          // The composer draws its own counter, whose text is a label.
          showCount={false}
          error={error}
          autoResize
          readOnly={busy}
          onKeyDown={(e) => {
            // isComposing: the Enter that confirms an IME candidate must not submit. Safari sends
            // that Enter after the composition ends, with keyCode 229.
            if (e.nativeEvent.isComposing || e.keyCode === 229) return;
            if (e.key === 'Enter' && singleLine) {
              // One line: Enter sends, and Shift+Enter adds no line either.
              e.preventDefault();
              if (!e.shiftKey) submit();
            } else if (
              e.key === 'Enter' &&
              (e.ctrlKey || e.metaKey || (enterSends && !e.shiftKey))
            ) {
              e.preventDefault();
              submit();
            } else if (e.key === 'Escape' && onCancel) {
              // Prevented, so an overlay around the composer keeps its own Escape for later.
              e.preventDefault();
              onCancel();
            }
          }}
        />
        {/* Textarea shows `error` under the field without announcing it, and a refusal comes
            after a send, when the focus may already be in the field: said here as it appears. */}
        <span aria-live="polite" className="sr-only">
          {error}
        </span>
      </div>
      <div className="mt-2 flex flex-wrap items-center justify-end gap-2">
        {modes && (
          // Always on the page, so the words are announced when an internal mode is picked.
          <p
            role="status"
            className="text-2xs me-auto flex items-center gap-1 font-medium text-amber-700 dark:text-amber-400"
          >
            {internal && (
              <>
                <Lock aria-hidden className="h-3 w-3 shrink-0" />
                {labels.internalNotice}
              </>
            )}
          </p>
        )}
        {maxLength !== undefined && (
          // Read with the field (`aria-describedby`), not announced at each key. Its direction
          // comes from its own text: the default `12 / 1000`, which has no letter, reads left to
          // right on any page, and a translated text in the direction of its letters.
          <span
            id={counterId}
            className={clsx(
              'shrink-0 font-mono text-xs tabular-nums',
              FIELD_PLAINTEXT,
              overLimit ? 'text-red-700 dark:text-red-400' : 'text-gray-500 dark:text-gray-400'
            )}
          >
            {labels.count(text.length, maxLength)}
          </span>
        )}
        {onCancel && (
          <Button variant="ghost" size="sm" onClick={() => onCancel()}>
            {labels.cancel}
          </Button>
        )}
        <Button
          size="sm"
          intent={internal ? 'warning' : 'brand'}
          loading={busy}
          disabled={!canSubmit}
          onClick={submit}
        >
          {activeMode?.submitLabel ?? labels.submit}
        </Button>
      </div>
    </div>
  );
}
