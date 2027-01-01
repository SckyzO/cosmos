import { clsx } from 'clsx';
import Autoplay from 'embla-carousel-autoplay';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import useEmblaCarousel, { type UseEmblaCarouselType } from 'embla-carousel-react';
import {
  Children,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import { useParentDirection } from '../hooks/direction';
import { useLabels } from '../labels/labelsContext';
import { CAROUSEL_LABELS, type CarouselLabels } from './labels';

type EmblaApi = UseEmblaCarouselType[1];

// ── Context ──────────────────────────────────────────────────────────────────

type Ctx = {
  emblaRef: UseEmblaCarouselType[0];
  api: EmblaApi;
  selectedIndex: number;
  snapCount: number;
  scrollPrev: () => void;
  scrollNext: () => void;
  scrollTo: (i: number) => void;
  canScrollPrev: boolean;
  canScrollNext: boolean;
  /** What the root's `labels` prop gave: the controls, dots and thumbnails read it. */
  labels: Partial<CarouselLabels> | undefined;
};

const CarouselContext = createContext<Ctx | null>(null);
const useCtx = (): Ctx => {
  const ctx = useContext(CarouselContext);
  if (!ctx) throw new Error('Carousel.* must be used inside <Carousel>');
  return ctx;
};

// ── Root ─────────────────────────────────────────────────────────────────────

export type CarouselOptions = Parameters<typeof useEmblaCarousel>[0];

export type CarouselProps = {
  /** Embla options forwarded to the hook (loop, align, slidesToScroll, …). */
  options?: CarouselOptions;
  /** Auto-advance. Pass `true` for default 4 s, or a number (ms). */
  autoplay?: boolean | number;
  /** Pause autoplay on user interaction. Default `true`. */
  stopOnInteraction?: boolean;
  /**
   * The texts its controls, dots and thumbnails write, over `LabelsProvider`'s `carousel` and the
   * English defaults.
   */
  labels?: Partial<CarouselLabels>;
  className?: string;
  /**
   * The parts: `Carousel.Viewport`, then `Carousel.Controls`, `Carousel.Indicators` and
   * `Carousel.Thumbnails` as needed.
   */
  children: ReactNode;
};

export const CarouselRoot = ({
  options,
  autoplay = false,
  stopOnInteraction = true,
  labels,
  className,
  children,
}: CarouselProps) => {
  const plugins = autoplay
    ? [
        Autoplay({
          delay: typeof autoplay === 'number' ? autoplay : 4000,
          stopOnInteraction,
        }),
      ]
    : [];
  // Embla lays the slides out from the end of the line in right to left, and drags and scrolls
  // that way, only when it is told: it does not read `dir`. A `direction` in `options` wins.
  const [direction, rootRef] = useParentDirection<HTMLDivElement>();
  const [emblaRef, api] = useEmblaCarousel({ direction, ...options }, plugins);
  const subscribe = useCallback(
    (onChange: () => void) => {
      if (!api) return () => {};
      api.on('select', onChange);
      api.on('reInit', onChange);
      return () => {
        api.off('select', onChange);
        api.off('reInit', onChange);
      };
    },
    [api]
  );
  const selectedIndex = useSyncExternalStore(
    subscribe,
    () => api?.selectedScrollSnap() ?? 0,
    () => 0
  );
  const snapCount = useSyncExternalStore(
    subscribe,
    () => api?.scrollSnapList().length ?? 0,
    () => 0
  );

  const scrollPrev = useCallback(() => api?.scrollPrev(), [api]);
  const scrollNext = useCallback(() => api?.scrollNext(), [api]);
  const scrollTo = useCallback((i: number) => api?.scrollTo(i), [api]);

  const canScrollPrev = api?.canScrollPrev() ?? false;
  const canScrollNext = api?.canScrollNext() ?? false;

  return (
    <CarouselContext.Provider
      value={{
        emblaRef,
        api,
        selectedIndex,
        snapCount,
        scrollPrev,
        scrollNext,
        scrollTo,
        canScrollPrev,
        canScrollNext,
        labels,
      }}
    >
      <div ref={rootRef} className={clsx('relative', className)}>
        {children}
      </div>
    </CarouselContext.Provider>
  );
};

// ── Viewport (the scroll container) ──────────────────────────────────────────

export type CarouselViewportProps = {
  /** The slides: `Carousel.Slide`. */
  children: ReactNode;
  className?: string;
};

const CarouselViewport = ({ children, className }: CarouselViewportProps) => {
  const { emblaRef } = useCtx();
  return (
    <div ref={emblaRef} className={clsx('overflow-hidden', className)}>
      <div className="flex">{children}</div>
    </div>
  );
};

// ── Slide ────────────────────────────────────────────────────────────────────

export type CarouselSlideProps = {
  /** Slide width as a Tailwind class. Default `basis-full` (one per view). */
  basis?: string;
  className?: string;
  /** The content of the slide: an image, a card. */
  children: ReactNode;
};

const CarouselSlide = ({ basis = 'basis-full', className, children }: CarouselSlideProps) => (
  <div className={clsx('min-w-0 shrink-0 grow-0 px-1', basis, className)}>{children}</div>
);

// ── Controls (prev / next buttons) ───────────────────────────────────────────

export type CarouselControlsProps = {
  /** Place buttons. `inside` overlays them on the viewport edges; `outside` puts them above the indicators. Default `inside`. */
  position?: 'inside' | 'outside';
  /** Classes added to the row of the buttons, or to each button when they are `inside`. */
  className?: string;
};

const CarouselControls = ({ position = 'inside', className }: CarouselControlsProps) => {
  const { scrollPrev, scrollNext, canScrollPrev, canScrollNext, labels: ownLabels } = useCtx();
  const labels = useLabels('carousel', CAROUSEL_LABELS, ownLabels);
  const baseBtn =
    'flex h-ctrl-36 w-ctrl-36 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-600 shadow-sm transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700 focus-visible:focus-indicator';
  // Over a slide (an image, a card) the arrows must read whatever the theme: a dark scrim with
  // white glyphs, not the surface colors of the buttons below the viewport. At 50% black the white
  // of the glyph and of the focus ring holds 3.95:1 even over a white image.
  const overlayBtn =
    'flex h-ctrl-36 w-ctrl-36 items-center justify-center rounded-full bg-black/50 text-white transition-colors hover:bg-black/60 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:focus-indicator-on-accent focus-visible:ring-inset';
  if (position === 'outside') {
    return (
      <div className={clsx('mt-3 flex items-center justify-center gap-2', className)}>
        <button
          type="button"
          aria-label={labels.previous}
          disabled={!canScrollPrev}
          onClick={() => scrollPrev()}
          className={baseBtn}
        >
          <ChevronLeft className="h-4 w-4 rtl:-scale-x-100" />
        </button>
        <button
          type="button"
          aria-label={labels.next}
          disabled={!canScrollNext}
          onClick={() => scrollNext()}
          className={baseBtn}
        >
          <ChevronRight className="h-4 w-4 rtl:-scale-x-100" />
        </button>
      </div>
    );
  }
  return (
    <>
      <button
        type="button"
        aria-label={labels.previous}
        disabled={!canScrollPrev}
        onClick={() => scrollPrev()}
        className={clsx('inset-s-4 absolute top-1/2 z-10 -translate-y-1/2', overlayBtn, className)}
      >
        <ChevronLeft className="h-4 w-4 rtl:-scale-x-100" />
      </button>
      <button
        type="button"
        aria-label={labels.next}
        disabled={!canScrollNext}
        onClick={() => scrollNext()}
        className={clsx('inset-e-4 absolute top-1/2 z-10 -translate-y-1/2', overlayBtn, className)}
      >
        <ChevronRight className="h-4 w-4 rtl:-scale-x-100" />
      </button>
    </>
  );
};

// ── Indicators (dots) ────────────────────────────────────────────────────────

export type CarouselIndicatorsProps = {
  /**
   * Place the dots. `outside` puts them under the slide (default); `inside` sets them at the
   * bottom center of the carousel, 12px from the edge, on a dark pill that keeps them readable
   * over any image. `inside` is measured from the bottom of the carousel, so keep `outside` when
   * `Carousel.Controls` is `outside` too: its row sits under the slide, and the dots would
   * land on it.
   */
  position?: 'inside' | 'outside';
  className?: string;
};

// Over a slide the dots read against their own pill, not the page: white on 50% black holds 3.95:1
// for the active dot even over a white image. They only count the slides; the state is carried by
// the wide active dot and `aria-current`. Tailwind scans for whole class names, so each is written out.
const INDICATORS_CLASS = {
  outside: 'mt-3',
  inside:
    'absolute inset-s-1/2 bottom-3 z-10 -translate-x-1/2 rounded-full bg-black/50 px-2 rtl:translate-x-1/2',
} as const;

const INDICATOR_FOCUS = {
  outside: 'focus-visible:focus-indicator',
  inside: 'focus-visible:focus-indicator-on-accent focus-visible:ring-inset',
} as const;

const DOT_CLASS = {
  outside: { active: 'bg-brand-500', idle: 'bg-gray-300 dark:bg-gray-600' },
  inside: { active: 'bg-white', idle: 'bg-white/60' },
} as const;

const CarouselIndicators = ({ position = 'outside', className }: CarouselIndicatorsProps) => {
  const { snapCount, selectedIndex, scrollTo, labels: ownLabels } = useCtx();
  const labels = useLabels('carousel', CAROUSEL_LABELS, ownLabels);
  // Before the carousel has measured its slides there is nothing to count: an empty pill would
  // flash over the slide.
  if (position === 'inside' && snapCount === 0) return null;
  return (
    <div
      className={clsx('flex items-center justify-center', INDICATORS_CLASS[position], className)}
    >
      {Array.from({ length: snapCount }, (_, i) => {
        const active = i === selectedIndex;
        return (
          <button
            key={i}
            type="button"
            aria-label={labels.goTo(i + 1)}
            aria-current={active}
            onClick={() => scrollTo(i)}
            // The button is the 24px touch target; the dot inside it stays small.
            className={clsx(
              'flex h-6 min-w-6 items-center justify-center rounded-full',
              INDICATOR_FOCUS[position]
            )}
          >
            <span
              className={clsx(
                'h-2 rounded-full transition-all',
                active ? 'w-6' : 'w-2',
                DOT_CLASS[position][active ? 'active' : 'idle']
              )}
            />
          </button>
        );
      })}
    </div>
  );
};

// ── Thumbnails (a strip of buttons, one per slide) ───────────────────────────

export type CarouselThumbnailsProps = {
  /**
   * One node per slide, usually a small `<img>`, matched to the slides by index. The button
   * carries the name ("Go to slide N"), so an image takes `alt=""` unless it says more.
   */
  children: ReactNode;
  className?: string;
};

const CarouselThumbnails = ({ children, className }: CarouselThumbnailsProps) => {
  const { selectedIndex, scrollTo, labels: ownLabels } = useCtx();
  const labels = useLabels('carousel', CAROUSEL_LABELS, ownLabels);
  const strip = useRef<HTMLDivElement>(null);
  // Not on mount: scrolling the first thumbnail into view could scroll the page to it. A plain
  // scrolling row, no second Embla instance.
  const shown = useRef(selectedIndex);
  useEffect(() => {
    if (shown.current === selectedIndex) return;
    shown.current = selectedIndex;
    strip.current
      ?.querySelector('[aria-current="true"]')
      ?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [selectedIndex]);
  return (
    <div
      ref={strip}
      role="group"
      aria-label={labels.thumbnails}
      // The padding leaves room for the ring of the current or the focused thumbnail, which the
      // scroll container would clip.
      className={clsx(
        'mt-3 flex gap-2 overflow-x-auto p-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
        className
      )}
    >
      {Children.toArray(children).map((thumb, i) => {
        const active = i === selectedIndex;
        return (
          <button
            key={i}
            type="button"
            aria-label={labels.goTo(i + 1)}
            aria-current={active}
            onClick={() => scrollTo(i)}
            className={clsx(
              'focus-visible:focus-indicator h-14 w-19 shrink-0 overflow-hidden rounded-lg transition-opacity [&_img]:h-full [&_img]:w-full [&_img]:object-cover',
              // The accent ring of keyboard focus takes the place of the current one's. Forced
              // colors paint no shadow: there a thick border marks the current one, against the
              // image, where the focus ring stands 2px off.
              active
                ? 'ring-(color:--color-text-primary) ring-offset-2 ring-offset-[var(--color-bg-panel)] not-focus-visible:ring-2 forced-colors:border-4 forced-colors:border-[Highlight]'
                : 'opacity-70 hover:opacity-100'
            )}
          >
            {thumb}
          </button>
        );
      })}
    </div>
  );
};

// ── Compound export ──────────────────────────────────────────────────────────

export const Carousel = Object.assign(CarouselRoot, {
  Viewport: CarouselViewport,
  Slide: CarouselSlide,
  Controls: CarouselControls,
  Indicators: CarouselIndicators,
  Thumbnails: CarouselThumbnails,
});
