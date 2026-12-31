import { clsx } from 'clsx';
import { Quote } from 'lucide-react';
import type { ReactNode } from 'react';
import { Avatar } from '../ui/Avatar';

export type BlockquoteVariant = 'plain' | 'solid' | 'icon' | 'testimonial';
export type BlockquoteSize = 'sm' | 'md' | 'lg';
export type BlockquoteAlign = 'start' | 'center' | 'end';

export type BlockquoteProps = {
  /** The words quoted. No quotation mark is added. */
  children: ReactNode;
  /**
   * Visual treatment:
   * - `plain` (default): a gray border on the start edge
   * - `solid`: muted background + brand-coloured border on the start edge
   * - `icon`: large quote glyph above the text
   * - `testimonial`: solid background + author block in the footer
   */
  variant?: BlockquoteVariant;
  /** Size of the text: `sm` 16px, `md` 18px, `lg` 24px. */
  size?: BlockquoteSize;
  /** Alignment of the text, and of what the `variant` adds: the icon, the author. */
  align?: BlockquoteAlign;
  /** The author or the source, under the quote. Only drawn by `testimonial`. */
  author?: ReactNode;
  /** The author's role or company, under `author`. Only drawn by `testimonial`. */
  role?: ReactNode;
  /**
   * URL of the author's picture. Only drawn by `testimonial`. When it fails to load, the initials
   * of `author` take its place, or a `?` when `author` is not a string.
   */
  authorAvatar?: string;
  className?: string;
};

const SIZE: Record<BlockquoteSize, string> = {
  sm: 'text-base leading-relaxed',
  md: 'text-lg leading-relaxed',
  lg: 'text-2xl leading-snug',
};

const ALIGN: Record<BlockquoteAlign, string> = {
  start: 'text-start',
  center: 'text-center',
  end: 'text-end',
};

export const Blockquote = ({
  children,
  variant = 'plain',
  size = 'md',
  align = 'start',
  author,
  role,
  authorAvatar,
  className,
}: BlockquoteProps) => {
  const text = (
    <p className={clsx('font-medium text-gray-700 italic dark:text-gray-200', SIZE[size])}>
      {children}
    </p>
  );

  if (variant === 'icon') {
    return (
      <blockquote className={clsx(ALIGN[align], className)}>
        <Quote
          className={clsx(
            'text-gray-300 dark:text-gray-600',
            align === 'center' ? 'mx-auto mb-3' : 'mb-3',
            align === 'end' ? 'ms-auto' : ''
          )}
          aria-hidden
          size={32}
        />
        {text}
      </blockquote>
    );
  }

  if (variant === 'testimonial') {
    return (
      <figure
        className={clsx(
          'rounded-xl border border-gray-200 bg-gray-50 p-6 dark:border-gray-800 dark:bg-gray-900/50',
          ALIGN[align],
          className
        )}
      >
        <blockquote>{text}</blockquote>
        {(author || role || authorAvatar) && (
          <figcaption
            className={clsx(
              'mt-5 flex items-center gap-3',
              align === 'center' && 'justify-center',
              align === 'end' && 'justify-end'
            )}
          >
            {authorAvatar && (
              // The author is written next to it.
              <span aria-hidden className="inline-flex shrink-0">
                <Avatar
                  src={authorAvatar}
                  name={typeof author === 'string' ? author : undefined}
                  alt=""
                />
              </span>
            )}
            <div className={clsx(align === 'center' && 'text-center')}>
              {author && (
                <div className="text-sm font-semibold text-gray-900 dark:text-white">{author}</div>
              )}
              {role && <div className="text-xs text-gray-500 dark:text-gray-400">{role}</div>}
            </div>
          </figcaption>
        )}
      </figure>
    );
  }

  if (variant === 'solid') {
    return (
      <blockquote
        className={clsx(
          'border-brand-500 rounded-e-lg border-s-4 bg-gray-50 p-4 dark:bg-gray-900/50',
          ALIGN[align],
          className
        )}
      >
        {text}
      </blockquote>
    );
  }

  // plain
  return (
    <blockquote
      className={clsx(
        'border-s-4 border-gray-200 ps-4 dark:border-gray-700',
        ALIGN[align],
        className
      )}
    >
      {text}
    </blockquote>
  );
};
