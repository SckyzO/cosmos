import { clsx } from 'clsx';
import { Check, ChevronDown } from 'lucide-react';
import {
  createContext,
  useContext,
  useId,
  useMemo,
  useRef,
  type ComponentPropsWithRef,
  type ComponentType,
  type ElementType,
  type MouseEvent,
  type MutableRefObject,
  type Ref,
  type ReactNode,
  type RefObject,
} from 'react';
import { AppLink } from './AppLink';
import {
  BUTTON_ICON_SIZE,
  buttonClass,
  type ButtonIntent,
  type ButtonShape,
  type ButtonSize,
  type ButtonVariant,
} from './Button';
import { FloatingPanel } from './FloatingPanel';
import type { Intent } from './intent';
import { mergeRefs } from './mergeRefs';
import { SectionLabel } from './SectionLabel';
import { useControllableState } from '../hooks/useControllableState';

// An action menu: a button that opens a list of commands (WAI-ARIA menu button pattern). It is
// not a select: nothing is "selected", each item runs. `Dropdown` stays the select.

// ── Context ──────────────────────────────────────────────────────────────────

type Ctx = {
  open: boolean;
  setOpen: (v: boolean) => void;
  triggerRef: RefObject<HTMLButtonElement | null>;
  triggerId: string;
  anchorRef: RefObject<HTMLElement | null> | undefined;
  align: 'start' | 'end';
  /** Item to focus when the menu opens: `last` after ArrowUp on the trigger. */
  initialItemRef: MutableRefObject<'first' | 'last'>;
};

// A disabled item is skipped by the arrows, Home, End and the typeahead.
const ITEM_SELECTOR =
  '[role="menuitem"]:not([disabled]):not([aria-disabled="true"]), [role="menuitemcheckbox"]:not([disabled]):not([aria-disabled="true"]), [role="menuitemradio"]:not([disabled]):not([aria-disabled="true"])';
const menuItems = (menu: HTMLElement) =>
  Array.from(menu.querySelectorAll<HTMLElement>(ITEM_SELECTOR));

const MenuContext = createContext<Ctx | null>(null);
const useCtx = (): Ctx => {
  const ctx = useContext(MenuContext);
  if (!ctx) throw new Error('Menu.* must be used inside <Menu>');
  return ctx;
};

// ── Root ─────────────────────────────────────────────────────────────────────

export type MenuProps = {
  /** Whether the menu is open, when controlled. */
  open?: boolean;
  /** Whether the menu is open at first, when uncontrolled. */
  defaultOpen?: boolean;
  /** Called with the open state to move to. */
  onOpenChange?: (open: boolean) => void;
  /** Edge of the trigger the menu lines up with: where the text starts or ends, so the right under `dir="rtl"` for `start`. Default `start`. */
  align?: 'start' | 'end';
  /**
   * What the menu is placed against, when it isn't the trigger: a frame the trigger shares with
   * other controls, as in `SplitButton`. Default: the trigger.
   */
  anchorRef?: RefObject<HTMLElement | null>;
  /** A `Menu.Trigger` and a `Menu.Content`. */
  children: ReactNode;
};

const MenuRoot = ({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  align = 'start',
  anchorRef,
  children,
}: MenuProps) => {
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
    name: 'Menu.open',
  });
  const triggerRef = useRef<HTMLButtonElement>(null);
  const initialItemRef = useRef<'first' | 'last'>('first');
  const triggerId = useId();

  return (
    <MenuContext.Provider
      value={{ open, setOpen, triggerRef, triggerId, anchorRef, align, initialItemRef }}
    >
      {children}
    </MenuContext.Provider>
  );
};

// ── Trigger ──────────────────────────────────────────────────────────────────

export type MenuTriggerProps = ComponentPropsWithRef<'button'> & {
  /** `unstyled` (default) is a bare button. A Button variant draws the trigger as that Button. */
  variant?: 'unstyled' | ButtonVariant;
  /** Meaning of a drawn trigger, as on `Button`. Default `brand`. */
  intent?: ButtonIntent;
  /** Size of a drawn trigger, as on `Button`. Default `md`. */
  size?: ButtonSize;
  /** Shape of a drawn trigger, as on `Button`. Default `rounded`. */
  shape?: ButtonShape;
  /** Icon of a drawn trigger. */
  icon?: ElementType;
  /** `start` leads the label, `end` follows it. Default `start`. */
  iconPosition?: 'start' | 'end';
  /**
   * A chevron after the text, turned while the menu is open. Default `true` on a drawn trigger
   * with text, `false` on an icon-only shape (`circle`, `square`). Ignored when `unstyled`. With `shape="circle"`
   * or `"square"` the box has a fixed width, so a chevron does not fit: it is meant for text triggers.
   */
  chevron?: boolean;
};

