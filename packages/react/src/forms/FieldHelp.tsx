import { clsx } from 'clsx';
import type { ReactNode } from 'react';
import { FieldMessage } from './FieldMessage';
import type { FieldHelp as FieldHelpState, FieldHelpTone } from './fieldHelpModel';

// Internal to the package: the lines under a field. Not exported from the barrel.

const TONE: Record<FieldHelpTone, string> = {
  error: 'text-red-700 dark:text-red-400',
  success: 'text-green-700 dark:text-green-400',
};

const DESCRIPTION = 'text-gray-500 dark:text-gray-400';

type FieldHelpProps = {
  /** The ids, the message and its tone, from `fieldHelp`. */
  help: FieldHelpState;
  /** The field's description: it stays whatever the state, above the message. */
  description?: ReactNode;
  /**
   * `fold` (default): each line unfolds when it appears and folds back when it goes, with its
   * 4px margin. `static`: the lines are there or not, with no margin above the first, for a row
   * that draws its own (the counter row of Textarea and RichTextEditor).
   */
  motion?: 'fold' | 'static';
};

/**
 * The description of a field, then the message of its state (the error, or the success message)
 * under it: the description stays while the field is in error, as the hint it gives still holds.
 * The success message is announced politely when it appears. Each line carries the id the field
 * names in `aria-describedby` (`help.describedBy`).
 */
export const FieldHelp = ({ help, description, motion = 'fold' }: FieldHelpProps) => {
  const live = help.tone === 'success' ? 'polite' : undefined;
  const messageClass = clsx('block text-xs', help.tone && TONE[help.tone]);
  if (motion === 'static') {
    return (
      <>
        {help.descriptionId && (
          <span id={help.descriptionId} className={clsx('block text-xs', DESCRIPTION)}>
            {description}
          </span>
        )}
        {help.messageId && (
          <span
            id={help.messageId}
            aria-live={live}
            className={clsx(messageClass, help.descriptionId && 'mt-1')}
          >
            {help.message}
          </span>
        )}
      </>
    );
  }
  return (
    <>
      <FieldMessage
        show={!!help.descriptionId}
        id={help.descriptionId}
        className={clsx('mt-1 block text-xs', DESCRIPTION)}
      >
        {description}
      </FieldMessage>
      <FieldMessage
        show={!!help.messageId}
        id={help.messageId}
        aria-live={live}
        className={clsx('mt-1', messageClass)}
      >
        {help.message}
      </FieldMessage>
    </>
  );
};
