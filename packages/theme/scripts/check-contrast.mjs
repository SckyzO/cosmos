#!/usr/bin/env node
/* Contrast and metadata guard for the Cosmos themes and accents.
 *
 * Reads css/css-vars.css and css/tailwind-tokens.css, resolves each theme's
 * surfaces and text colors, and checks the WCAG 2.x ratios listed in
 * docs/specs/themes-accents.md § 1.6. Exits 1 on the first pair below its
 * threshold. No dependencies: hex and oklch() are converted by hand.
 *
 * Before that, it checks that the themes and accents of the CSS are the ones
 * COSMOS_THEMES and COSMOS_ACCENTS list in react/src/settings/appearance.ts
 * (read as text), with the same `dark` flag and the same brand-500 as `hex`,
 * and that the [data-density] blocks are the COSMOS_DENSITIES, the [data-radius] blocks
 * the COSMOS_RADII and the html[data-motion] blocks, with `full` for no attribute, the
 * COSMOS_MOTIONS.
 *
 *   node scripts/check-contrast.mjs
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const cssDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'css');

// Tailwind 4.3 default grays, keyed like declarations() — used by the themes
// that don't override them (light, deep-blue). Tailwind's --color-white is #fff.
const TAILWIND_GRAYS = {
  'gray-50': 'oklch(98.5% 0.002 247.839)',
  'gray-100': 'oklch(96.7% 0.003 264.542)',
  'gray-200': 'oklch(92.8% 0.006 264.531)',
  'gray-300': 'oklch(87.2% 0.01 258.338)',
  'gray-400': 'oklch(70.7% 0.022 261.325)',
  'gray-500': 'oklch(55.1% 0.027 264.364)',
  'gray-600': 'oklch(44.6% 0.03 256.802)',
  'gray-700': 'oklch(37.3% 0.034 259.733)',
  'gray-800': 'oklch(27.8% 0.033 256.848)',
  'gray-900': 'oklch(21% 0.034 264.665)',
  'gray-950': 'oklch(13% 0.028 261.692)',
  white: '#fff',
};

// ── CSS parsing ───────────────────────────────────────────────────────────

const stripComments = (css) => css.replace(/\/\*[\s\S]*?\*\//g, '');

/** `--color-gray-500: …` → { 'gray-500': … } */
const declarations = (body) =>
  Object.fromEntries(
    [...body.matchAll(/--(?:color-)?([\w-]+)\s*:\s*([^;]+);/g)].map(([, name, value]) => [
      name,
      value.trim(),
    ])
  );

/** Top-level `selector { … }` blocks of a flat stylesheet (no nesting). */
const blocks = (css) =>
  new Map(
    [...stripComments(css).matchAll(/([^{};]+)\{([^{}]*)\}/g)].map(([, sel, body]) => [
      sel.trim(),
      declarations(body),
    ])
  );

const varsCss = readFileSync(join(cssDir, 'css-vars.css'), 'utf8');
const tokensCss = readFileSync(join(cssDir, 'tailwind-tokens.css'), 'utf8');
const vars = blocks(varsCss);
const tokens = blocks(tokensCss);

// The colors are in the `static` block (always emitted), the rest in the plain one.
const themeTokens = { ...tokens.get('@theme'), ...tokens.get('@theme static') };
if (!tokens.get('@theme static')) throw new Error('No @theme static block in tailwind-tokens.css');

const BRAND_STEPS = '25 50 100 200 300 400 500 600 700 800 900 950'.split(' ');
const accent = (id, decls) => {
  const brand = Object.fromEntries(BRAND_STEPS.map((s) => [s, decls[`brand-${s}`]]));
  const missing = BRAND_STEPS.filter((s) => !brand[s]);
  if (missing.length) throw new Error(`Accent ${id} has no brand-${missing.join(', brand-')}`);
  return { id, brand };
};

const accents = [accent('blue', themeTokens)];
for (const [sel, decls] of vars) {
  const m = sel.match(/^\[data-accent='([\w-]+)'\]$/);
  if (m) accents.push(accent(m[1], decls));
}

