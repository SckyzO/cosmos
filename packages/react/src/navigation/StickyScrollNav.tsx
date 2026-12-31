import { clsx } from 'clsx';
import { useEffect, useRef, useState } from 'react';
import { Select } from '../forms/Select';
import { scrollContainerOf } from '../hooks/scrollContainer';
import { useIndicator } from '../hooks/useIndicator';
import { useLabels } from '../labels/labelsContext';
import { SlidingIndicator } from '../ui/SlidingIndicator';
import { STICKY_SCROLL_NAV_LABELS, type StickyScrollNavLabels } from './labels';

export type StickyScrollNavSection = {
  /** The `id` of the section's element in the page. */
  id: string;
  /** The name of the section in the nav. */
  label: string;
};

export type StickyScrollNavOrientation = 'horizontal' | 'vertical';

export type StickyScrollNavProps = {
  /** The sections, in the order of the page. */
  sections: StickyScrollNavSection[];
  /**
   * `horizontal` (default): a row of buttons. `vertical`: a list down the side of the page, one
   * item per line, its label wrapping. The vertical nav draws its list and nothing around it:
   * put it in a two-column grid of your own, beside the sections. Below `lg` it is the jump
   * select, as the row is below `sm`.
   */
  orientation?: StickyScrollNavOrientation;
  /**
   * Custom scroll behavior. Replaces the default, a smooth scroll that puts the
   * top of the section just below the nav (on the nav's own top when the vertical list is beside
   * the sections) and, from a button, the focus on the section. With it the host moves both.
   */
  onNavigate?: (id: string) => void;
  /**
   * CSS top offset (px) of the sticky nav — pass the height of any fixed header
   * above. A jump lands the section below the nav, so below that header too.
   */
  topOffset?: number;
  /** The texts it writes, over `LabelsProvider`'s `stickyScrollNav` and the English defaults. */
  labels?: Partial<StickyScrollNavLabels>;
  className?: string;
};

// Idle and being read are exclusive: the read button's hover would otherwise repaint it.
const BUTTON_IDLE =
  'text-gray-500 hover:bg-gray-100 hover:text-gray-800 dark:text-gray-400 dark:hover:bg-white/10 dark:hover:text-white';
const BUTTON_READING =
  'bg-brand-500/10 text-brand-600 hover:bg-brand-500/15 dark:bg-brand-500/15 dark:text-brand-400 dark:hover:bg-brand-500/20';
// Once the marker is in place it draws the fill, and the button keeps its text.
const BUTTON_READING_MARKED = 'text-brand-600 dark:text-brand-400';
const MARKER_FILL = 'rounded-lg bg-brand-500/10 dark:bg-brand-500/15';

// What each orientation draws: the nav, the list of items and the select. The row is a bar above
// the page; the list is a column beside it, whose items fill its width and whose label wraps.
const LAYOUT: Record<
  StickyScrollNavOrientation,
  { nav: string; list: string; item: string; marker: string; select: string }
> = {
  horizontal: {
    nav: '-mx-1 overflow-x-auto px-3 py-2',
    list: 'hidden gap-1 sm:flex',
    item: 'shrink-0 px-3',
    marker: '',
    select: 'sm:hidden',
  },
  vertical: {
    nav: 'self-start overflow-y-auto p-2',
    list: 'hidden flex-col gap-1 lg:flex',
    item: 'w-full px-3 text-start',
    marker: 'inset-x-0',
    select: 'lg:hidden',
  },
};

// Whether the list is what is shown, in a column beside the sections. Below `lg` the vertical nav
// is the select, a bar above them like the row's, and it is read from what is on screen.
const isBeside = (vertical: boolean, list: HTMLElement | null) =>
  vertical && list !== null && getComputedStyle(list).display !== 'none';

// Whether the page asks for less motion: the Customizer's `data-motion="reduced"` on `<html>`, or
// the device's setting. A jump then lands at once instead of scrolling smoothly.
const prefersReducedMotion = () =>
  document.documentElement.dataset.motion === 'reduced' ||
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * StickyScrollNav — on a long page, a row of buttons stays pinned at the top. Each one scrolls to
 * its section, found by `id`, and lands just under the bar, so the heading stays visible. The
 * button of the section being read is marked (`aria-current="location"`), by a fill that slides
 * from one button to the next as the page scrolls. On a phone the row becomes a select that shows
 * the section you are reading and moves to the one picked. For settings pages, docs and long
 * template pages.
 *
 * With `orientation="vertical"` it is a list down the side of the page instead, one item per line;
 * the app puts it in a two-column grid of its own. It lands a section on its own top, since it
 * sits beside the sections and not above them. The nav is named ("On this page"), and a jump moves
 * the focus to the section when a button is clicked, in either orientation, so the next Tab goes
 * into it. The jump select scrolls and keeps the focus.
 */
