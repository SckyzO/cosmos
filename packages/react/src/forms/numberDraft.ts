import { useState, type ChangeEvent, type KeyboardEvent } from 'react';

type NumberDraftOptions = {
  value: number;
  onChange: (v: number) => void;
  min: number;
  max: number;
  /** Whole numbers only: a decimal is rounded when the field is committed. Default `false`. */
  integer?: boolean;
};

type NumberRange = { min: number; max: number; integer?: boolean };

/**
 * The number a text being typed stands for, when it may reach `onChange`: a finite number within
 * `min`…`max`, and a whole one in `integer` mode. `undefined` while the text is on its way to one.
 */
export const typedNumber = (text: string, { min, max, integer }: NumberRange) => {
  const n = parseFloat(text);
  if (!Number.isFinite(n) || n < min || n > max) return undefined;
  return integer && !Number.isInteger(n) ? undefined : n;
};

/**
 * What leaving the field, or Enter, makes of its text: a number is rounded (`integer`, to the
 * nearest whole number, halves up) and then clamped to `min`…`max`; text that holds no number gives
 * the current value back. `text` is what the field shows afterwards, `value` what it holds, and
 * `changed` tells whether `onChange` is due.
 */
export const commitNumber = (
  text: string,
  current: number,
  { min, max, integer }: NumberRange
): { text: string; value: number; changed: boolean } => {
  const n = parseFloat(text);
  if (!Number.isFinite(n)) return { text: String(current), value: current, changed: false };
  const rounded = integer ? Math.round(n) : n;
  const value = Math.min(max, Math.max(min, rounded));
  return { text: String(value), value, changed: value !== current };
};

/**
 * Props for the text field of a number control. The field keeps what the user
 * types, so they can clear it, type a sign first or pass outside the range on
 * the way to a valid value; only a number within `min`…`max` reaches
 * `onChange`. Leaving the field, or Enter, commits it (`commitNumber`): an
 * out-of-range number is clamped, and the value comes back when the field
 * holds no number. Enter is not prevented, so a form's submit follows it and
 * reads the committed value.
 */
export const useNumberDraft = ({ value, onChange, min, max, integer }: NumberDraftOptions) => {
  const [draft, setDraft] = useState(String(value));

  // A new value from outside (the buttons, the app) replaces the draft, unless
  // the draft already reads as that value ("1." while typing "1.5").
  const [shown, setShown] = useState(value);
  if (shown !== value) {
    setShown(value);
    if (parseFloat(draft) !== value) setDraft(String(value));
  }

  const commit = () => {
    const done = commitNumber(draft, value, { min, max, integer });
    setDraft(done.text);
    if (done.changed) onChange(done.value);
  };

  return {
    value: draft,
    onChange: (e: ChangeEvent<HTMLInputElement>) => {
      setDraft(e.target.value);
      const n = typedNumber(e.target.value, { min, max, integer });
      if (n !== undefined) onChange(n);
    },
    onBlur: commit,
    onKeyDown: (e: KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter' && !e.nativeEvent.isComposing) commit();
    },
  };
};
