// What a line of text asks for in a row that wraps (`flex-wrap`), with an action or a control at its
// end. Such a row breaks on the width its items ask for, not on the least they can take: with these
// classes the action goes under the text when the two do not fit, whatever the width of the window,
// and a long text still wraps beside a short action. The line itself takes the whole width of its
// block: a `min-width` in % counts for nothing in what a block asks for, and once it is laid out it
// wins over `width` and `max-width`.

/** A title or a label: its width on one line, 12rem at most. */
export const TITLE_ROOM = 'max-w-48 min-w-full';

/** A message that is read in a few words a line: the same, 8rem at most. */
export const MESSAGE_ROOM = 'max-w-32 min-w-full';

/** The text under a title: its longest word, so that the title decides. */
export const TEXT_ROOM = 'w-min min-w-full';
