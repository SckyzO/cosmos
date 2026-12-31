import { clsx } from 'clsx';
import { Check, Copy, RotateCcw, X, type LucideProps } from 'lucide-react';
import { useEffect, useId, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { useLabels } from '../labels/labelsContext';
import type { BackdropVariant } from '../ui/Backdrop';
import { Drawer, type DrawerSize } from '../ui/Drawer';
import { Button } from '../ui/Button';
import { copyText } from '../ui/copyText';
import { TooltipHelp } from '../ui/Tooltip';
import { SegmentedControl } from '../forms/SegmentedControl';
import { Select } from '../forms/Select';
import { Slider } from '../forms/Slider';
import { SliderHeadingContext } from '../forms/sliderHeading';
import type { ShellContainer } from '../layout/Shell';
import { AccentPicker } from './AccentPicker';
import { OptionPicker, type OptionItem } from './OptionPicker';
import { PalettePicker } from './PalettePicker';
import {
  COSMOS_ACCENTS,
  COSMOS_DENSITIES,
  COSMOS_FONTS,
  COSMOS_MOTIONS,
  COSMOS_RADII,
  COSMOS_TEXT_SIZES,
  COSMOS_THEMES,
  type CosmosAccent,
  type CosmosAccentMeta,
  type CosmosAppearance,
  type CosmosDensityMeta,
  type CosmosDirection,
  type CosmosFont,
  type CosmosFontMeta,
  type CosmosMotionMeta,
  type CosmosRadiusMeta,
  type CosmosSystemThemeMeta,
  type CosmosTextSizeMeta,
  type CosmosThemeChoice,
  type CosmosThemeMeta,
} from './appearance';
import {
  nameAccents,
  nameDensities,
  nameFonts,
  nameMotions,
  nameRadii,
  nameTextSizes,
  nameThemes,
} from './appearanceNames';
import { sliderStops } from './customizerModel';
import { SystemThemeToggle, useSystemThemeSwitch } from './systemThemeSwitch';
import { APPEARANCE_LABELS, CUSTOMIZER_LABELS, type CustomizerLabels } from './labels';

/** The shell's navigation: a sidebar down the side, or a navbar across the top. */
export type CustomizerLayout = 'vertical' | 'horizontal';

/**
 * The sidebar's mode: `expanded`, `collapsed` to its icons, `hover` (collapsed, opens while the
 * pointer rests on it) or `compact` (icons over small labels).
 */
export type CustomizerSidebar = 'expanded' | 'collapsed' | 'hover' | 'compact';

/**
 * What the Customizer holds: the page's appearance (what `applyAppearance` takes) plus the three
 * choices about the shell. Every field is optional but the theme and the accent; a missing one
 * shows as its Cosmos default.
 */
export type CustomizerValue = CosmosAppearance & {
  /**
   * Where the navigation is. `applyAppearance` does not read it: the app draws its shell from it.
   */
  layout?: CustomizerLayout;
  /**
   * The sidebar's mode, which the app hands to `Shell` and `Sidebar`; `applyAppearance` does not
   * read it.
   */
  sidebar?: CustomizerSidebar;
  /**
   * The width of the page, for the `container` of `Shell`: `fluid` fills the window, `boxed` stops
   * at a maximum. `applyAppearance` does not read it.
   */
  container?: ShellContainer;
};

/** A section of the panel, in the order the panel lists them. */
export type CustomizerSection =
  | 'presets'
  | 'theme'
  | 'accent'
  | 'font'
  | 'textSize'
  | 'density'
  | 'radius'
  | 'motion'
  | 'direction'
  | 'layout'
  | 'sidebar'
  | 'container';

/**
 * How the ordinal settings are picked: `segments`, a SegmentedControl per setting, or `sliders`, a
 * slider with a stop per value.
 */
export type CustomizerVariant = 'segments' | 'sliders';

/** A named value the host offers as a one-click starting point. */
export type CustomizerPreset = {
  /** Unique among the presets. */
  id: string;
  /** The name of its card. */
  label: string;
  /** The fields it sets; the others keep the current value. */
  value: Partial<CustomizerValue>;
};

/** Every section of the panel, in order: the default of `sections`. */
export const CUSTOMIZER_SECTIONS: CustomizerSection[] = [
  'presets',
  'theme',
  'accent',
  'font',
  'textSize',
  'density',
  'radius',
  'motion',
  'direction',
  'layout',
  'sidebar',
  'container',
];

/** The Cosmos defaults: the default of `defaultValue`, and what a missing field shows as. */
export const CUSTOMIZER_DEFAULT_VALUE = {
  theme: 'light',
  accent: 'blue',
  font: 'outfit',
  textSize: 'md',
  density: 'default',
  radius: 'default',
  motion: 'full',
  direction: 'ltr',
  layout: 'vertical',
  sidebar: 'expanded',
  container: 'fluid',
} satisfies CustomizerValue;

export type CustomizerProps = {
  /** Whether the panel is open. The host owns it, as for a `Drawer`. */
  open: boolean;
  /** Called by the close button, the backdrop and Escape. */
  onClose: () => void;
  /** The current choices. */
  value: CustomizerValue;
  /**
   * Called with the whole new value as soon as an option is picked (on click, never on hover),
   * a preset is applied, or Reset is pressed. The Customizer applies nothing itself: see above.
   */
  onChange: (next: CustomizerValue) => void;
  /** What Reset restores. Default `CUSTOMIZER_DEFAULT_VALUE`. */
  defaultValue?: CustomizerValue;
  /**
   * Starting points. The Presets section shows only when this is not empty; Cosmos ships none.
   * The preset whose fields all equal the current value shows as selected.
   */
  presets?: CustomizerPreset[];
  /**
   * The sections to show. A host hides one by leaving it out (a fixed layout: no `layout`,
   * `sidebar` or `container`). They always appear in the panel's order, whatever the order here.
   * Default `CUSTOMIZER_SECTIONS`.
   */
  sections?: CustomizerSection[];
  /** Themes to offer. Default: all of `COSMOS_THEMES`. Add `COSMOS_SYSTEM_THEME` for "System". */
  themes?: (CosmosThemeMeta | CosmosSystemThemeMeta)[];
  /** Accents to offer. Default: all of `COSMOS_ACCENTS`. */
  accents?: CosmosAccentMeta[];
  /** Fonts to offer. Default: all of `COSMOS_FONTS`; offer only those whose CSS the app imports. */
  fonts?: CosmosFontMeta[];
  /** Text sizes to offer. Default: all of `COSMOS_TEXT_SIZES`. */
  textSizes?: CosmosTextSizeMeta[];
  /** Densities to offer. Default: all of `COSMOS_DENSITIES`. */
  densities?: CosmosDensityMeta[];
  /** Corner radii to offer. Default: all of `COSMOS_RADII`. */
  radii?: CosmosRadiusMeta[];
  /** Motion settings to offer. Default: all of `COSMOS_MOTIONS`. */
  motions?: CosmosMotionMeta[];
  /**
   * The texts it writes (the headings of the sections by section, the buttons, the names of the
   * shell options), over `LabelsProvider`'s `customizer` and the English defaults. The names of
   * the default themes, accents, sizes… are the provider's `appearance`.
   */
  labels?: Partial<CustomizerLabels>;
  /** Title of the panel. Default `labels.title`, `'Customize'`. */
  title?: string;
  /** Line under the title. Default `labels.subtitle`, `'Changes apply at once.'`. */
  subtitle?: string;
  /** Width of the panel. Default `lg`. */
  size?: DrawerSize;
  /**
   * The scrim behind the panel: `dim` (default) is the colour alone, `blur` blurs the page by
   * 8px under a light veil, `blur-dark` under a dark one. See `Backdrop`.
   */
  backdrop?: BackdropVariant;
  /**
   * Shows a `?` after each section heading; its tooltip says what the section changes (the
   * `<section>Help` labels). Default `false`.
   */
  help?: boolean;
  /**
   * How the ordinal settings are picked. `segments` (default): a SegmentedControl per setting.
   * `sliders`: text size, density and corner radius are sliders with a stop per value (the
   * heading's row shows the current one, the track marks the one Reset returns to), and the
   * System theme, when `themes` holds it, is a switch on the Theme row instead of a card.
   */
  variant?: CustomizerVariant;
};

// ── Previews ─────────────────────────────────────────────────────────────────

const BAR = 'bg-gray-300 dark:bg-gray-600';
const LINE = 'h-0.5 rounded-full bg-gray-200 dark:bg-gray-700';

// A page in miniature, 40 by 32 px: a row (so it mirrors with the page's direction) of an optional
// navigation and the content. Pixel sizes, so the preview doesn't follow the text size.
const Thumb = ({ children, column = false }: { children: ReactNode; column?: boolean }) => (
  <span
    aria-hidden
    className={clsx(
      'relative flex h-8 w-10 overflow-hidden rounded-sm border border-gray-300 bg-white dark:border-gray-600 dark:bg-gray-900',
      column ? 'flex-col' : 'flex-row'
    )}
  >
    {children}
  </span>
);

const Content = ({ boxed = false }: { boxed?: boolean }) => (
  <span className={clsx('flex flex-1 flex-col gap-0.5 p-1', boxed && 'px-2.5')}>
    <span className={clsx(LINE, 'w-full')} />
    <span className={clsx(LINE, 'w-2/3')} />
    <span className={clsx(LINE, 'w-full')} />
  </span>
);

const LAYOUT_PREVIEW: Record<CustomizerLayout, ReactNode> = {
  vertical: (
    <Thumb>
      <span className={clsx(BAR, 'w-3 shrink-0')} />
      <Content />
    </Thumb>
  ),
  horizontal: (
    <Thumb column>
      <span className={clsx(BAR, 'h-2 shrink-0')} />
      <Content />
    </Thumb>
  ),
};

const SIDEBAR_PREVIEW: Record<CustomizerSidebar, ReactNode> = {
  expanded: (
    <Thumb>
      <span className={clsx(BAR, 'w-4 shrink-0')} />
      <Content />
    </Thumb>
  ),
  collapsed: (
    <Thumb>
      <span className={clsx(BAR, 'w-1.5 shrink-0')} />
      <Content />
    </Thumb>
  ),
  // Collapsed, with the open sidebar drawn over the content as it is while the pointer rests on it.
  hover: (
    <Thumb>
      <span className={clsx(BAR, 'w-1.5 shrink-0')} />
      <Content />
      <span className="inset-s-0 absolute inset-y-0 w-4 border-e border-gray-400 bg-gray-300/90 dark:border-gray-500 dark:bg-gray-600/90" />
    </Thumb>
  ),
  compact: (
    <Thumb>
      <span className={clsx(BAR, 'flex w-2.5 shrink-0 flex-col items-center gap-1 pt-1')}>
        {[0, 1, 2].map((dot) => (
          <span key={dot} className="size-1 rounded-full bg-gray-500 dark:bg-gray-400" />
        ))}
      </span>
      <Content />
    </Thumb>
  ),
};

const CONTAINER_PREVIEW: Record<ShellContainer, ReactNode> = {
  fluid: (
    <Thumb>
      <Content />
    </Thumb>
  ),
  boxed: (
    <Thumb>
      <Content boxed />
    </Thumb>
  ),
};

const presetPreview = (
  preset: CustomizerPreset,
  themes: (CosmosThemeMeta | CosmosSystemThemeMeta)[],
  accents: CosmosAccentMeta[]
) => {
  const theme = themes.find((t) => t.id === (preset.value.theme ?? CUSTOMIZER_DEFAULT_VALUE.theme));
  const accent = accents.find(
    (a) => a.id === (preset.value.accent ?? CUSTOMIZER_DEFAULT_VALUE.accent)
  );
  return (
    <span
      aria-hidden
      className="flex size-9 items-end justify-end overflow-hidden rounded-lg border border-gray-300 p-1 dark:border-gray-600"
      style={{ backgroundColor: theme?.preview.bg }}
    >
      <span
        className="size-4 rounded-md border"
        style={{ backgroundColor: theme?.preview.surface, borderColor: theme?.preview.border }}
      >
        <span
          className="m-0.5 block size-1.5 rounded-full"
          style={{ backgroundColor: accent?.hex }}
        />
      </span>
    </span>
  );
};

// ── Structure ────────────────────────────────────────────────────────────────

// A heading and the picker it names, linked by `aria-labelledby`. `help` adds a `?` after the
// heading, `end` a control at the end of its row; both stay out of the heading, so out of the
// picker's name.
const Group = ({
  title,
  help,
  end,
  children,
}: {
  title: string;
  help?: string;
  end?: ReactNode;
  children: (labelledBy: string) => ReactNode;
}) => {
  const id = useId();
  const heading = (
    <p id={id} className="text-sm font-medium text-gray-700 dark:text-gray-300">
      {title}
    </p>
  );
  return (
    <div>
      {help || end ? (
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-1.5">
            {heading}
            {help && <TooltipHelp text={help} />}
          </div>
          {end}
        </div>
      ) : (
        heading
      )}
      <div className="mt-3">{children(id)}</div>
    </div>
  );
};

// An ordinal setting under `sliders`: a Slider with a stop per value, named by the section
// heading (in the color of the other headings), its stops named by `formatValue`, the stop Reset
// returns to marked under the track.
const StopSlider = <T extends string>({
  title,
  help,
  stops,
  value,
  reference,
  onChange,
}: {
  title: string;
  help?: string;
  stops: { id: T; label: string }[];
  value: T;
  reference: T | undefined;
  onChange: (id: T) => void;
}) => {
  const at = sliderStops(stops, value, reference);
  return (
    <SliderHeadingContext value="section">
      <Slider
        label={title}
        tooltip={help}
        min={0}
        max={stops.length - 1}
        step={1}
        marks
        value={at.at}
        reference={at.reference}
        formatValue={(stop) => stops[stop]?.label ?? ''}
        onChange={(stop) => {
          if (typeof stop === 'number' && stops[stop]) onChange(stops[stop].id);
        }}
      />
    </SliderHeadingContext>
  );
};

const optionsOf = <T extends string>(
  labels: Record<T, string>,
  preview: (id: T) => ReactNode
): OptionItem[] =>
  (Object.keys(labels) as T[]).map((id) => ({ id, label: labels[id], preview: preview(id) }));

const layoutOptions = (labels: CustomizerLabels) =>
  optionsOf<CustomizerLayout>(
    { vertical: labels.layoutVertical, horizontal: labels.layoutHorizontal },
    (id) => LAYOUT_PREVIEW[id]
  );
const sidebarOptions = (labels: CustomizerLabels) =>
  optionsOf<CustomizerSidebar>(
    {
      expanded: labels.sidebarExpanded,
      collapsed: labels.sidebarCollapsed,
      hover: labels.sidebarHover,
      compact: labels.sidebarCompact,
    },
    (id) => SIDEBAR_PREVIEW[id]
  );
const containerOptions = (labels: CustomizerLabels) =>
  optionsOf<ShellContainer>(
    { fluid: labels.containerFluid, boxed: labels.containerBoxed },
    (id) => CONTAINER_PREVIEW[id]
  );

const sameValue = (a: unknown, b: unknown) => a === b || JSON.stringify(a) === JSON.stringify(b);

/** How long the outcome of a copy stays, shown and said, in ms. */
const ANNOUNCE_MS = 1500;

/** The cross of a failed copy, red as in `Clipboard`. */
const FailedIcon = ({ className, ...rest }: LucideProps) => (
  <X className={clsx(className, 'text-red-600 dark:text-red-400')} {...rest} />
);
const COPY_ICONS = { '': Copy, copied: Check, failed: FailedIcon };

/**
 * Customizer — a panel on the end side where a user shapes the app: theme, accent, font, text
 * size, density, corner radius, animations, direction, and the shell's layout, sidebar mode and
 * container, with optional presets, a Reset and a "Copy config" that puts the value on the
 * clipboard as JSON. Built on `Drawer`, `PalettePicker`, `AccentPicker` and `OptionPicker`.
 *
 * It only holds the choice, and applies nothing: it is controlled (`value`, `onChange`) and the
 * host does the rest, on every change:
 *
 * - `applyAppearance(value)` sets the theme, accent, font, text size, density, radius
 *   (`data-radius`), motion (`data-motion`) and direction (`dir`) on `<html>`;
 * - `value.container` is `Shell`'s `container`;
 * - `value.sidebar` drives `Shell` and `Sidebar`: `collapsed` is `Shell`'s `sidebarCollapsed`,
 *   `hover` is collapsed plus `expandOnHover="overlay"`, `compact` is `Sidebar`'s
 *   `variant="compact"`, `expanded` is none of those;
 * - `value.layout` `horizontal` puts a `Navbar` in `Shell`'s `topbar` in place of the `Sidebar`.
 *
 * Keep the Customizer outside what `layout` swaps, so the panel keeps its focus as the shell
 * re-renders. Saving the value (local storage, a user profile) is the host's too.
 */
export const Customizer = ({
  open,
  onClose,
  value,
  onChange,
  defaultValue = CUSTOMIZER_DEFAULT_VALUE,
  presets = [],
  sections = CUSTOMIZER_SECTIONS,
  themes: themesProp,
  accents: accentsProp,
  fonts: fontsProp,
  textSizes: textSizesProp,
  densities: densitiesProp,
  radii: radiiProp,
  motions: motionsProp,
  labels: ownLabels,
  title: titleProp,
  subtitle: subtitleProp,
  size = 'lg',
  backdrop,
  help = false,
  variant = 'segments',
}: CustomizerProps) => {
  const labels = useLabels('customizer', CUSTOMIZER_LABELS, ownLabels);
  const names = useLabels('appearance', APPEARANCE_LABELS);
  const themes = nameThemes(themesProp ?? COSMOS_THEMES, names);
  const accents = nameAccents(accentsProp ?? COSMOS_ACCENTS, names);
  const fonts = nameFonts(fontsProp ?? COSMOS_FONTS, names);
  const textSizes = nameTextSizes(textSizesProp ?? COSMOS_TEXT_SIZES, names);
  const densities = nameDensities(densitiesProp ?? COSMOS_DENSITIES, names);
  const radii = nameRadii(radiiProp ?? COSMOS_RADII, names);
  const motions = nameMotions(motionsProp ?? COSMOS_MOTIONS, names);
  const title = titleProp ?? labels.title;
  const subtitle = subtitleProp ?? labels.subtitle;
  const directions: { value: CosmosDirection; label: string }[] = [
    { value: 'ltr', label: labels.directionLtr },
    { value: 'rtl', label: labels.directionRtl },
  ];
  // The outcome of the last copy, for a moment.
  const [announcement, setAnnouncement] = useState<'copied' | 'failed' | ''>('');
  const announceTimer = useRef<number | null>(null);
  useEffect(
    () => () => {
      if (announceTimer.current !== null) window.clearTimeout(announceTimer.current);
    },
    []
  );

  const shown = (section: CustomizerSection) => sections.includes(section);
  const label = (section: CustomizerSection) => labels[section];
  const helpOf = (section: CustomizerSection) =>
    help ? labels[`${section}Help` as const] : undefined;
  const current = { ...CUSTOMIZER_DEFAULT_VALUE, ...value };
  const set = (patch: Partial<CustomizerValue>) => onChange({ ...value, ...patch });
  const sliders = variant === 'sliders';
  // Under `sliders`, System is a switch on the Theme row, and the cards are the other themes.
  const system = useSystemThemeSwitch(sliders, themes, current.theme, value.systemThemes);
  // The stop each slider marks: the one Reset returns to.
  const resetTo = { ...CUSTOMIZER_DEFAULT_VALUE, ...defaultValue };

  const matching = presets.find((preset) =>
    (Object.keys(preset.value) as (keyof CustomizerValue)[]).every((key) =>
      sameValue(preset.value[key], current[key])
    )
  );

  const announce = (message: 'copied' | 'failed') => {
    setAnnouncement(message);
    if (announceTimer.current !== null) window.clearTimeout(announceTimer.current);
    announceTimer.current = window.setTimeout(() => setAnnouncement(''), ANNOUNCE_MS);
  };
  const copyConfig = async (e: MouseEvent<HTMLButtonElement>) => {
    // Only the write can fail: wrap that, say so.
    try {
      await copyText(JSON.stringify(value, null, 2), e.currentTarget);
    } catch {
      announce('failed');
      return;
    }
    announce('copied');
  };

  return (
    <Drawer open={open} onClose={onClose} side="end" size={size} backdrop={backdrop}>
      <Drawer.Header title={title} description={subtitle} onClose={onClose} />
      <Drawer.Body className="space-y-6">
        {shown('presets') && presets.length > 0 && (
          <Group title={label('presets')} help={helpOf('presets')}>
            {(labelledBy) => (
              <OptionPicker
                aria-labelledby={labelledBy}
                cols={3}
                value={matching?.id ?? ''}
                onChange={(id) => {
                  const preset = presets.find((p) => p.id === id);
                  if (preset) onChange({ ...value, ...preset.value });
                }}
                options={presets.map((preset) => ({
                  id: preset.id,
                  label: preset.label,
                  preview: presetPreview(preset, themes, accents),
                }))}
              />
            )}
          </Group>
        )}
        {shown('theme') && (
          <Group
            title={label('theme')}
            help={helpOf('theme')}
            end={
              system.shown && (
                <SystemThemeToggle
                  label={labels.system}
                  checked={system.followsSystem}
                  onChange={(on) => set({ theme: system.themeFor(on) })}
                />
              )
            }
          >
            {(labelledBy) => (
              <PalettePicker
                aria-labelledby={labelledBy}
                palettes={system.cards}
                value={system.shownTheme}
                cols={4}
                // ids come from `themes`, so they are theme choices.
                onChange={(id) => set({ theme: id as CosmosThemeChoice })}
              />
            )}
          </Group>
        )}
        {shown('accent') && (
          <Group title={label('accent')} help={helpOf('accent')}>
            {(labelledBy) => (
              <AccentPicker
                aria-labelledby={labelledBy}
                colors={accents}
                value={current.accent}
                cols={6}
                onChange={(id) => set({ accent: id as CosmosAccent })}
              />
            )}
          </Group>
        )}
        {shown('font') && (
          <Group title={label('font')} help={helpOf('font')}>
            {(labelledBy) => (
              <Select
                aria-labelledby={labelledBy}
                size="sm"
                value={current.font}
                // ids come from `fonts`, so they are CosmosFont values.
                onChange={(event) => set({ font: event.target.value as CosmosFont })}
                options={fonts.map((f) => ({ value: f.id, label: f.label }))}
              />
            )}
          </Group>
        )}
        {shown('textSize') && sliders && (
          <StopSlider
            title={label('textSize')}
            help={helpOf('textSize')}
            stops={textSizes}
            value={current.textSize}
            reference={resetTo.textSize}
            onChange={(id) => set({ textSize: id })}
          />
        )}
        {shown('textSize') && !sliders && (
          <Group title={label('textSize')} help={helpOf('textSize')}>
            {(labelledBy) => (
              <SegmentedControl
                aria-labelledby={labelledBy}
                size="sm"
                value={current.textSize}
                onChange={(id) => set({ textSize: id })}
                options={textSizes.map((t) => ({ value: t.id, label: t.label }))}
              />
            )}
          </Group>
        )}
        {shown('density') && sliders && (
          <StopSlider
            title={label('density')}
            help={helpOf('density')}
            stops={densities}
            value={current.density}
            reference={resetTo.density}
            onChange={(id) => set({ density: id })}
          />
        )}
        {shown('density') && !sliders && (
          <Group title={label('density')} help={helpOf('density')}>
            {(labelledBy) => (
              <SegmentedControl
                aria-labelledby={labelledBy}
                size="sm"
                value={current.density}
                onChange={(id) => set({ density: id })}
                options={densities.map((d) => ({ value: d.id, label: d.label }))}
              />
            )}
          </Group>
        )}
        {shown('radius') && sliders && (
          <StopSlider
            title={label('radius')}
            help={helpOf('radius')}
            stops={radii}
            value={current.radius}
            reference={resetTo.radius}
            onChange={(id) => set({ radius: id })}
          />
        )}
        {shown('radius') && !sliders && (
          <Group title={label('radius')} help={helpOf('radius')}>
            {(labelledBy) => (
              <SegmentedControl
                aria-labelledby={labelledBy}
                size="sm"
                value={current.radius}
                onChange={(id) => set({ radius: id })}
                options={radii.map((r) => ({ value: r.id, label: r.label }))}
              />
            )}
          </Group>
        )}
        {shown('motion') && (
          <Group title={label('motion')} help={helpOf('motion')}>
            {(labelledBy) => (
              <SegmentedControl
                aria-labelledby={labelledBy}
                size="sm"
                value={current.motion}
                onChange={(id) => set({ motion: id })}
                options={motions.map((m) => ({ value: m.id, label: m.label }))}
              />
            )}
          </Group>
        )}
        {shown('direction') && (
          <Group title={label('direction')} help={helpOf('direction')}>
            {(labelledBy) => (
              <SegmentedControl
                aria-labelledby={labelledBy}
                size="sm"
                value={current.direction}
                onChange={(id) => set({ direction: id })}
                options={directions}
              />
            )}
          </Group>
        )}
        {shown('layout') && (
          <Group title={label('layout')} help={helpOf('layout')}>
            {(labelledBy) => (
              <OptionPicker
                aria-labelledby={labelledBy}
                cols={2}
                value={current.layout}
                onChange={(id) => set({ layout: id as CustomizerLayout })}
                options={layoutOptions(labels)}
              />
            )}
          </Group>
        )}
        {shown('sidebar') && (
          <Group title={label('sidebar')} help={helpOf('sidebar')}>
            {(labelledBy) => (
              <OptionPicker
                aria-labelledby={labelledBy}
                cols={4}
                value={current.sidebar}
                onChange={(id) => set({ sidebar: id as CustomizerSidebar })}
                options={sidebarOptions(labels)}
              />
            )}
          </Group>
        )}
        {shown('container') && (
          <Group title={label('container')} help={helpOf('container')}>
            {(labelledBy) => (
              <OptionPicker
                aria-labelledby={labelledBy}
                cols={2}
                value={current.container}
                onChange={(id) => set({ container: id as ShellContainer })}
                options={containerOptions(labels)}
              />
            )}
          </Group>
        )}
      </Drawer.Body>
      <Drawer.Footer className="justify-between">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          icon={RotateCcw}
          onClick={() => onChange(defaultValue)}
        >
          {labels.reset}
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          icon={COPY_ICONS[announcement]}
          onClick={copyConfig}
        >
          {announcement === 'failed' ? labels.copyFailed : labels.copyConfig}
        </Button>
        <span role="status" className="sr-only">
          {announcement === 'copied'
            ? labels.copied
            : announcement === 'failed'
              ? labels.copyFailed
              : ''}
        </span>
      </Drawer.Footer>
    </Drawer>
  );
};