export const StickyScrollNav = ({
  sections,
  orientation = 'horizontal',
  onNavigate,
  topOffset = 0,
  labels: ownLabels,
  className,
}: StickyScrollNavProps) => {
  const labels = useLabels('stickyScrollNav', STICKY_SCROLL_NAV_LABELS, ownLabels);
  const vertical = orientation === 'vertical';
  const layout = LAYOUT[orientation];
  const navRef = useRef<HTMLElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(sections[0]?.id ?? '');
  // The fill of the button being read is one element that slides from button to button. The row
  // is hidden below `sm` (the list below `lg`): it has no layout there, and so no marker, and the
  // buttons are not shown.
  const marker = useIndicator(rowRef, {
    active: 'button[aria-current="location"]',
    options: 'button',
  });
  // Until it is in place (server render, the first frame of a hydration) the button fills itself.
  const marked = marker.box !== null;

  // The section being read, which the jump menu names and the row of buttons marks: the last one
  // whose top has reached the bottom of the nav (its top when the list is beside the
  // sections), or the last one at the end of the scroll, which may never reach it.
  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const container = scrollContainerOf(nav);
    const scroller: HTMLElement | Window = container ?? window;
    const update = () => {
      const rect = nav.getBoundingClientRect();
      const line = isBeside(vertical, rowRef.current) ? rect.top : rect.bottom;
      const root = container ?? document.documentElement;
      const atEnd =
        root.scrollTop > 0 && root.scrollTop + root.clientHeight >= root.scrollHeight - 1;
      let reading = sections[0]?.id ?? '';
      for (const { id } of sections) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line + 4) reading = id;
      }
      if (atEnd && sections.length > 0) reading = sections[sections.length - 1]!.id;
      setCurrent(reading);
    };
    update();
    scroller.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      scroller.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [sections, vertical]);

  const handleClick = (id: string, { focus }: { focus: boolean }) => {
    if (onNavigate) {
      onNavigate(id);
      return;
    }
    const el = typeof document !== 'undefined' ? document.getElementById(id) : null;
    const nav = navRef.current;
    if (!el || !nav) return;
    // scrollIntoView would put the section under the nav, hiding its heading.
    // Scroll so its top meets the bottom of the nav (its top when the list is beside the sections,
    // the nav being in a column of its own), once the nav is stuck `topOffset` px below the top of
    // its scroll container. A container's padding counts: the nav sticks inside it, not on its
    // padding edge.
    const container = scrollContainerOf(nav);
    const containerTop = container
      ? container.getBoundingClientRect().top +
        container.clientTop +
        parseFloat(getComputedStyle(container).paddingTop)
      : 0;
    const landing =
      containerTop +
      topOffset +
      (isBeside(vertical, rowRef.current) ? 0 : nav.getBoundingClientRect().height);
    const options: ScrollToOptions = {
      top: el.getBoundingClientRect().top - landing,
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    };
    if (container) container.scrollBy(options);
    else window.scrollBy(options);
    // From a button, the next Tab starts in the section, not back in the nav. A section with no
    // `tabindex` takes `-1`, as the target of a skip link does: focusable by script, out of the
    // tab order. From the select the focus stays: its arrow keys change the value, and moving the
    // focus on a change would take the control from under the reader (WCAG 3.2.2).
    if (!focus) return;
    if (!el.hasAttribute('tabindex')) el.tabIndex = -1;
    el.focus({ preventScroll: true });
  };

  return (
    <nav
      ref={navRef}
      aria-label={labels.landmark}
      style={{ top: topOffset, maxHeight: vertical ? `calc(100dvh - ${topOffset}px)` : undefined }}
      className={clsx(
        'sticky z-20 rounded-2xl border border-gray-200 bg-white/90 backdrop-blur dark:border-gray-800 dark:bg-gray-900/90',
        layout.nav,
        className
      )}
    >
      {/* `relative isolate`: the marker is placed against the row and sits behind the buttons. */}
      <div ref={rowRef} className={clsx('relative isolate', layout.list)}>
        <SlidingIndicator
          marker={marker}
          axes={vertical ? 'block' : 'both'}
          className={clsx(MARKER_FILL, layout.marker)}
        />
        {sections.map(({ id, label }) => {
          const reading = id === current;
          return (
            <button
              type="button"
              key={id}
              onClick={() => handleClick(id, { focus: true })}
              aria-current={reading ? 'location' : undefined}
              className={clsx(
                'focus-visible:focus-indicator py-row-6 rounded-lg text-xs font-medium transition-colors focus-visible:ring-inset',
                layout.item,
                reading ? (marked ? BUTTON_READING_MARKED : BUTTON_READING) : BUTTON_IDLE
              )}
            >
              {label}
            </button>
          );
        })}
      </div>
      <div className={layout.select}>
        <Select
          aria-label={labels.jump}
          value={current}
          onChange={(e) => {
            setCurrent(e.target.value);
            handleClick(e.target.value, { focus: false });
          }}
          options={sections.map(({ id, label }) => ({ value: id, label }))}
        />
      </div>
    </nav>
  );
};
