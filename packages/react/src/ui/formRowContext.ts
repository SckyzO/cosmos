import { createContext } from 'react';

/** What a FormRow hands to its control: the id of its label and, if it has one, of its description. */
export type FormRowIds = {
  /** The `id` of the row's label, for the control's `aria-labelledby`. */
  labelId: string;
  /**
   * The `id` of the row's description, for `aria-describedby`. `undefined` when the row has none.
   */
  descriptionId?: string;
};

/**
 * Set by FormRow so the control it wraps is named and described by the row. It lives in `ui/`,
 * not in `forms/`: Dialog and FloatingPanel clear it for what they portal, and an app that imports
 * one of them ships this file, not a form module (`react-dist.spec.ts`).
 */
export const FormRowContext = createContext<FormRowIds | null>(null);
