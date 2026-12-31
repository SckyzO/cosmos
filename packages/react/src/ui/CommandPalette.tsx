import { Command, useCommandState } from 'cmdk';
import { clsx } from 'clsx';
import { Search, X } from 'lucide-react';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useInsertionEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type ElementType,
  type ReactNode,
  type ComponentPropsWithRef,
} from 'react';
import { createPortal } from 'react-dom';
import { useLabels } from '../labels/labelsContext';
import { BACKDROP_VARIANT_CLASS, type BackdropVariant } from './backdropStyle';
import { OVERLAY_ROOT_SELECTOR, type FocusRecord } from './focusReturn';
import { holdTopLayer } from '../hooks/useTopLayerHost';
import { isTypingTarget, matchesHotkey } from './hotkey';
import { COMMAND_PALETTE_LABELS, type CommandPaletteLabels } from './labels';
import { keepFocusRecord, noteFocusOpener, noteHeldBackFocus, returnFocusTo } from './overlayA11y';
import { SectionLabel } from './SectionLabel';

// ── Root (wraps cmdk's Command.Dialog) ───────────────────────────────────────

export type CommandPaletteProps = ComponentPropsWithoutRef<typeof Command.Dialog> & {
  /**
   * Optional global hotkey that toggles the palette open/closed when the
   * matching keyboard combination is pressed. Common values: `'mod+k'`
   * (Cmd on macOS, Ctrl elsewhere), `'mod+shift+p'`, `'/'`. Pass `null`
   * to skip registering a hotkey.
   */
  hotkey?: 'mod+k' | 'mod+/' | '/' | string | null;
  /**
   * The scrim behind the palette: `dim` (default) is the colour alone, `blur` blurs the page by
   * 8px under a light veil, `blur-dark` under a dark one. Same look as `Backdrop`'s `variant`.
   */
  backdrop?: BackdropVariant;
  /**
   * The texts it writes (the name of the dialog, the close button of the input), over
   * `LabelsProvider`'s `commandPalette` and the English defaults. `label`, cmdk's name for the
   * dialog, wins over `labels.dialog`.
   */
  labels?: Partial<CommandPaletteLabels>;
};

// What the root's `labels` prop gave, for the input.
const PaletteLabelsContext = createContext<Partial<CommandPaletteLabels> | undefined>(undefined);
// Whether cmdk filters and sorts the items: not with `shouldFilter={false}`, where the host orders them.
const PaletteSortsContext = createContext(true);

