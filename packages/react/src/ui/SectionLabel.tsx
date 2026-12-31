import { clsx } from 'clsx';
import type { ElementType, HTMLAttributes, ReactNode } from 'react';
import type { Intent } from './intent';

/** The element a label is drawn as. Pick the one the page's outline or the form's markup needs. */
export type SectionLabelElement = 'p' | 'span' | 'h2' | 'h3' | 'h4' | 'div' | 'legend';

export type SectionLabelSize = 'sm' | 'md' | 'lg';

/**
 * A label's color: an `Intent`, or one of five category colors that carry no meaning, for a kind or
 * a source: `teal`, `violet`, `orange`, `pink`, `indigo`, the same as `NodeGrid`'s.
 */
export type SectionLabelIntent = Intent | 'teal' | 'violet' | 'orange' | 'pink' | 'indigo';

export type SectionLabelProps = Omit<HTMLAttributes<HTMLElement>, 'children'> & {
  /** The text of the label. */
  children: ReactNode;
  /**
   * The element. Default `p`. A label that titles a group of controls or a block of the page keeps
   * its meaning: a heading (`h2`, `h3`, `h4`), a `legend` as the first child of a `fieldset`.
   */
  as?: SectionLabelElement;
  /** The text size: `sm` 10px (default), `md` 11px or `lg` 12px. */
  size?: SectionLabelSize;
  /**
   * The color of the text: `neutral` (default) is the quiet gray of a divider. Another one marks the
   * kind of an entry at the start of its row, a log's source or an event's type, with `as="span"`.
   */
  intent?: SectionLabelIntent;
  /**
   * `upper` (default): capitals with a wide letter spacing, as a quiet divider. `asWritten`: the
   * text as given, with neither, for a label that is an identifier or a name (`fn_compute`).
   */
  letterCase?: 'upper' | 'asWritten';
};

// Tailwind scans for whole class names, so each is written out.
const SIZE_CLASS: Record<SectionLabelSize, string> = {
  sm: 'text-3xs',
  md: 'text-2xs',
  lg: 'text-xs',
};

// Text on the page or a card: each holds 4.5:1 in the four themes.
const INTENT_CLASS: Record<SectionLabelIntent, string> = {
  neutral: 'text-gray-500 dark:text-gray-400',
  brand: 'text-brand-700 dark:text-brand-400',
  info: 'text-blue-700 dark:text-blue-400',
  success: 'text-green-700 dark:text-green-400',
  warning: 'text-amber-700 dark:text-amber-400',
  danger: 'text-red-700 dark:text-red-400',
  teal: 'text-teal-700 dark:text-teal-400',
  violet: 'text-violet-700 dark:text-violet-400',
  orange: 'text-orange-700 dark:text-orange-400',
  pink: 'text-pink-700 dark:text-pink-400',
  indigo: 'text-indigo-700 dark:text-indigo-400',
};

/**
 * SectionLabel — small upper-cased label used as a quiet section divider
 * inside drawers, settings panels, and form groups, or, with an `intent`, as the source of an entry
 * at the start of its row. `letterCase="asWritten"` keeps the text's case.
 */
export const SectionLabel = ({
  as = 'p',
  size = 'sm',
  intent = 'neutral',
  letterCase = 'upper',
  className,
  children,
  ...rest
}: SectionLabelProps) => {
  const Element: ElementType = as;
  return (
    <Element
      className={clsx(
        SIZE_CLASS[size],
        'font-semibold',
        INTENT_CLASS[intent],
        letterCase === 'upper' && 'tracking-wider uppercase rtl:tracking-normal',
        className
      )}
      {...rest}
    >
      {children}
    </Element>
  );
};
