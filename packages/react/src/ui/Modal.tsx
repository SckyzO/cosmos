import { clsx } from 'clsx';
import { AlertTriangle, CheckCircle2, Info, X, XCircle, type LucideIcon } from 'lucide-react';
import {
  createContext,
  useCallback,
  useContext,
  useId,
  useState,
  type ReactNode,
  type RefObject,
} from 'react';
import { useLabels } from '../labels/labelsContext';
import { Button, type ButtonIntent } from './Button';
import type { BackdropVariant } from './Backdrop';
import { Dialog } from './Dialog';
import type { Intent } from './intent';
import { MODAL_LABELS, type ModalLabels } from './labels';
import { dialogDescriptionId, useDialogName, useDialogTitleId } from './overlayA11y';

export type ModalSize = 'sm' | 'md' | 'lg' | 'xl' | 'full';

export type ModalProps = {
  /**
   * Whether the dialog is open. Always controlled: `onClose` asks, and the host sets it to `false`.
   * Keep the `Modal` rendered while closed, so that it can fade out.
   */
  open: boolean;
  /**
   * Called when the user asks to close it: Escape or a click on the backdrop. The close button of
   * `Modal.Header` calls the `onClose` of the header.
   */
  onClose: () => void;
  /**
   * The width: `sm` 384px, `md` 448px, `lg` 512px, `xl` 672px, or `full` for the whole screen.
   * Default `md`.
   */
  size?: ModalSize;
  /**
   * The scrim behind the dialog: `dim` (default) is the colour alone, `blur` blurs the page by
   * 8px under a light veil, `blur-dark` under a dark one. See `Backdrop`.
   */
  backdrop?: BackdropVariant;
  /** Classes added to the dialog. */
  className?: string;
  /**
   * Accessible name for the dialog when it has no `Modal.Header` title to point
   * at. When a `Modal.Header title=…` is present, the dialog is labelled by it
   * automatically and this is unnecessary.
   */
  ariaLabel?: string;
  /**
   * The id of the element that describes the dialog, for `aria-describedby`: what it asks, the
   * list of what it changes. Without it, the description of `Modal.Header` describes the dialog.
   */
  ariaDescribedBy?: string;
  /**
   * The element that takes the focus when it opens. Focus goes in, first match wins: this, an
   * element inside that already has the focus (`autoFocus`), the first focusable element, the
   * dialog itself.
   */
  initialFocus?: RefObject<HTMLElement | null>;
  /**
   * The element that takes the focus back when it closes. Focus goes out, first match wins: this,
   * what had the focus when it opened, then, when that is gone or inert (a menu item whose menu
   * closed), what had the focus when the overlay it sat in opened, and so on. Without any of
   * them the focus is left where the browser puts it.
   */
  returnFocus?: RefObject<HTMLElement | null>;
  /** The texts it writes (the close button of `Modal.Header`), over `LabelsProvider`'s `modal` and the English defaults. */
  labels?: Partial<ModalLabels>;
  /** `Modal.Header`, `Modal.Body` and `Modal.Footer`, or any content. */
  children: ReactNode;
};

// What the root's `labels` prop gave, for `Modal.Header`.
const ModalLabelsContext = createContext<Partial<ModalLabels> | undefined>(undefined);

const Root = ({ labels, ...props }: ModalProps) => (
  <ModalLabelsContext value={labels}>
    <Dialog {...props} />
  </ModalLabelsContext>
);

export type ModalHeaderProps = {
  /** The title, a heading. It names the dialog. */
  title?: ReactNode;
  /** A line under the title. It describes the dialog for a screen reader. */
  description?: ReactNode;
  /**
   * Shows the close button, which calls it: pass the `onClose` of the `Modal`. Without it the
   * header has no close button.
   */
  onClose?: () => void;
  /** Classes added to the header. */
  className?: string;
  /** Anything else, under the title and the description. */
  children?: ReactNode;
};