/**
 * The button that opens the menu. `unstyled` by default: give it a label or an icon with an
 * `aria-label`, and your own classes. For an icon-only trigger that looks like an `IconButton`,
 * those classes are `iconButtonClass()`. With a Button `variant` it is drawn as that Button.
 */
function MenuTrigger({
  onClick,
  onKeyDown,
  className,
  ref,
  variant = 'unstyled',
  intent = 'brand',
  size = 'md',
  shape = 'rounded',
  icon: Icon,
  iconPosition = 'start',
  chevron,
  children,
  ...rest
}: MenuTriggerProps) {
  const { open, setOpen, triggerRef, triggerId, initialItemRef } = useCtx();
  const setTrigger = useMemo(() => mergeRefs(triggerRef, ref), [triggerRef, ref]);
  const drawn = variant !== 'unstyled';
  const showChevron = drawn && (chevron ?? (shape !== 'circle' && shape !== 'square'));
  const icon = drawn && Icon && <Icon className={clsx('shrink-0', BUTTON_ICON_SIZE[size])} />;
  return (
    <button
      type="button"
      {...rest}
      ref={setTrigger}
      id={triggerId}
      aria-haspopup="menu"
      aria-expanded={open}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented) return;
        initialItemRef.current = 'first';
        setOpen(!open);
      }}
      // Menu button pattern: ArrowDown opens on the first item, ArrowUp on the last.
      onKeyDown={(e) => {
        onKeyDown?.(e);
        if (e.defaultPrevented || (e.key !== 'ArrowDown' && e.key !== 'ArrowUp')) return;
        e.preventDefault();
        initialItemRef.current = e.key === 'ArrowUp' ? 'last' : 'first';
        setOpen(true);
      }}
      className={
        drawn
          ? clsx(buttonClass({ variant, intent, size, shape }), className)
          : clsx('focus-visible:focus-indicator', className)
      }
    >
      {iconPosition === 'start' && icon}
      {children}
      {iconPosition === 'end' && icon}
      {showChevron && (
        <ChevronDown
          aria-hidden="true"
          className={clsx(
            'shrink-0 transition-transform duration-(--cosmos-motion-base)',
            BUTTON_ICON_SIZE[size],
            open && 'rotate-180'
          )}
        />
      )}
    </button>
  );
}

// ── Content (portal) ─────────────────────────────────────────────────────────

export type MenuContentProps = {
  /** Tailwind width class. Default `w-56` (224px). */
  width?: string;
  /** Name of the menu. Default: the trigger's. */
  'aria-label'?: string;
  /** Classes added to the panel of the menu. */
  className?: string;
  /**
   * The items (`Menu.Item`, `Menu.CheckboxItem`, `Menu.RadioItem`), and the `Menu.Group` and
   * `Menu.Separator` that arrange them.
   */
  children: ReactNode;
};

// Typeahead: typing characters moves to the next item whose label starts with them.
const TYPEAHEAD_RESET_MS = 500;

const MenuContent = ({
  width = 'w-56',
  'aria-label': ariaLabel,
  className,
  children,
}: MenuContentProps) => {
  const { open, setOpen, triggerRef, triggerId, anchorRef, align, initialItemRef } = useCtx();
  const typed = useRef({ text: '', at: 0 });
  return (
    <FloatingPanel
      open={open}
      onClose={() => setOpen(false)}
      triggerRef={triggerRef}
      anchorRef={anchorRef}
      placement={{ side: 'bottom', align, offset: 8 }}
      initialFocus={(menu) => {
        const items = menuItems(menu);
        return initialItemRef.current === 'last' ? items[items.length - 1] : items[0];
      }}
      role="menu"
      tabIndex={-1}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabel ? undefined : triggerId}
      onKeyDown={(e) => {
        // Items are out of the tab order (Tab leaves the menu); arrows, Home and End move
        // between them, wrapping at both ends.
        const items = menuItems(e.currentTarget);
        if (items.length === 0) return;
        const i = items.indexOf(document.activeElement as HTMLElement);
        const n = items.length;
        let next: HTMLElement | undefined;
        if (e.key === 'ArrowDown') next = items[(i + 1) % n];
        else if (e.key === 'ArrowUp') next = items[(i - 1 + n) % n];
        else if (e.key === 'Home') next = items[0];
        else if (e.key === 'End') next = items[n - 1];
        else if (e.key.length === 1 && e.key !== ' ' && !e.ctrlKey && !e.metaKey && !e.altKey) {
          const now = Date.now();
          const text =
            (now - typed.current.at > TYPEAHEAD_RESET_MS ? '' : typed.current.text) +
            e.key.toLowerCase();
          typed.current = { text, at: now };
          // A repeated letter cycles through the items that start with it.
          const from = text.length === 1 ? i + 1 : Math.max(i, 0);
          next = [...items.slice(from), ...items.slice(0, from)].find((item) =>
            item.textContent?.trim().toLowerCase().startsWith(text)
          );
        }
        if (!next) return;
        e.preventDefault();
        next.focus();
      }}
      className={clsx(
        'overflow-hidden rounded-xl border border-gray-200 bg-white py-1 shadow-lg outline-none dark:border-gray-700 dark:bg-gray-900',
        width,
        className
      )}
    >
      {children}
    </FloatingPanel>
  );
};

