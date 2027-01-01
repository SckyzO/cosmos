import { clsx } from 'clsx';
import { Check } from 'lucide-react';
import { useId, useState, type Ref } from 'react';
import { useControllableState } from '../hooks/useControllableState';
import { useLabels } from '../labels/labelsContext';
import { markInk, normalizeHex } from './colorHex';
import { useFieldA11y, type FieldA11yProps } from './fieldA11y';
import { FIELD_PAD_X, FIELD_PLACEHOLDER, fieldClass, type FieldSize } from './fieldRecipe';
import { FieldHelp } from './FieldHelp';
import { fieldHelp } from './fieldHelpModel';
import { COLOR_INPUT_LABELS, type ColorInputLabels } from './labels';
import { onRadioGroupKeyDown, radioTabIndex } from './radioGroupA11y';
import { RequiredMark } from './RequiredMark';

export type ColorPreset = {
  /** The colour as a hex: `#14b8a6`, `#1ba` or `14b8a6`. Stored lowercase as `#rrggbb`. */
  value: string;
  /** The colour's name ("Teal"): what a screen reader announces, never the hex alone. */
  label: string;
};

// The eight Tailwind 500 hues, as plain data: a colour a user stored must not move when the theme
// or the accent does.
// The eight Tailwind 500 hues, named by the labels.
const defaultPresets = (labels: ColorInputLabels): ColorPreset[] => [
  { value: '#ef4444', label: labels.red },
  { value: '#f97316', label: labels.orange },
  { value: '#f59e0b', label: labels.amber },
  { value: '#22c55e', label: labels.green },
  { value: '#14b8a6', label: labels.teal },
  { value: '#3b82f6', label: labels.blue },
  { value: '#8b5cf6', label: labels.violet },
  { value: '#ec4899', label: labels.pink },
];

// The space between the swatch and the code follows the field's own padding, so the swatch has as
// much air on its end as on its start.
const SWATCH_GAP: Record<FieldSize, string> = {
  sm: 'gap-2.5',
  md: 'gap-3',
  lg: 'gap-4',
};

export type ColorInputProps = FieldA11yProps & {
  /**
   * The field's name, above the swatches. Without it, the hex field takes `aria-label`, the label
   * of the `FormRow` it sits in, or `labels.hex`.
   */
  label?: string;
  /** Helper text under the field. It stays when there is an error, above it. */
  description?: string;
  /** Error message, under `description`. It wins over the one shown for an invalid hex draft. */
  error?: string;
  /** Height and text size of the hex field, aligned on Button's. Default `md`. */
  size?: FieldSize;
  /** Marks the field required: an asterisk after the label and `aria-required` on the hex field. */
  required?: boolean;
  /** The colour, as `#rrggbb`, when controlled. `''` is no colour. */
  value?: string;
  /** Initial colour, when uncontrolled. None when omitted. */
  defaultValue?: string;
  /**
   * Called with the lowercase `#rrggbb` when a preset is picked or a valid hex is typed. An
   * invalid draft never reaches it.
   */
  onChange?: (hex: string) => void;
  /** The swatches above the field. Default: the eight Tailwind 500 hues. `[]` for the hex field alone. */
  presets?: ColorPreset[];
  /** The texts it writes, over `LabelsProvider`'s `colorInput` and the English defaults. */
  labels?: Partial<ColorInputLabels>;
  /** Dims the swatches and the hex field: no color can be picked or typed. */
  disabled?: boolean;
  /** Merged on the wrapper. */
  className?: string;
  /** Ref to the hex `<input>`. */
  ref?: Ref<HTMLInputElement>;
};

/**
 * ColorInput — a colour as a row of named preset swatches (a radio group) and a hex field with a
 * preview square. The field keeps a draft while typing: `#abc`, `abc` and `#aabbcc` all give
 * `#aabbcc`, and only a valid hex reaches `onChange`. Leaving the field with an invalid draft shows
 * an error and keeps the value. There is no native colour input: it can't be styled and differs
 * per browser.
 */
