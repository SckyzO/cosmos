import { clsx } from 'clsx';
import { MessageCircle, RotateCcw, X } from 'lucide-react';
import { useId, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useLabels } from '../labels/labelsContext';
import { useOverlayLayer, usePortalFocus } from '../ui/overlayA11y';
import { mergeRefs } from '../ui/mergeRefs';
import { panelOrigin } from '../ui/panelOrigin';
import { useControllableState } from '../hooks/useControllableState';
import { useDocumentDirection } from '../hooks/direction';
import { useExitTransition } from '../hooks/useExitTransition';
import { useIsClient } from '../hooks/useIsClient';
import { ChatComposer } from './ChatComposer';
import { ChatMessage, type ChatMessageStatus } from './ChatMessage';
import { ChatSuggestions } from './ChatSuggestions';
import { ChatThread, ChatTypingIndicator } from './ChatThread';
import { CHATBOT_LABELS, type ChatbotLabels } from './labels';

export type ChatbotMessage = {
  /** Unique in the conversation. */
  id: string;
  /** `user` messages sit on the right, `bot` ones on the left. */
  role: 'user' | 'bot';
  /** Rendered as text, never HTML. */
  text: string;
  /** When it was sent, already written ("10:42"), next to the message. None when omitted. */
  time?: string;
  /** Delivery state of a user message. */
  status?: ChatMessageStatus;
  /** The bot reply is still arriving in chunks: shows a caret. */
  streaming?: boolean;
};

export type ChatbotProps = {
  /** The conversation, owned by the app. */
  messages: ChatbotMessage[];
  /** Called with the text the user sends, or the suggested reply they pick. */
  onSend: (text: string) => void;
  /** Open state, when controlled. */
  open?: boolean;
  /** Initial open state, when uncontrolled. Default `false`. */
  defaultOpen?: boolean;
  /** Called with the open state to move to. */
  onOpenChange?: (open: boolean) => void;
  /** Name of the bot, shown in the panel header. Default `labels.title`, `Assistant`. */
  title?: string;
  /** Line under the title, e.g. `Replies in a few seconds`. */
  subtitle?: string;
  /** Name read before the user's messages. Default `labels.you`, `You`. */
  userName?: string;
  /** The bot is composing a reply: shows the typing indicator. */
  typing?: boolean;
  /** Suggested replies shown as chips above the composer. */
  suggestions?: string[];
  /** Error shown above the composer, with a Retry button when `onRetry` is set. */
  error?: string;
  /** Called by the Retry button next to `error`, which is only there when this is given. */
  onRetry?: () => void;
  /** Unread messages, shown as a badge on the launcher while the panel is closed. */
  unreadCount?: number;
  /**
   * The texts the panel writes itself (the launcher, the close and retry buttons, the name of the
   * log), over `LabelsProvider`'s `chatbot` and the English defaults. The composer, the suggestions
   * and the thread inside it read their own keys (`chatComposer`, `chatSuggestions`, `chatThread`).
   */
  labels?: Partial<ChatbotLabels>;
};

/**
 * Floating chat widget: a launcher at the bottom right opens a chat panel,
 * full-screen under 480px. No network code: the app owns `messages` and
 * answers `onSend`, so any backend fits.
 *
 * The panel is portaled to `<body>`. Opening moves focus to the composer,
 * Escape closes and focus goes back to the launcher. It opens like a dialog: it fades in,
 * rises 16px and grows from 95% out of the corner nearest the launcher (mirrored in right to
 * left), over the base duration, and leaves over the shorter exit one. Once closed it is out of
 * the way (`inert`) while it leaves, and gone at once when nothing animates.
 */