// ── Group ────────────────────────────────────────────────────────────────────

export type MenuGroupProps = {
  /** Heading of the group. The group is named by it. */
  label?: string;
  /** An icon drawn before the heading, in its colour. Decoration: the group stays named by `label`. */
  icon?: ComponentType<{ className?: string }>;
  className?: string;
  /** The items of the group. */
  children: ReactNode;
};

const MenuGroup = ({ label, icon: Icon, className, children }: MenuGroupProps) => {
  const labelId = useId();
  return (
    <div role="group" aria-labelledby={label ? labelId : undefined} className={className}>
      {label && (
        <SectionLabel
          as="div"
          size="md"
          id={labelId}
          role="presentation"
          className={clsx('px-4 pt-2 pb-1', Icon && 'flex items-center gap-1.5')}
        >
          {Icon && <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden />}
          <bdi>{label}</bdi>
        </SectionLabel>
      )}
      {children}
    </div>
  );
};

// ── Item ─────────────────────────────────────────────────────────────────────

export type MenuItemIntent = Extract<Intent, 'neutral' | 'danger'>;

export type MenuItemProps = Omit<
  ComponentPropsWithRef<'button'>,
  'children' | 'onSelect' | 'type'
> & {
  /** The label of the item, and its name. */
  children: ReactNode;
  /** Icon before the label. */
  icon?: ComponentType<{ className?: string }>;
  /** `danger` colors a destructive item (delete, sign out) red. Default `neutral`. */
  intent?: MenuItemIntent;
  /** Keyboard shortcut hint, shown at the end (e.g. "⌘D"). It is a hint, not a binding. */
  shortcut?: ReactNode;
  /** Trailing badge, before the shortcut: a `<Badge size="sm">` with a count or a tag. */
  badge?: ReactNode;
  /**
   * A second line under the label, in muted text: a sentence on what the item does. It wraps. The
   * label above it turns weight 500, in the primary text colour (a danger item's stays red). The
   * item stays named by its label alone, and the description is linked with `aria-describedby`.
   */
  description?: ReactNode;
  /**
   * Makes the item a link (`<a role="menuitem">`) instead of a button: middle-click, "open in a
   * new tab" and a router's link interception work. `onSelect` still runs and the menu still
   * closes. A disabled link item has no `href` and `aria-disabled="true"`.
   */
  href?: string;
  /** With `href`: where the link opens (`_blank`…). */
  target?: string;
  /** With `href`: the link's `rel`. */
  rel?: string;
  /** Runs when the item is chosen, by click, Enter or Space. */
  onSelect?: () => void;
  /** Closes the menu once the item is chosen. Default true. */
  closeOnSelect?: boolean;
};