export const ColorInput = ({
  label,
  description,
  error,
  size = 'md',
  required,
  value: valueProp,
  defaultValue = '',
  onChange,
  presets: presetsProp,
  labels: ownLabels,
  disabled = false,
  className,
  ref,
  ...a11y
}: ColorInputProps) => {
  const labels = useLabels('colorInput', COLOR_INPUT_LABELS, ownLabels);
  const presets = presetsProp ?? defaultPresets(labels);
  const id = useId();
  const inputId = a11y.id ?? `${id}-hex`;
  const [value, setValue] = useControllableState({
    value: valueProp,
    defaultValue,
    onChange,
    name: 'ColorInput.value',
  });
  const hex = normalizeHex(value);

  // What the user typed. A new value from outside (a preset, the host) replaces it, unless the
  // draft already reads as that value ("abc" while the value is "#aabbcc").
  const [draft, setDraft] = useState(value);
  const [shown, setShown] = useState(value);
  if (shown !== value) {
    setShown(value);
    if (normalizeHex(draft) !== hex) setDraft(value);
  }
  // Set on leaving the field with a draft that is not a colour; cleared by the next keystroke.
  const [leftInvalid, setLeftInvalid] = useState(false);

  const fieldA11y = useFieldA11y({ ...a11y, id: inputId }, { ownLabel: !!label });
  const message = error ?? (leftInvalid ? labels.invalid : undefined);
  const help = fieldHelp(id, { description, error: message });
  const checked = presets.findIndex((p) => normalizeHex(p.value) === hex);

  const pick = (preset: ColorPreset) => {
    setLeftInvalid(false);
    setValue(normalizeHex(preset.value) ?? preset.value);
  };

  return (
    <div className={clsx('block', className)}>
      {label && (
        <label
          htmlFor={inputId}
          className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300"
        >
          {required ? (
            <span>
              {label}
              <RequiredMark />
            </span>
          ) : (
            label
          )}
        </label>
      )}
      {presets.length > 0 && (
        <div
          role="radiogroup"
          aria-label={labels.presets}
          onKeyDown={onRadioGroupKeyDown}
          className="mb-2.5 flex flex-wrap gap-2"
        >
          {presets.map((preset, i) => {
            const on = i === checked;
            const presetHex = normalizeHex(preset.value) ?? preset.value;
            return (
              <button
                key={`${preset.value}-${preset.label}`}
                type="button"
                role="radio"
                aria-checked={on}
                aria-label={preset.label}
                title={preset.label}
                disabled={disabled}
                tabIndex={radioTabIndex(on, i, checked !== -1)}
                onClick={() => pick(preset)}
                style={{ backgroundColor: presetHex }}
                // The border (15% black, 25% white in the dark themes) makes a pale or a dark
                // preset read on every surface. The selected swatch is ringed in the text
                // colour, set off by the panel colour; the accent ring of keyboard focus takes its
                // place, and the check still marks it. Forced colors paint no shadow: the check is
                // the mark there, and a ring is the focus.
                className={clsx(
                  'flex size-8 shrink-0 items-center justify-center rounded-full border border-black/15 p-0 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/25',
                  'focus-visible:focus-indicator',
                  on &&
                    'ring-(color:--color-text-primary) ring-offset-2 ring-offset-(color:--color-bg-panel) not-focus-visible:ring-2'
                )}
              >
                {/* The colour is what a swatch says. Forced colors repaint the button, its border
                    and its focus ring in the system's colours, and leave this part alone. */}
                <span
                  aria-hidden
                  className="flex size-full items-center justify-center rounded-full forced-color-adjust-none"
                  style={{ backgroundColor: presetHex }}
                >
                  {on && (
                    <Check
                      className="size-4"
                      strokeWidth={3}
                      style={{ color: markInk(presetHex) }}
                    />
                  )}
                </span>
              </button>
            );
          })}
        </div>
      )}
      <div
        // A hex colour reads left to right in any page: the swatch and the code are an island, so
        // the digits, the caret and the swatch beside them keep their order.
        dir="ltr"
        className={clsx(
          'flex w-50 max-w-full items-center',
          SWATCH_GAP[size],
          fieldClass({ size, invalid: !!message, within: true }),
          FIELD_PAD_X[size],
          disabled && 'cursor-not-allowed opacity-50'
        )}
      >
        <span
          aria-hidden
          className="size-5 shrink-0 rounded-md border border-black/15 forced-color-adjust-none not-forced-colors:dark:border-white/25 forced-colors:border-[CanvasText]"
          style={{ backgroundColor: hex ?? 'transparent' }}
        />
        <input
          ref={ref}
          {...fieldA11y}
          aria-describedby={
            [fieldA11y['aria-describedby'], ...help.describedBy].filter(Boolean).join(' ') ||
            undefined
          }
          aria-label={
            fieldA11y['aria-label'] ??
            (label || fieldA11y['aria-labelledby'] ? undefined : labels.hex)
          }
          aria-invalid={message ? true : undefined}
          aria-required={required || undefined}
          required={required}
          disabled={disabled}
          value={draft}
          placeholder="#000000"
          spellCheck={false}
          autoComplete="off"
          onChange={(e) => {
            setDraft(e.target.value);
            setLeftInvalid(false);
            const typed = normalizeHex(e.target.value);
            if (typed !== null && typed !== value) setValue(typed);
          }}
          onBlur={() => {
            if (draft.trim() === '' || normalizeHex(draft) !== null) {
              // Settle on the value: "abc" becomes "#aabbcc", a cleared field gets the colour back.
              setDraft(value);
            } else {
              setLeftInvalid(true);
            }
          }}
          className={clsx(
            'h-full min-w-0 flex-1 border-0 bg-transparent text-gray-900 tabular-nums focus:ring-0 focus:outline-none disabled:cursor-not-allowed dark:text-white',
            FIELD_PLACEHOLDER
          )}
        />
      </div>
      <FieldHelp help={help} description={description} />
    </div>
  );
};
