import { clsx } from 'clsx';
import { useId, type ReactNode } from 'react';
import { useLabels } from '../labels/labelsContext';
import { AccentPicker } from './AccentPicker';
import { OptionPicker } from './OptionPicker';
import { PalettePicker } from './PalettePicker';
import {
  COSMOS_ACCENTS,
  COSMOS_DENSITIES,
  COSMOS_FONTS,
  COSMOS_MOTIONS,
  COSMOS_TEXT_SIZES,
  COSMOS_THEMES,
  type CosmosAccent,
  type CosmosAccentMeta,
  type CosmosDensity,
  type CosmosDensityMeta,
  type CosmosFont,
  type CosmosFontMeta,
  type CosmosMotion,
  type CosmosMotionMeta,
  type CosmosTextSize,
  type CosmosTextSizeMeta,
  type CosmosSystemThemeMeta,
  type CosmosSystemThemes,
  type CosmosTheme,
  type CosmosThemeChoice,
  type CosmosThemeMeta,
} from './appearance';
import {
  nameAccents,
  nameDensities,
  nameFonts,
  nameMotions,
  nameTextSizes,
  nameThemes,
} from './appearanceNames';
import {
  APPEARANCE_LABELS,
  APPEARANCE_SETTINGS_LABELS,
  type AppearanceSettingsLabels,
} from './labels';
import { SystemThemeToggle, useSystemThemeSwitch } from './systemThemeSwitch';

export type AppearanceSettingsProps<T extends CosmosThemeChoice = CosmosTheme> = {
  /** Selected theme (`'system'` when `themes` offers it: then type the state as `CosmosThemeChoice`). */
  theme: T;
  /** Selected accent. */
  accent: CosmosAccent;
  /**
   * Called with the theme picked. The page only changes once the app applies it
   * (`applyAppearance`).
   */
  onThemeChange: (theme: T) => void;
  /**
   * Called with the accent picked. The page only changes once the app applies it
   * (`applyAppearance`).
   */
  onAccentChange: (accent: CosmosAccent) => void;
  /**
   * Themes to offer. Default: all of `COSMOS_THEMES`. Add `COSMOS_SYSTEM_THEME`
   * to offer "System", then resolve it with `applyAppearance`.
   */
  themes?: (CosmosThemeMeta | CosmosSystemThemeMeta)[];
  /**
   * Shows System as a switch at the end of the Theme heading's row, as the Customizer's `sliders`
   * variant does, instead of a card; needs `COSMOS_SYSTEM_THEME` in `themes`. On, it sets
   * `'system'`, and the theme cards are dimmed and read only, the one the system resolves to
   * marked; off, it sets that theme, so the page does not change. Only the theme follows the
   * switch: the other groups stay as they are. Default `false`: System is a card.
   */
  systemSwitch?: boolean;
  /**
   * The themes `'system'` resolves to, as given to `applyAppearance`, so the switch marks and sets
   * the right card. Default `{ light: 'light', dark: 'dark' }`.
   */
  systemThemes?: CosmosSystemThemes;
  /** Accents to offer. Default: all of `COSMOS_ACCENTS`. */
  accents?: CosmosAccentMeta[];
  /**
   * Columns of the theme grid from `sm` up (below it the grid is 2 wide). Default: 4, or one per
   * theme card when there are more, so the 5 with the System one share a row and a short list
   * keeps cards of the usual width. Use 2 in narrow containers.
   */
  themeColumns?: number;
  /** Selected font. Default `'outfit'`. */
  font?: CosmosFont;
  /** Shows the font group. */
  onFontChange?: (font: CosmosFont) => void;
  /** Selected text size. Default `'md'`. */
  textSize?: CosmosTextSize;
  /** Shows the text size group. */
  onTextSizeChange?: (textSize: CosmosTextSize) => void;
  /** Selected density. Default `'default'`. */
  density?: CosmosDensity;
  /** Shows the density group. */
  onDensityChange?: (density: CosmosDensity) => void;
  /** Selected motion setting. Default `'full'`. */
  motion?: CosmosMotion;
  /** Shows the animations group: normal or reduced. */
  onMotionChange?: (motion: CosmosMotion) => void;
  /**
   * Fonts to offer. Default: all of `COSMOS_FONTS`. Offer only the fonts whose
   * CSS the app imports (`@sckyzo/cosmos-theme/fonts/<id>`).
   */
  fonts?: CosmosFontMeta[];
  /** Text sizes to offer. Default: all of `COSMOS_TEXT_SIZES`. */
  textSizes?: CosmosTextSizeMeta[];
  /** Densities to offer. Default: all of `COSMOS_DENSITIES`. */
  densities?: CosmosDensityMeta[];
  /** Motion settings to offer. Default: all of `COSMOS_MOTIONS`. */
  motions?: CosmosMotionMeta[];
  /**
   * Pin each group's heading to the top of the scrolling ancestor while its group is in view.
   * For a panel that scrolls (`AppearanceMenu` sets it): the headings paint the `Popover` surface
   * (`bg-white`, `dark:bg-gray-900`) and bleed 1rem on each side, so the container needs a 1rem
   * padding. Default `false`.
   */
  stickyHeadings?: boolean;
  /**
   * The headings of the groups, over `LabelsProvider`'s `appearanceSettings` and the English
   * defaults. The names of the default options (themes, accents, sizes…) are the provider's
   * `appearance`.
   */
  labels?: Partial<AppearanceSettingsLabels>;
  className?: string;
};

