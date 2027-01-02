import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type ReactNode } from 'react';
import { expect, fireEvent, fn, userEvent, waitFor, within } from 'storybook/test';
import {
  bothDirections,
  directionBox,
  expectMirrored,
  expectNoHorizontalOverflow,
  expectTextContrast,
  inEachTheme,
  keyToEnd,
  mobileViewport,
  startOffset,
} from '../storybook-helpers';
import { RelativeTime } from '../data/RelativeTime';
import { Input } from '../forms/Input';
import { LabelsProvider } from '../labels/LabelsProvider';
import { Comment } from './Comment';
import { CommentComposer } from './CommentComposer';
import { CommentThread } from './CommentThread';

const meta = {
  title: 'Lists/Comment Thread',
  component: CommentThread,
  subcomponents: { Comment, CommentComposer },
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
} satisfies Meta<typeof CommentThread>;

export default meta;
type Story = StoryObj<typeof meta>;

const Frame = ({ children }: { children: ReactNode }) => (
  <div className="max-w-2xl bg-[var(--color-bg-panel)] p-4 sm:p-6">{children}</div>
);

// A fixed now, in local time like the dates below, so the relative times read the same in any
// zone and in the captures.
const NOW = new Date('2026-10-26T12:00').getTime();
const time = (iso: string) => <RelativeTime value={iso} now={NOW} />;

const HOSTILE = '<img src=x onerror="window.__commentXss=1"><b>bold</b> javascript:alert(1)';
const LONG_URL =
  'https://example.com/support/tickets/48213/attachments/export-2026-10-26-full-network-capture-with-a-very-long-descriptive-file-name-that-never-breaks.pcap?session=abcdef0123456789abcdef0123456789';
const LONG_WORD = 'Pneumonoultramicroscopicsilicovolcanoconiosis'.repeat(3);

type Item = {
  id: number;
  author: string;
  role?: string;
  text: string;
  edited?: boolean;
  internal?: boolean;
  replies: Item[];
};

const SEED: Item[] = [
  {
    id: 1,
    author: 'Marta Ilves',
    role: 'Customer',
    text: 'Since this morning the export fails with a timeout. Nothing changed on our side.',
    replies: [
      {
        id: 2,
        author: 'Ben Okafor',
        role: 'Support',
        text: 'Thanks Marta, I can see the failed runs. Looking into it now.',
        replies: [],
      },
      {
        id: 3,
        author: 'Marta Ilves',
        role: 'Customer',
        text: 'Great, let me know if you need the job id.',
        edited: true,
        replies: [],
      },
    ],
  },
  {
    id: 4,
    author: 'Ben Okafor',
    role: 'Support',
    text: 'Found it: a stuck worker on our side. Restarted, the export should run again.',
    replies: [],
  },
];

let nextId = 100;

const Discussion = ({ initial = SEED, me = 'Ben Okafor' }: { initial?: Item[]; me?: string }) => {
  const [items, setItems] = useState(initial);
  const map = (list: Item[], fn: (item: Item) => Item | null): Item[] =>
    list.flatMap((item) => {
      const next = fn({ ...item, replies: map(item.replies, fn) });
      return next ? [next] : [];
    });
  const render = (item: Item, isReply: boolean): ReactNode => (
    <Comment
      key={item.id}
      author={item.author}
      role={item.role}
      time={time('2026-10-26T09:12')}
      edited={item.edited}
      variant={item.internal ? 'internal' : 'default'}
      text={item.text}
      onReply={
        isReply
          ? undefined
          : (text) =>
              setItems(
                map(items, (i) =>
                  i.id === item.id
                    ? {
                        ...i,
                        replies: [
                          ...i.replies,
                          { id: nextId++, author: me, role: 'Support', text, replies: [] },
                        ],
                      }
                    : i
                )
              )
      }
      onEdit={
        item.author === me
          ? (text) =>
              setItems(map(items, (i) => (i.id === item.id ? { ...i, text, edited: true } : i)))
          : undefined
      }
      onDelete={
        item.author === me
          ? () => setItems(map(items, (i) => (i.id === item.id ? null : i)))
          : undefined
      }
      replies={item.replies.map((reply) => render(reply, true))}
    />
  );
  return (
    <CommentThread
      emptyDescription="Start the discussion."
      composer={
        <CommentComposer
          onSubmit={(text) =>
            setItems([...items, { id: nextId++, author: me, role: 'Support', text, replies: [] }])
          }
        />
      }
    >
      {items.map((item) => render(item, false))}
    </CommentThread>
  );
};

/** A ticket's discussion: replies under a comment, Reply for all, Edit and Delete on your own. */
export const ThreadWithReplies: Story = {
  render: () => (
    <Frame>
      <Discussion />
    </Frame>
  ),
};

const InternalNotesStory = () => (
  <Frame>
    <CommentThread>
      <Comment
        author="Marta Ilves"
        role="Customer"
        time={time('2026-10-26T09:12')}
        text="Since this morning the export fails with a timeout."
      />
      <Comment
        author="Ben Okafor"
        role="Support"
        variant="internal"
        time={time('2026-10-26T09:30')}
        text="Worker 7 is stuck again. Do not tell the customer it is the third time this week."
        onReply={() => {}}
        replies={
          <Comment
            author="Lena Fischer"
            role="Support"
            variant="internal"
            time={time('2026-10-26T09:41')}
            text="Noted. Restart it and I will open an incident."
          />
        }
      />
      <Comment
        author="Ben Okafor"
        role="Support"
        time={time('2026-10-26T10:02')}
        text="We restarted the service, the export should work again."
      />
    </CommentThread>
  </Frame>
);

/** An internal note: tinted, with a lock and the words "Internal note". */
export const InternalNotes: Story = { render: () => <InternalNotesStory /> };

/** Edit swaps the body for a composer that starts with the comment's text: press Edit. */
export const Editing: Story = {
  render: () => (
    <Frame>
      <CommentThread>
        <Comment
          author="Ben Okafor"
          role="Support"
          time={time('2026-10-26T09:30')}
          text="Restarted the worker, the export should run again."
          onEdit={() => {}}
          onDelete={() => {}}
        />
      </CommentThread>
    </Frame>
  ),
};

export const EditOpensAComposerWithTheFocus: Story = {
  ...Editing,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Edit' }));
    await expect(canvas.getByRole('textbox', { name: 'Edit comment' })).toHaveFocus();
  },
};

/** No comment yet: the empty state, and the composer under it. */
export const EmptyThread: Story = {
  render: () => (
    <Frame>
      <CommentThread
        emptyDescription="Be the first to write one."
        composer={<CommentComposer onSubmit={() => {}} />}
      />
    </Frame>
  ),
};

const LongTextStory = () => (
  <Frame>
    <CommentThread>
      <Comment
        author="Marta Ilves with a rather long display name that has to wrap"
        role="Customer"
        time={time('2026-10-26T09:12')}
        text={`The capture is here: ${LONG_URL}\n\nAnd the culprit, as far as I can tell: ${LONG_WORD}`}
        onReply={() => {}}
        onEdit={() => {}}
        onDelete={() => {}}
        replies={<Comment author="Ben Okafor" time={time('2026-10-26T09:30')} text={LONG_URL} />}
      />
    </CommentThread>
  </Frame>
);

/** A long unbroken URL and a long word wrap inside the comment. */
export const LongText: Story = { render: () => <LongTextStory /> };

const HostileStory = () => (
  <Frame>
    <CommentThread>
      <Comment
        author="Mallory"
        time={time('2026-10-26T09:12')}
        text={HOSTILE}
        replies={
          <Comment
            author="Eve"
            time={time('2026-10-26T09:13')}
            text="javascript:alert(document.cookie) and data:text/html,<script>alert(1)</script>"
          />
        }
      />
    </CommentThread>
  </Frame>
);

/** Markup and a `javascript:` URL show as written; only http(s) URLs become links. */
export const HostileText: Story = { render: () => <HostileStory /> };

const FoldedRepliesStory = () => (
  <Frame>
    <CommentThread>
      <Comment
        author="Marta Ilves"
        role="Customer"
        time={time('2026-10-26T09:12')}
        text="Is anyone looking at this?"
        maxReplies={2}
        replies={[1, 2, 3, 4, 5].map((n) => (
          <Comment
            key={n}
            author={n % 2 ? 'Ben Okafor' : 'Marta Ilves'}
            time={time(`2026-10-26T09:${10 + n}`)}
            text={`Reply number ${n}.`}
          />
        ))}
      />
    </CommentThread>
  </Frame>
);

/** Past `maxReplies` the replies fold behind a button that says how many. */
export const FoldedReplies: Story = { render: () => <FoldedRepliesStory /> };