function MenuItem({
  icon: Icon,
  intent = 'neutral',
  shortcut,
  badge,
  description,
  onSelect,
  closeOnSelect = true,
  href,
  disabled,
  onClick,
  className,
  children,
  ref,
  ...rest
}: MenuItemProps) {
  const { setOpen } = useCtx();
  const descriptionId = useId();
  const described = description !== undefined && description !== null && description !== false;
  const danger = intent === 'danger';
  const isLink = href !== undefined;
  const classes = clsx(
    'focus-visible:focus-indicator py-row-8 flex w-full gap-2 px-4 text-start text-sm transition-colors focus-visible:ring-inset',
    described ? 'items-start' : 'items-center',
    danger
      ? 'text-red-600 focus-visible:bg-red-50 dark:text-red-400 dark:focus-visible:bg-red-500/10'
      : 'text-gray-700 focus-visible:bg-gray-50 dark:text-gray-300 dark:focus-visible:bg-white/5',
    disabled
      ? 'cursor-not-allowed opacity-50'
      : danger
        ? 'hover:bg-red-50 dark:hover:bg-red-500/10'
        : 'hover:bg-gray-50 dark:hover:bg-white/5',
    className
  );
  const content = (
    <>
      {Icon && (
        <Icon
          className={clsx(
            'h-4 w-4 shrink-0',
            described && 'mt-0.5',
            danger ? 'text-red-500 dark:text-red-400' : 'text-gray-400 dark:text-gray-500'
          )}
          aria-hidden
        />
      )}
      {described ? (
        <span className="min-w-0 flex-1">
          {/* Over a description, the name stands out: a title over its explanation. */}
          <span
            className={clsx('block font-medium', !danger && 'text-[var(--color-text-primary)]')}
          >
            <bdi>{children}</bdi>
          </span>
          <span
            id={descriptionId}
            aria-hidden
            className="mt-0.5 block text-xs text-gray-500 dark:text-gray-400"
          >
            {description}
          </span>
        </span>
      ) : (
        <span className="flex-1 truncate">
          <bdi>{children}</bdi>
        </span>
      )}
      {badge}
      {shortcut && (
        // A shortcut reads in the order the keys are pressed, whatever the direction of the line.
        <kbd
          dir="ltr"
          className={clsx(
            'text-2xs shrink-0 font-sans text-gray-500 dark:text-gray-400',
            described && 'mt-1'
          )}
        >
          {shortcut}
        </kbd>
      )}
    </>
  );
  const choose = (e: MouseEvent<HTMLElement>) => {
    // Only a `preventDefault` from the item's own `onClick` cancels the choice: a router that
    // intercepts the link has prevented the navigation, not the selection.
    const prevented = e.defaultPrevented;
    (onClick as ((e: MouseEvent<HTMLElement>) => void) | undefined)?.(e);
    if (!prevented && e.defaultPrevented) return;
    onSelect?.();
    if (closeOnSelect) setOpen(false);
  };
  // The description is read as a description, never as part of the name: it is hidden from the
  // name computation, which `aria-describedby` still reaches.
  const describedProps = described
    ? { 'aria-describedby': clsx(rest['aria-describedby'], descriptionId) }
    : {};
  if (isLink) {
    return (
      <AppLink
        {...(rest as ComponentPropsWithRef<'a'>)}
        {...describedProps}
        ref={ref as Ref<HTMLAnchorElement>}
        role="menuitem"
        tabIndex={-1}
        href={disabled ? undefined : href}
        aria-disabled={disabled ? true : undefined}
        onClick={(e) => {
          if (disabled) return e.preventDefault();
          choose(e);
        }}
        className={classes}
      >
        {content}
      </AppLink>
    );
  }
  return (
    <button
      type="button"
      {...rest}
      {...describedProps}
      ref={ref}
      role="menuitem"
      tabIndex={-1}
      disabled={disabled}
      onClick={choose}
      className={classes}
    >
      {content}
    </button>
  );
}

// ── Checkbox item ────────────────────────────────────────────────────────────

export type MenuCheckboxItemProps = Omit<
  ComponentPropsWithRef<'button'>,
  'children' | 'onSelect' | 'type' | 'role' | 'defaultChecked'
> & {
  /** The label of the item, and its name. The box is drawn before it. */
  children: ReactNode;
  /** Controlled state. Only `undefined` means uncontrolled. */
  checked?: boolean;
  /** Whether the item is on at first, when uncontrolled. */
  defaultChecked?: boolean;
  /** Called with the state to move to, on click, Enter or Space. */
  onCheckedChange?: (checked: boolean) => void;
  /** Closes the menu once the item is toggled. Default false: a list of options stays open. */
  closeOnSelect?: boolean;
};

/**
 * An item that is on or off (`role="menuitemcheckbox"`). It keeps the menu open, so several can
 * be toggled in a row, and takes the same arrows, Home, End and typeahead as `Menu.Item`.
 */
