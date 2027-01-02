import { clsx } from 'clsx';
import { ChevronDown } from 'lucide-react';
import { useRef, type ReactNode } from 'react';
import { useControllableState } from '../hooks/useControllableState';
import {
  Button,
  BUTTON_ICON_SIZE,
  buttonClass,
  type ButtonProps,
  type ButtonShape,
  type ButtonVariant,
} from './Button';
import { Menu } from './Menu';

export type SplitButtonVariant = Exclude<ButtonVariant, 'link'>;
export type SplitButtonShape = Extract<ButtonShape, 'rounded' | 'pill'>;

export type SplitButtonProps = Omit<ButtonProps, 'variant' | 'shape' | 'loading' | 'children'> & {
  /** Emphasis of the two halves, as on `Button`. Default `primary`. */
  variant?: SplitButtonVariant;
  /** Corners of the whole: `rounded` (default) or `pill`. */
  shape?: SplitButtonShape;
  /**
   * The action is running: a spinner takes the place of its `icon`, and the two halves are off. Keep
   * the label, or change it to say what is running ("Saving…"): the spinner is not read aloud.
   * Default `false`.
   */
  loading?: boolean;
  /**
   * The name of the arrow, which shows no text: what its menu offers ("More ways to add Load"). It
   * names the menu too.
   */
  menuLabel: string;
  /**
   * The other ways to do the action: `Menu.Item`, and the rest of what a `Menu.Content` holds. An
   * item that is off says why in its `description`.
   */
  menu: ReactNode;
  /** Turns the arrow off. `disabled` turns the action off. Each leaves the other half on. Default `false`. */
  menuDisabled?: boolean;
  /** Tailwind width class of the menu. Default `w-56` (224px). */
  menuWidth?: string;
  /**
   * Edge of the button the menu lines up with. `end` (default) is the edge of the arrow, `start` the
   * one of the action.
   */
  align?: 'start' | 'end';
  /** Whether the menu is open, when controlled. */
  open?: boolean;
  /** Whether the menu is open at first, when uncontrolled. Default `false`. */
  defaultOpen?: boolean;
  /** Called with the open state to move to. */
  onOpenChange?: (open: boolean) => void;
  /** Classes added to the frame around the two halves. The other props go to the action. */
  className?: string;
  /** The label of the action, which has one even with an `icon`. */
  children: ReactNode;
};

/**
 * SplitButton — an action, and an arrow beside it that opens a `Menu` of the other ways to do it:
 * Save and "Save as…", Merge and "Squash and merge". Two buttons in one frame, so two stops for
 * Tab: the action, then the arrow.
 *
 * It takes the props of a `Button`, which go to the action. While `loading`, the spinner is on the
 * action and the arrow is off. For unrelated actions, use a `Menu` on its own.
 */
export const SplitButton = ({
  variant = 'primary',
  intent = 'brand',
  size = 'md',
  shape = 'rounded',
  loading = false,
  menuLabel,
  menu,
  menuDisabled = false,
  menuWidth,
  align = 'end',
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  onClick,
  className,
  children,
  ...rest
}: SplitButtonProps) => {
  const frameRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
    name: 'SplitButton.open',
  });
  const look = { variant, intent, size, loading };
  return (
    // `isolate`: the focused half goes above the other, and above nothing else on the page.
    <div ref={frameRef} className={clsx('isolate inline-flex', className)}>
      <Button
        {...rest}
        {...look}
        shape={shape}
        onClick={(event) => {
          // The frame places the menu, so a press on the action is not outside it.
          if (open) setOpen(false);
          onClick?.(event);
        }}
        className="grow rounded-e-none focus-visible:z-10"
      >
        {children}
      </Button>
      <Menu open={open} onOpenChange={setOpen} align={align} anchorRef={frameRef}>
        <Menu.Trigger
          aria-label={menuLabel}
          disabled={menuDisabled || loading}
          className={clsx(
            buttonClass({ ...look, shape: shape === 'pill' ? 'circle' : 'square' }),
            'group/arrow shrink-0 rounded-s-none focus-visible:z-10',
            // One line between the halves: the borders of two secondary buttons lie on each other,
            // the other variants have none and draw it here, in the color of their text.
            variant === 'secondary' ? '-ms-px' : 'border-s border-current/25'
          )}
        >
          <ChevronDown
            aria-hidden="true"
            className={clsx(
              'shrink-0 transition-transform duration-(--cosmos-motion-base) group-aria-expanded/arrow:rotate-180',
              BUTTON_ICON_SIZE[size]
            )}
          />
        </Menu.Trigger>
        <Menu.Content width={menuWidth}>{menu}</Menu.Content>
      </Menu>
    </div>
  );
};
