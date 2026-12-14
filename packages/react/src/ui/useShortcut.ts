import { useEffect, useInsertionEffect, useRef, type RefObject } from 'react';
import { isTypingTarget, keyKind, matchesHotkey } from './hotkey';
import { openOverlayLayers, useParentOverlayLayer } from './overlayA11y';
import { isLayerClosed, modalAbove, type OverlayLayer } from './overlayStack';
import { stepSequence, type SequenceState } from './shortcutSequence';

export type UseShortcutOptions = {
  /**
   * Off while `false`: the app's switch for its single-key shortcuts (WCAG 2.1.4). Default
   * `true`.
   */
  enabled?: boolean;
  /** Runs on the repeats of a held key too. Default `false`: a held `s` does not run twice. */
  repeat?: boolean;
};

type Registration = {
  keys: readonly string[];
  handler: (event: KeyboardEvent) => void;
  options: UseShortcutOptions;
  layer: OverlayLayer | null;
};

// Widgets that take the letters and digits for themselves (type-ahead), and those that move with
// the arrows, Home, End, PageUp, PageDown, Space and Enter as well.
const TYPE_AHEAD =
  '[role=listbox],[role=option],[role=menu],[role=menuitem],[role=menuitemcheckbox],[role=menuitemradio],[role=combobox],[role=grid],[role=tree],[role=treegrid]';
const MOVES_WITH_KEYS = `${TYPE_AHEAD},[role=tab],[role=tablist],[role=radio],[role=radiogroup],[role=slider],[role=switch],[role=spinbutton],[role=toolbar]`;
// A text box that is not a form control or contenteditable (a code editor, a rich text surface).
const TEXT_BOX = '[role=textbox],[role=searchbox]';
// What Enter and Space press: a shortcut on them would take the press from the control. A
// checkbox that is not an `input` is pressed by Space only.
const PRESSED_BY_ENTER_OR_SPACE = 'button,a[href],summary,[role=button],[role=link]';
const PRESSED_BY_SPACE = '[role=checkbox]';

// Keys that are no key of a shortcut on their own: pressed between the keys of a sequence, they
// leave it alone. `Process` is what an input method reports for a key it took.
const MODIFIER_KEYS = new Set([
  'Shift',
  'Control',
  'Alt',
  'Meta',
  'AltGraph',
  'CapsLock',
  'NumLock',
  'Fn',
  'OS',
  'Dead',
  'Process',
]);

// What each hook registered: its latest keys, handler and options, through a ref.
const registry = new Set<RefObject<Registration>>();
// The sequence under way, shared by every hook of the page.
let sequence: SequenceState = null;

const isInside = (target: EventTarget | null, selector: string) =>
  target instanceof Element && target.closest(selector) !== null;

/**
 * Whether the key is someone else's: a field, or a widget that uses it. Read on the element the
 * key was pressed in, which a shadow root hides from `event.target` (it shows its host).
 */
const isGuarded = (e: KeyboardEvent): boolean => {
  const target = e.composedPath()[0] ?? e.target;
  const withModifier = e.ctrlKey || e.metaKey || e.altKey;
  if (!withModifier && (isTypingTarget(target) || isInside(target, TEXT_BOX))) return true;
  const kind = keyKind(e.key);
  if (kind === 'character') return isInside(target, TYPE_AHEAD);
  if (kind === 'navigation') {
    if (isInside(target, MOVES_WITH_KEYS)) return true;
    if (withModifier) return false;
    if (e.key === 'Enter') return isInside(target, PRESSED_BY_ENTER_OR_SPACE);
    return e.key === ' ' && isInside(target, `${PRESSED_BY_ENTER_OR_SPACE},${PRESSED_BY_SPACE}`);
  }
  return false;
};

const sameKeys = (a: readonly string[], b: readonly string[]) =>
  a.length === b.length && a.every((key, i) => key === b[i]);