const LatestRepliesKeptStory = () => (
  <Frame>
    <CommentThread>
      <Comment
        author="Marta Ilves"
        role="Customer"
        time={time('2026-10-26T09:12')}
        text="Is anyone looking at this?"
        maxReplies={2}
        keepReplies="last"
        replies={[1, 2, 3, 4, 5, 6].map((n) => (
          <Comment
            key={n}
            author={n % 2 ? 'Ben Okafor' : 'Marta Ilves'}
            time={time(`2026-10-26T09:${10 + n}`)}
            text={`Reply number ${n}.`}
          />
        ))}
      />
    </CommentThread>
  </Frame>
);

/**
 * `keepReplies="last"` keeps the latest replies on screen and folds the older ones behind a button
 * above them: a ticket, where the last exchanges matter.
 */
export const LatestRepliesKept: Story = { render: () => <LatestRepliesKeptStory /> };

/** Every text in another language: on the thread for all its comments, or on a single comment. */
export const Translated: Story = {
  render: () => (
    <Frame>
      <CommentThread
        label="Commentaires"
        emptyTitle="Aucun commentaire"
        labels={{
          reply: 'Répondre',
          edit: 'Modifier',
          delete: 'Supprimer',
          internal: 'Note interne',
          edited: 'modifié',
          replyPlaceholder: 'Écrire une réponse…',
          replySubmit: 'Publier la réponse',
          editSubmit: 'Enregistrer',
          cancel: 'Annuler',
          replyField: (author) => `Répondre à ${author}`,
          editField: 'Modifier le commentaire',
          replies: (author) => `Réponses à ${author}`,
          showReplies: (n) => `Afficher ${n} réponse${n > 1 ? 's' : ''} de plus`,
          hideReplies: 'Afficher moins de réponses',
        }}
        composer={
          <CommentComposer
            label="Commentaire"
            labels={{ placeholder: 'Écrire un commentaire…', submit: 'Publier' }}
            onSubmit={() => {}}
          />
        }
      >
        <Comment
          author="Camille Durand"
          variant="internal"
          edited
          time={time('2026-10-26T09:12')}
          text="Le worker est bloqué, je redémarre le service."
          onReply={() => {}}
          onEdit={() => {}}
          onDelete={() => {}}
          maxReplies={1}
          replies={[1, 2, 3].map((n) => (
            <Comment key={n} author="Julien Roux" text={`Réponse ${n}.`} />
          ))}
        />
      </CommentThread>
    </Frame>
  ),
};

/** The composer alone: Enter adds a line, Ctrl or Cmd+Enter submits. */
export const Composer: Story = {
  render: () => (
    <Frame>
      <CommentComposer onSubmit={fn()} onCancel={fn()} />
    </Frame>
  ),
};

const onCancel = fn();

export const ComposerCancelCallsOnCancel: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Frame>
      <CommentComposer onSubmit={fn()} onCancel={onCancel} />
    </Frame>
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Cancel' }));
    await expect(onCancel).toHaveBeenCalledTimes(1);
    // The prop is `() => void`: the click event stays with the button.
    await expect(onCancel).toHaveBeenCalledWith();
  },
};

const onDelete = fn();

export const DeleteCallsOnDelete: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Frame>
      <Comment author="Marta Ilves" text="Nothing changed on our side." onDelete={onDelete} />
    </Frame>
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Delete' }));
    await expect(onDelete).toHaveBeenCalledTimes(1);
    // The prop is `() => void`: the click event stays with the button.
    await expect(onDelete).toHaveBeenCalledWith();
  },
};

/** The comment is being sent: the field is read-only and the button spins. */
export const ComposerSubmitting: Story = {
  render: () => (
    <Frame>
      <CommentComposer
        defaultValue="Restarted the worker, please try again."
        submitting
        onSubmit={fn()}
      />
    </Frame>
  ),
};

const MODES = [
  { value: 'reply', label: 'Reply to customer', submitLabel: 'Send reply' },
  { value: 'note', label: 'Internal note', internal: true, submitLabel: 'Add note' },
];

/** Modes: a segmented control above the field picks what the text is. Reply is selected. */
export const ComposerWithModes: Story = {
  render: () => (
    <Frame>
      <CommentComposer modes={MODES} label="Reply to Marta Ilves" onSubmit={fn()} />
    </Frame>
  ),
};

/** The buttons are as far under the field as the modes are above it. */
export const ComposerButtonsKeepOffTheFieldChecks: Story = {
  ...ComposerWithModes,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const field = canvas.getByRole('textbox').getBoundingClientRect();
    const modes = canvas.getByRole('radiogroup').getBoundingClientRect();
    const send = canvas.getByRole('button', { name: 'Send reply' }).getBoundingClientRect();
    await expect(send.top - field.bottom).toBeCloseTo(8, 0);
    await expect(field.top - modes.bottom).toBeCloseTo(8, 0);
  },
};

/**
 * An internal mode tints the field and the button, and a line with a lock says who sees the text,
 * so a note is not sent to the customer by mistake.
 */
export const ComposerInternalNote: Story = {
  render: () => (
    <Frame>
      <CommentComposer
        modes={MODES}
        defaultMode="note"
        defaultValue="Worker 7 is stuck again, restarting it."
        label="Reply to Marta Ilves"
        onSubmit={fn()}
      />
    </Frame>
  ),
};

/**
 * `maxLength`: a counter next to the buttons, and typing stops at the limit (a paste is cut
 * there). Its text is `labels.count`.
 */
export const ComposerWithALimit: Story = {
  render: () => (
    <Frame>
      <CommentComposer
        maxLength={280}
        defaultValue="Worker 7 restarted at 10:42, the queue is draining."
        onSubmit={fn()}
      />
    </Frame>
  ),
};

/**
 * A comment the host refused: `onSubmit` returned `false` (or its promise rejected), so the text
 * stays to be fixed, and `error` says why under the field.
 */
export const ComposerRefused: Story = {
  render: () => (
    <Frame>
      <CommentComposer
        defaultValue="Draining the node before the firmware update."
        error="The note could not be saved. Try again in a moment."
        onSubmit={() => false}
      />
    </Frame>
  ),
};

/** `singleLine`: one row that grows as the text wraps, Enter sends, a pasted line break is a space. */
export const ComposerSingleLine: Story = {
  render: () => (
    <Frame>
      <CommentComposer singleLine maxLength={1000} onSubmit={fn()} />
    </Frame>
  ),
};

/**
 * `submitOnEnter`: the keys of a chat field. Enter sends, Shift+Enter adds a line, and the text
 * sent keeps its lines. On a touch screen Enter adds a line and the button sends.
 */
export const ComposerSubmitOnEnter: Story = {
  render: () => (
    <Frame>
      <CommentComposer submitOnEnter maxLength={1000} onSubmit={fn()} />
    </Frame>
  ),
};

/** A ticket detail page: the record on one side, its discussion on the other. */
export const TicketDetailPage: Story = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div className="grid gap-6 bg-[var(--color-bg-base)] p-4 sm:p-6 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">
      <section
        aria-label="Ticket"
        className="h-fit rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-panel)] p-5"
      >
        <h2 className="text-base font-semibold text-[var(--color-text-primary)]">
          #48213 Export times out
        </h2>
        <dl className="mt-4 space-y-3 text-sm">
          {[
            ['Status', 'Open'],
            ['Priority', 'High'],
            ['Requester', 'Marta Ilves'],
            ['Assignee', 'Ben Okafor'],
            ['Opened', 'Oct 26, 09:12'],
          ].map(([term, value]) => (
            <div key={term} className="flex justify-between gap-4">
              <dt className="text-[var(--color-text-muted)]">{term}</dt>
              <dd className="text-right text-[var(--color-text-primary)]">{value}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section
        aria-label="Discussion"
        className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-panel)] p-5"
      >
        <h2 className="mb-4 text-base font-semibold text-[var(--color-text-primary)]">
          Discussion
        </h2>
        <Discussion
          initial={[
            ...SEED,
            {
              id: 7,
              author: 'Lena Fischer',
              role: 'Support',
              text: 'Internal: the stuck worker is the third this week. Opening an incident.',
              internal: true,
              replies: [],
            },
          ]}
        />
      </section>
    </div>
  ),
};

// ── Narrow screens ──────────────────────────────────────────────────────────

const atMobile = (story: Story): Story => ({ ...story, globals: mobileViewport });

// The play of a phone story's hidden twin: the story's own, then no sideways scroll.
const fitsThePhone =
  (story: Story): Story['play'] =>
  async (context) => {
    await story.play?.(context);
    expectNoHorizontalOverflow(context.canvasElement);
  };

const ThreadWithRepliesOnMobile: Story = atMobile(ThreadWithReplies);
const InternalNotesOnMobile: Story = atMobile(InternalNotes);
const EditingOnMobile: Story = atMobile(Editing);
const EmptyThreadOnMobile: Story = atMobile(EmptyThread);
const LongTextOnMobile: Story = atMobile(LongText);
const HostileTextOnMobile: Story = atMobile(HostileText);
const FoldedRepliesOnMobile: Story = atMobile(FoldedReplies);
const LatestRepliesKeptOnMobile: Story = atMobile(LatestRepliesKept);
const ComposerWithModesOnMobile: Story = atMobile(ComposerWithModes);
const ComposerInternalNoteOnMobile: Story = atMobile(ComposerInternalNote);
const TicketDetailPageOnMobile: Story = atMobile(TicketDetailPage);

