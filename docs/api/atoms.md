# Atoms: props

<!-- Written by `make api-docs` from the TypeScript sources. Do not edit. -->

The props of the components of the Atoms group. [All the groups](README.md).

A default is read in the code. One with a `*` is given by the comment of the prop alone.

## Avatar

A person's photo, or their initials without one, with their presence; then a team, cut at three.

```tsx
import { Avatar, AvatarGroup } from '@sckyzo/cosmos-react';

const TEAM = ['Ana Ruiz', 'Ben Okafor', 'Chloe Martin', 'Dan Weiss', 'Eva Lind'];

export const Team = () => (
  <div className="flex items-center gap-4">
    <Avatar name="Ana Ruiz" src="/images/ana.jpg" status="online" />
    <AvatarGroup max={3} size="sm" avatars={TEAM.map((name) => ({ name }))} />
  </div>
);
```

[Atoms/Avatar in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/atoms-avatar--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `src` | `string` | – | URL of the picture. The initials of `name` when omitted, or when it fails to load. |
| `alt` | `string` | – | The accessible name, in place of `name`. |
| `name` | `string` | – | Used to compute initials if `src` not provided or fails to load. |
| `size` | `'2xs'`, `'xs'`, `'sm'`, `'md'`, `'lg'`, `'xl'`, `'2xl'`, `'3xl'` | `'md'` | Eight steps, `2xs` (20px) to `3xl` (96px). |
| `shape` | `'circle'`, `'rounded'`, `'square'` | `'circle'` | The outline of the box and of the image. `circle` (default), `rounded` (8px radius) or `square` (6px radius: the corners are softened, not sharp). |
| `ring` | `'brand'`, `'success'`, `'warning'`, `'danger'` | – | A colored ring around the avatar, set off from it by a gap in the surface color. It works over a photo as well as over initials. No ring by default. |
| `intent` | `'neutral'`, `'brand'`, `'info'`, `'success'`, `'warning'`, `'danger'` | `'brand'` | The meaning the initials carry, as a color. `brand` (default) is the accent tint. It has no effect over an image. |
| `appearance` | `'light'`, `'solid'` | `'light'` | The look of the initials. `light` (default) is the tint of the `intent` with initials in its color; `solid` fills the avatar with it and writes the initials in white (in dark ink on the warning orange, and on the neutral fill of a dark theme), as `Badge`'s `solid`. It has no effect over an image. |
| `status` | `'online'`, `'away'`, `'busy'`, `'offline'` | – | Presence dot at the bottom-right (bottom-left in right to left). The status is also text: it joins the accessible name ("Ana Costa, online"). |
| `statusLabel` | `string` | – | The word read for `status`, for another language ("en ligne"). Defaults to the status. |
| `className` | `string` | – | Classes added to the root element. |

## AvatarGroup

Overlapping avatars with a "+N" for the rest.

Each avatar is ringed with the surface color (`--color-bg-panel`), so the stack reads on any
theme. The ring follows each avatar's `shape`, and the "+N" takes the shape of the avatar before
it. The group is `role="group"`; the "+N" is an `img` named "N more people", or a button
with `onOverflowClick`.

The people on a thing, the first ones shown and the rest counted in a button.

```tsx
import { useState } from 'react';
import { AvatarGroup } from '@sckyzo/cosmos-react';

const PEOPLE = ['Ana Ruiz', 'Ben Okafor', 'Chloe Martin', 'Dan Weiss', 'Eva Lind', 'Finn Berg'];

export function Assignees() {
  const [all, setAll] = useState(false);
  return (
    <AvatarGroup
      aria-label="Assignees"
      avatars={PEOPLE.map((name) => ({ name }))}
      max={all ? PEOPLE.length : 4}
      onOverflowClick={() => setAll(true)}
    />
  );
}
```

[Atoms/AvatarGroup in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/atoms-avatargroup--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | – | `Avatar` elements. Ignored when `avatars` is set. |
| `avatars` | `AvatarProps[]` | – | The avatars as data, instead of `children`. |
| `max` | `number` | `4` | How many avatars show before the rest collapse into "+N". |
| `size` | `'2xs'`, `'xs'`, `'sm'`, `'md'`, `'lg'`, `'xl'`, `'2xl'`, `'3xl'` | `'md'` | Applied to every avatar, whatever size they carry. |
| `spacing` | `'tight'`, `'normal'` | `'normal'` | `tight` overlaps the avatars by about a third of their size, `normal` by about a quarter. |
| `aria-label` | `string` | – | Names the group for assistive technology ("Assignees"). |
| `onOverflowClick` | `(hidden: number) => void` | – | Makes the "+N" a button, called with the number of hidden avatars. The button carries `ref`, so the host can anchor a popover on it. |
| `labels` | `Partial<AvatarGroupLabels>` | – | The texts it writes (the name of the "+N"), over `LabelsProvider`'s `avatarGroup` and the English defaults. |
| `ref` | `Ref<HTMLButtonElement>` | – | Ref of the "+N" button, when `onOverflowClick` is set. |
| `renderOverflow` | `(hidden: number) => ReactNode` | – | Replaces the "+N" with the host's own element (a popover trigger, say), which then owns its name, size and focus. It sits in the stack with the same overlap. |
| `className` | `string` | – | Classes added to the root element. |

Types: [`AvatarGroupLabels`](#avatargrouplabels-type), [`Avatar`](#avatar).

### AvatarGroupLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `overflow` | `(hidden: number) => string` | `1 more person` | Name of the "+N" that stands for the people left out. Default `1 more person`, `3 more people`. |

## BackToTopFab

A button that appears once the page has scrolled 600px, and takes it back to the top.

```tsx
import { BackToTopFab } from '@sckyzo/cosmos-react';

export const LongPage = () => (
  <>
    <article className="space-y-4">
      {Array.from({ length: 60 }, (_, index) => (
        <p key={index}>Paragraph {index + 1}</p>
      ))}
    </article>
    <BackToTopFab threshold={600} />
  </>
);
```

[Atoms/Back To Top FAB in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/atoms-back-to-top-fab--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `threshold` | `number` | `300` | Pixels of vertical scroll before the FAB fades in. Default `300`. |
| `position` | `'bottom-end'`, `'bottom-start'` | `'bottom-end'` | Anchor corner. Default `bottom-end`. The side follows the reading direction: under `dir="rtl"` `bottom-end` is the bottom-left corner and `bottom-start` the bottom-right one. |
| `smoothScroll` | `boolean` | `true` | Use smooth scrolling. Default `true`. |
| `icon` | `ComponentType<{ className?: string; }>` | `ArrowUp` | Override the icon. Default `ArrowUp`. |
| `intent` | `'neutral'`, `'brand'` | `'brand'` | Visual intent. Default `brand` (filled brand-500). `neutral` is gray. |
| `onActivate` | `() => void` | – | Override the click handler — defaults to `window.scrollTo({ top: 0 })`. |
| `offset` | `number` | `24` | Distance from the viewport edges in px. Default `24`. |
| `ariaLabel` | `string` | `labels.label`\* | The name of the button. Default `labels.label`, "Back to top". |
| `labels` | `Partial<BackToTopFabLabels>` | – | The texts it writes (the button's name), over `LabelsProvider`'s `backToTopFab` and the English defaults. |
| `ref` | `Ref<HTMLButtonElement>` | – | Ref to the `<button>`. It is in the DOM even while faded out. |
| `className` | `string` | – | |
| `style` | `CSSProperties` | – | |

Also takes the other props of `<button>`, except `onClick`.

Types: [`BackToTopFabLabels`](#backtotopfablabels-type).

### BackToTopFabLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `'Back to top'` | Name of the button. Default `Back to top`. |

## Backdrop

The one scrim behind every window (Modal, Drawer, CommandPalette): a veil over the
page, fixed at `inset-0`, that fades in over 200 ms and out over 120 ms. Reusable building block
for a window of your own.

The scrim under a panel of your own. `Modal` and `Drawer` already have theirs.

```tsx
import { useState } from 'react';
import { Backdrop, Button, Card } from '@sckyzo/cosmos-react';

export function QuickPanel() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open the panel</Button>
      <Backdrop open={open} variant="blur" zIndex={40} onClick={() => setOpen(false)} />
      {open && (
        <div className="fixed inset-x-4 top-24 z-50 mx-auto max-w-md">
          <Card>
            <Card.Body>Anything you like.</Card.Body>
          </Card>
        </div>
      )}
    </>
  );
}
```

[Atoms/Backdrop in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/atoms-backdrop--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `onClick` | `() => void` | – | Called on a click on the veil, to close what is above it. Not called once `open` is `false`. |
| `zIndex` | `number` | `30` | Its `z-index`: give the window above it a higher one. |
| `variant` | `'dim'`, `'blur'`, `'blur-dark'` | `'dim'` | The veil. `dim` (default) is the colour alone, with no blur, the cheapest on a large page; `blur` blurs the page by 8px under a light veil, so it stays recognisable; `blur-dark` blurs it under a dark one. The colours come from the theme, one set per theme. |
| `open` | `boolean` | `true` | Shown while true. It fades in when it mounts, and fades out when this turns false: it stays mounted and stops taking clicks, and the component that owns it unmounts it once the fade has played. Default `true`. |
| `className` | `string` | – | Classes added to the root element. |
| `ref` | `Ref<HTMLDivElement>` | – | Ref to the root element. |

## Badge

A short label on a thing: its state, its kind, a count. `intent` is the meaning, `appearance` how strongly it reads.

```tsx
import { Check } from 'lucide-react';
import { Badge } from '@sckyzo/cosmos-react';

export const HostBadges = () => (
  <div className="flex flex-wrap items-center gap-2">
    <Badge intent="success" icon={Check}>
      Healthy
    </Badge>
    <Badge intent="warning" appearance="dot">
      Maintenance
    </Badge>
    <Badge intent="danger" appearance="solid">
      3
    </Badge>
    <Badge appearance="outline" shape="rounded">
      v2.4
    </Badge>
    <Badge intent="brand" size="sm">
      New
    </Badge>
  </div>
);
```

[Atoms/Badge in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/atoms-badge--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | **required** | The text of the badge. |
| `intent` | `'neutral'`, `'brand'`, `'info'`, `'success'`, `'warning'`, `'danger'`, `'violet'` | `'neutral'` | Color of the badge: one of the six intents, or `violet`, a category color with no meaning of its own. Default `neutral`. |
| `size` | `'sm'`, `'md'`, `'lg'` | `'md'` | `sm`, `md` (default) or `lg`, the largest, for a badge that has to carry weight next to a heading. |
| `shape` | `'pill'`, `'rounded'` | `'pill'` | Corners. `pill` (default) is fully rounded; `rounded` is a rounded rectangle (`rounded-md`), for a tag-like badge. |
| `appearance` | `'light'`, `'solid'`, `'outline'`, `'dot'` | `'light'` | Visual style. `light` (default) = soft tinted bg + colored text. `solid` = filled bg: white text, dark text on the bright `success` and `warning` fills. `outline` = no fill, a colored border and text. `dot` = no fill, neutral text led by a dot of the intent color: for a status in a dense list, where a filled pill would shout. |
| `icon` | `ElementType` | – | Optional Lucide icon. |
| `iconPosition` | `'start'`, `'end'` | `'start'` | `start` leads the label, `end` follows it. Both follow the reading direction. Default `start`. |
| `className` | `string` | – | Classes added to the root element. |

Also takes `data-*` attributes.

## Button

The action control. While pressed it sits 1px lower and comes back in
`--cosmos-motion-exit`; a `disabled` or `loading` button, and the `link` variant (no box to
push), stay still. Every component that renders a `Button` (`StatefulSaveButton`, the modals'
actions, the forms) presses the same way.

`variant` is the emphasis and `intent` the meaning: a destructive button is a danger `primary`. `icon` takes the component, not an element, and `loading` disables the button while it works.

```tsx
import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@sckyzo/cosmos-react';

export function HostActions({ save }: { save?: () => Promise<void> }) {
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    setSaving(true);
    await save?.().finally(() => setSaving(false));
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button loading={saving} onClick={submit}>
        Save
      </Button>
      <Button variant="secondary" icon={Plus}>
        Add a host
      </Button>
      <Button variant="ghost">Cancel</Button>
      <Button intent="danger" icon={Trash2}>
        Delete
      </Button>
      <Button variant="secondary" shape="square" icon={Trash2} aria-label="Delete" />
      <Button variant="soft" size="sm">
        Small
      </Button>
    </div>
  );
}
```

[Atoms/Button in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/atoms-button--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | – | The label. Leave it out for an icon alone, with `shape="square"` or `"circle"` and an `aria-label`. |
| `variant` | `'primary'`, `'secondary'`, `'ghost'`, `'soft'`, `'link'` | `'primary'` | Emphasis. Default `primary`. `link` is an action that looks like a link: underlined text with no fixed height, padding or margin, so `size` only sets the text size. There is no neutral `link` (`ghost` is the gray one), and `Link` stays the anchor for navigation. |
| `intent` | `'brand'`, `'success'`, `'warning'`, `'danger'` | `'brand'` | Meaning. Default `brand`: the accent on `primary`, `soft` and `link`, the neutral gray on `secondary` and `ghost`. `success` turns any variant green, `warning` amber, `danger` red. |
| `size` | `'xs'`, `'sm'`, `'md'`, `'lg'`, `'xl'`, `'2xl'`, `'3xl'` | `'md'` | Seven steps, `xs` (28px) to `3xl` (64px), `md` (36px) by default. The height follows `data-density`: 4px less in `compact`, 4px more in `comfortable`. |
| `shape` | `'rounded'`, `'pill'`, `'circle'`, `'square'` | `'rounded'` | The corners, and the width of an icon-only button. `rounded` (default) and `pill` are as wide as their content; `circle` and `square` are as wide as they are tall, for an icon with no text, and need an `aria-label`. Ignored by `variant="link"`. |
| `icon` | `ElementType` | – | An icon component that takes a `className` (a lucide-react icon, not an element): `icon={Plus}`. Drawn at the size that goes with `size`, on the side of `iconPosition`. Default: none. |
| `iconPosition` | `'start'`, `'end'` | `'start'` | `start` leads the label, `end` follows it. Both follow the reading direction. Default `start`. |
| `loading` | `boolean` | `false` | The action is running: a spinner takes the place of the `icon`, at the start of the label, and the button is `disabled`. Keep the label, or change it to say what is running ("Saving…"): the spinner is not read aloud. Default `false`. |
| `ref` | `Ref<HTMLButtonElement>` | – | Ref to the `<button>`. |
| `disabled` | `boolean` | – | |
| `type` | `'submit'`, `'reset'`, `'button'` | `'button'` | |
| `className` | `string` | – | |

Also takes the other props of `<button>`.

## ButtonGroup

Wraps `<Button>` (or any button-like) children to render
them as a connected segment row/column. The wrapper applies CSS
selectors so the inner buttons keep their own variant/size/icon props.

Patterns: period selectors (Day/Week/Month), toolbars, paginators,
grouped actions (Save/Delete).

Buttons that belong together, joined into one block.

```tsx
import { AlignCenter, AlignLeft, AlignRight } from 'lucide-react';
import { Button, ButtonGroup } from '@sckyzo/cosmos-react';

export const Alignment = () => (
  <ButtonGroup attached aria-label="Alignment">
    <Button variant="secondary" shape="square" icon={AlignLeft} aria-label="Left" />
    <Button variant="secondary" shape="square" icon={AlignCenter} aria-label="Center" />
    <Button variant="secondary" shape="square" icon={AlignRight} aria-label="Right" />
  </ButtonGroup>
);
```

[Atoms/Button Group in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/atoms-button-group--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `orientation` | `'horizontal'`, `'vertical'` | `'horizontal'` | Stacking direction. Default `horizontal`. |
| `attached` | `boolean` | `true` | Render as attached (shared border, rounded only on outer edges). Default `true`. |
| `gap` | `string` | `'gap-2'` | Gap between buttons when `attached={false}`. Tailwind size token. Default `gap-2`. |
| `className` | `string` | – | Classes added to the root element. |
| `children` | `ReactNode` | **required** | The buttons. |

## Clipboard

Copies a text: an icon beside what it copies, or a button with a label. Each says "Copied" for a moment.

```tsx
import { Clipboard } from '@sckyzo/cosmos-react';

const COMMAND = 'ssh admin@node-a01';

export const ConnectCommand = () => (
  <div className="flex items-center gap-2">
    <code>{COMMAND}</code>
    <Clipboard value={COMMAND} />
    <Clipboard value={COMMAND} variant="button" buttonVariant="secondary" buttonSize="sm" />
  </div>
);
```

[Atoms/Clipboard in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/atoms-clipboard--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string` | **required** | Text written to the clipboard on click. |
| `variant` | `'icon'`, `'button'` | `'icon'` | `icon` (default) → square icon-only button. `button` → icon + label. |
| `buttonVariant` | `'primary'`, `'secondary'`, `'ghost'`, `'soft'`, `'link'` | – | Draws the labelled button as a `Button` of this `variant`: `primary` when copying is the main action of a dialog. It takes its colours, height, corner, press and disabled look, and the icons take the colour of the text. Only with `variant="button"`; `floating` and `plain` are ignored with it. Left out, the button is gray with a border. |
| `intent` | `'brand'`, `'success'`, `'warning'`, `'danger'` | `'brand'`\* | The `intent` of that `Button`. Only with `buttonVariant`. Default `brand`. |
| `buttonSize` | `'xs'`, `'sm'`, `'md'`, `'lg'`, `'xl'`, `'2xl'`, `'3xl'` | – | The `size` of that `Button`, for one that `size` does not have: `xs` (28px) to `3xl` (64px). Only with `buttonVariant`. Left out, it is `size`, where `sm` is then 32px high. |
| `size` | `'sm'`, `'md'` | `'sm'` | `sm` (28px, the default) or `md` (36px). |
| `labels` | `Partial<ClipboardLabels>` | – | The texts it writes, over `LabelsProvider`'s `clipboard` and the English defaults. |
| `duration` | `number` | `1500` | Milliseconds the "copied" or "failed" state stays visible. Default 1500. |
| `onCopy` | `(value: string) => void` | – | Fires after the value is copied, never when the copy failed. |
| `onError` | `(error: unknown) => void` | – | Fires when the copy failed: the browser has no clipboard (plain http) or refused it, and `document.execCommand('copy')` failed too. The button already says so. |
| `floating` | `boolean` | `false` | Style for floating on top of a code block (translucent bg, hover-revealed via parent's `group` class). Pair with a `group` parent and absolute positioning. Default `false`. |
| `plain` | `boolean` | `false` | No border and no fill, a muted icon with a tint on hover: for a row of actions (the copy button of a chat reply). The `copied` check turns green. Ignored with `floating`. Default `false`. |
| `className` | `string` | – | |
| `onClick` | `MouseEventHandler<HTMLButtonElement>` | – | |
| `ref` | `Ref<HTMLButtonElement>` | – | |

Also takes the other props of `<button>`.

Types: [`ClipboardLabels`](#clipboardlabels-type).

### ClipboardLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `copy` | `string` | `'Copy'` | Name and text of the button. Default `Copy`. |
| `copied` | `string` | `'Copied!'` | Name and text of the button once the value is copied. Default `Copied!` |
| `failed` | `string` | `'Copy failed'` | Name and text of the button when the browser refused the copy, also announced to a screen reader. Default `Copy failed`. |

## IconBox

Icon wrapped in a rounded square with configurable color theme.
Useful for resource avatars in lists and cards.

An icon on a tinted square, at the start of a title.

```tsx
import { Database } from 'lucide-react';
import { IconBox } from '@sckyzo/cosmos-react';

export const StorageTitle = () => (
  <div className="flex items-center gap-3">
    <IconBox icon={Database} />
    <h2>Storage</h2>
  </div>
);
```

[Atoms/Icon Box in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/atoms-icon-box--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `icon` | `ElementType` | **required** | The icon: any component taking `className` (a lucide icon). |
| `size` | `'xs'`, `'sm'`, `'md'`, `'lg'`, `'xl'`, `'2xl'`, `'3xl'` | `'md'` | Seven steps, `xs` (24px) to `3xl` (64px), `md` (32px) by default. |
| `bg` | `string` | `'bg-gray-100 dark:bg-gray-800'` | Tailwind background classes — default neutral gray. |
| `color` | `string` | `'text-gray-500 dark:text-gray-400'` | Tailwind text color classes — default neutral gray. |
| `className` | `string` | – | Classes added to the root element. |

## Ribbon

A ribbon in the corner of a card. The card is its frame: give it `relative` and clip its corners.

```tsx
import { Card, Ribbon } from '@sckyzo/cosmos-react';

export const NewPlan = () => (
  <Card className="relative overflow-hidden">
    <Ribbon position="top-end" intent="brand">
      New
    </Ribbon>
    <Card.Body>GPU nodes by the hour.</Card.Body>
  </Card>
);
```

[Atoms/Ribbon in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/atoms-ribbon--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `position` | `'top-start'`, `'top-end'`, `'bottom-start'`, `'bottom-end'` | `'top-end'` | Corner of the parent to anchor to. Parent must be `position: relative` (and `overflow-hidden` for `angled`). `start` and `end` follow the reading direction: under `dir="rtl"` a `top-end` ribbon sits in the top-left corner. |
| `intent` | `'neutral'`, `'brand'`, `'success'`, `'warning'`, `'danger'` | `'brand'` | Color of the ribbon, a solid fill. |
| `shape` | `'flat'`, `'angled'`, `'pill'` | `'flat'` | `flat` = rectangle hugging the corner. `angled` = 45° diagonal banner across the corner. `pill` = fully rounded label set inside the card, 12px from the corner of its `position`. |
| `children` | `ReactNode` | **required** | The text of the ribbon. Short: an `angled` one is 160px long. |
| `className` | `string` | – | Classes added to the root element. |

## SecretValue

A stored secret (an API key, a webhook token) in a monospace box, masked until the
user asks to see it. While masked, the real value is not in the DOM: a fixed run of bullets plus
the optional `visibleSuffix`, so its length is not leaked and a screen reader never reads it.
The Copy button copies the real value without revealing it. The buttons wrap under the value on a
narrow screen.

A key shown as dots, its last four characters apart, with its copy button. It hides again after ten seconds.

```tsx
import { SecretValue } from '@sckyzo/cosmos-react';

export const ApiKey = ({ value = 'demo-key-3f9a' }: { value?: string }) => (
  <SecretValue value={value} label="API key" visibleSuffix={4} autoHideAfter={10_000} />
);
```

[Atoms/Secret Value in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/atoms-secret-value--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string` | **required** | The secret. While masked it is held in props only, never written to the DOM, except in a field that a copy without the clipboard (plain http) adds and removes at once. |
| `label` | `string` | **required** | What the secret is ("API key"): names the group and the Show, Hide and Copy buttons. |
| `revealed` | `boolean` | – | Whether the value is shown, when controlled. |
| `defaultRevealed` | `boolean` | `false` | Whether the value starts shown, when uncontrolled. Default `false`. |
| `onRevealedChange` | `(revealed: boolean) => void` | – | Called with the state to move to, from the Show/Hide button and from `autoHideAfter`. |
| `visibleSuffix` | `number` | `0` | Trailing characters left visible while masked, to tell two secrets apart. Default `0`. At most half of the value is ever shown, so a short secret is not given away. |
| `autoHideAfter` | `number` | – | Milliseconds after which a revealed value hides again. Default: it stays shown. |
| `labels` | `Partial<SecretValueLabels>` | – | The texts it writes (the buttons' names), over `LabelsProvider`'s `secretValue` and the English defaults. |
| `className` | `string` | – | Classes added to the root element. |
| `ref` | `Ref<HTMLDivElement>` | – | Ref to the root element. |

Types: [`SecretValueLabels`](#secretvaluelabels-type).

### SecretValueLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `show` | `(label: string) => string` | `Show API key` | Name of the button that shows the secret, from its `label`. Default `Show API key`. |
| `hide` | `(label: string) => string` | `Hide API key` | Name of the button that masks it again. Default `Hide API key`. |
| `copy` | `(label: string) => string` | `Copy API key` | Name of the copy button. Default `Copy API key`. |
| `copied` | `string` | `'Copied!'` | Name of the copy button once the secret is copied. Default `Copied!` |

## SectionLabel

Small upper-cased label used as a quiet section divider
inside drawers, settings panels, and form groups, or, with an `intent`, as the source of an entry
at the start of its row. `letterCase="asWritten"` keeps the text's case.

A small heading over a list. `as` gives it its level in the page.

```tsx
import { SectionLabel } from '@sckyzo/cosmos-react';

export const Racks = () => (
  <section className="space-y-2">
    <SectionLabel as="h3">Racks</SectionLabel>
    <ul>
      <li>Rack A</li>
      <li>Rack B</li>
    </ul>
  </section>
);
```

[Atoms/Section Label in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/atoms-section-label--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | **required** | The text of the label. |
| `as` | `'p'`, `'span'`, `'h2'`, `'h3'`, `'h4'`, `'div'`, `'legend'` | `'p'` | The element. Default `p`. A label that titles a group of controls or a block of the page keeps its meaning: a heading (`h2`, `h3`, `h4`), a `legend` as the first child of a `fieldset`. |
| `size` | `'sm'`, `'md'`, `'lg'` | `'sm'` | The text size: `sm` 10px (default), `md` 11px or `lg` 12px. |
| `intent` | `'neutral'`, `'brand'`, `'info'`, `'success'`, `'warning'`, `'danger'`, `'teal'`, `'violet'`, `'orange'`, `'pink'`, `'indigo'` | `'neutral'` | The color of the text: `neutral` (default) is the quiet gray of a divider. Another one marks the kind of an entry at the start of its row, a log's source or an event's type, with `as="span"`. |
| `letterCase` | `'upper'`, `'asWritten'` | `'upper'` | `upper` (default): capitals with a wide letter spacing, as a quiet divider. `asWritten`: the text as given, with neither, for a label that is an identifier or a name (`fn_compute`). |
| `className` | `string` | – | |

Also takes the other props of any HTML element.

## Spinner

A wait of unknown length. Beside a text that says it, the spinner is `decorative`: a screen reader then reads the text alone.

```tsx
import { Spinner } from '@sckyzo/cosmos-react';

export const Connecting = () => (
  <p role="status" className="flex items-center gap-2">
    <Spinner size="sm" decorative />
    Connecting to node-a01…
  </p>
);
```

[Atoms/Spinner in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/atoms-spinner--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `size` | `'xs'`, `'sm'`, `'md'`, `'lg'`, `'xl'`, `'2xl'`, `'3xl'` | `'md'` | Seven steps, `xs` (12px) to `3xl` (64px), `md` (24px) by default. |
| `intent` | `'neutral'`, `'brand'`, `'success'`, `'warning'`, `'danger'` | `'brand'` | What the arc means. `brand` (default) follows the accent, `neutral` is a plain gray. Ignored when `onDark` is set. |
| `onDark` | `boolean` | `false` | A white arc over a translucent white track, whatever the theme, for a spinner on a dark or photographic surface (the overlay of `AvatarUploader`). It takes the place of `intent`. |
| `decorative` | `boolean` | `false` | Only seen: no role and no name, hidden from assistive technology. For a spinner next to a text that already says what is running, where "Loading" would be read on top of it, or inside a live region. Without it (the default) the spinner is a `role="status"` named `labels.loading`. |
| `labels` | `Partial<SpinnerLabels>` | – | The texts it writes (its name), over `LabelsProvider`'s `spinner` and the English defaults. |
| `className` | `string` | – | Layout only (margin, position): the colors come from `intent` and `onDark`. |

Types: [`SpinnerLabels`](#spinnerlabels-type).

### SpinnerLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `loading` | `string` | `'Loading'` | Name of the spinner. Default `Loading`. |

## Tag

A removable, optionally clickable chip for a value the user picked or a label on a record
(a filter, a category, a contact tag). Rounded-rectangle and tinted, where `Badge` is a status
pill. A tag with `href` is a link, with `onClick` a button; `onRemove` adds a remove button
next to it, so the two actions never nest.

The labels of a host, each with a button that removes it.

```tsx
import { useState } from 'react';
import { Tag } from '@sckyzo/cosmos-react';

export function HostTags() {
  const [tags, setTags] = useState(['gpu', 'paris', 'production']);
  return (
    <div className="flex flex-wrap gap-2">
      {tags.map((tag) => (
        <Tag key={tag} onRemove={() => setTags(tags.filter((other) => other !== tag))}>
          {tag}
        </Tag>
      ))}
    </div>
  );
}
```

[Atoms/Tag in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/atoms-tag--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | **required** | The text of the tag. |
| `intent` | `'neutral'`, `'brand'`, `'info'`, `'success'`, `'warning'`, `'danger'` | `'neutral'` | Color of the tag. Default `neutral`. |
| `size` | `'xs'`, `'sm'`, `'md'`, `'lg'`, `'xl'`, `'2xl'`, `'3xl'` | `'md'` | Seven steps, `xs` (18px high) to `3xl` (48px), `md` (26px) by default. |
| `icon` | `ElementType` | – | Optional leading Lucide icon. |
| `inField` | `boolean` | `false` | The tag sits in a text field (the values of a `TagInput` or a `MultiSelect`). A neutral tag then takes a surface the field's own background does not match, in any theme: it has the same one as a loose tag otherwise. Default `false`. |
| `disabled` | `boolean` | `false` | Faded and inert: the tag can't be clicked, followed or removed. |
| `onRemove` | `() => void` | – | Shows a remove button; it is called when the button is pressed. |
| `labels` | `Partial<TagLabels>` | – | The texts it writes (the remove button's name), over `LabelsProvider`'s `tag` and the English defaults. |
| `href` | `string` | – | Makes the tag a link. Wins over `onClick`, which still runs on click. |
| `onClick` | `() => void` | – | Makes the tag a button. |
| `ref` | `Ref<HTMLElement>` | – | Points at the element that takes focus: the link or the button when the tag is one, else the remove button, else the root `span` (not focusable). |
| `className` | `string` | – | Classes added to the root element. |

Types: [`TagLabels`](#taglabels-type).

### TagLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `remove` | `(name: string) => string` | `Remove Paris` | Name of the remove button, from the text of the tag (empty when it has none). Default `Remove Paris`, `Remove`. |