const CommandPaletteRoot = ({
  hotkey = 'mod+k',
  backdrop = 'dim',
  open,
  onOpenChange,
  className,
  overlayClassName,
  contentClassName,
  children,
  label,
  labels: ownLabels,
  ...rest
}: CommandPaletteProps) => {
  const labels = useLabels('commandPalette', COMMAND_PALETTE_LABELS, ownLabels);

  // The focus goes back to what had it when the palette opened. Radix's own close focus finds no
  // trigger (the palette is controlled) and does nothing. The opener is noted in a layout effect,
  // before Radix moves the focus in; the palette's element keeps it, for the dialog an item opens
  // to pass the focus on to the opener of the palette.
  const opened = useRef<FocusRecord | null>(null);
  const content = useRef<Element | null>(null);
  useLayoutEffect(() => {
    if (!open) return;
    opened.current = noteFocusOpener();
    if (content.current) keepFocusRecord(content.current, opened.current);
  }, [open]);
  // A panel still open under the palette (one open on mount, which never had the focus) stays there.
  useLayoutEffect(() => (open ? holdTopLayer() : undefined), [open]);
  const keepRecord = useCallback((node: HTMLElement | null) => {
    content.current = node?.closest(OVERLAY_ROOT_SELECTOR) ?? null;
    if (content.current && opened.current) keepFocusRecord(content.current, opened.current);
  }, []);
  // An overlay that opens in the update that closes the palette (an item's Modal) moves the focus
  // into itself during that commit, while the Radix focus trap is still on: the trap pulls it back
  // into the palette. The element it went to is noted, from the start of that commit (an insertion
  // effect runs before every layout effect), and gets the focus once the trap is off.
  const closing = useRef(false);
  useInsertionEffect(() => {
    closing.current = !open;
  }, [open]);
  // After Radix has let go of the focus (its own effects clean up first, children before parents),
  // and only if the focus was left in the palette: an item that opened a dialog moved it there.
  useEffect(() => {
    if (!open) return;
    const record = opened.current;
    // The trap takes the focus back as it leaves (`focusout`), before it lands: the element it was
    // going to is the event's `relatedTarget`.
    let taken: Element | null = null;
    const noteTaken = (e: FocusEvent) => {
      const to = e.relatedTarget;
      if (!closing.current || !(to instanceof Element)) return;
      if (content.current?.contains(to)) return;
      taken = to;
      // The dialog that asked for it stops there, instead of trying its next choice.
      noteHeldBackFocus(to);
    };
    document.addEventListener('focusout', noteTaken, true);
    return () => {
      document.removeEventListener('focusout', noteTaken, true);
      noteHeldBackFocus(null);
      const active = document.activeElement;
      const left = !active || active === document.body || !!content.current?.contains(active);
      if (!left) return;
      if (taken instanceof HTMLElement && taken.isConnected) {
        taken.focus({ preventScroll: true });
        if (document.activeElement === taken) return;
      }
      if (record) returnFocusTo(record);
    };
  }, [open]);

  useEffect(() => {
    if (!hotkey) return;
    // A bare key (`/`) is a character: leave it to whatever field is being typed in.
    const bareKey = !/\b(mod|meta|cmd|ctrl|alt|option)\b/i.test(hotkey);
    const handler = (e: KeyboardEvent) => {
      if (bareKey && isTypingTarget(e.target)) return;
      if (matchesHotkey(e, hotkey)) {
        e.preventDefault();
        onOpenChange?.(!open);
      }
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [hotkey, open, onOpenChange]);

  // Escape: the Radix dialog under cmdk closes in the capture phase and prevents
  // the default, which the overlay stack (`useOverlayLayer`) takes as handled, so
  // one Escape closes the palette and leaves a modal under it open.
  return (
    <Command.Dialog
      ref={keepRecord}
      open={open}
      onOpenChange={onOpenChange}
      label={label ?? labels.dialog}
      overlayClassName={clsx(
        'fixed inset-0 z-[9998]',
        BACKDROP_VARIANT_CLASS[backdrop],
        // The scrim fades like `Backdrop`, with keyframes: Radix keeps a closing dialog mounted by
        // waiting for an animation, never a transition. Under reduced motion there is none to wait
        // for, and the palette unmounts at once.
        'motion-safe:data-[state=closed]:animate-cosmos-fade-out motion-safe:data-[state=open]:animate-cosmos-fade-in',
        overlayClassName
      )}
      contentClassName={clsx(
        'inset-s-1/2 fixed top-[20%] z-[9999] w-[640px] max-w-[calc(100vw-2rem)] -translate-x-1/2 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-2xl rtl:translate-x-1/2 dark:border-gray-700 dark:bg-gray-900',
        // Fades in and scales up from 95% while dropping 8px. It has no exit: Radix keeps a closing
        // dialog mounted while an animation plays, and its dismissable layer would swallow the
        // Escape meant for a dialog the palette's item opened. Only the scrim fades out.
        'motion-safe:data-[state=open]:animate-cosmos-palette-in',
        contentClassName
      )}
      className={className}
      {...rest}
    >
      <PaletteLabelsContext value={ownLabels}>
        <PaletteSortsContext value={rest.shouldFilter !== false}>{children}</PaletteSortsContext>
      </PaletteLabelsContext>
    </Command.Dialog>
  );
};

// ── Input ────────────────────────────────────────────────────────────────────

export type CommandPaletteInputProps = ComponentPropsWithRef<typeof Command.Input> & {
  /**
   * Shows a close button at the end of the input, which calls this (usually
   * `() => onOpenChange(false)`). No button without it.
   */
  onClose?: () => void;
};

function CommandPaletteInput({ className, onClose, ref, ...rest }: CommandPaletteInputProps) {
  const labels = useLabels(
    'commandPalette',
    COMMAND_PALETTE_LABELS,
    useContext(PaletteLabelsContext)
  );
  return (
    <div className="focus-within:border-brand-500 flex items-center gap-3 border-b border-gray-100 px-4 dark:border-gray-800">
      <Search className="h-4 w-4 shrink-0 text-gray-400" aria-hidden />
      <Command.Input
        ref={ref}
        className={clsx(
          'h-ctrl-48 flex w-full bg-transparent text-sm text-gray-900 placeholder:text-gray-500 focus:outline-none dark:text-white dark:placeholder:text-gray-400',
          className
        )}
        {...rest}
      />
      {onClose && (
        <button
          type="button"
          onClick={() => onClose()}
          aria-label={labels.close}
          className="focus-visible:focus-indicator h-ctrl-28 w-ctrl-28 flex shrink-0 items-center justify-center rounded-md text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 dark:text-gray-500 dark:hover:bg-white/5 dark:hover:text-gray-300"
        >
          <X className="h-4 w-4" aria-hidden />
        </button>
      )}
    </div>
  );
}

// ── List ─────────────────────────────────────────────────────────────────────

export type CommandPaletteListProps = ComponentPropsWithRef<typeof Command.List>;

// A `listbox` owns options and groups only, and the loading indicator of `cmdk` is a
// `progressbar` (`aria-required-children`). The list keeps a slot right after the listbox,
// and `CommandPalette.Loading` renders there, wherever it was written in the list, and so
// does `CommandPalette.Empty`: a search with no match leaves the listbox with no option, so
// the list is hidden then and the message sits outside it.
// `undefined`: not in a list. `null`: the list has not mounted its slot yet.
const LoadingSlotContext = createContext<HTMLElement | null | undefined>(undefined);

// The item a direct child of a group (or of the list) is, or wraps; a group is none.
const itemOf = (child: Element): Element | null =>
  child.matches('[cmdk-item]')
    ? child
    : child.matches('[cmdk-group]')
      ? null
      : child.querySelector('[cmdk-item]');

const isDisabledItem = (item: Element | null) => item?.getAttribute('aria-disabled') === 'true';

/**
 * Puts the disabled items of each group, and of the list itself, after its last enabled item,
 * in the order they had. Moves nothing when they already are.
 */
const keepDisabledLast = (root: HTMLElement) => {
  const containers = [
    root.querySelector('[cmdk-list-sizer]'),
    ...root.querySelectorAll('[cmdk-group-items]'),
  ];
  for (const container of containers) {
    if (!container) continue;
    const children = Array.from(container.children);
    const items = children.map(itemOf);
    let last = items.length - 1;
    while (last >= 0 && (items[last] === null || isDisabledItem(items[last]))) last--;
    const misplaced = children.filter((_, i) => i < last && isDisabledItem(items[i]));
    if (misplaced.length > 0) children[last].after(...misplaced);
  }
};

function CommandPaletteList({ className, ref, ...rest }: CommandPaletteListProps) {
  const [loadingSlot, setLoadingSlot] = useState<HTMLDivElement | null>(null);
  const noMatch = useCommandState((state) => state.filtered.count === 0);
  // A search sorts the matches: cmdk moves the enabled items of a group to its end, best first,
  // and leaves the disabled ones where they were, so a disabled item rose above the enabled ones.
  // It sorts in the input's change event, before React renders: an observer of the palette's root,
  // which stays the same element while the palette is open, sees the moves, and puts the disabled
  // items back after the enabled ones. Without a search, cmdk sorts nothing and the items keep the
  // order they were written in. (Not an observer on the list's ref: cmdk sets that ref again on
  // every render, and a `disconnect` drops the moves not yet reported.)
  // With `shouldFilter={false}` cmdk sorts nothing, and the host's order stands.
  const sorts = useContext(PaletteSortsContext);
  useEffect(() => {
    const root = loadingSlot?.closest<HTMLElement>('[cmdk-root]');
    if (!root || !sorts) return;
    const observer = new MutationObserver(() => {
      const input = root.querySelector<HTMLInputElement>('[cmdk-input]');
      if (!input || input.value === '') return;
      if (root.querySelector('[cmdk-item][aria-disabled="true"]')) keepDisabledLast(root);
    });
    observer.observe(root, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [loadingSlot, sorts]);
  return (
    <LoadingSlotContext.Provider value={loadingSlot}>
      <Command.List
        ref={ref}
        hidden={noMatch || undefined}
        className={clsx('max-h-[420px] overflow-y-auto p-2', className)}
        {...rest}
      />
      <div ref={setLoadingSlot} />
    </LoadingSlotContext.Provider>
  );
}

// ── Group ────────────────────────────────────────────────────────────────────

export type CommandPaletteGroupProps = ComponentPropsWithRef<typeof Command.Group>;

function CommandPaletteGroup({ className, ref, heading, ...rest }: CommandPaletteGroupProps) {
  return (
    <Command.Group
      ref={ref}
      // cmdk draws the heading in a `div` of its own, which holds the label: the padding and the
      // text size of its line box are set here.
      heading={
        heading === undefined ? undefined : (
          <SectionLabel as="span" size="md">
            {heading}
          </SectionLabel>
        )
      }
      className={clsx(
        '[&_[cmdk-group-heading]]:text-2xs px-1 pb-1 [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:pt-2 [&_[cmdk-group-heading]]:pb-1.5',
        className
      )}
      {...rest}
    />
  );
}

// ── Item ─────────────────────────────────────────────────────────────────────

export type CommandPaletteItemProps = Omit<
  ComponentPropsWithRef<typeof Command.Item>,
  'children'
> & {
  /** Icon before the label. */
  icon?: ElementType;
  /** Keyboard shortcut hint at the end of the item (e.g. "⌘D"). */
  shortcut?: ReactNode;
  /**
   * Second line under the label: what the command does, or why it is disabled. The item stays one
   * line without it. The option stays named by its label alone, and the description is linked with
   * `aria-describedby`.
   */
  description?: ReactNode;
  /** Trailing text before the shortcut: a path, a count, a type. */
  meta?: ReactNode;
  /** The label, cut to one line. */
  children: ReactNode;
};

function CommandPaletteItem({
  icon: Icon,
  shortcut,
  description,
  meta,
  children,
  className,
  ref,
  ...rest
}: CommandPaletteItemProps) {
  const descriptionId = useId();
  const described = description !== undefined && description !== null && description !== false;
  return (
    <Command.Item
      ref={ref}
      className={clsx(
        'py-row-8 flex cursor-pointer items-center gap-3 rounded-md px-2 text-sm text-gray-700 transition-colors outline-none select-none',
        'data-[selected=true]:bg-gray-100 data-[selected=true]:text-gray-900',
        'dark:text-gray-200 dark:data-[selected=true]:bg-white/5 dark:data-[selected=true]:text-white',
        'data-[disabled=true]:cursor-not-allowed data-[disabled=true]:opacity-40',
        className
      )}
      {...rest}
      // The description is read as a description, never as part of the name: it is hidden from the
      // name computation, which `aria-describedby` still reaches.
      aria-describedby={
        described ? clsx(rest['aria-describedby'], descriptionId) : rest['aria-describedby']
      }
    >
      {Icon && <Icon className="h-4 w-4 shrink-0 text-gray-400" aria-hidden />}
      <span className="min-w-0 flex-1">
        <span className="block truncate">
          <bdi>{children}</bdi>
        </span>
        {described && (
          <span
            id={descriptionId}
            aria-hidden
            className="text-2xs block truncate text-gray-600 dark:text-gray-400"
          >
            <bdi>{description}</bdi>
          </span>
        )}
      </span>
      {meta && (
        <span className="text-2xs max-w-[40%] shrink-0 truncate text-gray-600 dark:text-gray-400">
          <bdi>{meta}</bdi>
        </span>
      )}
      {shortcut && (
        // A shortcut reads in the order the keys are pressed, whatever the direction of the line.
        <kbd
          dir="ltr"
          className="text-3xs shrink-0 rounded-sm border border-gray-200 bg-gray-50 px-1.5 py-0.5 font-mono font-medium text-gray-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400"
        >
          {shortcut}
        </kbd>
      )}
    </Command.Item>
  );
}

// ── Separator ────────────────────────────────────────────────────────────────

function CommandPaletteSeparator({
  className,
  alwaysRender,
  ref,
  ...rest
}: Omit<ComponentPropsWithRef<typeof Command.Separator>, 'asChild'>) {
  // The separator of `cmdk` is `role="separator"`, which a `listbox` may not own
  // (`aria-required-children`), and it can't be overridden. Between groups, a rule is only
  // visual: hidden from assistive technology, and hidden while searching, as `cmdk`'s is.
  const searching = useCommandState((state) => state.search !== '');
  if (searching && !alwaysRender) return null;
  return (
    <div
      ref={ref}
      cmdk-separator=""
      aria-hidden
      className={clsx('my-1 h-px bg-gray-100 dark:bg-gray-800', className)}
      {...rest}
    />
  );
}

// ── Empty ────────────────────────────────────────────────────────────────────

function CommandPaletteEmpty({
  className,
  ref,
  ...rest
}: ComponentPropsWithRef<typeof Command.Empty>) {
  const slot = useContext(LoadingSlotContext);
  if (slot === null) return null;
  const empty = (
    <Command.Empty
      ref={ref}
      className={clsx('px-2 py-8 text-center text-sm text-gray-500 dark:text-gray-400', className)}
      {...rest}
    />
  );
  return slot ? createPortal(empty, slot) : empty;
}

// ── Loading ──────────────────────────────────────────────────────────────────

function CommandPaletteLoading({
  className,
  ref,
  ...rest
}: ComponentPropsWithRef<typeof Command.Loading>) {
  const slot = useContext(LoadingSlotContext);
  if (slot === null) return null;
  const loading = (
    <Command.Loading
      ref={ref}
      className={clsx('px-2 py-6 text-center text-xs text-gray-500 dark:text-gray-400', className)}
      {...rest}
    />
  );
  return slot ? createPortal(loading, slot) : loading;
}

// ── Footer (Cosmos addition — keyboard hints) ────────────────────────────────

export type CommandPaletteFooterProps = {
  className?: string;
  /**
   * The hints of the line under the list, such as the keys to use. The first one sits at the start,
   * the last one at the end.
   */
  children: ReactNode;
};

const CommandPaletteFooter = ({ className, children }: CommandPaletteFooterProps) => (
  <div
    className={clsx(
      'text-2xs flex items-center justify-between border-t border-gray-100 px-4 py-2 text-gray-500 dark:border-gray-800 dark:text-gray-400',
      className
    )}
  >
    {children}
  </div>
);

// ── Compound export ──────────────────────────────────────────────────────────

export const CommandPalette = Object.assign(CommandPaletteRoot, {
  Input: CommandPaletteInput,
  List: CommandPaletteList,
  Group: CommandPaletteGroup,
  Item: CommandPaletteItem,
  Separator: CommandPaletteSeparator,
  Empty: CommandPaletteEmpty,
  Loading: CommandPaletteLoading,
  Footer: CommandPaletteFooter,
});