export const ThreadWithRepliesOnMobileChecks: Story = {
  ...ThreadWithRepliesOnMobile,
  tags: ['!dev', '!autodocs'],
  play: fitsThePhone(ThreadWithReplies),
};

export const InternalNotesOnMobileChecks: Story = {
  ...InternalNotesOnMobile,
  tags: ['!dev', '!autodocs'],
  play: fitsThePhone(InternalNotes),
};

export const EditingOnMobileChecks: Story = {
  ...EditingOnMobile,
  tags: ['!dev', '!autodocs'],
  play: fitsThePhone(Editing),
};

export const EmptyThreadOnMobileChecks: Story = {
  ...EmptyThreadOnMobile,
  tags: ['!dev', '!autodocs'],
  play: fitsThePhone(EmptyThread),
};

export const LongTextOnMobileChecks: Story = {
  ...LongTextOnMobile,
  tags: ['!dev', '!autodocs'],
  play: fitsThePhone(LongText),
};

export const HostileTextOnMobileChecks: Story = {
  ...HostileTextOnMobile,
  tags: ['!dev', '!autodocs'],
  play: fitsThePhone(HostileText),
};

export const FoldedRepliesOnMobileChecks: Story = {
  ...FoldedRepliesOnMobile,
  tags: ['!dev', '!autodocs'],
  play: fitsThePhone(FoldedReplies),
};

export const LatestRepliesKeptOnMobileChecks: Story = {
  ...LatestRepliesKeptOnMobile,
  tags: ['!dev', '!autodocs'],
  play: fitsThePhone(LatestRepliesKept),
};

export const ComposerWithModesOnMobileChecks: Story = {
  ...ComposerWithModesOnMobile,
  tags: ['!dev', '!autodocs'],
  play: fitsThePhone(ComposerWithModes),
};

export const ComposerInternalNoteOnMobileChecks: Story = {
  ...ComposerInternalNoteOnMobile,
  tags: ['!dev', '!autodocs'],
  play: fitsThePhone(ComposerInternalNote),
};

export const TicketDetailPageOnMobileChecks: Story = {
  ...TicketDetailPageOnMobile,
  tags: ['!dev', '!autodocs'],
  play: fitsThePhone(TicketDetailPage),
};

// ── Tests ───────────────────────────────────────────────────────────────────

const tagged: { tags: string[] } = { tags: ['!dev', '!autodocs'] };

const replyCalls = fn();
export const ReplyOpensAComposerAndSubmits: Story = {
  ...tagged,
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Frame>
      <Comment
        author="Marta Ilves"
        text="Is anyone looking at this?"
        onReply={replyCalls}
        replies={<Comment author="Ben Okafor" text="Yes." />}
      />
    </Frame>
  ),
  play: async ({ canvas }) => {
    replyCalls.mockClear();
    const reply = canvas.getByRole('button', { name: 'Reply' });
    await expect(reply).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(reply);
    const field = await canvas.findByRole('textbox', { name: 'Reply to Marta Ilves' });
    await expect(field).toHaveFocus();
    await expect(reply).toHaveAttribute('aria-expanded', 'true');
    // The composer sits under the existing reply, inside the comment.
    await expect(canvas.getByRole('article', { name: 'Marta Ilves' })).toContainElement(field);
    const send = canvas.getByRole('button', { name: 'Post reply' });
    await expect(send).toBeDisabled();
    await userEvent.type(field, '  Thanks, on it.  ');
    await userEvent.click(send);
    await expect(replyCalls).toHaveBeenCalledTimes(1);
    await expect(replyCalls).toHaveBeenCalledWith('Thanks, on it.');
    await expect(canvas.queryByRole('textbox')).toBeNull();
    // The focus goes back to the button that opened the composer.
    await waitFor(() => expect(reply).toHaveFocus());
  },
};

const editCalls = fn();
export const EditThenCancelRestoresTheCommentAndFocus: Story = {
  ...tagged,
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Frame>
      <Comment
        author="Ben Okafor"
        text="Restarted the worker."
        onEdit={editCalls}
        onDelete={() => {}}
      />
    </Frame>
  ),
  play: async ({ canvas }) => {
    editCalls.mockClear();
    const edit = canvas.getByRole('button', { name: 'Edit' });
    await userEvent.click(edit);
    const field = await canvas.findByRole('textbox', { name: 'Edit comment' });
    await expect(field).toHaveValue('Restarted the worker.');
    await expect(field).toHaveFocus();
    // The body gives way to the composer; the actions too.
    await expect(canvas.queryByText('Restarted the worker.', { ignore: 'textarea' })).toBeNull();
    await expect(canvas.queryByRole('button', { name: 'Delete' })).toBeNull();
    await userEvent.type(field, ' And more.');
    await userEvent.click(canvas.getByRole('button', { name: 'Cancel' }));
    await expect(editCalls).not.toHaveBeenCalled();
    await expect(canvas.getByText('Restarted the worker.')).toBeVisible();
    await waitFor(() => expect(canvas.getByRole('button', { name: 'Edit' })).toHaveFocus());

    // Escape cancels too, and Save sends the new text.
    await userEvent.click(canvas.getByRole('button', { name: 'Edit' }));
    await expect(await canvas.findByRole('textbox')).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(canvas.queryByRole('textbox')).toBeNull());
    await waitFor(() => expect(canvas.getByRole('button', { name: 'Edit' })).toHaveFocus());
    await userEvent.click(canvas.getByRole('button', { name: 'Edit' }));
    await userEvent.type(await canvas.findByRole('textbox'), ' Done.');
    await userEvent.click(canvas.getByRole('button', { name: 'Save' }));
    await expect(editCalls).toHaveBeenCalledTimes(1);
    await expect(editCalls).toHaveBeenCalledWith('Restarted the worker. Done.');
  },
};

export const FoldedRepliesUnfold: Story = {
  ...FoldedReplies,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const list = canvas.getByRole('list', { name: 'Replies to Marta Ilves' });
    await expect(within(list).getAllByRole('listitem')).toHaveLength(2);
    const more = canvas.getByRole('button', { name: 'Show 3 more replies' });
    await expect(more).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(more);
    await expect(within(list).getAllByRole('listitem')).toHaveLength(5);
    const fewer = canvas.getByRole('button', { name: 'Show fewer replies' });
    await expect(fewer).toHaveAttribute('aria-expanded', 'true');
    await expect(fewer).toHaveFocus();
    await userEvent.click(fewer);
    await expect(within(list).getAllByRole('listitem')).toHaveLength(2);
    // One hidden reply is singular.
  },
};

export const FewRepliesAreNotFolded: Story = {
  ...tagged,
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Frame>
      <CommentThread>
        <Comment
          author="Marta Ilves"
          text="Hello."
          replies={[1, 2].map((n) => (
            <Comment key={n} author="Ben Okafor" text={`Reply ${n}.`} />
          ))}
        />
        <Comment
          author="Marta Ilves"
          text="Again."
          maxReplies={2}
          replies={[1, 2, 3].map((n) => (
            <Comment key={n} author="Ben Okafor" text={`Other ${n}.`} />
          ))}
        />
      </CommentThread>
    </Frame>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText('Reply 2.')).toBeVisible();
    await expect(canvas.getAllByRole('button')).toHaveLength(1);
    await expect(canvas.getByRole('button', { name: 'Show 1 more reply' })).toBeVisible();
    // The next comment starts under the last reply of the thread, not against it.
    const [first, second] = [...canvasElement.querySelectorAll('article')].filter(
      (comment) => !comment.parentElement?.closest('article')
    );
    await expect(
      second!.getBoundingClientRect().top - first!.getBoundingClientRect().bottom
    ).toBeGreaterThanOrEqual(16);
  },
};

const submitCalls = fn();
export const CtrlOrCmdEnterSubmitsEnterAddsALine: Story = {
  ...tagged,
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Frame>
      <CommentComposer onSubmit={submitCalls} />
    </Frame>
  ),
  play: async ({ canvas }) => {
    submitCalls.mockClear();
    const field = canvas.getByRole('textbox', { name: 'Comment' });
    await userEvent.type(field, 'first{Enter}second');
    await expect(field).toHaveValue('first\nsecond');
    await expect(submitCalls).not.toHaveBeenCalled();
    await userEvent.keyboard('{Control>}{Enter}{/Control}');
    await expect(submitCalls).toHaveBeenLastCalledWith('first\nsecond');
    // Sent: the field is empty again and Submit is disabled.
    await expect(field).toHaveValue('');
    await expect(canvas.getByRole('button', { name: 'Comment' })).toBeDisabled();
    // Nothing to send: the shortcut does nothing.
    await userEvent.keyboard('{Control>}{Enter}{/Control}');
    await expect(submitCalls).toHaveBeenCalledTimes(1);
    await userEvent.type(field, 'third');
    await userEvent.keyboard('{Meta>}{Enter}{/Meta}');
    await expect(submitCalls).toHaveBeenCalledTimes(2);
    await expect(submitCalls).toHaveBeenLastCalledWith('third');
    // No cancel callback, no Cancel button.
    await expect(canvas.queryByRole('button', { name: 'Cancel' })).toBeNull();
  },
};