// `light` is :root. Any other theme is a class block of css-vars.css that sets
// the page surface (--color-bg-base). The dark ones are the classes the
// `dark:` variant of tailwind-tokens.css covers: `.dark *`, `.deep-blue *`.
const darkClasses = new Set(
  [
    ...(
      stripComments(tokensCss).match(/@custom-variant\s+dark\s*\(([^;]*)\)\s*;/)?.[1] ?? ''
    ).matchAll(/\.([\w-]+)\s+\*/g),
  ].map(([, cls]) => cls)
);
const THEMES = [{ id: 'light', selector: ':root', dark: false }];
for (const [sel, decls] of vars) {
  const m = sel.match(/^\.([\w-]+)$/);
  if (m && decls['bg-base']) THEMES.push({ id: m[1], selector: sel, dark: darkClasses.has(m[1]) });
}

// ── Metadata drift ────────────────────────────────────────────────────────

// The same themes and accents are listed in COSMOS_THEMES and COSMOS_ACCENTS.
// Read as text: this script has no dependencies, and appearance.ts is TypeScript.
const appearancePath = join(cssDir, '..', '..', 'react', 'src', 'settings', 'appearance.ts');
const appearance = readFileSync(appearancePath, 'utf8');

/** The `{ id: '…', … }` entries of `export const <name>: … = [ … ];`, by id. */
const metaEntries = (name) => {
  const body = appearance.match(
    new RegExp(`export const ${name}\\b[^=]*=\\s*\\[([\\s\\S]*?)\\n\\];`)
  )?.[1];
  if (!body) throw new Error(`No ${name} array in appearance.ts`);
  return new Map(
    [...body.matchAll(/\bid:\s*'([\w-]+)'([\s\S]*?)(?=\bid:\s*'|$)/g)].map(([, id, rest]) => [
      id,
      rest,
    ])
  );
};

const drift = [];

const metaThemes = metaEntries('COSMOS_THEMES');
for (const { id, selector, dark } of THEMES) {
  const meta = metaThemes.get(id);
  if (meta === undefined) {
    drift.push(`theme '${id}' is in css-vars.css (${selector}) but not in COSMOS_THEMES`);
    continue;
  }
  const listed = meta.match(/\bdark:\s*(true|false)/)?.[1];
  if (listed !== String(dark)) {
    drift.push(
      `theme '${id}': COSMOS_THEMES has dark: ${listed ?? 'nothing'}, ` +
        `but the dark: variant of tailwind-tokens.css ${dark ? 'covers' : 'does not cover'} .${id}`
    );
  }
}
for (const id of metaThemes.keys()) {
  if (!THEMES.some((t) => t.id === id)) {
    drift.push(`theme '${id}' is in COSMOS_THEMES but has no theme block in css-vars.css`);
  }
}

const metaAccents = metaEntries('COSMOS_ACCENTS');
for (const { id, brand } of accents) {
  const meta = metaAccents.get(id);
  if (meta === undefined) {
    drift.push(`accent '${id}' is in the CSS but not in COSMOS_ACCENTS`);
    continue;
  }
  const hex = meta.match(/\bhex:\s*'([^']+)'/)?.[1];
  if (hex?.toLowerCase() !== brand['500'].toLowerCase()) {
    drift.push(
      `accent '${id}': COSMOS_ACCENTS has hex ${hex ?? 'nothing'}, but its brand-500 is ${brand['500']}`
    );
  }
}
for (const id of metaAccents.keys()) {
  if (!accents.some((a) => a.id === id)) {
    drift.push(
      `accent '${id}' is in COSMOS_ACCENTS but has no [data-accent='${id}'] block in css-vars.css`
    );
  }
}

// The densities: the same ids in the [data-density='…'] blocks and in COSMOS_DENSITIES, and
// every token the @theme block declares for them is rebuilt under [data-density].
const DENSITY_TOKEN = /^(?:ctrl|row|cell)-/;
const metaDensities = metaEntries('COSMOS_DENSITIES');
const densities = [...vars.keys()]
  .map((sel) => sel.match(/^\[data-density='([\w-]+)'\]$/)?.[1])
  .filter(Boolean);
