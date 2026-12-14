import { clsx } from 'clsx';
import { Monitor, Moon, MoonStar, Sun, Sunset, type LucideIcon } from 'lucide-react';
import type { ComponentPropsWithRef } from 'react';
import { useLabels } from '../labels/labelsContext';
import type { CosmosThemeChoice } from '../settings/appearance';
import { iconButtonClass } from './IconButton';
import { THEME_TOGGLE_LABELS, type ThemeToggleLabels } from './labels';

export type ThemeToggleSize = 'sm' | 'md';

export type ThemeToggleProps<T extends CosmosThemeChoice = CosmosThemeChoice> = Omit<
  ComponentPropsWithRef<'button'>,
  'onClick' | 'onChange'
> & {
  /** The current theme. `system` is a choice like the others: type the state as `CosmosThemeChoice`. */
  theme: T;
  /** Called with the next theme in `themes`: the first one after the last. */
  onChange: (next: T) => void;
  /**
   * The themes a click cycles through, in order. Default `['light', 'dark']`. Any of the four
   * Cosmos themes, and `system` to follow `prefers-color-scheme` (`applyAppearance` resolves it).
   * A `theme` that is not in the list moves to its first one.
   */
  themes?: readonly T[];
  /** Visual size. `md` (default) = 40px, `sm` = 32px. */
  size?: ThemeToggleSize;
  /**
   * The name of the button, which is also its tooltip, for the click that switches to a theme:
   * `labels={{ dark: 'Passer au thème sombre' }}`, over `LabelsProvider`'s `themeToggle` and the
   * English defaults: "Switch to light theme", "Switch to deep blue theme", "Switch to system
   * theme"…
   */
  labels?: Partial<ThemeToggleLabels>;
};

// `md` is the top bar's 40px control, drawn by the `IconButton` recipe; `sm` keeps its own frame.
const SIZE_CLASS: Record<ThemeToggleSize, { box: string; icon: string }> = {
  sm: {
    box: 'focus-visible:focus-indicator flex items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-700 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-white/5 dark:hover:text-white h-ctrl-32 w-ctrl-32',
    icon: 'h-4 w-4',
  },
  md: { box: iconButtonClass({ variant: 'outline', size: 'lg' }), icon: 'h-5 w-5' },
};

const DEFAULT_THEMES: readonly CosmosThemeChoice[] = ['light', 'dark'];

// Each icon represents the *current* theme so the user knows what is active.
const ICON_FOR: Record<CosmosThemeChoice, LucideIcon> = {
  light: Sun,
  sand: Sunset,
  dark: Moon,
  'deep-blue': MoonStar,
  system: Monitor,
};

// The icons of the list share one cell: the current one is upright and opaque, the ones before it
// have turned a quarter one way and the ones after it wait a quarter the other way, both
// transparent. A click turns the old icon out as the new one turns in, the same way round, and
// the list wrapping back to its first turns them the other way. A quarter turn has a direction, so
// right to left mirrors it (`rtl:`).
const TURN =
  'transition-[opacity,rotate] duration-(--cosmos-motion-base) ease-(--cosmos-ease-in-out)';
const CURRENT_ICON = 'rotate-none opacity-100';
const PAST_ICON = '-rotate-90 opacity-0 rtl:rotate-90';
const NEXT_ICON = 'rotate-90 opacity-0 rtl:-rotate-90';

/**
 * ThemeToggle — an icon button that cycles through `themes`: light and dark by default, or any
 * of the four Cosmos themes and `system`. The icon shows the current theme, and the name says
 * what the click does ("Switch to dark theme"), so the button carries no `aria-pressed`. The
 * icons turn a quarter and fade from one theme to the next, over `--cosmos-motion-base`, and
 * swap at once under the reduced motion setting.
 *
 * It is controlled: a click calls `onChange` with the next theme and changes nothing else, so
 * apply the theme there (for example with `applyAppearance`). For a choice by name, with a
 * preview of each theme, use `AppearanceSettings`.
 */
export function ThemeToggle<T extends CosmosThemeChoice = CosmosThemeChoice>({
  theme,
  onChange,
  themes = DEFAULT_THEMES as readonly T[],
  size = 'md',
  labels: ownLabels,
  className,
  ref,
  ...rest
}: ThemeToggleProps<T>) {
  const labels = useLabels('themeToggle', THEME_TOGGLE_LABELS, ownLabels);
  const next = themes[(themes.indexOf(theme) + 1) % themes.length] ?? theme;
  const label = labels[next];
  // Every icon of the list is drawn, so the one that leaves and the one that arrives can move
  // together. A `theme` outside the list leads it.
  const order = [...new Set(themes.includes(theme) ? themes : [theme, ...themes])];
  const current = order.indexOf(theme);
  const { box, icon } = SIZE_CLASS[size];
  return (
    <button
      ref={ref}
      type="button"
      onClick={() => onChange(next)}
      title={label}
      aria-label={label}
      data-theme={theme}
      className={clsx(box, className)}
      {...rest}
    >
      <span className="inline-grid place-items-center *:col-start-1 *:row-start-1">
        {order.map((id, index) => {
          const Icon: LucideIcon = ICON_FOR[id];
          return (
            <Icon
              key={id}
              data-theme-icon={id}
              className={clsx(
                icon,
                TURN,
                index === current ? CURRENT_ICON : index < current ? PAST_ICON : NEXT_ICON
              )}
              aria-hidden
            />
          );
        })}
      </span>
    </button>
  );
}