export const SubmitIsDisabledWhileEmptyOrSubmitting: Story = {
  ...tagged,
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Frame>
      <CommentComposer onSubmit={() => {}} />
      <div className="mt-6">
        <CommentComposer label="Sending" defaultValue="On its way" submitting onSubmit={() => {}} />
      </div>
    </Frame>
  ),
  play: async ({ canvas }) => {
    const [idle, sending] = canvas.getAllByRole('textbox');
    const [send, sendingButton] = canvas.getAllByRole('button', { name: 'Comment' });
    await expect(send).toBeDisabled();
    await userEvent.type(idle!, '   ');
    await expect(send).toBeDisabled();
    await userEvent.type(idle!, 'hi');
    await expect(send).toBeEnabled();
    await expect(sending).toHaveAttribute('readonly');
    await expect(sendingButton).toBeDisabled();
  },
};

export const HostileBodyRendersAsText: Story = {
  ...HostileText,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText(HOSTILE, { exact: false })).toBeVisible();
    await expect(canvasElement.querySelector('img')).toBeNull();
    await expect(canvasElement.querySelector('b')).toBeNull();
    await expect(canvasElement.querySelector('a')).toBeNull();
    await expect('__commentXss' in window).toBe(false);
  },
};

export const LinksInABodyAreHttpOnly: Story = {
  ...tagged,
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Frame>
      <Comment author="Ana" text="See https://example.com/a. Not javascript:alert(1)." />
    </Frame>
  ),
  play: async ({ canvas }) => {
    const link = canvas.getByRole('link', { name: 'https://example.com/a' });
    await expect(link).toHaveAttribute('href', 'https://example.com/a');
    await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    await expect(canvas.getAllByRole('link')).toHaveLength(1);
  },
};

export const AnActionWithoutItsCallbackIsAbsent: Story = {
  ...tagged,
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Frame>
      <Comment author="Ana" text="No actions at all." />
      <div className="mt-4">
        <Comment author="Ben" text="Only reply." onReply={() => {}} />
      </div>
      <div className="mt-4">
        <Comment
          author="Cleo"
          text="A reply: no Reply of its own."
          onEdit={() => {}}
          replies={<Comment author="Dan" text="Nested." onReply={() => {}} onDelete={() => {}} />}
        />
      </div>
    </Frame>
  ),
  play: async ({ canvas }) => {
    const ana = within(canvas.getByRole('article', { name: 'Ana' }));
    await expect(ana.queryAllByRole('button')).toHaveLength(0);
    const ben = within(canvas.getByRole('article', { name: 'Ben' }));
    await expect(ben.getAllByRole('button').map((b) => b.textContent)).toEqual(['Reply']);
    const cleo = canvas.getByRole('article', { name: 'Cleo' });
    const dan = within(within(cleo).getByRole('article', { name: 'Dan' }));
    // One level: a reply cannot be replied to, but its other actions stay.
    await expect(dan.getAllByRole('button').map((b) => b.textContent)).toEqual(['Delete']);
  },
};

export const EditedMarkAndRoleAreShown: Story = {
  ...tagged,
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Frame>
      <Comment author="Ana" role="Support" edited time="2m ago" text="Fixed." />
    </Frame>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Support')).toBeVisible();
    await expect(canvas.getByText('2m ago')).toBeVisible();
    await expect(canvas.getByText('(edited)')).toBeVisible();
  },
};

export const ChildrenRenderInPlaceOfText: Story = {
  ...tagged,
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Frame>
      <Comment author="Ana" editText="**raw** source" onEdit={() => {}}>
        <ul>
          <li>first item</li>
          <li>
            <b>second</b> item
          </li>
        </ul>
      </Comment>
    </Frame>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('listitem')).toHaveLength(2);
    await userEvent.click(canvas.getByRole('button', { name: 'Edit' }));
    await expect(await canvas.findByRole('textbox')).toHaveValue('**raw** source');
  },
};

export const InternalNoteIsMarkedWithoutColor: Story = {
  ...InternalNotes,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas, canvasElement }) => {
    const notes = canvas.getAllByText('Internal note');
    await expect(notes).toHaveLength(2);
    const internal = canvasElement.querySelector<HTMLElement>('article[data-variant="internal"]')!;
    const plain = canvasElement.querySelector<HTMLElement>('article[data-variant="default"]')!;
    const box = internal.firstElementChild as HTMLElement;
    const panel = getComputedStyle(plain.firstElementChild as HTMLElement).backgroundColor;
    inEachTheme(() => {
      // Tinted, boxed and still readable in every theme.
      expect(getComputedStyle(box).backgroundColor).not.toBe(panel);
      expect(parseFloat(getComputedStyle(box).borderTopWidth)).toBeGreaterThan(0);
      for (const el of [
        within(box).getByText('Ben Okafor'),
        within(box).getByText(/Worker 7/),
        box.querySelector<HTMLElement>('time')!,
        within(box).getByText('Internal note'),
      ]) {
        expectTextContrast(el);
      }
    });
  },
};

export const CustomLabelsReachEveryText: Story = {
  ...Translated,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Note interne')).toBeVisible();
    await expect(canvas.getByText('(modifié)')).toBeVisible();
    await expect(canvas.getByRole('list', { name: 'Commentaires' })).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Afficher 2 réponses de plus' })).toBeVisible();
    for (const name of ['Répondre', 'Modifier', 'Supprimer']) {
      await expect(canvas.getByRole('button', { name })).toBeVisible();
    }
    await userEvent.click(canvas.getByRole('button', { name: 'Répondre' }));
    const field = await canvas.findByRole('textbox', { name: 'Répondre à Camille Durand' });
    await expect(field).toHaveAttribute('placeholder', 'Écrire une réponse…');
    await expect(canvas.getByRole('button', { name: 'Publier la réponse' })).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Annuler' })).toBeVisible();
  },
};

export const EmptyThreadSaysSo: Story = {
  ...EmptyThread,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    await expect(canvas.getByText('No comments yet')).toBeVisible();
    await expect(canvas.queryByRole('list')).toBeNull();
    await expect(canvas.getByRole('textbox', { name: 'Comment' })).toBeVisible();
  },
};

export const DiscussionRoundTrip: Story = {
  ...ThreadWithReplies,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    // A new comment through the composer at the bottom.
    const composer = canvas.getAllByRole('textbox', { name: 'Comment' }).at(-1)!;
    await userEvent.type(composer, 'Closing this one.');
    await userEvent.click(canvas.getAllByRole('button', { name: 'Comment' }).at(-1)!);
    await expect(await canvas.findByText('Closing this one.')).toBeVisible();
    // Delete your own comment: the host removes it.
    await userEvent.click(
      within(canvas.getByText('Closing this one.').closest('article')!).getByRole('button', {
        name: 'Delete',
      })
    );
    await waitFor(() => expect(canvas.queryByText('Closing this one.')).toBeNull());
  },
};

// ── The thread line ─────────────────────────────────────────────────────────

const rectOf = (element: Element) => element.getBoundingClientRect();

// The parts of a comment with replies: its row (avatar and text), the line, the replies.
const partsOf = (article: HTMLElement) => {
  const row = article.firstElementChild as HTMLElement;
  return {
    row,
    avatar: row.firstElementChild!.firstElementChild!,
    text: row.lastElementChild!,
    line: article.querySelector<HTMLElement>(':scope > [data-thread-line]'),
    list: article.querySelector('ul[aria-label^="Replies"]'),
  };
};

/** The line starts just under the parent's avatar, at its centre, and is 2px wide. */
const expectLineFromTheAvatar = (article: HTMLElement) => {
  const { avatar, line } = partsOf(article);
  expect(line, 'the thread line').not.toBeNull();
  const a = rectOf(avatar);
  const l = rectOf(line!);
  expect(l.top - a.bottom, 'gap under the avatar').toBeGreaterThanOrEqual(0);
  expect(l.top - a.bottom, 'gap under the avatar').toBeLessThanOrEqual(12);
  expect(
    Math.abs(l.left + l.width / 2 - (a.left + a.width / 2)),
    'centre of the avatar'
  ).toBeLessThan(1);
  expect(l.width).toBe(2);
};

/**
 * The thread line of `LongText`: from under the parent's avatar, far above the reply, down to the
 * bottom of the last reply; the replies hang from the parent's text. Both directions.
 */
