import { clsx } from 'clsx';
import { type ElementType, type ReactNode } from 'react';
import { INTENT_STYLE, type Intent } from '../ui/intent';

export type PageHeaderProps = {
  /** Main page title */
  title: string;
  /**
   * Heading element of the title. Default `h2`; a page whose Topbar title is plain text
   * (the default) passes `h1` so it keeps exactly one.
   */
  as?: 'h1' | 'h2';
  /**
   * A node on the title's line, after the title: a `Badge` that qualifies the page (Demo, Beta,
   * Read only), a status. It wraps under the title when the line is too narrow.
   */
  badge?: ReactNode;
  /** Optional description shown below the title, with or without a `breadcrumb`. */
  description?: string;
  /** Breadcrumb shown above the title. */
  breadcrumb?: ReactNode;
  /**
   * Optional meta row shown below the title — typically a `flex gap-x-6` of
   * `<PageHeader.MetaItem icon=...>` children, mirroring the TUI "With meta
   * and actions" pattern. Renders below the title and the `description`.
   */
  meta?: ReactNode;
  /**
   * Where `meta` goes. `title` (default): in the title's column, under the description, beside the
   * actions. `below`: a row of its own under the title and the actions, as wide as the header, for
   * a meta row too long to hold beside the actions (a state, a line of text, a group of buttons).
   * A child with `ms-auto` ends that row at the header's end, under the actions. With `icon`, the
   * row starts where the title does.
   */
  metaPosition?: 'title' | 'below';
  /**
   * Icon in a rounded tile before the title and description: 48px, 40px below `sm`. It is
   * decorative (`aria-hidden`); the title says what the page is.
   */
  icon?: ElementType;
  /** Color of the icon tile, from `INTENT_STYLE`. Default `brand`. Needs `icon`. */
  iconIntent?: Intent;
  /**
   * Actions at the end of the line (buttons, icon buttons, etc.). Below `sm` they take the whole
   * line, at its start, and wrap when they don't fit on one: under the meta with the default
   * `metaPosition` (`title`), above it with `below`, whose row comes last.
   */
  actions?: ReactNode;
  className?: string;
};

const META_ROW =
  'flex min-w-0 flex-wrap items-center gap-x-6 gap-y-1 text-sm text-[var(--color-text-secondary)]';

/**
 * PageHeader — standard page header: an optional breadcrumb, the title, an optional description
 * and meta line, and actions.
 *
 * Use at the top of every page. The breadcrumb sits above the title and the description under
 * it; they can be passed together.
 */
const Root = ({
  title,
  as: Heading = 'h2',
  badge,
  description,
  breadcrumb,
  meta,
  metaPosition = 'title',
  icon: Icon,
  iconIntent = 'brand',
  actions,
  className,
}: PageHeaderProps) => {
  const heading = (
    <Heading className="text-xl font-bold text-[var(--color-text-primary)]">
      <bdi>{title}</bdi>
    </Heading>
  );
  const text = (
    <>
      {breadcrumb && <div className="mb-1.5">{breadcrumb}</div>}
      {badge ? (
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          {heading}
          {badge}
        </div>
      ) : (
        heading
      )}
      {description && (
        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">{description}</p>
      )}
      {meta && metaPosition === 'title' && <div className={clsx('mt-2', META_ROW)}>{meta}</div>}
    </>
  );
  const intent = INTENT_STYLE[iconIntent];
  return (
    // The title column asks for 16rem: when that and the actions don't both fit
    // (a narrow pane), the actions wrap under the title instead of squeezing it
    // until its words run under the buttons. Below `sm` they always wrap, whatever
    // their width, and start the line.
    <div className={`flex flex-wrap items-start justify-between gap-4 ${className ?? ''}`}>
      {Icon ? (
        <div className="flex min-w-0 grow basis-64 items-start gap-3.5">
          <span
            aria-hidden="true"
            className={clsx(
              'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl sm:h-12 sm:w-12',
              intent.tile
            )}
          >
            <Icon className={clsx('h-5 w-5 sm:h-6 sm:w-6', intent.iconColor)} />
          </span>
          <div className="min-w-0 flex-1">{text}</div>
        </div>
      ) : (
        <div className="min-w-0 grow basis-64">{text}</div>
      )}
      {actions && (
        <div className="flex shrink-0 flex-wrap items-center gap-2 max-sm:w-full">{actions}</div>
      )}
      {meta && metaPosition === 'below' && (
        // A line of its own in the wrapping row, 8px under the title or the actions (the row's gap
        // is 16px), from the title's start: past the tile and its gap when there is one.
        <div className={clsx('-mt-2 basis-full', Icon && 'ps-13.5 sm:ps-15.5', META_ROW)}>
          {meta}
        </div>
      )}
    </div>
  );
};

export type PageHeaderMetaItemProps = {
  /** Lucide icon (or any component accepting `className`). */
  icon?: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
  children: ReactNode;
};

/**
 * MetaItem — single icon+text item for the PageHeader `meta` slot.
 * Mirrors TUI: `<div class="flex items-center text-sm"><Icon class="mr-1.5 size-5" />Text</div>`.
 */
const MetaItem = ({ icon: Icon, children }: PageHeaderMetaItemProps) => (
  <div className="flex items-center">
    {Icon && <Icon className="me-1.5 size-5 shrink-0 text-[var(--color-text-muted)]" aria-hidden />}
    <bdi>{children}</bdi>
  </div>
);

export const PageHeader = Object.assign(Root, { MetaItem });
