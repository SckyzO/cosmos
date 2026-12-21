// Internal to the package: what a field says under itself. Not exported from the barrel.

/** The colour of the message under a field. */
export type FieldHelpTone = 'error' | 'success';

/** What a field shows under itself, and how it is described. */
export type FieldHelp = {
  /** The `id` of the description line, when there is a description. */
  descriptionId?: string;
  /** The `id` of the message line, when there is an error or a success message. */
  messageId?: string;
  /** The error, or the success message when there is no error. */
  message?: string;
  tone?: FieldHelpTone;
  /** The ids the field names in `aria-describedby`, in reading order: the description first. */
  describedBy: string[];
};

/**
 * The lines under a field: its description, which stays whatever the state, then the message of
 * the state under it, the error over the success message. Each line has its own id, named from the
 * field's (`<id>-desc`, `<id>-msg`). An empty string counts as nothing.
 */
export const fieldHelp = (
  fieldId: string,
  { description, error, success }: { description?: unknown; error?: string; success?: string }
): FieldHelp => {
  const help: FieldHelp = { describedBy: [] };
  if (description) {
    help.descriptionId = `${fieldId}-desc`;
    help.describedBy.push(help.descriptionId);
  }
  const message = error || success;
  if (message) {
    help.messageId = `${fieldId}-msg`;
    help.message = message;
    help.tone = error ? 'error' : 'success';
    help.describedBy.push(help.messageId);
  }
  return help;
};