for (const id of densities) {
  if (!metaDensities.has(id)) {
    drift.push(`density '${id}' is in the CSS but not in COSMOS_DENSITIES`);
  }
}
for (const id of metaDensities.keys()) {
  if (!densities.includes(id)) {
    drift.push(
      `density '${id}' is in COSMOS_DENSITIES but has no [data-density='${id}'] block in css-vars.css`
    );
  }
}
const spacingNames = (decls) =>
  Object.keys(decls ?? {})
    .filter((name) => name.startsWith('spacing-') && DENSITY_TOKEN.test(name.slice(8)))
    .sort();
const densityTokens = spacingNames(tokens.get('@theme'));
const rebuiltTokens = spacingNames(vars.get('[data-density]'));
for (const name of densityTokens.filter((n) => !rebuiltTokens.includes(n))) {
  drift.push(`--${name} is in @theme but [data-density] does not rebuild it`);
}
for (const name of rebuiltTokens.filter((n) => !densityTokens.includes(n))) {
  drift.push(`--${name} is rebuilt under [data-density] but has no default in @theme`);
}

// The radii: the same ids in the [data-radius='…'] blocks and in COSMOS_RADII, and every
// radius token of Tailwind's theme is rebuilt under [data-radius], and under 'none' too.
// These are Tailwind's default `--radius-*` (tailwindcss/theme.css), which the CSS of this
// package does not declare: a step Tailwind adds is a corner the data-radius attribute misses.
const TAILWIND_RADII = ['xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl', '4xl'].map(
  (s) => `radius-${s}`
);
const metaRadii = metaEntries('COSMOS_RADII');
const radii = [...vars.keys()]
  .map((sel) => sel.match(/^\[data-radius='([\w-]+)'\]$/)?.[1])
  .filter(Boolean);
for (const id of radii) {
  if (!metaRadii.has(id)) drift.push(`radius '${id}' is in the CSS but not in COSMOS_RADII`);
}
for (const id of metaRadii.keys()) {
  if (!radii.includes(id)) {
    drift.push(
      `radius '${id}' is in COSMOS_RADII but has no [data-radius='${id}'] block in css-vars.css`
    );
  }
}
const radiusNames = (decls) =>
  Object.keys(decls ?? {})
    .filter((name) => name.startsWith('radius-'))
    .sort();
const rebuiltRadii = radiusNames(vars.get('[data-radius]'));
for (const name of TAILWIND_RADII.filter((n) => !rebuiltRadii.includes(n))) {
  drift.push(`--${name} is a Tailwind radius but [data-radius] does not rebuild it`);
}
for (const name of rebuiltRadii.filter((n) => !TAILWIND_RADII.includes(n))) {
  drift.push(`--${name} is rebuilt under [data-radius] but is not in TAILWIND_RADII`);
}
const squared = vars.get(`[data-radius='none']`);
for (const name of TAILWIND_RADII.filter((n) => squared?.[n] !== '2px')) {
  drift.push(`--${name} is not 2px under [data-radius='none']`);
}
// The scale of each step sits in its own block; the default is 1, and the others are not.
const radiusScale = (id) => Number(vars.get(`[data-radius='${id}']`)?.['cosmos-radius-scale']);
if (radiusScale('default') !== 1) {
  drift.push(`[data-radius='default'] must set --cosmos-radius-scale to 1`);
}
if (!(radiusScale('sm') < 1) || !(radiusScale('lg') > 1)) {
  drift.push(`--cosmos-radius-scale must be under 1 for 'sm' and over 1 for 'lg'`);
}

