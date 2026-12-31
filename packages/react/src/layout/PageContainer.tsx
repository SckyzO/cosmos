import { createContext, useContext, type ReactNode } from 'react';
import { clsx } from 'clsx';

export type PageContainerWidth = 'narrow' | 'default' | 'full';

export type PageContainerProps = {
  /** The content of the page. */
  children: ReactNode;
  /**
   * Width of the page column: `narrow` (768px, a form or a profile), `default` (960px, a
   * settings screen) or `full` (the whole content area, a dashboard). Default: `default`.
   */
  width?: PageContainerWidth;
  className?: string;
};

const WIDTH_CLASS: Record<PageContainerWidth, string> = {
  narrow: 'max-w-3xl',
  default: 'max-w-[960px]',
  full: '',
};

const PADDING_CLASS = 'p-6 lg:p-8';

/** True inside a PageContainer: a container in another one takes no padding of its own. */
const PageContainerContext = createContext(false);

/**
 * PageContainer — the padded, centered column of a page inside `Shell`.
 *
 * Every page composition uses it, so they share one padding (24px, 32px from `lg`) and pick
 * one of three widths instead of their own `max-w-*`. A `PageContainer` inside another one (a
 * page composition dropped into an app shell that already wraps its content) keeps its width
 * and its centering and takes no padding: the outer one already gives the page its padding.
 */
export const PageContainer = ({ children, width = 'default', className }: PageContainerProps) => {
  const nested = useContext(PageContainerContext);
  return (
    <PageContainerContext.Provider value>
      <div
        className={clsx(
          'mx-auto w-full',
          nested ? '' : PADDING_CLASS,
          WIDTH_CLASS[width],
          className
        )}
      >
        {children}
      </div>
    </PageContainerContext.Provider>
  );
};