function MenuCheckboxItem({
  checked: checkedProp,
  defaultChecked = false,
  onCheckedChange,
  closeOnSelect = false,
  disabled,
  onClick,
  className,
  children,
  ref,
  ...rest
}: MenuCheckboxItemProps) {
  const { setOpen } = useCtx();
  const [checked, setChecked] = useControllableState({
    value: checkedProp,
    defaultValue: defaultChecked,
    onChange: onCheckedChange,
    name: 'Menu.CheckboxItem.checked',
  });
  return (
    <button
      type="button"
      {...rest}
      ref={ref}
      role="menuitemcheckbox"
      aria-checked={checked}
      tabIndex={-1}
      disabled={disabled}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented) return;
        setChecked(!checked);
        if (closeOnSelect) setOpen(false);
      }}
      className={clsx(
        'focus-visible:focus-indicator py-row-8 flex w-full items-center gap-2 px-4 text-start text-sm text-gray-700 transition-colors focus-visible:bg-gray-50 focus-visible:ring-inset dark:text-gray-300 dark:focus-visible:bg-white/5',
        disabled ? 'cursor-not-allowed opacity-50' : 'hover:bg-gray-50 dark:hover:bg-white/5',
        className
      )}
    >
      <span
        aria-hidden
        className={clsx(
          'flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border transition-colors',
          checked
            ? 'bg-brand-500 border-brand-500 text-white'
            : 'border-gray-300 bg-white dark:border-gray-600 dark:bg-gray-800'
        )}
      >
        {checked && <Check className="h-3 w-3" strokeWidth={3} />}
      </span>
      <span className="flex-1 truncate">
        <bdi>{children}</bdi>
      </span>
    </button>
  );
}

// ── Radio item ───────────────────────────────────────────────────────────────

export type MenuRadioItemProps = Omit<
  ComponentPropsWithRef<'button'>,
  'children' | 'onSelect' | 'type' | 'role'
> & {
  /** The label of the item, and its name. The dot is drawn before it. */
  children: ReactNode;
  /** Whether this is the picked item of its group. The host owns it: the item never flips itself. */
  checked: boolean;
  /** Runs when the item is chosen, by click, Enter or Space (also when it is already checked). */
  onSelect?: () => void;
  /** Closes the menu once the item is chosen. Default true: picking an option is a choice made. */
  closeOnSelect?: boolean;
};

/**
 * One option of a set where a single one is picked (`role="menuitemradio"`), as the views of a
 * table. Put them in a `Menu.Group` with a `label`. It takes the same arrows, Home, End and
 * typeahead as `Menu.Item`.
 */
function MenuRadioItem({
  checked,
  onSelect,
  closeOnSelect = true,
  disabled,
  onClick,
  className,
  children,
  ref,
  ...rest
}: MenuRadioItemProps) {
  const { setOpen } = useCtx();
  return (
    <button
      type="button"
      {...rest}
      ref={ref}
      role="menuitemradio"
      aria-checked={checked}
      tabIndex={-1}
      disabled={disabled}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented) return;
        onSelect?.();
        if (closeOnSelect) setOpen(false);
      }}
      className={clsx(
        'focus-visible:focus-indicator py-row-8 flex w-full items-center gap-2 px-4 text-start text-sm text-gray-700 transition-colors focus-visible:bg-gray-50 focus-visible:ring-inset dark:text-gray-300 dark:focus-visible:bg-white/5',
        disabled ? 'cursor-not-allowed opacity-50' : 'hover:bg-gray-50 dark:hover:bg-white/5',
        className
      )}
    >
      <span
        aria-hidden
        className={clsx(
          'flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-colors',
          checked
            ? 'border-brand-500 bg-white dark:bg-gray-800'
            : 'border-gray-300 bg-white dark:border-gray-600 dark:bg-gray-800'
        )}
      >
        {checked && <span className="bg-brand-500 h-2 w-2 rounded-full" />}
      </span>
      <span className="flex-1 truncate">
        <bdi>{children}</bdi>
      </span>
    </button>
  );
}

// ── Separator ────────────────────────────────────────────────────────────────

const MenuSeparator = () => (
  <div role="separator" className="my-1 border-t border-gray-100 dark:border-gray-800" />
);

// ── Compound export ──────────────────────────────────────────────────────────

export const Menu = Object.assign(MenuRoot, {
  Trigger: MenuTrigger,
  Content: MenuContent,
  Group: MenuGroup,
  Item: MenuItem,
  CheckboxItem: MenuCheckboxItem,
  RadioItem: MenuRadioItem,
  Separator: MenuSeparator,
});
