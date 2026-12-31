import { clsx } from 'clsx';
import { AlertTriangle, Save, Trash2, X } from 'lucide-react';
import { type ElementType, type RefObject, useId, useState } from 'react';
import { Input } from '../forms/Input';
import { useLabels } from '../labels/labelsContext';
import type { BackdropVariant } from './Backdrop';
import { Button } from './Button';
import { Dialog } from './Dialog';
import { INTENT_STYLE, type Intent } from './intent';
import { CONFIRMATION_MODAL_LABELS, type ConfirmationModalLabels } from './labels';
import { useDialogTitleId } from './overlayA11y';

export type ConfirmationModalProps = {
  /** Whether the dialog is open. The app owns it: no button closes the dialog by itself. */
  open: boolean;
  /** Default `labels.title`, 'Unsaved changes'. */
  title?: string;
  /** Default `labels.message`, 'You have unsaved changes. What would you like to do?'. */
  message?: string;
  /** Called by the Stay button, the close icon, the backdrop and Escape. */
  onClose: () => void;
  /**
   * Called by the discard button, which is only there when this is given. `onClose` is not called
   * with it.
   */
  onDiscard?: () => void;
  /**
   * Called by the Save button, which is only there when this is given. `onClose` is not called with
   * it.
   */
  onSave?: () => void;
  /**
   * Shows a spinner in the Save button, which can't be pressed meanwhile. The others still can.
   * Default `false`.
   */
  saving?: boolean;
  /** Icon of the confirm button: a lucide-react component, or `null` for none. Default `Save`. */
  icon?: ElementType | null;
  /** Hide the Save button — for simple confirm/cancel flows. */
  hideSave?: boolean;
  /**
   * What the dialog warns about. `warning` (default) is the amber triangle and a quiet discard
   * button; `danger` is a red tile with a trash icon and a solid red discard button.
   */
  intent?: Extract<Intent, 'warning' | 'danger'>;
  /**
   * Text the user has to type, exactly (case-sensitive), before the discard action is enabled:
   * a field appears, and Enter in it triggers `onDiscard` once it matches. The field is empty each
   * time the dialog opens.
   */
  requireText?: string;
  /** The texts it writes, over `LabelsProvider`'s `confirmationModal` and the English defaults. */
  labels?: Partial<ConfirmationModalLabels>;
  /**
   * The scrim behind the dialog: `dim` (default) is the colour alone, `blur` blurs the page by
   * 8px under a light veil, `blur-dark` under a dark one. See `Backdrop`.
   */
  backdrop?: BackdropVariant;
  /**
   * The element that takes the focus back when it closes. Focus goes out, first match wins: this,
   * what had the focus when it opened, then, when that is gone or inert (a menu item whose menu
   * closed), what had the focus when the overlay it sat in opened, and so on. Without any of
   * them the focus is left where the browser puts it.
   */
  returnFocus?: RefObject<HTMLElement | null>;
};

/**
 * ConfirmationModal — focused dialog for unsaved-changes guards or
 * destructive-action confirmation. Three actions: Stay (cancel) /
 * Discard (negative) / Save (primary). Set `hideSave` for binary confirm.
 *
 * Built on the dialog `Modal` uses: portaled into `document.body`, focus
 * trapped inside and given back on close, an `alertdialog` named by its title
 * and described by its message. The Stay button, the close icon, the backdrop
 * and `Escape` call `onClose`.
 */
export const ConfirmationModal = ({
  open,
  onClose,
  backdrop,
  returnFocus,
  ...content
}: ConfirmationModalProps) => {
  const messageId = useId();
  return (
    <Dialog
      open={open}
      onClose={onClose}
      backdrop={backdrop}
      role="alertdialog"
      ariaDescribedBy={messageId}
      returnFocus={returnFocus}
    >
      <ConfirmationContent {...content} onClose={onClose} messageId={messageId} />
    </Dialog>
  );
};

// Rendered inside the Dialog, so the title can take the id the dialog is labelled by.
const ConfirmationContent = ({
  title: titleProp,
  message: messageProp,
  labels: ownLabels,
  onClose,
  onDiscard,
  onSave,
  saving = false,
  icon = Save,
  hideSave = false,
  intent = 'warning',
  requireText,
  messageId,
}: Omit<ConfirmationModalProps, 'open'> & { messageId: string }) => {
  const labels = useLabels('confirmationModal', CONFIRMATION_MODAL_LABELS, ownLabels);
  const title = titleProp ?? labels.title;
  const message = messageProp ?? labels.message;
  const titleId = useDialogTitleId();
  // Rendered inside the Dialog, which unmounts its content once it has closed: the field starts empty.
  const [typed, setTyped] = useState('');
  const danger = intent === 'danger';
  const confirmed = requireText === undefined || typed === requireText;
  return (
    <>
      <div className="flex items-start gap-4 p-6">
        <div
          className={clsx(
            'flex h-10 w-10 shrink-0 items-center justify-center rounded-full',
            danger ? INTENT_STYLE.danger.tile : 'bg-amber-50 dark:bg-amber-500/10'
          )}
        >
          {danger ? (
            <Trash2 className={clsx('h-5 w-5', INTENT_STYLE.danger.iconColor)} aria-hidden />
          ) : (
            <AlertTriangle className="h-5 w-5 text-amber-500" aria-hidden />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <h3 id={titleId} className="font-semibold text-gray-900 dark:text-white">
            <bdi>{title}</bdi>
          </h3>
          <p id={messageId} className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            {message}
          </p>
          {requireText !== undefined && (
            <div className="mt-4">
              <Input
                label={labels.requireText(requireText)}
                value={typed}
                onChange={(e) => setTyped(e.target.value)}
                onKeyDown={(e) => {
                  // isComposing: the Enter that confirms an IME candidate must not act.
                  if (e.key === 'Enter' && !e.nativeEvent.isComposing && confirmed) {
                    e.preventDefault();
                    onDiscard?.();
                  }
                }}
                placeholder={requireText}
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
              />
            </div>
          )}
        </div>
        <Button
          variant="ghost"
          shape="circle"
          size="sm"
          icon={X}
          onClick={() => onClose()}
          aria-label={labels.close}
          className="-me-2 -mt-1 shrink-0"
        />
      </div>

      <div className="flex flex-nowrap items-center justify-end gap-2 border-t border-gray-100 px-6 py-4 dark:border-gray-800">
        <Button variant="secondary" onClick={() => onClose()} className="shrink-0">
          {labels.stay}
        </Button>
        {onDiscard && (
          <Button
            variant={danger ? 'primary' : 'secondary'}
            intent="danger"
            disabled={!confirmed}
            onClick={() => onDiscard()}
            className="shrink-0"
          >
            {labels.discard}
          </Button>
        )}
        {!hideSave && onSave && (
          <Button
            icon={icon ?? undefined}
            loading={saving}
            onClick={() => onSave()}
            className="shrink-0"
          >
            {labels.save}
          </Button>
        )}
      </div>
    </>
  );
};
