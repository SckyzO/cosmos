import { clsx } from 'clsx';
import { useId, type ReactNode } from 'react';
import { TooltipHelp } from '../ui/Tooltip';
import { FormRowContext, type FormRowIds } from '../ui/formRowContext';
import { TEXT_ROOM, TITLE_ROOM } from '../ui/textRoom';

export type FormRowProps = {
  /**
   * The setting's name. A node may carry a sign beside the words (a warning); its text names the
   * control, so mark a decorative icon `aria-hidden` or give a meaningful one a name of its own.
   */
  label: ReactNode;
  /** A muted line under the label, read as the description of the control. */
  description?: string;
  /** Renders a `(?)` help icon next to the label. */
  tooltip?: string;
  /**
   * The control. A function gets the ids of the label and the description, for a control that does
   * not read the row by itself (a native `<select>`): `aria-labelledby={labelId}` and
   * `aria-describedby={descriptionId}`. A wrapper component between the row and the control
   * swallows what a `cloneElement` would hand it, so the ids come as arguments.
   */
  children: ReactNode | ((ids: FormRowIds) => ReactNode);
  className?: string;
};

/**
 * FormRow — horizontal setting row : label (+ optional description and help)
 * at the start, control at the end. Below `sm` the label and its description stack
 * above the control, which takes the row's width; a switch (`Toggle`) stays beside its
 * label, as phones show a setting that turns on and off. Pair multiple FormRows inside a
 * `divide-y` container to build settings panels. The Cosmos controls inside (Input, Textarea,
 * Select, Toggle, NumberInput, PhoneInput, SearchInput, SegmentedControl, ColorInput, IconPicker,
 * MarkStylePicker, the card fields, AccentPicker, OptionPicker, PalettePicker) take the label as
 * their name and the description as their description, unless they have a name of their own
 * (`aria-label`, or their `label` when they have one). Any other control takes a function as
 * `children` and puts the ids it is given on itself, or has its own `aria-label`.
 */
export const FormRow = ({ label, description, tooltip, children, className }: FormRowProps) => {
  const id = useId();
  const labelId = `${id}-label`;
  const descriptionId = description ? `${id}-desc` : undefined;
  const ids = { labelId, descriptionId };
  return (
    <div
      className={clsx(
        'flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-x-4',
        'has-[[role=switch]]:flex-row has-[[role=switch]]:flex-nowrap has-[[role=switch]]:items-center has-[[role=switch]]:justify-between has-[[role=switch]]:gap-4',
        className
      )}
    >
      <div className="min-w-0 flex-1 sm:flex-auto">
        <p
          className={clsx(
            'flex items-center gap-1.5 text-sm font-medium text-gray-700 dark:text-gray-300',
            TITLE_ROOM
          )}
        >
          <span id={labelId}>{label}</span>
          {tooltip && <TooltipHelp text={tooltip} />}
        </p>
        {description && (
          <p
            id={descriptionId}
            className={clsx('mt-0.5 text-xs text-gray-500 dark:text-gray-400', TEXT_ROOM)}
          >
            {description}
          </p>
        )}
      </div>
      <div className="max-w-full shrink-0">
        <FormRowContext.Provider value={ids}>
          {typeof children === 'function' ? children(ids) : children}
        </FormRowContext.Provider>
      </div>
    </div>
  );
};