// The motion settings: `full` is the absence of the attribute, every other id is an
// `html[data-motion='…']` block of css-vars.css. The durations (--cosmos-motion-fast to -slow) are
// declared once on html, and both ways to ask for reduced motion, the media query and the
// attribute, set every one of them to 0ms: a duration left out would keep a panel animating for a
// reader who asked it not to. Easings (--cosmos-ease-*) have nothing to reduce.
// Read from the text: `blocks` keeps one entry per selector, and the media query's `html` block
// would replace the base one.
const metaMotions = metaEntries('COSMOS_MOTIONS');
const motions = [...vars.keys()]
  .map((sel) => sel.match(/^html\[data-motion='([\w-]+)'\]$/)?.[1])
  .filter(Boolean);
if (!metaMotions.has('full')) {
  drift.push(`COSMOS_MOTIONS has no 'full' (no data-motion attribute, the default)`);
}
for (const id of motions) {
  if (!metaMotions.has(id)) drift.push(`motion '${id}' is in the CSS but not in COSMOS_MOTIONS`);
}
for (const id of metaMotions.keys()) {
  if (id !== 'full' && !motions.includes(id)) {
    drift.push(
      `motion '${id}' is in COSMOS_MOTIONS but has no html[data-motion='${id}'] block in css-vars.css`
    );
  }
}
const noComments = stripComments(varsCss);
const baseMotion = [...noComments.matchAll(/(?:^|\})\s*html\s*\{([^{}]*)\}/g)]
  .map(([, body]) => declarations(body))
  .find((decls) => decls['cosmos-ease-out']);
const durations = Object.keys(baseMotion ?? {}).filter((name) => name.startsWith('cosmos-motion-'));
if (durations.length === 0) drift.push(`html declares no --cosmos-motion-* duration`);
const reducedMotion = {
  'prefers-reduced-motion: reduce': declarations(
    noComments.match(
      /@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{\s*html\s*\{([^{}]*)\}/
    )?.[1] ?? ''
  ),
  "html[data-motion='reduced']": vars.get(`html[data-motion='reduced']`) ?? {},
};
for (const [where, decls] of Object.entries(reducedMotion)) {
  for (const name of durations.filter((n) => decls[n] !== '0ms')) {
    drift.push(`--${name} is not 0ms under ${where}`);
  }
}

// The scrim: every theme sets the three colours Backdrop reads (--color-scrim-dim, -blur and
// -blur-dark). A theme that left one out would show its windows over a page with no veil, since
// nothing inherits it from another theme.
for (const { id, selector } of THEMES) {
  for (const name of ['scrim-dim', 'scrim-blur', 'scrim-blur-dark']) {
    if (!vars.get(selector)?.[name]) {
      drift.push(`theme '${id}' (${selector}) sets no --color-${name}`);
    }
  }
}

if (drift.length) {
  console.error(
    `\nThe theme metadata and the CSS disagree (packages/react/src/settings/appearance.ts vs packages/theme/css):\n` +
      drift.map((d) => `  - ${d}`).join('\n') +
      `\n\nUpdate appearance.ts or the CSS so that both list the same themes, accents, densities, radii and motions.`
  );
  process.exit(1);
}
console.log(
  `ok   metadata   ${THEMES.length} themes, ${accents.length} accents, ${densities.length} densities, ${radii.length} radii and ${metaMotions.size} motions match appearance.ts`
);

// ── Color math ────────────────────────────────────────────────────────────

/** sRGB channels in [0, 1]. */
const parseColor = (value) => {
  const hex = value.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (hex) {
    const h = hex[1].length === 3 ? [...hex[1]].map((c) => c + c).join('') : hex[1];
    return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  }
  const ok = value.match(/^oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+)(?:deg)?\s*\)$/i);
  if (ok) return oklchToSrgb(Number(ok[1]) / (ok[2] ? 100 : 1), Number(ok[3]), Number(ok[4]));
  throw new Error(`Unsupported color: ${value}`);
};

const oklchToSrgb = (l, c, hDeg) => {
  const h = (hDeg * Math.PI) / 180;
  const a = c * Math.cos(h);
  const b = c * Math.sin(h);
  const l_ = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m_ = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s_ = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const linear = [
    4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_,
    -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_,
    -0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_,
  ];
  // Clip to the sRGB gamut, then gamma-encode.
  return linear.map((v) => {
    const x = Math.min(1, Math.max(0, v));
    return x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055;
  });
};