export const ThreadLineRunsFromTheAvatarToTheLastReply: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => bothDirections(() => <LongTextStory />),
  play: ({ canvasElement }) => {
    for (const dir of ['ltr', 'rtl'] as const) {
      const box = directionBox(canvasElement, dir);
      const article = box.querySelector('article')!;
      const { text, line, list } = partsOf(article);
      expectLineFromTheAvatar(article);
      const replies = list!.querySelectorAll(':scope > li > article');
      const last = replies[replies.length - 1]!;
      expect(
        Math.abs(rectOf(line!).bottom - rectOf(last).bottom),
        `${dir}: end of the line`
      ).toBeLessThanOrEqual(1);
      // The parent is a long comment: the line is much longer than the reply it ends at.
      expect(rectOf(line!).height).toBeGreaterThan(rectOf(last).height * 2);
      for (const reply of replies) {
        expect(
          Math.abs(startOffset(reply, box) - startOffset(text, box)),
          `${dir}: a reply starts where the parent's text does`
        ).toBeLessThanOrEqual(1);
      }
    }
  },
};

/** A comment without replies, and without a composer open, draws no line. */
export const NoRepliesNoThreadLine: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Frame>
      <CommentThread>
        <Comment author="Ben Okafor" text="Nothing to add." onReply={() => {}} />
      </CommentThread>
    </Frame>
  ),
  play: async ({ canvas, canvasElement }) => {
    const article = canvasElement.querySelector('article')!;
    expect(partsOf(article).line).toBeNull();
    // Reply opens a composer: the line is there, down to its end.
    await userEvent.click(canvas.getByRole('button', { name: 'Reply' }));
    await canvas.findByRole('textbox');
    expectLineFromTheAvatar(article);
    expect(
      Math.abs(rectOf(partsOf(article).line!).bottom - rectOf(article).bottom)
    ).toBeLessThanOrEqual(1);
  },
};

/**
 * Folded, the line goes on to the end of the "Show n more replies" button, which belongs to the
 * thread; with `keepReplies="last"` the button is above the replies, and the line passes it.
 */
export const ThreadLineCoversTheFoldButton: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <>
      <div data-case="first">
        <FoldedRepliesStory />
      </div>
      <div data-case="last">
        <LatestRepliesKeptStory />
      </div>
    </>
  ),
  play: async ({ canvasElement }) => {
    for (const name of ['first', 'last']) {
      const box = canvasElement.querySelector<HTMLElement>(`[data-case="${name}"]`)!;
      const article = box.querySelector('article')!;
      const { line, list } = partsOf(article);
      expectLineFromTheAvatar(article);
      const button = within(box).getByRole('button', { name: /more replies|earlier replies/ });
      const replies = list!.querySelectorAll(':scope > li > article');
      const last = rectOf(replies[replies.length - 1]!);
      const l = rectOf(line!);
      if (name === 'first') {
        // The line runs to the end of the thread, the button's line included.
        expect(Math.abs(l.bottom - rectOf(article).bottom)).toBeLessThanOrEqual(1);
        expect(l.bottom).toBeGreaterThanOrEqual(rectOf(button).bottom);
        expect(l.bottom).toBeGreaterThan(last.bottom);
      } else {
        expect(l.top).toBeLessThan(rectOf(button).top);
        expect(
          Math.abs(l.bottom - last.bottom),
          'the line ends with the last reply'
        ).toBeLessThanOrEqual(1);
      }
    }
  },
};

/** An internal note with a reply: the line starts at the avatar inside the tinted box. */
export const ThreadLineStartsInsideAnInternalNote: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <InternalNotesStory />,
  play: ({ canvasElement }) => {
    const internal = canvasElement.querySelector<HTMLElement>('article[data-variant="internal"]')!;
    expectLineFromTheAvatar(internal);
    const { line, list, text } = partsOf(internal);
    const replies = list!.querySelectorAll(':scope > li > article');
    expect(
      Math.abs(rectOf(line!).bottom - rectOf(replies[replies.length - 1]!).bottom)
    ).toBeLessThanOrEqual(1);
    // The replies start where the note's text does, from the start edge in either direction.
    expect(
      Math.abs(startOffset(replies[0]!, internal) - startOffset(text, internal))
    ).toBeLessThanOrEqual(1);
    // The comments around it have no replies and no line.
    for (const article of canvasElement.querySelectorAll<HTMLElement>('article')) {
      if (article === internal || internal.contains(article)) continue;
      expect(partsOf(article).line).toBeNull();
    }
  },
};

// ── Right to left ───────────────────────────────────────────────────────────

/** The avatar and the text are at the start, and the replies hang from a rule at the start too. */
export const RepliesHangFromTheStartInRightToLeft: Story = {
  tags: ['!dev', '!autodocs'],
  render: () =>
    bothDirections(() => (
      <CommentThread>
        <Comment
          author="Ana Costa"
          text="Rebooted the node, it is back in service."
          time={time('2026-10-26T11:00')}
          onReply={() => {}}
          onEdit={() => {}}
          replies={<Comment author="Ben Ito" text="Thanks, confirmed on my side." />}
        />
      </CommentThread>
    )),
  play: ({ canvasElement }) => {
    expectMirrored(canvasElement, (box) => within(box).getByText('Ana Costa'));
    expectMirrored(canvasElement, (box) => within(box).getByText('Ben Ito'));
    expectMirrored(canvasElement, (box) =>
      within(box).getByText('Rebooted the node, it is back in service.')
    );
    // The reply button sits under the text, nudged back to the start edge by its padding.
    expectMirrored(canvasElement, (box) => within(box).getByRole('button', { name: 'Reply' }));
    // The thread line is one rule at the start edge, the same distance from it in both directions.
    const rule = directionBox(canvasElement, 'rtl').querySelector<HTMLElement>(
      '[data-thread-line]'
    )!;
    expect(getComputedStyle(rule).insetInlineStart).not.toBe('auto');
    expect(rule.getBoundingClientRect().width).toBe(2);
    expectMirrored(canvasElement, (box) => box.querySelector('[data-thread-line]'));
    // The replies are indented from the start, the same distance in both directions.
    expectMirrored(canvasElement, (box) => box.querySelector('ul[aria-label^="Replies"]'));
  },
};

export const LatestRepliesShowAndTheButtonUnfoldsTheOlderOnes: Story = {
  ...LatestRepliesKept,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const list = canvas.getByRole('list', { name: 'Replies to Marta Ilves' });
    const items = () => within(list).getAllByRole('listitem');
    // The last two stay, the older four are folded.
    await expect(items()).toHaveLength(2);
    await expect(within(list).getByText('Reply number 5.')).toBeVisible();
    await expect(within(list).getByText('Reply number 6.')).toBeVisible();
    await expect(within(list).queryByText('Reply number 1.')).toBeNull();
    const more = canvas.getByRole('button', { name: 'Show 4 earlier replies' });
    await expect(more).toHaveAttribute('aria-expanded', 'false');
    // The button sits above the replies, where the folded ones come back.
    await expect(
      more.compareDocumentPosition(list) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
    await userEvent.click(more);
    await expect(items()).toHaveLength(6);
    await expect(items()[0]).toHaveTextContent('Reply number 1.');
    await expect(items()[5]).toHaveTextContent('Reply number 6.');
    const fewer = canvas.getByRole('button', { name: 'Show fewer replies' });
    await expect(fewer).toHaveAttribute('aria-expanded', 'true');
    await expect(fewer).toHaveFocus();
    await userEvent.click(fewer);
    await expect(items()).toHaveLength(2);
    await expect(items()[0]).toHaveTextContent('Reply number 5.');
  },
};

export const TheDefaultStillFoldsTheTail: Story = {
  ...FoldedReplies,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const list = canvas.getByRole('list', { name: 'Replies to Marta Ilves' });
    await expect(within(list).getAllByRole('listitem')).toHaveLength(2);
    await expect(within(list).getByText('Reply number 1.')).toBeVisible();
    await expect(within(list).getByText('Reply number 2.')).toBeVisible();
    await expect(within(list).queryByText('Reply number 5.')).toBeNull();
    // The button is under the replies.
    const more = canvas.getByRole('button', { name: 'Show 3 more replies' });
    await expect(
      list.compareDocumentPosition(more) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
  },
};

const modeCalls = fn();
export const SwitchingModeChangesWhatOnSubmitReceives: Story = {
  ...tagged,
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Frame>
      <CommentComposer modes={MODES} onSubmit={modeCalls} />
    </Frame>
  ),
  play: async ({ canvas }) => {
    modeCalls.mockClear();
    const field = canvas.getByRole('textbox', { name: 'Comment' });
    const reply = canvas.getByRole('radio', { name: 'Reply to customer' });
    const note = canvas.getByRole('radio', { name: 'Internal note' });
    await expect(reply).toBeChecked();
    await userEvent.type(field, 'Restarted, please retry.');
    await userEvent.click(canvas.getByRole('button', { name: 'Send reply' }));
    await expect(modeCalls).toHaveBeenLastCalledWith('Restarted, please retry.', 'reply');
    // The text stays when the mode changes; the button follows the mode.
    await userEvent.type(field, 'Do not tell the customer.');
    await userEvent.click(note);
    await expect(note).toBeChecked();
    await expect(field).toHaveValue('Do not tell the customer.');
    await userEvent.click(canvas.getByRole('button', { name: 'Add note' }));
    await expect(modeCalls).toHaveBeenLastCalledWith('Do not tell the customer.', 'note');
    await expect(modeCalls).toHaveBeenCalledTimes(2);
  },
};

