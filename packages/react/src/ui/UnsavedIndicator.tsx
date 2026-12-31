import { clsx } from 'clsx';
import { useLabels } from '../labels/labelsContext';
import { UNSAVED_INDICATOR_LABELS, type UnsavedIndicatorLabels } from './labels';

export type UnsavedIndicatorProps = {
  /** Whether there are changes to save. Nothing is drawn while `false`. */
  visible: boolean;
  /** The texts it writes, over `LabelsProvider`'s `unsavedIndicator` and the English defaults. */
  labels?: Partial<UnsavedIndicatorLabels>;
  className?: string;
};

/**
 * UnsavedIndicator — small amber label shown when a form has unsaved changes.
 * Pair with StatefulSaveButton in a header or toolbar.
 */
export const UnsavedIndicator = ({
  visible,
  labels: ownLabels,
  className,
}: UnsavedIndicatorProps) => {
  const labels = useLabels('unsavedIndicator', UNSAVED_INDICATOR_LABELS, ownLabels);
  if (!visible) return null;
  return (
    <span className={clsx('text-xs font-medium text-amber-700 dark:text-amber-400', className)}>
      {labels.unsaved}
    </span>
  );
};
