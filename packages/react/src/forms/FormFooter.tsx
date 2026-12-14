import { clsx } from 'clsx';
import { useEffect, useRef, type ReactNode } from 'react';
import { scrollContainerOf } from '../hooks/scrollContainer';
import { useLabels } from '../labels/labelsContext';
import { Button, type ButtonIntent, type ButtonVariant } from '../ui/Button';
import { claimScrollPaddingBottom } from './footerScrollPadding';
import { FORM_FOOTER_LABELS, type FormFooterLabels } from './labels';

export type FormFooterAlign = 'end' | 'between';

export type FormFooterProps = {
  /** Cancel button handler. Hidden when omitted. */
  onCancel?: () => void;
  /** When true, the submit button shows a spinner and is disabled. */
  submitting?: boolean;
  /** Disable the submit button (e.g. form invalid / not dirty). */
  submitDisabled?: boolean;
  /** Emphasis of the submit button. Default `primary`. */
  submitVariant?: ButtonVariant;
  /** Meaning of the submit button. `danger` for a destructive submit. Default `brand`. */
  submitIntent?: ButtonIntent;
  /** Form name attribute (used by submit when the button is outside the form). */
  formId?: string;
  /** Where to render the buttons: `end` is the end edge (the left one in right to left). Default `end`. */
  align?: FormFooterAlign;
  /** Render a top border separator. Default `true`. */
  bordered?: boolean;
  /**
   * A bar stuck to the bottom of its scroll container (the nearest scrollable ancestor, or the
   * page): a raised surface, border, shadow and padding of its own, so `bordered` does not apply.
   * While it is mounted it sets `scroll-padding-bottom` on that container to its own height plus
   * its 16px offset, so a field that takes the focus is scrolled clear of the bar, and puts the
   * previous value back when it goes: the one it read when it mounted, or the first footer's of
   * the container. The container is found once, when the footer mounts (a footer moved to another
   * scroll box mounts again), and the offset is the `bottom` the bar has at each measure. With two
   * sticky footers in one container the last one mounted wins. Default `false`.
   */
  sticky?: boolean;
  /** Id of the element that says why the submit button is disabled, for its `aria-describedby`. */
  submitDescribedBy?: string;
  /** Optional content shown opposite the buttons (helper text, last-saved indicator…). */
  extra?: ReactNode;
  /** Replace the entire button row (still keeps padding + border). */
  children?: ReactNode;
  /** The texts it writes, over `LabelsProvider`'s `formFooter` and the English defaults. */
  labels?: Partial<FormFooterLabels>;
  className?: string;
};

export const FormFooter = ({
  onCancel,
  submitting = false,
  submitDisabled = false,
  submitVariant = 'primary',
  submitIntent = 'brand',
  formId,
  align = 'end',
  bordered = true,
  sticky = false,
  submitDescribedBy,
  extra,
  children,
  labels: ownLabels,
  className,
}: FormFooterProps) => {
  const labels = useLabels('formFooter', FORM_FOOTER_LABELS, ownLabels);
  const rootRef = useRef<HTMLDivElement>(null);

  // The container scrolls under the bar: it keeps what takes the focus above it.
  useEffect(() => {
    const bar = rootRef.current;
    if (!sticky || !bar) return;
    const claim = claimScrollPaddingBottom(scrollContainerOf(bar) ?? document.documentElement);
    // The bar's height plus its distance from the edge (`bottom-4`, or the host's own).
    const measure = () =>
      claim.set(
        bar.getBoundingClientRect().height + (parseFloat(getComputedStyle(bar).bottom) || 0)
      );
    measure();
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
    observer?.observe(bar);
    return () => {
      observer?.disconnect();
      claim.release();
    };
  }, [sticky]);
  const buttons = children ?? (
    <>
      {onCancel && (
        <Button type="button" variant="secondary" onClick={() => onCancel()} disabled={submitting}>
          {labels.cancel}
        </Button>
      )}
      <Button
        type="submit"
        variant={submitVariant}
        intent={submitIntent}
        loading={submitting}
        disabled={submitDisabled || submitting}
        form={formId}
        aria-describedby={submitDescribedBy}
      >
        {labels.submit}
      </Button>
    </>
  );

  return (
    <div
      ref={rootRef}
      className={clsx(
        'flex items-center gap-3',
        sticky
          ? 'sticky bottom-4 z-10 flex-wrap rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-elevated)] px-4 py-3 shadow-lg'
          : ['pt-4', bordered && 'border-t border-gray-100 dark:border-gray-800'],
        align === 'between' ? 'justify-between' : 'justify-end',
        className
      )}
    >
      {extra && <div className="text-xs text-gray-500 dark:text-gray-400">{extra}</div>}
      <div className={clsx('flex items-center gap-3', (align === 'end' || sticky) && 'ms-auto')}>
        {buttons}
      </div>
    </div>
  );
};