/** The gap between the rows of a density's preview, in px. */
const DENSITY_PREVIEW_GAP: Record<CosmosDensity, string> = {
  compact: 'gap-[2px]',
  default: 'gap-[5px]',
  comfortable: 'gap-[9px]',
};

/**
 * A motion setting in miniature: a dot with the trail of its movement, or the dot alone. Static
 * itself, so the setting it shows doesn't change it.
 */
const MOTION_PREVIEW: Record<CosmosMotion, ReactNode> = {
  full: (
    <span aria-hidden className="flex items-center gap-[3px]">
      <span className="size-1 rounded-full bg-gray-300 dark:bg-gray-600" />
      <span className="size-1.5 rounded-full bg-gray-400 dark:bg-gray-500" />
      <span className="size-2 rounded-full bg-gray-700 dark:bg-gray-200" />
    </span>
  ),
  reduced: <span aria-hidden className="size-2 rounded-full bg-gray-700 dark:bg-gray-200" />,
};

/**
 * AppearanceSettings — theme and accent pickers for the Cosmos themes, built
 * on `<PalettePicker>` and `<AccentPicker>`, plus font, text size, density and
 * animations pickers when their `on…Change` handlers are set. Controlled: pass the result to
 * `applyAppearance` (or your own theme switcher) to update the page.
 */
