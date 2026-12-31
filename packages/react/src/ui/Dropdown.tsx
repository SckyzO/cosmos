import { clsx } from 'clsx';
import { Check, ChevronDown } from 'lucide-react';
import { useRef } from 'react';
import type { ElementType, KeyboardEvent as ReactKeyboardEvent } from 'react';
import { FloatingPanel } from './FloatingPanel';
import { useControllableState } from '../hooks/useControllableState';
import { useLabels } from '../labels/labelsContext';
import { DROPDOWN_LABELS, type DropdownLabels } from './labels';

export type DropdownOption = {
  /** What `value` and `onChange` hold for this option. Unique in the menu. */
  value: string;
  /** The text of the option, and of the trigger once it is picked. */
  label: string;
  /** Icon before the label, in the menu only: the trigger keeps its own. */
  icon?: ElementType;
  /** Keeps the option in the menu, dimmed: it can't be picked. */
  disabled?: boolean;
};

export type DropdownDivider = {
  /** Draws a line between two groups of options. */
  divider: true;
};

export type DropdownItem = DropdownOption | DropdownDivider;

const isDivider = (item: DropdownItem): item is DropdownDivider =>
  (item as DropdownDivider).divider === true;

export type DropdownProps = {
  /**
   * Names the menu, and is the text of the trigger while nothing is selected, unless there is a
   * `placeholder`.
   */
  label?: string;
  /** Icon at the start of the trigger, whatever the option picked. */
  icon?: ElementType;
  /** The options, in the order shown, with a `{ divider: true }` between two groups. */
  options: DropdownItem[];
  /** Selected value, when controlled. */
  value?: string;
  /** Initial value, when uncontrolled. None selected when omitted. */
  defaultValue?: string;
  /** Called with the `value` of the option picked, the selected one included. */
  onChange?: (value: string) => void;
  /** What the trigger says while nothing is selected. Default `label`, else `labels.placeholder`. */
  placeholder?: string;
  /** Edge of the trigger the menu lines up with: where the text starts or ends. Default `start`. */
  align?: 'start' | 'end';
  /** Dims the trigger: the menu can't be opened from it. */
  disabled?: boolean;
  className?: string;
  /** Open state of the menu, when controlled. */
  open?: boolean;
  /** Initial open state, when uncontrolled. Default `false`. */
  defaultOpen?: boolean;
  /** Called with the open state to move to. */
  onOpenChange?: (open: boolean) => void;
  /** The texts it writes, over `LabelsProvider`'s `dropdown` and the English defaults. */
  labels?: Partial<DropdownLabels>;
};

export const Dropdown = ({
  label,
  icon: TriggerIcon,
  options,
  value: valueProp,
  defaultValue,
  onChange,
  placeholder,
  align = 'start',
  disabled = false,
  className,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  labels: ownLabels,
}: DropdownProps) => {
  const labels = useLabels('dropdown', DROPDOWN_LABELS, ownLabels);
  const [value, setValue] = useControllableState({
    value: valueProp,
    defaultValue,
    onChange,
    name: 'Dropdown.value',
  });
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
    name: 'Dropdown.open',
  });
  const triggerRef = useRef<HTMLButtonElement>(null);

  const closeAndRefocus = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };

  // Roving focus between menu items. The panel moves focus to the first item on
  // open (ARIA menu pattern), and Escape closes it and returns focus to the trigger.
  const onMenuKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    const items = Array.from(
      e.currentTarget.querySelectorAll<HTMLElement>('[role="menuitemradio"]:not(:disabled)')
    );
    if (items.length === 0) return;
    const currentIndex = items.indexOf(document.activeElement as HTMLElement);
    const focusAt = (i: number) => {
      e.preventDefault();
      items[(i + items.length) % items.length]?.focus();
    };
    if (e.key === 'ArrowDown') focusAt(currentIndex + 1);
    else if (e.key === 'ArrowUp') focusAt(currentIndex - 1);
    else if (e.key === 'Home') focusAt(0);
    else if (e.key === 'End') focusAt(items.length - 1);
  };

  const selected = options.find((o): o is DropdownOption => !isDivider(o) && o.value === value);
  const displayLabel = selected?.label ?? placeholder ?? label ?? labels.placeholder;

  return (
    <div className={clsx('relative inline-block', className)}>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => !disabled && setOpen((v) => !v)}
        disabled={disabled}
        aria-haspopup="menu"
        aria-expanded={open}
        className={clsx(
          'focus-visible:focus-indicator h-ctrl-36 flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700',
          open && 'ring-brand-500/30 ring-2'
        )}
      >
        {TriggerIcon && <TriggerIcon className="h-4 w-4 shrink-0 text-gray-400" />}
        <span className="truncate">
          <bdi>{displayLabel}</bdi>
        </span>
        <ChevronDown
          className={clsx(
            'h-4 w-4 shrink-0 text-gray-400 transition-transform',
            open && 'rotate-180'
          )}
        />
      </button>

      <FloatingPanel
        open={open}
        onClose={() => setOpen(false)}
        triggerRef={triggerRef}
        placement={{ side: 'bottom', align, offset: 4 }}
        role="menu"
        tabIndex={-1}
        aria-label={label}
        onKeyDown={onMenuKeyDown}
        className="min-w-[180px] overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg outline-none dark:border-gray-700 dark:bg-gray-800"
      >
        {options.map((opt, idx) => {
          if (isDivider(opt)) {
            return (
              <div
                key={`divider-${idx}`}
                role="separator"
                className="my-1 border-t border-gray-100 dark:border-gray-800"
              />
            );
          }
          const Icon = opt.icon;
          const isSelected = opt.value === value;
          return (
            <button
              key={opt.value}
              type="button"
              role="menuitemradio"
              aria-checked={isSelected}
              disabled={opt.disabled}
              onClick={() => {
                setValue(opt.value);
                closeAndRefocus();
              }}
              className={clsx(
                'focus-visible:focus-indicator py-row-8 flex w-full items-center gap-2 px-4 text-start text-sm transition-colors focus-visible:ring-inset disabled:cursor-not-allowed disabled:opacity-50',
                isSelected
                  ? 'bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400'
                  : 'text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-white/5'
              )}
            >
              {Icon && <Icon className="h-4 w-4 shrink-0 text-gray-400" />}
              <span className="flex-1 truncate">
                <bdi>{opt.label}</bdi>
              </span>
              {isSelected && <Check className="text-brand-500 h-3.5 w-3.5 shrink-0" />}
            </button>
          );
        })}
      </FloatingPanel>
    </div>
  );
};