const onKeyDown = (e: KeyboardEvent) => {
  if (e.defaultPrevented || MODIFIER_KEYS.has(e.key)) return;
  // The input method is composing text: its keys are not shortcuts (229 is the legacy code Chromium
  // and Safari give them).
  if (e.isComposing || e.keyCode === 229) return;
  // Escape closes the open overlay (`useOverlayLayer`), whose listener runs after this one when it
  // opened later: a page shortcut that prevented the default would take the key from it.
  if (e.key === 'Escape' && openOverlayLayers().length > 0) return;
  if (isGuarded(e)) {
    sequence = null;
    return;
  }

  const layers = openOverlayLayers();
  const active = [...registry]
    .map((ref) => ref.current)
    .filter(
      (r) =>
        r.keys.length > 0 &&
        r.options.enabled !== false &&
        !modalAbove(layers, r.layer) &&
        !isLayerClosed(layers, r.layer)
    );

  // A held key never goes on with a sequence, and a window open on it keeps the key out of the
  // single-key shortcuts.
  const step = e.repeat
    ? { state: sequence, completed: null, consumed: sequence !== null }
    : stepSequence(
        sequence,
        (combo) => matchesHotkey(e, combo),
        e.timeStamp,
        active.filter((r) => r.keys.length > 1).map((r) => r.keys)
      );
  sequence = step.state;

  const run = (r: Registration) => {
    e.preventDefault();
    r.handler(e);
  };
  if (step.completed) {
    const { completed } = step;
    active.filter((r) => sameKeys(r.keys, completed)).forEach(run);
  } else if (!step.consumed) {
    active
      .filter((r) => r.keys.length === 1 && (!e.repeat || r.options.repeat))
      .filter((r) => matchesHotkey(e, r.keys[0]))
      .forEach(run);
  }
};

const register = (registration: RefObject<Registration>) => {
  if (registry.size === 0) document.addEventListener('keydown', onKeyDown);
  registry.add(registration);
  return () => {
    registry.delete(registration);
    if (registry.size === 0) {
      document.removeEventListener('keydown', onKeyDown);
      sequence = null;
    }
  };
};

/**
 * Runs `handler` when `keys` is pressed, unless the key is someone else's. `keys` is the syntax
 * of `HelpOverlay.Shortcut`: a combination (`'?'`, `'s'`, `'shift+s'`, `'mod+k'`, see
 * `matchesHotkey`), or a sequence, `['g', 'o']`: `g`, then `o` within 1.5 s.
 *
 * Keys are matched as `KeyboardEvent.key` names, so write `'escape'` and `' '` (the space bar):
 * the help draws `'esc'` and `'space'` too, but they never match a key. A letter matches in
 * either case, and Shift must be named: `'s'` is not Shift+S, which is `'shift+s'`.
 *
 * Sequences. While one waits, its next key is the sequence's, whatever it is, and no single-key
 * shortcut runs on it. Its first key is not held back: if it is also a single shortcut, both
 * run. With two sequences that share their start (`['g', 'o']` and `['g', 'o', 'p']`), the
 * shorter completes first and ends the wait.
 *
 * The handler does not run:
 * - for an event whose default is prevented, or while an input method composes text;
 * - for Escape while an overlay is open: it closes the overlay, the top one only;
 * - for a key without Ctrl, Meta or Alt while the focus is in a field (`isTypingTarget`, a
 *   field inside a shadow root included) or a `textbox` or `searchbox`;
 * - for a letter or a digit in a widget that types ahead (listbox, menu, combobox, grid, tree);
 * - for an arrow, Home, End, PageUp, PageDown, Space or Enter in a widget that moves with them
 *   (those, and tabs, radios, slider, switch, spin button, toolbar);
 * - for Enter or Space on a button or a link, and Space on a checkbox, which they press;
 * - for the repeats of a held key unless `repeat`;
 * - while a modal overlay (a Modal, a Dialog, a Drawer with a backdrop) is open above the
 *   component that calls the hook; one registered inside that overlay still runs;
 * - while the overlay it is registered in is closed (a Drawer keeps its content mounted, a
 *   Dialog until its exit has played);
 * - while `enabled` is `false`.
 *
 * When it runs, it prevents the default, so `/` does not type itself into the field it focuses.
 * Pass `keys` and `handler` as they come: the latest of both is the one called.
 */
export function useShortcut(
  keys: string | readonly string[],
  handler: (event: KeyboardEvent) => void,
  options: UseShortcutOptions = {}
): void {
  const layer = useParentOverlayLayer();
  const latest = useRef<Registration>({ keys: [], handler, options, layer });

  // Before the listener can run again, so an event never reaches last render's handler.
  useInsertionEffect(() => {
    latest.current = {
      keys: typeof keys === 'string' ? [keys] : keys,
      handler,
      options,
      layer,
    };
  });

  useEffect(() => register(latest), []);
}
