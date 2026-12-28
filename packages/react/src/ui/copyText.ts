// The field of the fallback: in the viewport, so nothing scrolls to it, but never seen. 16px, under
// which iOS zooms on a field that takes the focus.
const FIELD_STYLE: Partial<CSSStyleDeclaration> = {
  position: 'fixed',
  insetBlockStart: '0',
  insetInlineStart: '0',
  width: '1px',
  height: '1px',
  padding: '0',
  border: '0',
  opacity: '0',
  pointerEvents: 'none',
  fontSize: '16px',
  whiteSpace: 'pre',
};

/**
 * Copies with `document.execCommand`, the only way over plain http: a field holding the text is
 * added next to `button`, selected, copied and removed, all before the browser draws a frame.
 */
function copyWithField(text: string, button: HTMLElement): boolean {
  const focused = document.activeElement;
  // The focus moved from a text field shows a ring, even after a mouse click: keep what was shown.
  const focusVisible = focused?.matches(':focus-visible') ?? false;
  const selection = document.getSelection();
  // Copies of the ranges: selecting the field empties the selection.
  const ranges = selection
    ? Array.from({ length: selection.rangeCount }, (_, i) => selection.getRangeAt(i).cloneRange())
    : [];

  const field = document.createElement('textarea');
  field.value = text;
  field.readOnly = true;
  field.tabIndex = -1;
  Object.assign(field.style, FIELD_STYLE);
  // Next to the button and not at the end of `<body>`: a popover closes when the focus leaves it, and
  // some modals (Radix) pull it back inside. The button may be gone if the clipboard took time to refuse.
  const host = (button.isConnected && button.parentElement) || document.body;
  host.append(field);
  try {
    field.focus({ preventScroll: true });
    // Something that keeps the focus elsewhere would have the page's own selection copied instead.
    if ((field.getRootNode() as Document | ShadowRoot).activeElement !== field) return false;
    field.select();
    return document.execCommand('copy');
  } finally {
    field.remove();
    if (selection && ranges.some((range) => !range.collapsed)) {
      selection.removeAllRanges();
      for (const range of ranges) selection.addRange(range);
    }
    if (focused instanceof HTMLElement && focused !== document.body) {
      focused.focus({ preventScroll: true, focusVisible });
    }
  }
}

/**
 * Copies `text`: with the clipboard, else with a field next to `button` when the browser has no
 * clipboard (plain http) or refuses it. Rejects when neither worked.
 */
export async function copyText(text: string, button: HTMLElement): Promise<void> {
  let refusal: unknown;
  // `undefined` over plain http, whatever the DOM types say.
  const clipboard = navigator.clipboard as typeof navigator.clipboard | undefined;
  if (clipboard) {
    try {
      await clipboard.writeText(text);
      return;
    } catch (error) {
      refusal = error;
    }
  }
  if (!copyWithField(text, button)) {
    throw new Error('The browser refused to copy the text', { cause: refusal });
  }
}