const plainCalls = fn();
export const WithoutModesOnSubmitStillGetsTheTextAlone: Story = {
  ...tagged,
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Frame>
      <CommentComposer onSubmit={plainCalls} />
    </Frame>
  ),
  play: async ({ canvas }) => {
    plainCalls.mockClear();
    await expect(canvas.queryByRole('radiogroup')).toBeNull();
    await expect(canvas.queryByRole('status')).toBeNull();
    await userEvent.type(canvas.getByRole('textbox', { name: 'Comment' }), 'hello');
    await userEvent.click(canvas.getByRole('button', { name: 'Comment' }));
    await expect(plainCalls).toHaveBeenCalledTimes(1);
    await expect(plainCalls.mock.calls[0]).toEqual(['hello']);
  },
};

const readSurface = (el: Element) => {
  const style = getComputedStyle(el);
  return `${style.backgroundColor}|${style.borderTopColor}`;
};

export const AnInternalModeIsAnnouncedAndTinted: Story = {
  ...tagged,
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Frame>
      <CommentComposer modes={MODES} defaultValue="Check the logs." onSubmit={fn()} />
    </Frame>
  ),
  play: async ({ canvas }) => {
    const field = canvas.getByRole('textbox', { name: 'Comment' });
    const status = canvas.getByRole('status');
    const replySurface = readSurface(field);
    await expect(status).toHaveTextContent('');
    await userEvent.click(canvas.getByRole('radio', { name: 'Internal note' }));
    // Announced in a live region that was already on the page, and shown with a lock.
    await expect(status).toHaveTextContent('Internal note: only your team sees this.');
    await expect(status).toBeVisible();
    inEachTheme(() => {
      expect(readSurface(field)).not.toBe(replySurface);
      expectTextContrast(field);
    });
    // The submit button turns amber.
    const submit = canvas.getByRole('button', { name: 'Add note' });
    await expect(submit).toBeEnabled();
    await userEvent.click(canvas.getByRole('radio', { name: 'Reply to customer' }));
    await expect(status).toHaveTextContent('');
    await expect(readSurface(field)).toBe(replySurface);
  },
};

export const InternalSubmitButtonIsTintedToo: Story = {
  ...tagged,
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Frame>
      <CommentComposer modes={MODES} defaultValue="Text" onSubmit={fn()} />
    </Frame>
  ),
  play: async ({ canvas }) => {
    const bg = () => getComputedStyle(canvas.getAllByRole('button')[0]!).backgroundColor;
    const replyBg = bg();
    await userEvent.click(canvas.getByRole('radio', { name: 'Internal note' }));
    await expect(bg()).not.toBe(replyBg);
  },
};

const ControlledModes = ({ onSubmit }: { onSubmit: (text: string, mode?: string) => void }) => {
  const [mode, setMode] = useState('reply');
  return (
    <Frame>
      <CommentComposer
        modes={MODES}
        mode={mode}
        onModeChange={setMode}
        defaultValue="Text"
        onSubmit={onSubmit}
      />
      <p data-testid="host-mode">{mode}</p>
    </Frame>
  );
};

const controlledCalls = fn();
export const ModeCanBeControlled: Story = {
  ...tagged,
  tags: ['!dev', '!autodocs'],
  render: () => <ControlledModes onSubmit={controlledCalls} />,
  play: async ({ canvas }) => {
    controlledCalls.mockClear();
    await userEvent.click(canvas.getByRole('radio', { name: 'Internal note' }));
    await expect(canvas.getByTestId('host-mode')).toHaveTextContent('note');
    await expect(canvas.getByRole('radio', { name: 'Internal note' })).toBeChecked();
    await userEvent.click(canvas.getByRole('button', { name: 'Add note' }));
    await expect(controlledCalls).toHaveBeenLastCalledWith('Text', 'note');
  },
};

export const ModeKeyboardArrowsMoveTheSelection: Story = {
  ...tagged,
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Frame>
      <CommentComposer modes={MODES} onSubmit={fn()} />
    </Frame>
  ),
  play: async ({ canvas }) => {
    canvas.getByRole('radio', { name: 'Reply to customer' }).focus();
    await userEvent.keyboard(`{${keyToEnd()}}`);
    await expect(canvas.getByRole('radio', { name: 'Internal note' })).toBeChecked();
    await expect(canvas.getByRole('status')).toHaveTextContent('Internal note');
  },
};

/**
 * Every word under a provider: the thread's list and empty state, the comments' buttons, fields and
 * marks, and the composer's modes, notice and buttons. A comment's own labels win, and a thread's
 * win over the provider's.
 */
export const TranslatedByProvider: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <LabelsProvider
      labels={{
        comment: {
          reply: 'Répondre',
          edit: 'Modifier',
          delete: 'Supprimer',
          internal: 'Note interne',
          edited: 'modifié',
          replyPlaceholder: 'Écrire une réponse…',
          replySubmit: 'Publier la réponse',
          editSubmit: 'Enregistrer',
          cancel: 'Annuler',
          replyField: (author) => `Répondre à ${author}`,
          editField: 'Modifier le commentaire',
          replies: (author) => `Réponses à ${author}`,
          showReplies: (n) => `Afficher ${n} réponse${n > 1 ? 's' : ''} de plus`,
          hideReplies: 'Afficher moins de réponses',
        },
        commentThread: { label: 'Commentaires', emptyTitle: 'Aucun commentaire' },
        commentComposer: {
          modeLabel: 'Type de message',
          internalNotice: 'Note interne : seule votre équipe la voit.',
          field: 'Commentaire',
          placeholder: 'Écrire un commentaire…',
          submit: 'Commenter',
          cancel: 'Annuler',
        },
      }}
    >
      <Frame>
        <CommentThread
          labels={{ delete: 'Retirer' }}
          composer={
            <CommentComposer
              modes={[
                { value: 'reply', label: 'Réponse' },
                { value: 'note', label: 'Note interne', internal: true },
              ]}
              onCancel={() => {}}
              onSubmit={() => {}}
            />
          }
        >
          <Comment
            author="Camille Durand"
            variant="internal"
            edited
            text="Le worker est bloqué, je redémarre le service."
            onReply={() => {}}
            onEdit={() => {}}
            onDelete={() => {}}
            maxReplies={1}
            labels={{ edit: 'Corriger' }}
            replies={[1, 2, 3].map((n) => (
              <Comment key={n} author="Julien Roux" text={`Réponse ${n}.`} />
            ))}
          />
        </CommentThread>
        <CommentThread />
      </Frame>
    </LabelsProvider>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('list', { name: 'Commentaires' })).toBeVisible();
    await expect(canvas.getByText('Aucun commentaire')).toBeVisible();
    await expect(canvas.getAllByText('Note interne').length).toBeGreaterThan(0);
    await expect(canvas.getByText('(modifié)')).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Afficher 2 réponses de plus' })).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Répondre' })).toBeVisible();
    // The comment's own `edit` wins over the provider's; the thread's `delete` over the provider's.
    await expect(canvas.getByRole('button', { name: 'Corriger' })).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Retirer' })).toBeVisible();
    await expect(canvas.queryByRole('button', { name: 'Supprimer' })).toBeNull();
    // The composer: its control, its field, its notice when a note is picked, its buttons.
    await expect(canvas.getByRole('radiogroup', { name: 'Type de message' })).toBeVisible();
    const field = canvas.getByRole('textbox', { name: 'Commentaire' });
    await expect(field).toHaveAttribute('placeholder', 'Écrire un commentaire…');
    await expect(canvas.getByRole('button', { name: 'Commenter' })).toBeVisible();
    await userEvent.click(canvas.getByRole('radio', { name: 'Note interne' }));
    await expect(canvas.getByText('Note interne : seule votre équipe la voit.')).toBeVisible();
    // The reply composer under a comment.
    await userEvent.click(canvas.getByRole('button', { name: 'Répondre' }));
    const reply = await canvas.findByRole('textbox', { name: 'Répondre à Camille Durand' });
    await expect(reply).toHaveAttribute('placeholder', 'Écrire une réponse…');
    await expect(canvas.getByRole('button', { name: 'Publier la réponse' })).toBeVisible();
  },
};

