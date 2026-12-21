import { INTENT_STYLE, type Intent } from './intent';

// The surfaces of a card that carries an intent, shared by `SectionCard` and `Card`.
// Tailwind scans for whole class names, so every one is written out.

/**
 * The border of a card, plain (`neutral`) or in the color of the intent: `SectionCard`'s `outline`
 * and `tinted`, and a `Card` with an `intent`.
 */
export const INTENT_BORDER: Record<Intent, string> = {
  neutral: 'border-[var(--color-border)] dark:border-gray-600',
  brand: INTENT_STYLE.brand.border,
  info: INTENT_STYLE.info.border,
  success: INTENT_STYLE.success.border,
  warning: INTENT_STYLE.warning.border,
  danger: INTENT_STYLE.danger.border,
};

// The tint is mixed into the theme's panel color, not laid on the page as a translucent layer:
// the surface stays opaque (a halo behind it does not show through) and follows the theme's panel
// (sand, deep blue) instead of a fixed `-50` of the palette.
export const INTENT_TINT: Record<Intent, string> = {
  neutral:
    'bg-[color-mix(in_oklab,var(--color-gray-500)_6%,var(--color-bg-panel))] dark:bg-[color-mix(in_oklab,var(--color-gray-500)_12%,var(--color-bg-panel))]',
  brand:
    'bg-[color-mix(in_oklab,var(--color-brand-500)_6%,var(--color-bg-panel))] dark:bg-[color-mix(in_oklab,var(--color-brand-500)_12%,var(--color-bg-panel))]',
  info: 'bg-[color-mix(in_oklab,var(--color-blue-500)_6%,var(--color-bg-panel))] dark:bg-[color-mix(in_oklab,var(--color-blue-500)_12%,var(--color-bg-panel))]',
  success:
    'bg-[color-mix(in_oklab,var(--color-green-500)_6%,var(--color-bg-panel))] dark:bg-[color-mix(in_oklab,var(--color-green-500)_12%,var(--color-bg-panel))]',
  warning:
    'bg-[color-mix(in_oklab,var(--color-amber-500)_6%,var(--color-bg-panel))] dark:bg-[color-mix(in_oklab,var(--color-amber-500)_12%,var(--color-bg-panel))]',
  danger:
    'bg-[color-mix(in_oklab,var(--color-red-500)_6%,var(--color-bg-panel))] dark:bg-[color-mix(in_oklab,var(--color-red-500)_12%,var(--color-bg-panel))]',
};
