import { useContext } from 'react';
import { FormRowContext } from '../ui/formRowContext';

/** Naming props shared by the bare controls that can sit in a FormRow. */
export type FieldA11yProps = {
  id?: string;
  'aria-label'?: string;
  'aria-labelledby'?: string;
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