export const ALimitShowsACounterAndStopsTyping: Story = {
  ...tagged,
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Frame>
      <CommentComposer label="Short" maxLength={10} onSubmit={() => {}} />
      <div className="mt-6">
        <CommentComposer
          label="Too long"
          maxLength={10}
          defaultValue="twelve chars"
          onSubmit={() => {}}
        />
      </div>
      <div className="mt-6">
        <CommentComposer
          label="Counted down"
          maxLength={10}
          labels={{ count: (length, max) => `${max - length} left` }}
          onSubmit={() => {}}
        />
      </div>
    </Frame>
  ),
  play: async ({ canvas }) => {
    const field = canvas.getByRole('textbox', { name: 'Short' });
    const counter = canvas.getByText('0 / 10');
    // The counter describes the field, so it is read with it.
    await expect(field.getAttribute('aria-describedby')?.split(' ')).toContain(counter.id);
    await userEvent.type(field, 'hello world!');
    await expect(field).toHaveValue('hello worl');
    await expect(counter).toHaveTextContent('10 / 10');
    await expect(field).not.toHaveAttribute('aria-invalid');
    // A starting text over the limit is kept, flagged, and cannot be sent until it is cut.
    const over = canvas.getByRole('textbox', { name: 'Too long' });
    await expect(over).toHaveAttribute('aria-invalid', 'true');
    await expect(canvas.getByText('12 / 10')).toBeVisible();
    const [, overSubmit] = canvas.getAllByRole('button', { name: 'Comment' });
    await expect(overSubmit).toBeDisabled();
    await userEvent.type(over, '{Backspace}{Backspace}');
    await expect(overSubmit).toBeEnabled();
    // The counter's text is a label.
    await userEvent.type(canvas.getByRole('textbox', { name: 'Counted down' }), 'abc');
    await expect(canvas.getByText('7 left')).toBeVisible();
  },
};

const refusedCalls = fn(() => false);
export const ARefusedCommentKeepsItsText: Story = {
  ...tagged,
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Frame>
      <CommentComposer onSubmit={refusedCalls} />
    </Frame>
  ),
  play: async ({ canvas }) => {
    refusedCalls.mockClear();
    const field = canvas.getByRole('textbox', { name: 'Comment' });
    await userEvent.type(field, 'Too long for the store');
    await userEvent.click(canvas.getByRole('button', { name: 'Comment' }));
    await expect(refusedCalls).toHaveBeenCalledWith('Too long for the store');
    // Refused: the text stays, and the focus goes back to the field to fix it.
    await expect(field).toHaveValue('Too long for the store');
    await waitFor(() => expect(field).toHaveFocus());
  },
};

// The promise `onSubmit` returned last, settled by the play function.
let settle: { resolve: () => void; reject: () => void } | undefined;
export const APromiseHoldsTheComposerUntilItSettles: Story = {
  ...tagged,
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Frame>
      <CommentComposer
        onSubmit={() =>
          new Promise<void>((resolve, reject) => {
            settle = { resolve, reject: () => reject(new Error('Refused')) };
          })
        }
      />
    </Frame>
  ),
  play: async ({ canvas }) => {
    const field = canvas.getByRole('textbox', { name: 'Comment' });
    const submit = canvas.getByRole('button', { name: 'Comment' });
    await userEvent.type(field, 'Rebooting c145');
    await userEvent.click(submit);
    // Sending: read-only, busy, and no second send.
    await expect(field).toHaveAttribute('readonly');
    await expect(field).toHaveAttribute('aria-busy', 'true');
    await expect(submit).toBeDisabled();
    settle?.reject();
    // Refused: the text stays, editable, with the focus.
    await waitFor(() => expect(field).not.toHaveAttribute('readonly'));
    await expect(field).toHaveValue('Rebooting c145');
    await waitFor(() => expect(field).toHaveFocus());
    await userEvent.click(submit);
    await expect(field).toHaveAttribute('readonly');
    settle?.resolve();
    // Taken: the field empties, ready for the next one.
    await waitFor(() => expect(field).toHaveValue(''));
    await expect(field).not.toHaveAttribute('readonly');
  },
};

const HeldComposer = () => (
  <CommentComposer
    onCancel={() => {}}
    onSubmit={() =>
      new Promise<void>((resolve, reject) => {
        settle = { resolve, reject: () => reject(new Error('Refused')) };
      })
    }
  />
);

export const ALateRefusalLeavesTheFocusInAnotherField: Story = {
  ...tagged,
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Frame>
      <HeldComposer />
      <Input aria-label="Ticket title" />
    </Frame>
  ),
  play: async ({ canvas }) => {
    const field = canvas.getByRole('textbox', { name: 'Comment' });
    const title = canvas.getByRole('textbox', { name: 'Ticket title' });
    await userEvent.type(field, 'Rebooting c145');
    await userEvent.click(canvas.getByRole('button', { name: 'Comment' }));
    // The answer is slow: the person moves on to another field, and it is refused meanwhile.
    await userEvent.type(title, 'Disk');
    settle?.reject();
    await waitFor(() => expect(field).not.toHaveAttribute('readonly'));
    await userEvent.keyboard(' full');
    await expect(title).toHaveValue('Disk full');
    await expect(title).toHaveFocus();
    await expect(field).toHaveValue('Rebooting c145');
  },
};

export const ALateRefusalTakesBackAFocusThatWentNowhereElse: Story = {
  ...tagged,
  tags: ['!dev', '!autodocs'],
  render: () => (
    // Focusable, as a dialog's panel is: a click on its blank area puts the focus on it.
    <div tabIndex={-1} data-testid="panel">
      <Frame>
        <HeldComposer />
      </Frame>
    </div>
  ),
  play: async ({ canvas }) => {
    const field = canvas.getByRole('textbox', { name: 'Comment' });
    const refuseWith = async (moveFocus: () => void) => {
      await userEvent.click(canvas.getByRole('button', { name: 'Comment' }));
      await expect(field).toHaveAttribute('readonly');
      moveFocus();
      await expect(field).not.toHaveFocus();
      settle?.reject();
      await waitFor(() => expect(field).toHaveFocus());
    };
    await userEvent.type(field, 'Rebooting c145');
    // Lost, on `body`.
    await refuseWith(() => (document.activeElement as HTMLElement | null)?.blur());
    // Still in the composer, on another control.
    await refuseWith(() => canvas.getByRole('button', { name: 'Cancel' }).focus());
    // On what holds the composer, which is no field in use.
    await refuseWith(() => canvas.getByTestId('panel').focus());
  },
};

export const AnErrorShowsUnderTheField: Story = {
  ...ComposerRefused,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const field = canvas.getByRole('textbox', { name: 'Comment' });
    await expect(field).toHaveAttribute('aria-invalid', 'true');
    await expect(field).toHaveAccessibleDescription(
      'The note could not be saved. Try again in a moment.'
    );
    const [shown] = canvas.getAllByText('The note could not be saved. Try again in a moment.');
    await expect(shown).toBeVisible();
  },
};

const RefusingHost = () => {
  const [error, setError] = useState<string>();
  return (
    <CommentComposer
      maxLength={20}
      error={error}
      onChange={() => setError(undefined)}
      onSubmit={() => {
        setError('Notes are 20 characters at most here.');
        return false;
      }}
    />
  );
};

export const ARefusalIsAnnouncedAndClearedByTheHost: Story = {
  ...tagged,
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Frame>
      <RefusingHost />
    </Frame>
  ),
  play: async ({ canvas, canvasElement }) => {
    const field = canvas.getByRole('textbox', { name: 'Comment' });
    const live = canvasElement.querySelector('[aria-live="polite"]');
    await expect(live).toBeEmptyDOMElement();
    await userEvent.type(field, 'Draining c145');
    await userEvent.keyboard('{Control>}{Enter}{/Control}');
    // Said as it appears, the focus already being in the field; shown and linked under it.
    await expect(live).toHaveTextContent('Notes are 20 characters at most here.');
    await expect(field).toHaveAttribute('aria-invalid', 'true');
    await expect(field).toHaveAccessibleDescription(
      expect.stringContaining('Notes are 20 characters at most here.')
    );
    await expect(field).toHaveValue('Draining c145');
    await expect(field).toHaveFocus();
    // The host clears it once the text changes.
    await userEvent.type(field, '!');
    await expect(live).toBeEmptyDOMElement();
    await expect(field).not.toHaveAttribute('aria-invalid');
  },
};

const singleLineCalls = fn();
export const SingleLineEnterSendsAndKeepsOneLine: Story = {
  ...tagged,
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Frame>
      <CommentComposer singleLine onSubmit={singleLineCalls} />
    </Frame>
  ),
  play: async ({ canvas }) => {
    singleLineCalls.mockClear();
    const field = canvas.getByRole('textbox', { name: 'Comment' });
    await expect(field).toHaveAttribute('rows', '1');
    await expect(field).toHaveAttribute('aria-keyshortcuts', 'Enter');
    // Shift+Enter adds no line either.
    await userEvent.type(field, 'first{Shift>}{Enter}{/Shift}');
    await expect(field).toHaveValue('first');
    await expect(singleLineCalls).not.toHaveBeenCalled();
    // A pasted line break becomes a space.
    await userEvent.paste('\nsecond\r\nthird');
    await expect(field).toHaveValue('first second third');
    await userEvent.keyboard('{Enter}');
    await expect(singleLineCalls).toHaveBeenCalledTimes(1);
    await expect(singleLineCalls).toHaveBeenLastCalledWith('first second third');
    await expect(field).toHaveValue('');
    // Nothing to send: Enter does nothing.
    await userEvent.keyboard('{Enter}');
    await expect(singleLineCalls).toHaveBeenCalledTimes(1);
  },
};

