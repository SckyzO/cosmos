import { clsx } from 'clsx';
import { Check, Save } from 'lucide-react';
import type { ElementType, Ref } from 'react';
import { useLabels } from '../labels/labelsContext';
import { Button, type ButtonProps } from './Button';
import { STATEFUL_SAVE_BUTTON_LABELS, type StatefulSaveButtonLabels } from './labels';

export type SaveState = 'idle' | 'dirty' | 'saving' | 'saved' | 'error';

type StateConfig = {
  /** The key of `StatefulSaveButtonLabels` the state reads. */
  label: keyof StatefulSaveButtonLabels;
  icon?: ElementType;
  intent?: ButtonProps['intent'];
  loading?: boolean;
  cls?: string;
};

const STATE_CONFIG: Record<SaveState, StateConfig> = {
  idle: { label: 'save', icon: Save },
  dirty: { label: 'save', icon: Save, cls: 'animate-pulse motion-reduce:animate-none' },
  saving: { label: 'saving', loading: true },
  // The `success` intent carries the dark text on green (white on green-500 is about 2.3:1).
  saved: { label: 'saved', icon: Check, intent: 'success' },
  // What to do next, not the name of the state: the save failed, the click saves again.
  error: { label: 'retry', intent: 'danger' },
};

export type StatefulSaveButtonProps = {
  /**
   * Where the save is: the text, the icon and the color. The button ignores a click in `saving` and
   * `saved`.
   */
  state: SaveState;
  /** Called on a click, to save, or to save again after an `error`. */
  onClick: () => void;
  /** The texts it writes, over `LabelsProvider`'s `statefulSaveButton` and the English defaults. */
  labels?: Partial<StatefulSaveButtonLabels>;
  /** Classes added to the button. */
  className?: string;
  /**
   * The native button type. Default `'button'`. With `'submit'`, Enter in a field of the form
   * submits it through the button; in `saving` and `saved` the button ignores the activation, a
   * submit included.
   */
  type?: 'button' | 'submit';
  /**
   * The id of the text that says why a save is blocked (a field in error, two states that look
   * the same), written next to the button.
   */
  'aria-describedby'?: string;
  /** Ref to the `<button>`. */
  ref?: Ref<HTMLButtonElement>;
};

/**
 * StatefulSaveButton — a `Button` with 5 visual states cycling
 * idle → dirty → saving → saved → idle (or error on failure).
 */
export const StatefulSaveButton = ({
  state,
  onClick,
  labels: ownLabels,
  className,
  type = 'button',
  'aria-describedby': describedBy,
  ref,
}: StatefulSaveButtonProps) => {
  const labels = useLabels('statefulSaveButton', STATEFUL_SAVE_BUTTON_LABELS, ownLabels);
  const cfg = STATE_CONFIG[state];
  const inactive = state === 'saving' || state === 'saved';

  return (
    <Button
      ref={ref}
      intent={cfg.intent}
      icon={cfg.icon}
      loading={cfg.loading}
      // `saved` ignores clicks without the native `disabled`, which would dim it.
      aria-disabled={state === 'saved' || undefined}
      aria-describedby={describedBy}
      type={type}
      // A `saved` submit button is not natively disabled, so its click would still submit the form.
      onClick={inactive ? (event) => event.preventDefault() : () => onClick()}
      className={clsx(cfg.cls, className)}
    >
      {labels[cfg.label]}
    </Button>
  );
};