export const AppearanceSettings = <T extends CosmosThemeChoice = CosmosTheme>({
  theme,
  accent,
  onThemeChange,
  onAccentChange,
  themes: themesProp,
  systemSwitch = false,
  systemThemes,
  accents: accentsProp,
  themeColumns: themeColumnsProp,
  font = 'outfit',
  onFontChange,
  textSize = 'md',
  onTextSizeChange,
  density = 'default',
  onDensityChange,
  motion = 'full',
  onMotionChange,
  fonts: fontsProp,
  textSizes: textSizesProp,
  densities: densitiesProp,
  motions: motionsProp,
  stickyHeadings = false,
  labels: ownLabels,
  className,
}: AppearanceSettingsProps<T>) => {
  const labels = useLabels('appearanceSettings', APPEARANCE_SETTINGS_LABELS, ownLabels);
  const names = useLabels('appearance', APPEARANCE_LABELS);
  const themes = nameThemes(themesProp ?? COSMOS_THEMES, names);
  const accents = nameAccents(accentsProp ?? COSMOS_ACCENTS, names);
  const fonts = nameFonts(fontsProp ?? COSMOS_FONTS, names);
  const textSizes = nameTextSizes(textSizesProp ?? COSMOS_TEXT_SIZES, names);
  const densities = nameDensities(densitiesProp ?? COSMOS_DENSITIES, names);
  const motions = nameMotions(motionsProp ?? COSMOS_MOTIONS, names);
  const system = useSystemThemeSwitch(systemSwitch, themes, theme, systemThemes);
  const themeColumns = themeColumnsProp ?? Math.max(4, system.cards.length);
  const themeHeadingId = useId();
  const accentHeadingId = useId();
  const fontHeadingId = useId();
  const textSizeHeadingId = useId();
  const densityHeadingId = useId();
  const motionHeadingId = useId();
  const headingText = 'text-sm font-medium text-gray-700 dark:text-gray-300';
  const sticky = stickyHeadings && 'sticky -top-4 z-10 -mx-4 bg-white px-4 py-2 dark:bg-gray-900';
  const headingClass = clsx(headingText, sticky);
  return (
    <div className={clsx('space-y-6', className)}>
      <div>
        {system.shown ? (
          // The switch stays out of the heading, so out of the cards' group name.
          <div className={clsx('flex items-center justify-between gap-3', sticky)}>
            <p id={themeHeadingId} className={headingText}>
              {labels.theme}
            </p>
            <SystemThemeToggle
              label={labels.system}
              checked={system.followsSystem}
              // `systemSwitch` needs System in `themes`, so T holds `'system'`.
              onChange={(on) => onThemeChange(system.themeFor(on) as T)}
            />
          </div>
        ) : (
          <p id={themeHeadingId} className={headingClass}>
            {labels.theme}
          </p>
        )}
        <PalettePicker
          aria-labelledby={themeHeadingId}
          className="mt-3"
          palettes={system.cards}
          value={system.shownTheme}
          disabled={system.followsSystem}
          cols={themeColumns}
          // ids come from `themes`, so they are theme values.
          onChange={(id) => onThemeChange(id as T)}
        />
      </div>
      <div>
        <p id={accentHeadingId} className={headingClass}>
          {labels.accent}
        </p>
        <AccentPicker
          aria-labelledby={accentHeadingId}
          className="mt-3"
          colors={accents}
          value={accent}
          onChange={(id) => onAccentChange(id as CosmosAccent)}
          cols={6}
        />
      </div>
      {onFontChange && (
        <div>
          <p id={fontHeadingId} className={headingClass}>
            {labels.font}
          </p>
          <OptionPicker
            aria-labelledby={fontHeadingId}
            className="mt-3"
            cols={3}
            value={font}
            // ids come from `fonts`, so they are CosmosFont values.
            onChange={(id) => onFontChange(id as CosmosFont)}
            options={fonts.map((f) => ({
              id: f.id,
              label: f.label,
              preview: (
                <span
                  aria-hidden
                  style={{ fontFamily: f.family }}
                  className="text-xl text-gray-900 dark:text-gray-100"
                >
                  {names.sample}
                </span>
              ),
            }))}
          />
        </div>
      )}
      {onTextSizeChange && (
        <div>
          <p id={textSizeHeadingId} className={headingClass}>
            {labels.textSize}
          </p>
          <OptionPicker
            aria-labelledby={textSizeHeadingId}
            className="mt-3"
            cols={4}
            value={textSize}
            onChange={(id) => onTextSizeChange(id as CosmosTextSize)}
            options={textSizes.map((t) => ({
              id: t.id,
              label: t.label,
              // Pixel sizes, so the previews don't scale with the setting.
              preview: (
                <span
                  aria-hidden
                  style={{ fontSize: `${16 * t.scale}px` }}
                  className="text-gray-900 dark:text-gray-100"
                >
                  {names.sample}
                </span>
              ),
            }))}
          />
        </div>
      )}
      {onDensityChange && (
        <div>
          <p id={densityHeadingId} className={headingClass}>
            {labels.density}
          </p>
          <OptionPicker
            aria-labelledby={densityHeadingId}
            className="mt-3"
            cols={3}
            value={density}
            // ids come from `densities`, so they are CosmosDensity values.
            onChange={(id) => onDensityChange(id as CosmosDensity)}
            options={densities.map((d) => ({
              id: d.id,
              label: d.label,
              // Three rows, closer or further apart. Pixel gaps, so the preview doesn't follow
              // the density it shows.
              preview: (
                <span aria-hidden className={clsx('flex flex-col', DENSITY_PREVIEW_GAP[d.id])}>
                  {[0, 1, 2].map((row) => (
                    <span key={row} className="h-1 w-6 rounded-full bg-gray-300 dark:bg-gray-600" />
                  ))}
                </span>
              ),
            }))}
          />
        </div>
      )}
      {onMotionChange && (
        <div>
          <p id={motionHeadingId} className={headingClass}>
            {labels.motion}
          </p>
          <OptionPicker
            aria-labelledby={motionHeadingId}
            className="mt-3"
            cols={2}
            value={motion}
            // ids come from `motions`, so they are CosmosMotion values.
            onChange={(id) => onMotionChange(id as CosmosMotion)}
            options={motions.map((m) => ({
              id: m.id,
              label: m.label,
              preview: MOTION_PREVIEW[m.id],
            }))}
          />
        </div>
      )}
    </div>
  );
};