export const SingleLineSendsAStartingTextOnOneLine: Story = {
  ...tagged,
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Frame>
      <CommentComposer singleLine defaultValue={'kept\nfrom before'} onSubmit={singleLineCalls} />
    </Frame>
  ),
  play: async ({ canvas }) => {
    singleLineCalls.mockClear();
    await userEvent.click(canvas.getByRole('button', { name: 'Comment' }));
    await expect(singleLineCalls).toHaveBeenLastCalledWith('kept from before');
  },
};

const chatKeyCalls = fn();
const SubmitOnEnterChecks: Story = {
  ...tagged,
  render: () => (
    <Frame>
      <CommentComposer submitOnEnter onSubmit={chatKeyCalls} />
    </Frame>
  ),
  beforeEach: () => {
    chatKeyCalls.mockClear();
  },
};

// Whether the device's main pointer is a finger: `window.matchMedia` answers `pointer: coarse` from
// it. The other queries go through.
const fakePointer = (coarse: boolean) => {
  const real = window.matchMedia.bind(window);
  window.matchMedia = (query: string) =>
    query === '(pointer: coarse)'
      ? ({
          media: query,
          matches: coarse,
          addEventListener: () => {},
          removeEventListener: () => {},
        } as unknown as MediaQueryList)
      : real(query);
  return () => {
    window.matchMedia = real;
  };
};

export const SubmitOnEnterSendsAndShiftEnterAddsALine: Story = {
  ...SubmitOnEnterChecks,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const field = canvas.getByRole('textbox', { name: 'Comment' });
    await expect(field).toHaveAttribute('aria-keyshortcuts', 'Enter');
    // Nothing to send: Enter does nothing, and adds no line.
    await userEvent.click(field);
    await userEvent.keyboard('{Enter}');
    await expect(field).toHaveValue('');
    await userEvent.type(field, 'Draining c145{Shift>}{Enter}{/Shift}back at noon');
    await expect(field).toHaveValue('Draining c145\nback at noon');
    await expect(chatKeyCalls).not.toHaveBeenCalled();
    await userEvent.keyboard('{Enter}');
    await expect(chatKeyCalls).toHaveBeenCalledTimes(1);
    await expect(chatKeyCalls).toHaveBeenLastCalledWith('Draining c145\nback at noon');
    await expect(field).toHaveValue('');
    // Ctrl+Enter still sends.
    await userEvent.type(field, 'Back{Control>}{Enter}{/Control}');
    await expect(chatKeyCalls).toHaveBeenCalledTimes(2);
    await expect(chatKeyCalls).toHaveBeenLastCalledWith('Back');
  },
};

export const SubmitOnEnterKeepsThePastedLines: Story = {
  ...SubmitOnEnterChecks,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const field = canvas.getByRole('textbox', { name: 'Comment' });
    await userEvent.click(field);
    await userEvent.paste('first\nsecond\n\nthird');
    // A pasted line break is text, not the key: nothing is sent.
    await expect(field).toHaveValue('first\nsecond\n\nthird');
    await expect(chatKeyCalls).not.toHaveBeenCalled();
    await userEvent.keyboard('{Enter}');
    await expect(chatKeyCalls).toHaveBeenLastCalledWith('first\nsecond\n\nthird');
  },
};

export const SubmitOnEnterLeavesTheEnterOfAnInputMethod: Story = {
  ...SubmitOnEnterChecks,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const field = canvas.getByRole('textbox', { name: 'Comment' });
    await userEvent.type(field, 'c145');
    // The Enter that confirms a candidate; Safari sends it once composing ended, with keyCode 229.
    await fireEvent.keyDown(field, { key: 'Enter', isComposing: true });
    await fireEvent.keyDown(field, { key: 'Enter', keyCode: 229 });
    await expect(chatKeyCalls).not.toHaveBeenCalled();
    await expect(field).toHaveValue('c145');
    await userEvent.keyboard('{Enter}');
    await expect(chatKeyCalls).toHaveBeenCalledTimes(1);
  },
};

export const SubmitOnEnterOnAPhoneAddsALineAndTheButtonSends: Story = {
  ...atMobile(SubmitOnEnterChecks),
  tags: ['!dev', '!autodocs'],
  beforeEach: () => {
    chatKeyCalls.mockClear();
    return fakePointer(true);
  },
  play: async ({ canvas }) => {
    const field = canvas.getByRole('textbox', { name: 'Comment' });
    await expect(field).toHaveAttribute('aria-keyshortcuts', 'Control+Enter Meta+Enter');
    await userEvent.type(field, 'first{Enter}second');
    await expect(field).toHaveValue('first\nsecond');
    await expect(chatKeyCalls).not.toHaveBeenCalled();
    expectNoHorizontalOverflow();
    await userEvent.click(canvas.getByRole('button', { name: 'Comment' }));
    await expect(chatKeyCalls).toHaveBeenLastCalledWith('first\nsecond');
  },
};

export const SubmitOnEnterInANarrowWindowStillSends: Story = {
  ...atMobile(SubmitOnEnterChecks),
  tags: ['!dev', '!autodocs'],
  beforeEach: () => {
    chatKeyCalls.mockClear();
    return fakePointer(false);
  },
  play: async ({ canvas }) => {
    const field = canvas.getByRole('textbox', { name: 'Comment' });
    await userEvent.type(field, 'c145 is back{Enter}');
    await expect(chatKeyCalls).toHaveBeenLastCalledWith('c145 is back');
  },
};

export const SingleLineWinsOverSubmitOnEnter: Story = {
  ...SubmitOnEnterChecks,
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Frame>
      <CommentComposer singleLine submitOnEnter onSubmit={chatKeyCalls} />
    </Frame>
  ),
  // On a touch screen too, where Enter would add a line without `singleLine`.
  beforeEach: () => {
    chatKeyCalls.mockClear();
    return fakePointer(true);
  },
  play: async ({ canvas }) => {
    const field = canvas.getByRole('textbox', { name: 'Comment' });
    await expect(field).toHaveAttribute('aria-keyshortcuts', 'Enter');
    await userEvent.type(field, 'one{Shift>}{Enter}{/Shift} line{Enter}');
    await expect(chatKeyCalls).toHaveBeenCalledTimes(1);
    await expect(chatKeyCalls).toHaveBeenLastCalledWith('one line');
  },
};

export const ByDefaultEnterAddsALine: Story = {
  ...SubmitOnEnterChecks,
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Frame>
      <CommentComposer onSubmit={chatKeyCalls} />
    </Frame>
  ),
  play: async ({ canvas }) => {
    const field = canvas.getByRole('textbox', { name: 'Comment' });
    await expect(field).toHaveAttribute('aria-keyshortcuts', 'Control+Enter Meta+Enter');
    await userEvent.type(field, 'first{Enter}second');
    await expect(field).toHaveValue('first\nsecond');
    await expect(chatKeyCalls).not.toHaveBeenCalled();
    await userEvent.keyboard('{Control>}{Enter}{/Control}');
    await expect(chatKeyCalls).toHaveBeenLastCalledWith('first\nsecond');
  },
};

// Where `part` of `element`'s text starts on the screen, from the left.
const leftOf = (element: Element, part: string) => {
  const node = element.firstChild!;
  const at = node.textContent!.indexOf(part);
  const range = document.createRange();
  range.setStart(node, at);
  range.setEnd(node, at + part.length);
  return range.getBoundingClientRect().left;
};

export const TheCounterReadsInItsOwnOrderInEitherDirection: Story = {
  ...tagged,
  tags: ['!dev', '!autodocs'],
  render: () =>
    bothDirections(() => (
      <Frame>
        <CommentComposer maxLength={1000} defaultValue="Draining c145." onSubmit={() => {}} />
        <div className="mt-6">
          <CommentComposer
            label="Arabic"
            maxLength={1000}
            labels={{ count: (length, max) => `${length} من ${max}` }}
            onSubmit={() => {}}
          />
        </div>
      </Frame>
    )),
  play: async ({ canvasElement }) => {
    for (const dir of ['ltr', 'rtl'] as const) {
      const box = within(directionBox(canvasElement, dir));
      // A count with no letter is a code: `14 / 1000` reads left to right on a right-to-left page.
      const count = box.getByText('14 / 1000');
      await expect(leftOf(count, '14')).toBeLessThan(leftOf(count, '1000'));
      // A translated text with letters reads in their direction, on either page.
      const arabic = box.getByText('0 من 1000');
      await expect(leftOf(arabic, '1000')).toBeLessThan(leftOf(arabic, '0 '));
    }
  },
};
