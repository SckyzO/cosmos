import { clsx } from 'clsx';
import { useId, useLayoutEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { useExitTransition } from '../hooks/useExitTransition';
import { useIsClient } from '../hooks/useIsClient';
import { FormRowContext } from './formRowContext';
import { Backdrop } from './Backdrop';
import { HoldWhileClosed } from './HoldWhileClosed';
import type { ModalProps, ModalSize } from './Modal';
import {
  dialogDescriptionId,
  DialogNameProvider,
  DialogTitleProvider,
  OverlayLayerProvider,
  PortalContainerProvider,
  useFocusTrap,
  useOverlayLayer,
} from './overlayA11y';

// Internal to the package: the modal surface shared by Modal, Modal.Alert and
// ConfirmationModal. Not exported from the barrel.

const SIZE_CLASS: Record<ModalSize, string> = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-2xl',
  full: 'h-full w-full max-w-none rounded-none',
};

export type DialogRole = 'dialog' | 'alertdialog';

export type DialogProps = ModalProps & {
  role?: DialogRole;
};

export const Dialog = ({
  open: openProp,
  onClose,
  size = 'md',
  backdrop = 'dim',
  className,
  ariaLabel,
  role = 'dialog',
  ariaDescribedBy,
  initialFocus,
  returnFocus,
  children,
}: DialogProps) => {
  // The portal needs `document`: open from the first render of a server, it opens once hydrated.
  const open = useIsClient() && openProp;
  const titleId = useId();
  const descriptionId = dialogDescriptionId(titleId);
  const [hasTitle, setHasTitle] = useState(false);
  const [hasDescription, setHasDescription] = useState(false);
  const trapRef = useFocusTrap<HTMLDivElement>(open, { initialFocus, returnFocus });
  // Escape closes the dialog, unless an overlay opened above it takes it.
  const layer = useOverlayLayer(open, onClose, { modal: true });
  // Once closed, the dialog stays on screen until its exit has played (at once when nothing
  // animates). Focus is already back on what opened it, Escape already goes to the overlay under
  // it, and the page under the fading scrim takes clicks: the leaving dialog is `inert`.
  const mounted = useExitTransition(open, trapRef);

  // Only point `aria-labelledby` at the title, and `aria-describedby` at the description, once a
  // `Modal.Header` rendered them. A Header comes and goes with `children`, so re-check when they
  // change.
  useLayoutEffect(() => {
    const node = trapRef.current;
    setHasTitle(!!node?.querySelector(`[id="${titleId}"]`));
    setHasDescription(!!node?.querySelector(`[id="${descriptionId}"]`));
  }, [open, children, titleId, descriptionId, trapRef]);

  // The floating panels opened in the dialog render into its element, once mounted:
  // `aria-modal` tells assistive technology to skip everything outside it. Not
  // transformed and fixed at `inset-0`, it places them as the viewport would. A panel open in
  // the dialog as it closes leaves with it.
  const [container, setContainer] = useState<HTMLElement | null>(null);
  useLayoutEffect(() => {
    setContainer(mounted ? trapRef.current : null);
  }, [mounted, trapRef]);

  // The dialog and its `Modal.Body` take the same name.
  const titledBy = !ariaLabel && hasTitle ? titleId : undefined;
  const name = useMemo(() => ({ label: ariaLabel, titleId: titledBy }), [ariaLabel, titledBy]);

  if (!mounted) return null;

  const isFull = size === 'full';

  // Portal into document.body so the dialog escapes any clipping ancestor
  // (cards, sidebars, overflow:hidden containers).
  return createPortal(
    <div
      ref={trapRef}
      tabIndex={-1}
      data-overlay-root=""
      inert={!open}
      className={clsx(
        'fixed inset-0 z-50 flex',
        !open && 'pointer-events-none',
        isFull ? 'items-stretch justify-stretch' : 'items-center justify-center p-4'
      )}
      role={role}
      aria-modal="true"
      aria-label={ariaLabel}
      aria-labelledby={titledBy}
      aria-describedby={ariaDescribedBy ?? (hasDescription ? descriptionId : undefined)}
    >
      <Backdrop variant={backdrop} zIndex={0} open={open} onClick={onClose} />
      <div
        className={clsx(
          // A column no taller than the screen: `Modal.Body` shrinks and scrolls between the header
          // and the footer, in a `<form>` around them too. Content laid out otherwise scrolls with
          // the panel, so nothing is out of reach. The form's column has no specificity (`:where`):
          // a form that lays itself out (a grid) keeps its own classes.
          'relative flex w-full flex-col overflow-x-hidden overflow-y-auto border border-gray-200 bg-white shadow-2xl transition-[opacity,scale] dark:border-gray-800 dark:bg-gray-900',
          '[:where(&>form)]:flex [:where(&>form)]:min-h-0 [:where(&>form)]:flex-col',
          // Fades in and scales up from 95%, over the base duration easing out (from the first
          // frame, `starting:`); fades out and shrinks back over the shorter exit, easing in.
          open
            ? 'scale-none opacity-100 duration-(--cosmos-motion-base) ease-(--cosmos-ease-out) starting:scale-95 starting:opacity-0'
            : 'scale-95 opacity-0 duration-(--cosmos-motion-exit-lg) ease-(--cosmos-ease-in)',
          isFull ? '' : 'max-h-full rounded-2xl',
          SIZE_CLASS[size],
          className
        )}
      >
        {/* A portal keeps the context of where it was opened: the dialog is not part of that row. */}
        <FormRowContext.Provider value={null}>
          <OverlayLayerProvider value={layer}>
            <PortalContainerProvider value={container}>
              <DialogTitleProvider value={titleId}>
                <DialogNameProvider value={name}>
                  <HoldWhileClosed open={open}>{children}</HoldWhileClosed>
                </DialogNameProvider>
              </DialogTitleProvider>
            </PortalContainerProvider>
          </OverlayLayerProvider>
        </FormRowContext.Provider>
      </div>
    </div>,
    document.body
  );
};
