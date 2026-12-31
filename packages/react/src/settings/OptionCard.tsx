import { clsx } from 'clsx';
import { useId, type ReactNode, type Ref } from 'react';
import { CARD_LIFT, CARD_LIFT_HOLDING } from '../ui/cardLift';
import { PICKER_SELECTED_BORDER, SelectedMark } from './SelectedMark';

export type OptionCardProps = {
  /** Stable identifier (used as React key + value). */
  id: string;
  /** Visible label. */
  label: string;
  /** Optional small description below the label, read as the description of the radio. */
  desc?: string;
  /**
   * Visual content rendered above the text — typically an icon, mockup, or preview. It sits in a
   * space 40px high and at least 40px wide, which grows with it up to the width of the card. Give
   * an image or an SVG a width of its own, not a percentage.
   */
  preview?: ReactNode;
  /**
   * Content under the card, outside its radio: a line of state and a button that acts on the
   * option ("Edited: 3 states", "Reset all"). It is not part of the radio's name, a click on it does
   * not pick the option, and it is a Tab stop of its own after the radio. With an action the card
   * is a frame holding the radio and the action; without, the card is the radio itself (in an
   * element that draws no box, `display: contents`, which keeps the radio when an action comes).
   */
  action?: ReactNode;
  /** Whether the card is the picked one: an accent border, a tint and a check badge. */
  active?: boolean;
  /**
   * Called when the card is picked, by a click or an arrow key of the picker. A click on its
   * `action` does not call it.
   */
  onClick?: () => void;
  /** Roving tab stop, set by the picker's radio group. */
  tabIndex?: number;
  /**
   * Classes added to the card: the radio itself, or the frame that holds the radio and the
   * `action`.
   */
  className?: string;
  /** Ref to the `<button role="radio">`. */
  ref?: Ref<HTMLButtonElement>;
};

/**
 * OptionCard — generic selectable card with a preview slot, label, and
 * optional description. Use to build pickers for icon styles, view modes,
 * layout variants, etc.
 */
export const OptionCard = ({
  label,
  desc,
  preview,
  action,
  active = false,
  onClick,
  tabIndex,
  className,
  ref,
}: OptionCardProps) => {
  const descId = useId();
  const framed = action !== undefined && action !== null && action !== false;
  // The card: its border, its picked state and its lift. With an action it is the frame, which
  // draws the ring of the radio it holds. Its colours, shadow and lift move, never its border's
  // width: the frame and the radio trade the border when an action comes or goes, and a border that
  // grows from 0 would move what is below the card.
  const card = clsx(
    'relative rounded-xl border-2 transition-[background-color,border-color,box-shadow,translate]',
    active
      ? clsx(PICKER_SELECTED_BORDER, 'bg-brand-50 dark:bg-brand-500/10')
      : 'border-gray-200 hover:border-gray-300 dark:border-gray-700 dark:hover:border-gray-600',
    className
  );
  const radio = (
    <button
      ref={ref}
      type="button"
      onClick={onClick && (() => onClick())}
      role="radio"
      aria-checked={active}
      tabIndex={tabIndex}
      aria-label={label}
      aria-describedby={desc ? descId : undefined}
      className={clsx(
        'flex flex-col items-center gap-2 px-2',
        framed
          ? 'w-full rounded-xl pt-3 pb-2 outline-hidden'
          : clsx('focus-visible:focus-indicator py-3', CARD_LIFT, card)
      )}
    >
      <OptionCardBody label={label} desc={desc} descId={descId} preview={preview} active={active} />
      {!framed && active && <SelectedMark className="inset-e-1.5 absolute top-1.5" />}
    </button>
  );
  // The radio stays the first child of one element whether there is an action or not, so a card
  // that gains or loses its action keeps its radio, and the focus on it. Without an action that
  // element draws no box: the radio is the card.
  return (
    <div
      className={
        framed
          ? clsx(
              'has-[>button:focus-visible]:focus-indicator flex flex-col',
              CARD_LIFT_HOLDING,
              card
            )
          : 'contents'
      }
    >
      {radio}
      {framed && (
        <div className="flex flex-col items-center gap-1 px-2 pb-3 text-center">{action}</div>
      )}
      {framed && active && <SelectedMark className="inset-e-1.5 absolute top-1.5" />}
    </div>
  );
};

const OptionCardBody = ({
  label,
  desc,
  descId,
  preview,
  active,
}: Pick<OptionCardProps, 'label' | 'desc' | 'preview' | 'active'> & { descId: string }) => (
  <>
    {preview && (
      <div
        className={clsx(
          'flex h-10 max-w-full min-w-10 items-center justify-center',
          // No wider than the card, and an image or an SVG no higher than the space.
          // No specificity (`:where`): a preview that sets its own maximum keeps it.
          '[:where(&>*)]:max-w-full [:where(&>img,&>svg)]:max-h-full'
        )}
      >
        {preview}
      </div>
    )}
    <div className="text-center">
      <p
        className={clsx(
          'text-xs font-semibold',
          active ? 'text-brand-600 dark:text-brand-400' : 'text-gray-700 dark:text-gray-300'
        )}
      >
        {label}
      </p>
      {desc && (
        <p id={descId} className="text-3xs text-gray-600 dark:text-gray-400">
          {desc}
        </p>
      )}
    </div>
  </>
);
