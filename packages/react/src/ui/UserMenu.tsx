import { clsx } from 'clsx';
import { ChevronDown } from 'lucide-react';
import { createContext, useContext } from 'react';
import type { ComponentType, ReactNode, ComponentPropsWithRef } from 'react';
import { useLabels } from '../labels/labelsContext';
import { Avatar, type AvatarProps } from './Avatar';
import { USER_MENU_LABELS, type UserMenuLabels } from './labels';
import { Menu, type MenuItemIntent } from './Menu';

// The avatar always sits next to the user's name, in the trigger and in the header, so it is
// hidden from assistive technology: it would add a second image to read, with the name as its
// alt text (`image-redundant-alt`). In the header it is also not a child a `menu` may have.
const DecorativeAvatar = (props: AvatarProps) => (
  <span aria-hidden className="flex shrink-0">
    <Avatar {...props} />
  </span>
);

// ── Root ─────────────────────────────────────────────────────────────────────

export type UserMenuProps = {
  /** Whether the menu is open, when controlled. */
  open?: boolean;
  /** Whether the menu is open at first, when uncontrolled. Default `false`. */
  defaultOpen?: boolean;
  /** Called with the open state to move to. */
  onOpenChange?: (open: boolean) => void;
  /** Edge of the trigger the menu lines up with: where the text starts or ends. Default `end`. */
  align?: 'start' | 'end';
  /** The texts its parts write (the trigger's and the menu's names), over `LabelsProvider`'s `userMenu` and the English defaults. */
  labels?: Partial<UserMenuLabels>;
  /** A `UserMenu.Trigger` and a `UserMenu.Content`. */
  children: ReactNode;
};

// What the root's `labels` prop gave, for `UserMenu.Trigger` and `UserMenu.Content`.
const UserMenuLabelsContext = createContext<Partial<UserMenuLabels> | undefined>(undefined);

const UserMenuRoot = ({ align = 'end', labels, ...rest }: UserMenuProps) => (
  <UserMenuLabelsContext value={labels}>
    <Menu align={align} {...rest} />
  </UserMenuLabelsContext>
);

// ── Trigger ──────────────────────────────────────────────────────────────────

export type UserMenuTriggerProps = Omit<ComponentPropsWithRef<'button'>, 'onClick' | 'children'> & {
  /** Display name shown next to the avatar. Also used for initials fallback. */
  name: string;
  /** Avatar image URL. Falls back to initials of `name`. */
  avatarSrc?: string;
  /** Hide the textual name (icon-only trigger). Useful on small viewports. */
  hideName?: boolean;
};

function UserMenuTrigger({
  name,
  avatarSrc,
  hideName = false,
  className,
  ...rest
}: UserMenuTriggerProps) {
  const labels = useLabels('userMenu', USER_MENU_LABELS, useContext(UserMenuLabelsContext));
  return (
    <Menu.Trigger
      className={clsx(
        'group py-row-6 flex items-center gap-2 rounded-lg border border-gray-200 ps-2 pe-3 transition-colors hover:bg-gray-100 dark:border-gray-700 dark:hover:bg-white/5',
        className
      )}
      {...rest}
    >
      <DecorativeAvatar src={avatarSrc} name={name} size="sm" />
      {/* Named by its content, "User menu for <name>", not by an `aria-label`: the visible text,
          the initials of an avatar with no image included, is then part of the name. */}
      <span className="sr-only">{labels.trigger} </span>
      <span
        className={clsx(
          hideName ? 'sr-only' : 'text-sm font-medium text-gray-700 dark:text-gray-200'
        )}
      >
        <bdi>{name}</bdi>
      </span>
      <ChevronDown
        className="h-4 w-4 shrink-0 text-gray-400 transition-transform group-aria-expanded:rotate-180"
        aria-hidden
      />
    </Menu.Trigger>
  );
}

// ── Content (portal) ─────────────────────────────────────────────────────────

export type UserMenuContentProps = {
  /** Tailwind width class. Default `w-56` (224px). */
  width?: string;
  /** Classes added to the panel of the menu. */
  className?: string;
  /**
   * What the menu shows: a `UserMenu.Header`, then `UserMenu.Items` with a `UserMenu.Separator`
   * between them.
   */
  children: ReactNode;
};

const UserMenuContent = (props: UserMenuContentProps) => {
  const labels = useLabels('userMenu', USER_MENU_LABELS, useContext(UserMenuLabelsContext));
  return <Menu.Content aria-label={labels.menu} {...props} />;
};

// ── Header (avatar + name + email) ───────────────────────────────────────────

export type UserMenuHeaderProps = {
  /** The user's name, and the initials of the avatar when it has no picture. */
  name: string;
  /** The line under the name. None when omitted. */
  email?: string;
  /**
   * URL of the picture. The initials of `name` take its place when it is omitted or fails to load.
   */
  avatarSrc?: string;
  /**
   * Shown after the name on the same line, for what the user is here: a `Badge` with their role
   * or plan. The name gives way to it (it truncates), the badge never shrinks.
   */
  badge?: ReactNode;
  className?: string;
};

const UserMenuHeader = ({ name, email, avatarSrc, badge, className }: UserMenuHeaderProps) => (
  <div
    className={clsx(
      'flex items-center gap-3 border-b border-gray-100 px-4 py-3 dark:border-gray-800',
      className
    )}
  >
    <DecorativeAvatar src={avatarSrc} name={name} size="md" />
    <div className="min-w-0 flex-1">
      <div className="flex items-center gap-2">
        <p className="min-w-0 truncate text-sm font-semibold text-gray-900 dark:text-white">
          <bdi>{name}</bdi>
        </p>
        {badge && <span className="flex shrink-0">{badge}</span>}
      </div>
      {email && (
        <p className="truncate text-xs text-gray-500 dark:text-gray-400">
          <bdi>{email}</bdi>
        </p>
      )}
    </div>
  </div>
);

// ── Items (vertical group wrapper) ───────────────────────────────────────────

const UserMenuItems = ({
  children,
}: {
  /** The `UserMenu.Item`s of one group. */
  children: ReactNode;
}) => <Menu.Group className="py-1">{children}</Menu.Group>;

// ── Item ─────────────────────────────────────────────────────────────────────

export type UserMenuItemIntent = MenuItemIntent;

export type UserMenuItemProps = Omit<ComponentPropsWithRef<'button'>, 'children' | 'onSelect'> & {
  /** The label of the item, and its name. */
  children: ReactNode;
  /** Icon before the label. */
  icon?: ComponentType<{ className?: string }>;
  /** `danger` colors a destructive item (sign out, delete) red. Default `neutral`. */
  intent?: UserMenuItemIntent;
  /** Auto-close the menu after click. Default true. */
  closeOnClick?: boolean;
};

function UserMenuItem({ closeOnClick = true, ...rest }: UserMenuItemProps) {
  return <Menu.Item closeOnSelect={closeOnClick} {...rest} />;
}

// ── Separator ────────────────────────────────────────────────────────────────

const UserMenuSeparator = () => <Menu.Separator />;

// ── Compound export ──────────────────────────────────────────────────────────

export const UserMenu = Object.assign(UserMenuRoot, {
  Trigger: UserMenuTrigger,
  Content: UserMenuContent,
  Header: UserMenuHeader,
  Items: UserMenuItems,
  Item: UserMenuItem,
  Separator: UserMenuSeparator,
});
