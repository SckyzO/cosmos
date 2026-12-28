// The English the settings components write, their part of `CosmosLabels` (`englishLabels`).

import type { CustomizerSection } from './Customizer';

/**
 * The names of the options the appearance components offer by default (`COSMOS_THEMES`,
 * `COSMOS_ACCENTS`…), read by `AppearanceSettings`, `AppearanceMenu` and `Customizer`. A list the
 * app passes (`themes`, `accents`…) keeps its own labels, except for a choice it left as it is.
 */
export type AppearanceLabels = {
  /** Default `Light`. */
  themeLight: string;
  /** Default `Sand`. */
  themeSand: string;
  /** Default `Dark`. */
  themeDark: string;
  /** Default `Deep Blue`. */
  themeDeepBlue: string;
  /** The opt-in `COSMOS_SYSTEM_THEME`. Default `System`. */
  themeSystem: string;
  /** Default `Blue`. */
  accentBlue: string;
  /** Default `Indigo`. */
  accentIndigo: string;
  /** Default `Violet`. */
  accentViolet: string;
  /** Default `Purple`. */
  accentPurple: string;
  /** Default `Rose`. */
  accentRose: string;
  /** Default `Teal`. */
  accentTeal: string;
  /** Default `Cyan`. */
  accentCyan: string;
  /** Default `Graphite`. */
  accentGraphite: string;
  /** Default `Red`. */
  accentRed: string;
  /** Default `Orange`. */
  accentOrange: string;
  /** Default `Amber`. */
  accentAmber: string;
  /** Default `Green`. */
  accentGreen: string;
  /** The device's own font (the other fonts are named by their families). Default `System`. */
  fontSystem: string;
  /** Default `Small`. */
  textSizeSmall: string;
  /** Default `Default`. */
  textSizeDefault: string;
  /** Default `Large`. */
  textSizeLarge: string;
  /** Default `Extra large`. */
  textSizeExtraLarge: string;
  /** Default `Compact`. */
  densityCompact: string;
  /** Default `Default`. */
  densityDefault: string;
  /** Default `Comfortable`. */
  densityComfortable: string;
  /** Default `None`. */
  radiusNone: string;
  /** Default `Small`. */
  radiusSmall: string;
  /** Default `Default`. */
  radiusDefault: string;
  /** Default `Large`. */
  radiusLarge: string;
  /** Default `Normal`. */
  motionNormal: string;
  /** Default `Reduced`. */
  motionReduced: string;
  /** The sample of each font and text size in `AppearanceSettings`. Default `Aa`. */
  sample: string;
};

export type AppearanceSettingsLabels = {
  /** Heading of the theme group. Default `Theme`. */
  theme: string;
  /** Heading of the accent group. Default `Accent color`. */
  accent: string;
  /** Heading of the font group. Default `Font`. */
  font: string;
  /** Heading of the text size group. Default `Text size`. */
  textSize: string;
  /** Heading of the density group. Default `Density`. */
  density: string;
  /** Heading of the animations group. Default `Animations`. */
  motion: string;
  /** The System switch on the Theme row, with `systemSwitch`. Default `System`. */
  system: string;
};

export type AppearanceMenuLabels = {
  /** The trigger's name and tooltip, and the panel's name. Default `Appearance`. */
  label: string;
  /** The button under the groups, shown with `onReset`. Default `Reset`. */
  reset: string;
};

export type LanguageMenuLabels = {
  /** The trigger's tooltip, the start of its name, the menu's name and the heading of its list. Default `Language`. */
  label: string;
};

/** The headings of the sections of the panel, by section, then the rest of its texts. */
export type CustomizerLabels = Record<CustomizerSection, string> & {
  /** Title of the panel when the host gives no `title`. Default `Customize`. */
  title: string;
  /** The line under it when the host gives no `subtitle`. Default `Changes apply at once.` */
  subtitle: string;
  /** The button that puts the default value back. Default `Reset`. */
  reset: string;
  /** The button that copies the value as JSON. Default `Copy config`. */
  copyConfig: string;
  /** Said once the value is copied. Default `Copied`. */
  copied: string;
  /** Said, and shown on the button, when the copy fails. Default `Could not copy`. */
  copyFailed: string;
  /** Default `Vertical`. */
  layoutVertical: string;
  /** Default `Horizontal`. */
  layoutHorizontal: string;
  /** Default `Expanded`. */
  sidebarExpanded: string;
  /** Default `Collapsed`. */
  sidebarCollapsed: string;
  /** Default `On hover`. */
  sidebarHover: string;
  /** Default `Compact`. */
  sidebarCompact: string;
  /** Default `Fluid`. */
  containerFluid: string;
  /** Default `Boxed`. */
  containerBoxed: string;
  /** Default `Left to right`. */
  directionLtr: string;
  /** Default `Right to left`. */
  directionRtl: string;
  /** The System switch on the Theme row of the `sliders` variant. Default `System`. */
  system: string;
  /** What the Presets section does, in the tooltip of its `?` (`help`). */
  presetsHelp: string;
  /** What the Theme section changes, in the tooltip of its `?` (`help`). */
  themeHelp: string;
  /** What the Accent color section changes, in the tooltip of its `?` (`help`). */
  accentHelp: string;
  /** What the Font section changes, in the tooltip of its `?` (`help`). */
  fontHelp: string;
  /** What the Text size section changes, in the tooltip of its `?` (`help`). */
  textSizeHelp: string;
  /** What the Density section changes, in the tooltip of its `?` (`help`). */
  densityHelp: string;
  /** What the Corner radius section changes, in the tooltip of its `?` (`help`). */
  radiusHelp: string;
  /** What the Animations section changes, in the tooltip of its `?` (`help`). */
  motionHelp: string;
  /** What the Direction section changes, in the tooltip of its `?` (`help`). */
  directionHelp: string;
  /** What the Layout section changes, in the tooltip of its `?` (`help`). */
  layoutHelp: string;
  /** What the Sidebar section changes, in the tooltip of its `?` (`help`). */
  sidebarHelp: string;
  /** What the Container section changes, in the tooltip of its `?` (`help`). */
  containerHelp: string;
};