const Header = ({ title, description, onClose, className, children }: ModalHeaderProps) => {
  const labels = useLabels('modal', MODAL_LABELS, useContext(ModalLabelsContext));
  const titleId = useDialogTitleId();
  return (
    <div
      className={clsx(
        'flex shrink-0 items-start justify-between gap-4 border-b border-gray-200 px-5 py-4 dark:border-gray-800',
        className
      )}
    >
      <div className="min-w-0 flex-1">
        {title && (
          <h2 id={titleId} className="text-base font-semibold text-gray-900 dark:text-gray-100">
            <bdi>{title}</bdi>
          </h2>
        )}
        {description && (
          <p
            id={titleId && dialogDescriptionId(titleId)}
            className="mt-1 text-sm text-gray-500 dark:text-gray-400"
          >
            <bdi>{description}</bdi>
          </p>
        )}
        {children}
      </div>
      {onClose && (
        <button
          type="button"
          onClick={() => onClose()}
          aria-label={labels.close}
          className="focus-visible:focus-indicator h-ctrl-32 w-ctrl-32 flex shrink-0 items-center justify-center rounded-lg text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-white/5 dark:hover:text-gray-300"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
};

export type ModalBodyProps = {
  /**
   * The name a screen reader gives the body while it scrolls and is a Tab stop. Without it, the
   * body takes the name of the dialog: the `ariaLabel` of `Modal`, or the title of `Modal.Header`.
   * Give it in a dialog that has neither, or to tell two bodies of one dialog apart.
   */
  ariaLabel?: string;
  className?: string;
  /** The content. It scrolls in a dialog taller than the screen. */
  children: ReactNode;
};

const Body = ({ ariaLabel, className, children }: ModalBodyProps) => {
  // In a dialog taller than the screen the body shrinks and scrolls. While it scrolls it is a Tab
  // stop, so the keyboard scrolls it too, even when it holds no control. Measured as it resizes,
  // and as its content does, which changes no size of its own once the body is capped.
  const [scrolls, setScrolls] = useState(false);
  // A Tab stop needs a name, and a `div` takes none: it is a region while it scrolls, and a plain
  // `div` when it does not, or when nothing names it.
  const dialog = useDialogName();
  const label = ariaLabel ?? dialog.label;
  const labelledBy = label ? undefined : dialog.titleId;
  const region = scrolls && (label || labelledBy);
  const watchOverflow = useCallback((el: HTMLDivElement | null) => {
    if (!el) return;
    const measure = () => setScrolls(el.scrollHeight > el.clientHeight);
    const resizes = new ResizeObserver(measure);
    const observeAll = () => {
      resizes.disconnect();
      resizes.observe(el);
      for (const child of el.children) resizes.observe(child);
    };
    const mutations = new MutationObserver(observeAll);
    mutations.observe(el, { childList: true });
    observeAll();
    // At once as well: the observers answer after the frame is laid out, and the first frame must
    // already have the Tab stop.
    measure();
    return () => {
      mutations.disconnect();
      resizes.disconnect();
    };
  }, []);
  return (
    <div
      ref={watchOverflow}
      tabIndex={scrolls ? 0 : undefined}
      role={region ? 'region' : undefined}
      aria-label={region ? label : undefined}
      aria-labelledby={region ? labelledBy : undefined}
      className={clsx(
        // `relative`: an absolutely positioned element inside (a text for screen readers alone)
        // scrolls with the body, instead of adding to the height of the panel.
        'focus-visible:focus-indicator relative min-h-0 overflow-y-auto px-5 py-4 focus-visible:ring-inset',
        className
      )}
    >
      {children}
    </div>
  );
};

const Footer = ({
  children,
  className,
}: {
  /** The actions, at the end of the line, under a body that scrolls without them. */
  children: ReactNode;
  className?: string;
}) => (
  <div
    className={clsx(
      'flex shrink-0 items-center justify-end gap-2 border-t border-gray-200 bg-gray-50 px-5 py-3 dark:border-gray-800 dark:bg-gray-800/50',
      className
    )}
  >
    {children}
  </div>
);

// ── Alert (convenience) ──────────────────────────────────────────────────────

export type ModalAlertIntent = Extract<Intent, 'info' | 'warning' | 'danger' | 'success'>;

const ALERT_ICON: Record<ModalAlertIntent, LucideIcon> = {
  info: Info,
  warning: AlertTriangle,
  danger: XCircle,
  success: CheckCircle2,
};

const ALERT_CHIP: Record<ModalAlertIntent, string> = {
  info: 'bg-blue-100 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400',
  warning: 'bg-amber-100 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400',
  danger: 'bg-red-100 text-red-600 dark:bg-red-500/15 dark:text-red-400',
  success: 'bg-green-100 text-green-600 dark:bg-green-500/15 dark:text-green-400',
};

// The confirm button is red for a danger alert, and the accent otherwise.
const ALERT_BUTTON_INTENT: Record<ModalAlertIntent, ButtonIntent> = {
  info: 'brand',
  warning: 'brand',
  danger: 'danger',
  success: 'brand',
};

export type ModalAlertLayout = 'centered' | 'horizontal';

export type ModalAlertProps = {
  /** Whether the alert is open. */
  open: boolean;
  /**
   * Called by Escape and the backdrop, and by the two buttons unless `onConfirm` and `onCancel` are
   * given.
   */
  onClose: () => void;
  /** The icon and its color. `danger` also turns the primary button red. */
  intent?: ModalAlertIntent;
  /** What happened, or the question asked. It names the dialog. */
  title: string;
  /** The text under the title, read as the description of the dialog. None when omitted. */
  message?: ReactNode;
  /** Cancel action label. When omitted, no cancel button is rendered. */
  cancelLabel?: string;
  /** Called when the primary action is clicked. Defaults to `onClose`. */
  onConfirm?: () => void;
  /** Called when Cancel is clicked. Defaults to `onClose`. */
  onCancel?: () => void;
  /** When true, the primary button shows a spinner and both buttons are disabled. */
  loading?: boolean;
  /**
   * Visual layout. `centered` (default): icon + title + buttons stacked
   * vertically and centered.
   * `horizontal`: icon before the title/message, with buttons in
   * a separate gray footer aligned to the end.
   */
  layout?: ModalAlertLayout;
  /**
   * In `centered` layout, render the primary action as a single
   * full-width button.
   * Has no effect in `horizontal` layout.
   */
  fullWidthAction?: boolean;
  /** The scrim behind the alert, as `Modal`'s `backdrop`. Default `dim`. */
  backdrop?: BackdropVariant;
  /**
   * The element that takes the focus back when it closes, as `Modal`'s `returnFocus`: this, then
   * what had the focus when it opened, then the opener of the overlay that sat in, and so on.
   */
  returnFocus?: RefObject<HTMLElement | null>;
  /** The texts it writes (the primary button), over `LabelsProvider`'s `modal` and the English defaults. */
  labels?: Partial<ModalLabels>;
};

const Alert = ({
  open,
  onClose,
  intent = 'info',
  title,
  message,
  cancelLabel,
  onConfirm,
  onCancel,
  loading = false,
  layout = 'centered',
  fullWidthAction = false,
  backdrop,
  returnFocus,
  labels: ownLabels,
}: ModalAlertProps) => {
  const labels = useLabels('modal', MODAL_LABELS, ownLabels);
  const messageId = useId();
  const Icon = ALERT_ICON[intent];
  const buttonIntent = ALERT_BUTTON_INTENT[intent];
  const handleConfirm = () => (onConfirm ? onConfirm() : onClose());
  const handleCancel = () => (onCancel ? onCancel() : onClose());

  if (layout === 'horizontal') {
    return (
      <Dialog
        open={open}
        onClose={onClose}
        size="lg"
        backdrop={backdrop}
        returnFocus={returnFocus}
        ariaLabel={title}
        role="alertdialog"
        ariaDescribedBy={message ? messageId : undefined}
      >
        <div className="bg-white p-4 sm:flex sm:items-start sm:p-6 dark:bg-gray-900">
          <div
            className={clsx(
              'mx-auto flex size-12 shrink-0 items-center justify-center rounded-full sm:mx-0 sm:size-10',
              ALERT_CHIP[intent]
            )}
          >
            <Icon className="size-6" aria-hidden />
          </div>
          <div className="mt-3 text-center sm:ms-4 sm:mt-0 sm:text-start">
            <h2 className="text-base font-semibold text-gray-900 dark:text-white">
              <bdi>{title}</bdi>
            </h2>
            {message && (
              <div id={messageId} className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                {message}
              </div>
            )}
          </div>
        </div>
        <div className="flex flex-col-reverse gap-2 bg-gray-50 px-4 py-3 sm:flex-row sm:justify-end sm:gap-3 sm:px-6 dark:bg-gray-800/50">
          {cancelLabel && (
            <Button variant="secondary" disabled={loading} onClick={handleCancel}>
              {cancelLabel}
            </Button>
          )}
          <Button
            intent={buttonIntent}
            loading={loading}
            disabled={loading}
            onClick={handleConfirm}
          >
            {labels.confirm}
          </Button>
        </div>
      </Dialog>
    );
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      size="sm"
      backdrop={backdrop}
      returnFocus={returnFocus}
      ariaLabel={title}
      role="alertdialog"
      ariaDescribedBy={message ? messageId : undefined}
    >
      <div className="p-6 text-center">
        <div
          className={clsx(
            'mx-auto flex size-12 items-center justify-center rounded-full',
            ALERT_CHIP[intent]
          )}
        >
          <Icon className="size-6" aria-hidden />
        </div>
        <h2 className="mt-4 text-base font-semibold text-gray-900 dark:text-white">
          <bdi>{title}</bdi>
        </h2>
        {message && (
          <div id={messageId} className="mt-2 text-sm text-gray-600 dark:text-gray-400">
            {message}
          </div>
        )}
        <div
          className={clsx(
            'mt-5',
            fullWidthAction ? 'flex flex-col gap-2' : 'flex items-center justify-center gap-2'
          )}
        >
          {cancelLabel && (
            <Button
              variant="secondary"
              disabled={loading}
              onClick={handleCancel}
              className={clsx(fullWidthAction && 'w-full')}
            >
              {cancelLabel}
            </Button>
          )}
          <Button
            intent={buttonIntent}
            loading={loading}
            disabled={loading}
            onClick={handleConfirm}
            className={clsx(fullWidthAction && 'w-full')}
          >
            {labels.confirm}
          </Button>
        </div>
      </div>
    </Dialog>
  );
};

export const Modal = Object.assign(Root, { Header, Body, Footer, Alert });
