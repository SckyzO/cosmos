/** Whether the page runs on an Apple platform, where `mod` is Cmd and not Ctrl. */
export const isApplePlatform = (): boolean =>
  typeof navigator !== 'undefined' && /Mac|iPhone|iPad/i.test(navigator.platform);

/**
 * Whether `e` is the `hotkey` combination: names joined with `+`, the key
 * last (`mod+k`, `mod+shift+p`, `?`). `mod` is Cmd on macOS and Ctrl
 * elsewhere; `cmd` means `meta` and `option` means `alt`.
 *
 * The modifiers must match exactly: Ctrl, Meta and Alt are held when the
 * hotkey names them and only then, so `k` does not fire on Ctrl+K and
 * `mod+p` does not fire on Mod+Shift+P. Shift is held exactly when the
 * hotkey names it too, except for a key that is a single character other
 * than a letter (`?`, `/`, `1`): many layouts type those with Shift (AZERTY
 * types the digits that way), so Shift is ignored for them, named or not.
 * A layout whose Shift+1 gives `!` never matches `1`: the key is not `1`.
 */
export const matchesHotkey = (e: KeyboardEvent, hotkey: string): boolean => {
  const parts = hotkey.toLowerCase().split('+');
  const expectMod = parts.includes('mod');
  const expectShift = parts.includes('shift');
  const expectAlt = parts.includes('alt') || parts.includes('option');
  const key = parts[parts.length - 1];

  const isMac = isApplePlatform();
  const expectMeta = parts.includes('meta') || parts.includes('cmd') || (expectMod && isMac);
  const expectCtrl = parts.includes('ctrl') || (expectMod && !isMac);

  if (e.metaKey !== expectMeta || e.ctrlKey !== expectCtrl || e.altKey !== expectAlt) return false;
  const shiftIsFree = /^[^\p{L}]$/u.test(key);
  if (!shiftIsFree && e.shiftKey !== expectShift) return false;
  return e.key.toLowerCase() === key;
};

/** A form control or editable element: a key pressed there is text being typed. */
export const isTypingTarget = (target: EventTarget | null): boolean =>
  target instanceof HTMLElement &&
  (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));

const MOD_LABEL = {
  apple: { mod: '⌘', cmd: '⌘', meta: '⌘', ctrl: 'Ctrl', shift: '⇧', alt: '⌥', option: '⌥' },
  other: {
    mod: 'Ctrl',
    cmd: 'Meta',
    meta: 'Meta',
    ctrl: 'Ctrl',
    shift: 'Shift',
    alt: 'Alt',
    option: 'Alt',
  },
} as const;

/**
 * The keys of `hotkey` as they are written on the platform: `mod+k` is `⌘K` on Apple
 * platforms, run together, and `Ctrl K` elsewhere. For a hint next to the control the
 * hotkey opens, not for matching (`matchesHotkey`).
 */
export const hotkeyLabel = (hotkey: string, isMac: boolean): string => {
  const names = MOD_LABEL[isMac ? 'apple' : 'other'];
  const parts = hotkey.split('+').map((part, i, all) => {
    if (i === all.length - 1) return part.length === 1 ? part.toUpperCase() : part;
    return names[part.toLowerCase() as keyof typeof names] ?? part;
  });
  return parts.join(isMac ? '' : ' ');
};

const ARIA_MOD = {
  ctrl: 'Control',
  meta: 'Meta',
  cmd: 'Meta',
  shift: 'Shift',
  alt: 'Alt',
  option: 'Alt',
} as const;

/** `hotkey` as the value of `aria-keyshortcuts`: `mod+k` is `Meta+K` on Apple platforms, `Control+K` elsewhere. */
export const ariaKeyShortcuts = (hotkey: string, isMac: boolean): string =>
  hotkey
    .split('+')
    .map((part, i, all) => {
      if (i === all.length - 1) return part.length === 1 ? part.toUpperCase() : part;
      const name = part.toLowerCase();
      if (name === 'mod') return isMac ? 'Meta' : 'Control';
      return ARIA_MOD[name as keyof typeof ARIA_MOD] ?? part;
    })
    .join('+');

// Key names, not labels (spec §2, like "Esc" and "Tab"): they are what the key is printed with, so
// they stay in place and are not translated. `' '` is the `key` of the space bar, `space` its name.
const KEY_CAP: Record<string, string> = {
  mod: '⌘',
  cmd: '⌘',
  meta: '⌘',
  ctrl: 'Ctrl',
  shift: '⇧',
  alt: '⌥',
  option: '⌥',
  enter: '↵',
  escape: 'Esc',
  esc: 'Esc',
  arrowup: '↑',
  arrowdown: '↓',
  arrowleft: '←',
  arrowright: '→',
  backspace: '⌫',
  delete: '⌦',
  tab: 'Tab',
  space: '␣',
  ' ': '␣',
  pagedown: 'PgDn',
  pageup: 'PgUp',
  home: 'Home',
  end: 'End',
  insert: 'Ins',
};

const formatKey = (raw: string, isMac: boolean, alone: boolean): string => {
  const key = raw.toLowerCase();
  if (key === 'mod') return isMac ? '⌘' : 'Ctrl';
  if (KEY_CAP[key]) return KEY_CAP[key];
  // A lone letter keeps its case (`s` is not `S`); after a modifier it is a capital, as keyboards print it.
  return raw.length === 1 && !alone ? raw.toUpperCase() : raw;
};

/**
 * The texts of the key caps of one combination, in the order they are pressed: `mod+k` is
 * `['⌘', 'K']` on Apple platforms and `['Ctrl', 'K']` elsewhere. A lone letter keeps its case
 * (`s` is `['s']`), a letter after a modifier is a capital. For a help screen that draws one cap
 * per key (`HelpOverlay`), not for matching (`matchesHotkey`).
 */
export const formatCombo = (combo: string, isMac: boolean): string[] => {
  const parts = combo.split('+');
  return parts.map((part) => formatKey(part, isMac, parts.length === 1));
};

const NAVIGATION_KEYS = new Set([
  'arrowup',
  'arrowdown',
  'arrowleft',
  'arrowright',
  'home',
  'end',
  'pageup',
  'pagedown',
  ' ',
  'enter',
]);

/**
 * What a pressed key (`KeyboardEvent.key`) is for: a `character` is typed (a letter, a digit, a
 * sign), a `navigation` key moves in or presses a widget (the arrows, Home, End, PageUp, PageDown,
 * Space, Enter), `other` is anything else (Escape, a function key, a modifier). A widget that
 * types ahead keeps the first, a widget that moves with the keys keeps the second.
 */
export const keyKind = (key: string): 'character' | 'navigation' | 'other' => {
  if (NAVIGATION_KEYS.has(key.toLowerCase())) return 'navigation';
  return key.length === 1 ? 'character' : 'other';
};
