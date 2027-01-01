# Typography: props

<!-- Written by `make api-docs` from the TypeScript sources. Do not edit. -->

The props of the components of the Typography group. [All the groups](README.md).

A default is read in the code. One with a `*` is given by the comment of the prop alone.

## Blockquote

A quote with who said it.

```tsx
import { Blockquote } from '@sckyzo/cosmos-react';

export const CustomerQuote = () => (
  <Blockquote variant="testimonial" author="Ana Ruiz" role="Head of operations">
    We see a failing node before its users do.
  </Blockquote>
);
```

[Typography/Blockquote in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/typography-blockquote--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | **required** | The words quoted. No quotation mark is added. |
| `variant` | `'plain'`, `'solid'`, `'icon'`, `'testimonial'` | `'plain'` | Visual treatment:<br>- `plain` (default): a gray border on the start edge<br>- `solid`: muted background + brand-coloured border on the start edge<br>- `icon`: large quote glyph above the text<br>- `testimonial`: solid background + author block in the footer |
| `size` | `'sm'`, `'md'`, `'lg'` | `'md'` | Size of the text: `sm` 16px, `md` 18px, `lg` 24px. |
| `align` | `'start'`, `'center'`, `'end'` | `'start'` | Alignment of the text, and of what the `variant` adds: the icon, the author. |
| `author` | `ReactNode` | – | The author or the source, under the quote. Only drawn by `testimonial`. |
| `role` | `ReactNode` | – | The author's role or company, under `author`. Only drawn by `testimonial`. |
| `authorAvatar` | `string` | – | URL of the author's picture. Only drawn by `testimonial`. When it fails to load, the initials of `author` take its place, or a `?` when `author` is not a string. |
| `className` | `string` | – | Classes added to the root element. |

## DescriptionList

The details of one thing, a name and a value per row. `mono` is for an id or a path.

```tsx
import { Badge, DescriptionList } from '@sckyzo/cosmos-react';

export const HostDetails = () => (
  <DescriptionList title="node-a01" description="Compute node" inCard>
    <DescriptionList.Item label="State">
      <Badge intent="success">Up</Badge>
    </DescriptionList.Item>
    <DescriptionList.Item label="Site">Paris, rack A</DescriptionList.Item>
    <DescriptionList.Item label="Address" mono>
      10.0.4.17
    </DescriptionList.Item>
    <DescriptionList.Item label="Memory">256 GB</DescriptionList.Item>
  </DescriptionList>
);
```

[Typography/Description List in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/typography-description-list--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `ReactNode` | – | Optional header title (rendered above the list). |
| `children` | `ReactNode` | **required** | The rows: `DescriptionList.Item`. |
| `description` | `ReactNode` | – | Optional header description (rendered below the title). |
| `inCard` | `boolean` | `false` | When `true`, wraps the list in a card surface with border + rounded + shadow. |
| `striped` | `boolean` | `false` | When `true`, every other item gets a gray background. |
| `compact` | `boolean` | `false` | When `true`, items are flat label/value rows, the label at the start and the value at the end, for the metadata of a card (ID, template, last seen…). The default items are wide, with the label above the value on a phone. The same as `layout="compact"`. |
| `layout` | `'wide'`, `'compact'`, `'columns'` | `'wide'`\* | How the items are laid out: `wide` (default), `compact` (as `compact`) or `columns`, the labels in a column of their own and each value right after its label, at every width, for the identity of a thing in a card (address, rack, groups). Wins over `compact`. |
| `labelWidth` | `string` | – | The width of the label column of `layout="columns"`, as a CSS length or track size (`110px`, `8rem`). Default: as wide as the longest label, up to 40% of the list. Only read with `columns`. |
| `divided` | `boolean` | `true` | A line between the rows. Default `true`. `false` takes the lines away; a `columns` list then keeps 6px between its rows. |
| `ref` | `Ref<HTMLDListElement>` | – | |
| `className` | `string` | – | |
| `style` | `CSSProperties` | – | |

Also takes the other props of `<dl>`.

### DescriptionList.Item

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | **required** | Value (`<dd>`). A text or a number sits in a `<bdi>`, so a value that starts with a number keeps its order in a right-to-left page ("2 minutes ago", not "minutes ago 2"). |
| `label` | `ReactNode` | **required** | Label (`<dt>`). |
| `mono` | `boolean` | `false` | Render the value in a monospace font (IDs, hashes, paths…). |
| `ref` | `Ref<HTMLDivElement>` | – | |
| `className` | `string` | – | |

Also takes the other props of `<div>`.

## Divider

A line between two blocks, alone or with a word in it.

```tsx
import { Button, Divider } from '@sckyzo/cosmos-react';

export const SignInChoices = () => (
  <div className="space-y-4">
    <Button className="w-full">Sign in with a password</Button>
    <Divider inset="or" />
    <Button className="w-full" variant="secondary">
      Send me a link
    </Button>
  </div>
);
```

[Typography/Divider in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/typography-divider--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `inset` | `ReactNode` | – | Render an inset label/icon centered (or aligned) on top of the line. Mutually exclusive with `bordered` row helpers (use `Divider.Row` for those). |
| `align` | `'start'`, `'center'`, `'end'` | `'center'` | Position of the inset element along the line. Default `center`. |
| `emphasis` | `boolean` | `false` | When `true`, the inset slot uses larger text (`text-base font-semibold text-gray-900`) instead of the default `text-sm text-gray-500`. |
| `insetBg` | `string` | `'bg-white dark:bg-gray-900'` | Background color of the inset slot — must match the surrounding surface so the line appears to pass behind. Default `bg-white dark:bg-gray-900`. |
| `className` | `string` | – | |

Also takes the other props of `<div>`.

### Divider.Icon

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `align` | `'start'`, `'center'`, `'end'` | `'center'` | Position of the inset element along the line. Default `center`. |
| `insetBg` | `string` | `'bg-white dark:bg-gray-900'` | Background color of the inset slot — must match the surrounding surface so the line appears to pass behind. Default `bg-white dark:bg-gray-900`. |
| `icon` | `ElementType` | **required** | The icon on the line, where `align` puts it: any component taking `className` (a lucide icon). |
| `iconClassName` | `string` | `'size-5 text-gray-400 dark:text-gray-500'` | Icon CSS class for sizing/color. Default `size-5 text-gray-400 dark:text-gray-500`. |
| `className` | `string` | – | |

Also takes the other props of `<div>`.

### Divider.Row

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `ReactNode` | – | Title at the start of the line. Use `null` to render only actions. |
| `actions` | `ReactNode` | – | Trailing content at the end of the line — button, button group, toolbar, etc. |
| `emphasis` | `boolean` | `true` | Use a larger font size for the title. Default `true`. Set `false` to use plain text. |
| `className` | `string` | – | |

Also takes the other props of `<div>`.

## Figure

`Figure` — image + optional caption pair. Wraps the native `<figure>` /
`<figcaption>` pattern so consumers get semantic HTML for free plus the
common visual knobs (alignment, size, rounding, shadow) without re-doing
the Tailwind tetris each time.

An image with its caption. `alt` says what the image shows, for those who can't see it.

```tsx
import { Figure } from '@sckyzo/cosmos-react';

export const RoomPhoto = () => (
  <Figure
    src="/images/room-1.jpg"
    alt="Two rows of racks, the left one lit in blue"
    caption="Room 1 after the move."
    size="lg"
    radius="lg"
  />
);
```

[Typography/Figure in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/typography-figure--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `alt` | `string` | **required** | What the image shows, for someone who cannot see it. Empty for a decorative one. |
| `src` | `string` | **required** | URL of the image. |
| `caption` | `ReactNode` | – | Text under the image, centered. None when omitted. |
| `align` | `'start'`, `'center'`, `'end'` | `'start'` | Where the figure sits in its container, once `size` makes it narrower. |
| `size` | `'xs'`, `'sm'`, `'md'`, `'lg'`, `'xl'`, `'full'` | `'full'` | Constrain image width. `full` (default) → fills parent. |
| `radius` | `'none'`, `'sm'`, `'md'`, `'lg'`, `'xl'`, `'full'` | `'lg'` | Image corner radius. |
| `shadow` | `boolean` | `false` | Drop shadow under the image. |
| `wrapperClassName` | `string` | – | Wrapper className (the `<figure>`). |
| `className` | `string` | – | |

Also takes the other props of `<img>`, except `children`.

## Highlight

`Highlight` — `text` with the words of `query` wrapped in `<mark>`, for a search result or a
filtered list. It renders inline and takes the style of where it sits, so it goes inside a
heading, a link or a table cell:

    <Highlight text="Disk alert on rack B4" query="alert" />

Built from text nodes and `<mark>` elements only, never `dangerouslySetInnerHTML`.

The part of a result that matches what was typed.

```tsx
import { Highlight } from '@sckyzo/cosmos-react';

export function Results({ query = 'rack' }: { query?: string }) {
  return (
    <ul>
      {['Disk alert on rack B4', 'Fan alert on rack A2'].map((title) => (
        <li key={title}>
          <Highlight text={title} query={query} />
        </li>
      ))}
    </ul>
  );
}
```

[Typography/Highlight in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/typography-highlight--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `text` | `string` | **required** | The text. It is drawn as text: markup in it shows as written. |
| `query` | `string` | **required** | What was searched for. Each word (split on spaces) is marked wherever it occurs in `text`, whatever its case, and every character in it is plain text, never a pattern. Nothing is marked for an empty query. |
| `ignoreAccents` | `boolean` | `false` | Match a letter whatever its accents, on both sides: `ete` marks `été` and `café` finds `cafe`. The text is drawn as written, accents included. Letters Unicode does not decompose (`ø`, `ß`) stay themselves. Default `false`. |

## Kbd

`Kbd` — represents a keyboard key. Use single instances for one-key shortcuts
(`⌘`, `K`) or compose multiple `<Kbd>` together with a `+` between them for
combos.

    <Kbd>⌘</Kbd> <Kbd>K</Kbd>

The component intentionally stays passive — no state, no overlay — so it can
sit inside tooltips, help screens, paragraphs and badges without coupling.

The keys of a shortcut, in a sentence.

```tsx
import { Kbd } from '@sckyzo/cosmos-react';

export const SearchHint = () => (
  <p>
    Press <Kbd>Ctrl</Kbd> + <Kbd>K</Kbd> to search, and <Kbd>Esc</Kbd> to close.
  </p>
);
```

[Typography/Kbd in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/typography-kbd--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | **required** | The key as its cap reads: `K`, `Ctrl`, `⌘`. |
| `size` | `'sm'`, `'md'` | `'md'` | Height of the key: `sm` 20px, `md` 24px. |
| `className` | `string` | – | Classes added to the root element. |

## Link

A link in a text. `external` opens a new tab and says so.

```tsx
import { Link } from '@sckyzo/cosmos-react';

export const Help = () => (
  <p>
    Read <Link href="/docs/hosts">how to add a host</Link>, or ask on{' '}
    <Link href="https://example.com/forum" external>
      the forum
    </Link>
    .
  </p>
);
```

[Typography/Link in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/typography-link--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | – | The text of the link. |
| `variant` | `'colored'`, `'underline'`, `'opacity'`, `'opacity-hover'`, `'subtle'` | `'colored'` | Look of the link. Default `colored`: the accent, for a link that stands out of the text. `underline` is dark text with an underline, the one for a link inside a sentence. `opacity` and `opacity-hover` are body text that fades on hover: `opacity` rests at 70% and brightens, `opacity-hover` rests full and dims. `subtle` is muted gray, for a secondary link; at rest it is close to `opacity`, they differ on hover (`subtle` darkens a step, `opacity` goes to full strength). |
| `intent` | `'brand'`, `'success'`, `'warning'`, `'danger'` | `'brand'` | Color of a `colored` link: `brand` (default, the accent), `success`, `warning` or `danger`, for a link that carries a meaning ("Retry", "Delete account"). The other variants have no color of their own, so they ignore it. |
| `external` | `boolean` | `false` | When true, opens in a new tab with `rel="noopener noreferrer"` and renders an external icon. A `rel` you pass is added to those tokens, never replaces them. |
| `hideExternalIcon` | `boolean` | `false` | Hide the auto-added external icon when `external` is true. |
| `ref` | `Ref<HTMLAnchorElement>` | – | |
| `target` | `HTMLAttributeAnchorTarget` | – | |
| `className` | `string` | – | |
| `rel` | `string` | – | |

Also takes the other props of `<a>`.

## List

A list in a text, with a check before each line.

```tsx
import { List } from '@sckyzo/cosmos-react';

export const PlanFeatures = () => (
  <List marker="check">
    <List.Item>128 hosts</List.Item>
    <List.Item>90 days of history</List.Item>
    <List.Item>Alerts by email and webhook</List.Item>
  </List>
);
```

[Typography/List in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/typography-list--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | `'unordered'`, `'ordered'`, `'plain'` | `'unordered'` | `unordered` draws a `marker` before each item, `ordered` its number, `plain` nothing. |
| `marker` | `'disc'`, `'check'`, `'arrow'`, `'dot'`, `'none'` | `'disc'` | Marker style (only applies when `variant="unordered"`). Default `disc`. |
| `spacing` | `'tight'`, `'normal'`, `'loose'` | `'normal'` | Space between the items: 4, 8 or 12px, and 8, 16 or 24px in a `horizontal` list. |
| `orientation` | `'vertical'`, `'horizontal'` | `'vertical'` | `horizontal` puts the items side by side, on more lines when they do not fit. |
| `className` | `string` | – | Classes added to the root element. |
| `children` | `ReactNode` | **required** | The items: `List.Item`. |

### List.Item

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `icon` | `ComponentType<{ className?: string; }>` | – | Override the parent marker for this single item. |
| `iconColor` | `string` | – | Override the icon color (Tailwind class). Default depends on the marker. |
| `className` | `string` | – | Classes added to the root element. |
| `children` | `ReactNode` | **required** | The content of the item. |