export const Chatbot = ({
  messages,
  onSend,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  title: ownTitle,
  subtitle,
  userName: ownUserName,
  typing = false,
  suggestions,
  error,
  onRetry,
  unreadCount = 0,
  labels: ownLabels,
}: ChatbotProps) => {
  const labels = useLabels('chatbot', CHATBOT_LABELS, ownLabels);
  const title = ownTitle ?? labels.title;
  const userName = ownUserName ?? labels.you;
  const [openState, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
    name: 'Chatbot.open',
  });
  // The portal needs `document`: a server draws nothing, and the chat comes once hydrated.
  const isClient = useIsClient();
  const open = isClient && openState;

  const launcherRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const { ref: focusRef, ...focusProps } = usePortalFocus<HTMLDivElement>({
    open,
    onClose: () => setOpen(false),
    triggerRef: launcherRef,
    initialFocus: (panel) => panel.querySelector('textarea'),
  });
  // Escape closes it, unless an overlay opened above it takes it.
  useOverlayLayer(open, () => setOpen(false));
  // The panel stays on screen while it leaves, once `open` is false: focus is already back on the
  // launcher and Escape already goes to the overlay under it.
  const exitRef = useRef<HTMLDivElement | null>(null);
  const panelRef = useMemo(() => mergeRefs(focusRef, exitRef), [focusRef]);
  const present = useExitTransition(open, exitRef);
  // The panel is portaled to `<body>`: it grows from the corner it is fixed to in the page's direction.
  const direction = useDocumentDirection();

  const unread = !open && unreadCount > 0;

  if (!isClient) return null;

  return createPortal(
    <>
      {present && (
        <div
          ref={panelRef}
          {...focusProps}
          role="dialog"
          aria-labelledby={titleId}
          tabIndex={-1}
          inert={!open}
          style={{ transformOrigin: panelOrigin('top', 'end', direction) }}
          className={clsx(
            'fixed inset-0 z-50 flex flex-col overflow-hidden bg-[var(--color-bg-panel)] shadow-2xl transition-[opacity,translate,scale] focus:outline-none',
            'min-[480px]:inset-e-6 min-[480px]:inset-auto min-[480px]:bottom-24 min-[480px]:h-[min(600px,calc(100dvh-8rem))] min-[480px]:w-96 min-[480px]:rounded-2xl min-[480px]:border min-[480px]:border-[var(--color-border)]',
            // In: from 16px below and 95%, transparent on the first frame (`starting:`), over the
            // base duration easing out. Out: back there over the shorter exit, easing in, and out
            // of the pointer's reach.
            open
              ? 'translate-none scale-none opacity-100 duration-(--cosmos-motion-base) ease-(--cosmos-ease-out) starting:translate-y-4 starting:scale-95 starting:opacity-0'
              : 'pointer-events-none translate-y-4 scale-95 opacity-0 duration-(--cosmos-motion-exit-lg) ease-(--cosmos-ease-in)'
          )}
        >
          <header className="flex items-center gap-3 border-b border-[var(--color-border)] px-4 py-3">
            <span className="bg-brand-500/10 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400 flex h-9 w-9 items-center justify-center rounded-full">
              <MessageCircle className="h-4 w-4" aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
              <h2
                id={titleId}
                className="truncate text-sm font-semibold text-[var(--color-text-primary)]"
              >
                <bdi>{title}</bdi>
              </h2>
              {subtitle && (
                <p className="truncate text-xs text-[var(--color-text-muted)]">{subtitle}</p>
              )}
            </div>
            <button
              type="button"
              aria-label={labels.close}
              onClick={() => setOpen(false)}
              className="focus-visible:focus-indicator rounded-lg p-1.5 text-[var(--color-text-muted)] hover:bg-gray-100 hover:text-[var(--color-text-primary)] dark:hover:bg-gray-800"
            >
              <X className="h-4 w-4" aria-hidden />
            </button>
          </header>

          <ChatThread label={labels.conversationWith(title)} className="flex-1">
            {messages.map((m, i) => (
              <ChatMessage
                key={m.id}
                text={m.text}
                direction={m.role === 'user' ? 'outgoing' : 'incoming'}
                sender={m.role === 'user' ? userName : title}
                time={m.time}
                status={m.status}
                streaming={m.streaming}
                firstInGroup={messages[i - 1]?.role !== m.role}
              />
            ))}
            {typing && <ChatTypingIndicator name={title} />}
          </ChatThread>

          {error && (
            <div
              role="alert"
              className="flex items-center gap-2 border-t border-red-200 bg-red-50 px-4 py-2 text-xs text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300"
            >
              <span className="flex-1">{error}</span>
              {onRetry && (
                <button
                  type="button"
                  onClick={() => onRetry()}
                  className="focus-visible:focus-indicator inline-flex items-center gap-1 rounded-md px-2 py-1 font-medium hover:bg-red-100 dark:hover:bg-red-500/20"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden />
                  {labels.retry}
                </button>
              )}
            </div>
          )}

          {suggestions && <ChatSuggestions suggestions={suggestions} onSelect={onSend} />}

          <ChatComposer onSend={onSend} />
        </div>
      )}

      <button
        ref={launcherRef}
        type="button"
        aria-label={unread ? labels.launcherUnread(labels.launcher, unreadCount) : labels.launcher}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className={clsx(
          'bg-brand-500 shadow-brand-500/25 hover:bg-brand-600 focus-visible:focus-indicator inset-e-6 fixed bottom-6 z-50 flex h-14 w-14 items-center justify-center rounded-full text-white shadow-lg transition-transform active:scale-95',
          open && 'max-[479px]:hidden'
        )}
      >
        {open ? (
          <X className="h-6 w-6" aria-hidden />
        ) : (
          <MessageCircle className="h-6 w-6" aria-hidden />
        )}
        {unread && (
          <span
            aria-hidden
            className="text-2xs -inset-e-1 absolute -top-1 min-w-5 rounded-full bg-red-600 px-1.5 text-center leading-5 font-semibold text-white ring-2 ring-[var(--color-bg-base)]"
          >
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>
    </>,
    document.body
  );
};