export const APPEARANCE_LABELS: AppearanceLabels = {
  themeLight: 'Light',
  themeSand: 'Sand',
  themeDark: 'Dark',
  themeDeepBlue: 'Deep Blue',
  themeSystem: 'System',
  accentBlue: 'Blue',
  accentIndigo: 'Indigo',
  accentViolet: 'Violet',
  accentPurple: 'Purple',
  accentRose: 'Rose',
  accentTeal: 'Teal',
  accentCyan: 'Cyan',
  accentGraphite: 'Graphite',
  accentRed: 'Red',
  accentOrange: 'Orange',
  accentAmber: 'Amber',
  accentGreen: 'Green',
  fontSystem: 'System',
  textSizeSmall: 'Small',
  textSizeDefault: 'Default',
  textSizeLarge: 'Large',
  textSizeExtraLarge: 'Extra large',
  densityCompact: 'Compact',
  densityDefault: 'Default',
  densityComfortable: 'Comfortable',
  radiusNone: 'None',
  radiusSmall: 'Small',
  radiusDefault: 'Default',
  radiusLarge: 'Large',
  motionNormal: 'Normal',
  motionReduced: 'Reduced',
  sample: 'Aa',
};

export const APPEARANCE_SETTINGS_LABELS: AppearanceSettingsLabels = {
  theme: 'Theme',
  accent: 'Accent color',
  font: 'Font',
  textSize: 'Text size',
  density: 'Density',
  motion: 'Animations',
  system: 'System',
};

export const APPEARANCE_MENU_LABELS: AppearanceMenuLabels = {
  label: 'Appearance',
  reset: 'Reset',
};

export const LANGUAGE_MENU_LABELS: LanguageMenuLabels = {
  label: 'Language',
};

export const CUSTOMIZER_LABELS: CustomizerLabels = {
  presets: 'Presets',
  theme: 'Theme',
  accent: 'Accent color',
  font: 'Font',
  textSize: 'Text size',
  density: 'Density',
  radius: 'Corner radius',
  motion: 'Animations',
  direction: 'Direction',
  layout: 'Layout',
  sidebar: 'Sidebar',
  container: 'Container',
  title: 'Customize',
  subtitle: 'Changes apply at once.',
  reset: 'Reset',
  copyConfig: 'Copy config',
  copied: 'Copied',
  copyFailed: 'Could not copy',
  layoutVertical: 'Vertical',
  layoutHorizontal: 'Horizontal',
  sidebarExpanded: 'Expanded',
  sidebarCollapsed: 'Collapsed',
  sidebarHover: 'On hover',
  sidebarCompact: 'Compact',
  containerFluid: 'Fluid',
  containerBoxed: 'Boxed',
  directionLtr: 'Left to right',
  directionRtl: 'Right to left',
  system: 'System',
  presetsHelp: 'Starting points that set several choices at once.',
  themeHelp:
    'The colors of the whole interface. System follows the light or dark mode of your device.',
  accentHelp: 'The color of buttons, links, the current page and selections.',
  fontHelp: 'The typeface of the whole interface.',
  textSizeHelp: 'Scales every text of the interface, menus and tables included.',
  densityHelp: 'The space inside rows, fields and buttons. Compact fits more on the screen.',
  radiusHelp: 'How round the corners of cards, buttons and fields are.',
  motionHelp: 'Animations and transitions. Reduced keeps only what helps you follow a change.',
  directionHelp: 'The reading direction: left to right, or right to left for Arabic or Hebrew.',
  layoutHelp: 'Where the navigation sits: a sidebar down the side, or a bar across the top.',
  sidebarHelp:
    'How the sidebar shows: open, folded to its icons, opening on hover, or icons over labels.',
  containerHelp:
    'Whether pages use the whole width of the window or a centered column of a fixed width.',
};