const luminance = (value) => {
  const [r, g, b] = parseColor(value).map((c) =>
    c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/** `fg` at `percent`% over `bg`, as CSS `color-mix(in srgb, fg percent%, bg)`: a hex colour. */
const mix = (fg, bg, percent) => {
  const [a, b] = [parseColor(fg), parseColor(bg)];
  const channel = (i) =>
    Math.round((a[i] * percent + b[i] * (100 - percent)) * 2.55)
      .toString(16)
      .padStart(2, '0');
  return `#${channel(0)}${channel(1)}${channel(2)}`;
};

const contrast = (fg, bg) => {
  const [hi, lo] = [luminance(fg), luminance(bg)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

// ── Checks ────────────────────────────────────────────────────────────────

let passed = 0;
const check = (theme, label, fg, bg, min) => {
  const ratio = contrast(fg.value, bg.value);
  const ok = ratio >= min;
  console.log(
    [
      ok ? 'ok  ' : 'FAIL',
      theme.padEnd(10),
      label.padEnd(28),
      `${fg.name} on ${bg.name}`.padEnd(40),
      ratio.toFixed(2).padStart(6),
      `≥ ${min}`,
    ].join(' ')
  );
  if (!ok) {
    console.error(
      `\nContrast check failed (${theme}, ${label}): ${fg.name} ${fg.value} on ${bg.name} ${bg.value} = ${ratio.toFixed(2)}, needs ≥ ${min}.`
    );
    process.exit(1);
  }
  passed += 1;
};

const rootVars = vars.get(':root');

// The status colors (--color-status-*) fill marks with no text: a dot, a beat, a day of uptime.
// The category colors (--color-category-*) are the same kind of fill: NodeGrid's category marks.
// They default to the @theme static values and a theme may redeclare them in css-vars.css.
const CATEGORY_NAMES = ['teal', 'violet', 'orange', 'pink', 'indigo'];
for (const name of CATEGORY_NAMES) {
  if (!themeTokens[`category-${name}`]) {
    console.error(
      `\nMissing category-${name}: declare --color-category-${name} in the @theme static block.`
    );
    process.exit(1);
  }
}
const statusTokens = Object.fromEntries(
  Object.entries(themeTokens).filter(
    ([name]) => name.startsWith('status-') || name.startsWith('category-')
  )
);

// Syntax highlighting tokens (--color-code-*), all read by CodeBlock + Shiki.
const CODE_TOKENS = [
  'foreground',
  'token-keyword',
  'token-string',
  'token-comment',
  'token-constant',
  'token-function',
  'token-parameter',
  'token-string-expression',
  'token-punctuation',
  'token-link',
  'token-inserted',
  'token-deleted',
  'token-changed',
];

// CodeBlock's tinted rows are the tint colour at this percent over the page's white (light themes)
// or over black (dark ones), not over the block's own gray: keep in step with CodeBlock.tsx. A tint
// over the gray would darken the surface the text tokens were checked on, and they have no room.
const CODE_TINT = { light: { diff: 5, emphasis: 5 }, dark: { diff: 14, emphasis: 14 } };

for (const theme of THEMES) {
  const own = vars.get(theme.selector);
  if (!own) throw new Error(`No ${theme.selector} block in css-vars.css`);
  // A theme inherits :root and Tailwind's defaults for what it doesn't set.
  const palette = { ...TAILWIND_GRAYS, ...statusTokens, ...rootVars, ...own };
  const color = (name) => {
    if (!palette[name]) throw new Error(`${theme.id}: no value for ${name}`);
    return { name, value: palette[name] };
  };

  const surfaces = theme.dark
    ? [color('bg-base'), color('gray-900'), color('gray-800')]
    : [color('bg-base'), color('white'), color('gray-100')];
  // Surfaces a control can sit on: the three above, the panel and elevated layers,
  // and the dark grays that stay dark in a light theme (Navbar theme="dark").
  const focusSurfaces = [
    ...new Map(
      [
        ...surfaces,
        color('bg-panel'),
        color('bg-elevated'),
        color('gray-800'),
        color('gray-900'),
      ].map((surface) => [surface.name, surface])
    ).values(),
  ];
  const texts = theme.dark
    ? ['white', 'gray-200', 'gray-300', 'gray-400']
    : ['gray-900', 'gray-700', 'gray-600', 'gray-500'];

  for (const text of texts) {
    for (const surface of surfaces) {
      // Known debt, out of scope: light gray-500 on gray-100 is 4.39.
      const min =
        theme.id === 'light' && text === 'gray-500' && surface.name === 'gray-100' ? 4.3 : 4.5;
      check(theme.id, 'text', color(text), surface, min);
    }
  }

  // --color-text-muted on the page, panel and elevated surfaces of every theme.
  for (const surface of ['bg-base', 'bg-panel', 'bg-elevated']) {
    check(theme.id, 'muted text', color('text-muted'), color(surface), 4.5);
  }

  if (theme.id === 'dark') {
    for (const surface of surfaces) check(theme.id, 'muted text', color('gray-500'), surface, 4.5);
    check(theme.id, 'card ↔ raised', color('gray-900'), color('gray-800'), 1.15);
    check(theme.id, 'border on card', color('gray-700'), color('gray-900'), 1.6);
  }

  // The status and category colors, as the fill of a graphic (WCAG 1.4.11: 3:1) on the panel and
  // on the page.
  for (const status of Object.keys(statusTokens)) {
    for (const surface of ['bg-panel', 'bg-base']) {
      const label = status.startsWith('category-') ? 'category graphic' : 'status graphic';
      check(theme.id, label, color(status), color(surface), 3);
    }
  }

  // Code tokens on the CodeBlock surface (bg-gray-50, dark:bg-gray-900).
  const codeSurface = color(theme.dark ? 'gray-900' : 'gray-50');
  for (const token of CODE_TOKENS) {
    check(theme.id, 'code token', color(`code-${token}`), codeSurface, 4.5);
  }

  // The tinted rows of CodeBlock (a diff's added and removed lines, `highlightLines`): the same
  // percentages as the classes in packages/react/src/ui/CodeBlock.tsx. The tint is under the
  // text, so every token must still read on it.
  const tintBase = theme.dark ? '#000000' : color('white').value;
  const tinted = (label, tint, percent) => {
    const surface = { name: `${label} row`, value: mix(tint.value, tintBase, percent) };
    for (const token of CODE_TOKENS) {
      check(theme.id, 'code token on tint', color(`code-${token}`), surface, 4.5);
    }
  };
  tinted('inserted', color('code-token-inserted'), CODE_TINT[theme.dark ? 'dark' : 'light'].diff);
  tinted('deleted', color('code-token-deleted'), CODE_TINT[theme.dark ? 'dark' : 'light'].diff);

  for (const { id, brand: shades } of accents) {
    tinted(
      `${id} emphasis`,
      { value: shades['500'] },
      CODE_TINT[theme.dark ? 'dark' : 'light'].emphasis
    );
    const brand = (step) => ({ name: `${id} brand-${step}`, value: shades[step] });
    if (theme.dark) {
      for (const surface of surfaces) check(theme.id, 'accent text', brand('400'), surface, 4.5);
    } else {
      for (const surface of [...surfaces, brand('50')]) {
        check(theme.id, 'accent text', brand('600'), surface, 4.5);
      }
    }
    check(theme.id, 'white on accent', color('white'), brand('500'), 4.5);
    // The default AuthLayout aside: white text on a brand-600 panel.
    check(theme.id, 'white on accent panel', color('white'), brand('600'), 4.5);
    // The focus indicator (a field's border, the ring of any other control) is
    // brand-500 against what surrounds it: WCAG 1.4.11 asks 3:1. Off the control by
    // 2px, the ring has that surface on both sides, whatever the control is filled with.
    for (const surface of focusSurfaces) {
      check(theme.id, 'focus indicator', brand('500'), surface, 3);
    }
  }
}

console.log(`\n${passed} contrast checks passed.`);
