import { useContext } from 'react';
import { FormRowContext } from '../ui/formRowContext';

/** Naming props shared by the bare controls that can sit in a FormRow. */
export type FieldA11yProps = {
  /** The `id` of the control itself: its input, its button, or its group of radios. */
  id?: string;
  /** Names the control when no visible text does. It wins over the label of a `FormRow`. */
  'aria-label'?: string;
  /**
   * Ids of the elements that name the control, ahead of `aria-label`. Without either, nor a `label`
   * of its own, the control takes the label of the `FormRow` it sits in.
   */
  'aria-labelledby'?: string;
  /**
   * Ids of the elements that describe the control. Without it, the description of the `FormRow` it
   * sits in.
   */
  'aria-describedby'?: string;
};

/**
 * Resolves a control's naming attributes: explicit props first, then the
 * enclosing FormRow's label and description. `ownLabel` skips the row label
 * for a control that already renders its own (a Toggle with `label`).
 */
export const useFieldA11y = (
  {
    id,
    'aria-label': ariaLabel,
    'aria-labelledby': labelledBy,
    'aria-describedby': describedBy,
  }: FieldA11yProps,
  { ownLabel = false }: { ownLabel?: boolean } = {}
) => {
  const row = useContext(FormRowContext);
  const rowLabel = ariaLabel || ownLabel ? undefined : row?.labelId;
  return {
    id,
    'aria-label': ariaLabel,
    'aria-labelledby': labelledBy ?? rowLabel,
    'aria-describedby': describedBy ?? row?.descriptionId,
  };
};
