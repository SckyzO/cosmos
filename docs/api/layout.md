# Layout: props

<!-- Written by `make api-docs` from the TypeScript sources. Do not edit. -->

The props of the components of the Layout group. [All the groups](README.md).

A default is read in the code. One with a `*` is given by the comment of the prop alone.

## Card

A card with its parts. `Card.Header`, `Card.Body` and `Card.Footer` pad themselves, so the card takes no padding of its own. For a block of a page with a title, use `SectionCard`.

```tsx
import { Badge, Button, Card } from '@sckyzo/cosmos-react';

export const ClusterCard = ({ open }: { open?: () => void }) => (
  <Card padding="none">
    <Card.Header>
      <h2 className="font-semibold">atlas</h2>
      <Badge intent="success">Up</Badge>
    </Card.Header>
    <Card.Body>128 hosts in Paris, four of them down.</Card.Body>
    <Card.Footer>
      <Button size="sm" variant="secondary" onClick={open}>
        Open
      </Button>
    </Card.Footer>
  </Card>
);
```

[Layout/Card in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/layout-card--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | **required** | The content: anything, or `Card.Image`, `Card.Header`, `Card.Body` and `Card.Footer`. |
| `className` | `string` | – | Classes added to the root element. |
| `padding` | `'none'`, `'sm'`, `'md'`, `'lg'` | `'md'` | Inner padding: `none`, `sm` (12px), `md` (16px, default) or `lg` (24px). `Card.Header`, `Card.Body` and `Card.Footer` pad themselves, so pair them with `none`. |
| `interactive` | `boolean` | `false` | The card rises 2px with a soft shadow under the pointer, and on keyboard focus when it holds a link or a button, and shows the pointer cursor. Wrap it in your router's Link, or put one in it. |
| `edgeToEdgeMobile` | `boolean` | `false` | When `true`, the card is flush with the viewport edges on mobile (no rounded corners, no horizontal margins) and switches to rounded + bordered at the `sm` breakpoint and above. |
| `orientation` | `'vertical'`, `'horizontal'` | `'vertical'` | `vertical` (default) stacks the parts. `horizontal` puts a `Card.Image` in a fixed-width column at the start and the rest after it from the `sm` breakpoint, and stacks them below it. |
| `intent` | `'neutral'`, `'brand'`, `'info'`, `'success'`, `'warning'`, `'danger'` | – | The meaning of the card, as a tone: its border in the intent's color and its background a tint of it, mixed into the theme's panel, as a `tinted` `SectionCard`'s; the dividers of `Card.Header` and `Card.Footer` take the border's color. For a line of parts that carries a state (a next step, a run under way); a single message is an `AlertBanner`. The card says nothing to assistive technology: say the meaning in its text. Default none: the plain card. |

### Card.Header

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | **required** | The title at the start of the line, and what goes at its end. |
| `className` | `string` | – | Classes added to the root element. |

### Card.Body

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | **required** | The content of the card. |
| `className` | `string` | – | Classes added to the root element. |

### Card.Footer

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | **required** | What goes at the end of the last line, usually the buttons. |
| `className` | `string` | – | Classes added to the root element. |

### Card.Image

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `aspectRatio` | `string` | `'aspect-video'` | Aspect ratio class (Tailwind). Default `aspect-video`. |
| `wrapperClassName` | `string` | – | Wrapper className (the `<img>` is inside). |
| `alt` | `string` | – | |
| `className` | `string` | – | |

Also takes the other props of `<img>`.

## ColBox

Placeholder boxes for layout demos.

A bordered panel with a centered monospace label, in the same treatment as
SectionCard. It fills the cell its parent gives it, so the grid or the width
around it sets the proportions; the label says what they are (e.g. "20%",
"60%", "20%").

Boxes that stand for the columns of a layout, to try its proportions before its content.

```tsx
import { ColBox } from '@sckyzo/cosmos-react';

export const ThreeColumns = () => (
  <div className="grid gap-4 md:grid-cols-[1fr_3fr_1fr]">
    <ColBox label="20%" />
    <ColBox label="60%" />
    <ColBox label="20%" />
  </div>
);
```

[Layout/Col Box in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/layout-col-box--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | **required** | Label shown centered, typically the width the layout gives the box, like "50%" or "18rem". |
| `height` | `number` | `80` | Min height in px. Default: 80 |
| `className` | `string` | – | Classes added to the root element. |

## ContentNarrow

Centered constrained-width wrapper.

Use inside a Card or anywhere you want a readable column of content
(settings forms, prose, profile pages…). Default width is 680px.

A column of 680px at most, in the middle: the width a long text reads well at.

```tsx
import { ContentNarrow } from '@sckyzo/cosmos-react';

export const Terms = () => (
  <ContentNarrow>
    <p>The service is provided as is.</p>
    <p>You can close your account at any time.</p>
  </ContentNarrow>
);
```

[Layout/Content Narrow in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/layout-content-narrow--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | **required** | The content of the column. |
| `maxWidth` | `number` | `680` | Max width in px. Default: 680 |
| `className` | `string` | – | Classes added to the root element. |

## MediaObject

A picture beside a title and a text.

```tsx
import { Server } from 'lucide-react';
import { MediaObject } from '@sckyzo/cosmos-react';

export const Partition = () => (
  <MediaObject align="center">
    <MediaObject.Image>
      <Server className="h-8 w-8" aria-hidden />
    </MediaObject.Image>
    <MediaObject.Body>
      <MediaObject.Title>GPU partition</MediaObject.Title>
      <MediaObject.Description>Eight nodes, four of them free.</MediaObject.Description>
    </MediaObject.Body>
  </MediaObject>
);
```

[Layout/Media Object in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/layout-media-object--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `align` | `'start'`, `'center'`, `'bottom'`, `'stretch'` | `'start'` | Where the media sits against the body: `start` (top), `center`, `bottom`, or `stretch` (the media slot takes the body's height; size the media `h-full`). Default `start`. |
| `mediaPosition` | `'start'`, `'end'` | `'start'` | Side of the body the media sits on. `end` reverses the row. Default `start`. |
| `gapClassName` | `string` | `'gap-x-4'` | Gap between the media and the body. Default `gap-x-4` (16px). |
| `ref` | `Ref<HTMLDivElement>` | – | |
| `className` | `string` | – | |
| `children` | `ReactNode` | – | |

Also takes the other props of `<div>`.

### MediaObject.Image

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `ref` | `Ref<HTMLDivElement>` | – | |
| `className` | `string` | – | |
| `children` | `ReactNode` | – | |

Also takes the other props of `<div>`.

### MediaObject.Body

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `ref` | `Ref<HTMLDivElement>` | – | |
| `className` | `string` | – | |
| `children` | `ReactNode` | – | |

Also takes the other props of `<div>`.

### MediaObject.Title

Optional title. Renders an `<h4>`: where that level doesn't fit the page
outline, put your own heading in `MediaObject.Body` instead.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | – | The text of the title. |
| `className` | `string` | – | |

Also takes the other props of `<h2>`.

### MediaObject.Description

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | – | The text under the title. |
| `className` | `string` | – | |

Also takes the other props of `<p>`.

## PageContainer

The padded, centered column of a page inside `Shell`.

Every page composition uses it, so they share one padding (24px, 32px from `lg`) and pick
one of three widths instead of their own `max-w-*`. A `PageContainer` inside another one (a
page composition dropped into an app shell that already wraps its content) keeps its width
and its centering and takes no padding: the outer one already gives the page its padding.

The padding and the width of a page inside `Shell`, the same on every page.

```tsx
import { PageContainer, PageHeader, SectionCard } from '@sckyzo/cosmos-react';

export const AccountPage = () => (
  <PageContainer width="narrow" className="space-y-6">
    <PageHeader title="Account" />
    <SectionCard title="Profile">Your name and your photo.</SectionCard>
  </PageContainer>
);
```

[Layout/Page Container in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/layout-page-container--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | **required** | The content of the page. |
| `width` | `'narrow'`, `'default'`, `'full'` | `'default'` | Width of the page column: `narrow` (768px, a form or a profile), `default` (960px, a settings screen) or `full` (the whole content area, a dashboard). Default: `default`. |
| `className` | `string` | – | Classes added to the root element. |

## PageHeader

Standard page header: an optional breadcrumb, the title, an optional description
and meta line, and actions.

Use at the top of every page. The breadcrumb sits above the title and the description under
it; they can be passed together.

The top of a page: where it is, its title, what it is about and its actions.

```tsx
import { MapPin, Plus, Server } from 'lucide-react';
import { Badge, Breadcrumb, Button, PageHeader } from '@sckyzo/cosmos-react';

export const ClusterHeader = ({ addHost }: { addHost?: () => void }) => (
  <PageHeader
    as="h1"
    breadcrumb={
      <Breadcrumb items={[{ label: 'Clusters', href: '/clusters' }, { label: 'atlas' }]} />
    }
    title="atlas"
    badge={<Badge intent="success">Up</Badge>}
    description="The cluster of the research teams."
    meta={
      <div className="flex flex-wrap gap-x-6">
        <PageHeader.MetaItem icon={MapPin}>Paris</PageHeader.MetaItem>
        <PageHeader.MetaItem icon={Server}>128 hosts</PageHeader.MetaItem>
      </div>
    }
    actions={
      <Button icon={Plus} onClick={addHost}>
        Add a host
      </Button>
    }
  />
);
```

[Layout/Page Header in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/layout-page-header--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | **required** | Main page title |
| `as` | `'h1'`, `'h2'` | `'h2'` | Heading element of the title. Default `h2`; a page whose Topbar title is plain text (the default) passes `h1` so it keeps exactly one. |
| `badge` | `ReactNode` | – | A node on the title's line, after the title: a `Badge` that qualifies the page (Demo, Beta, Read only), a status. It wraps under the title when the line is too narrow. |
| `description` | `string` | – | Optional description shown below the title, with or without a `breadcrumb`. |
| `breadcrumb` | `ReactNode` | – | Breadcrumb shown above the title. |
| `meta` | `ReactNode` | – | Optional meta row shown below the title — typically a `flex gap-x-6` of `<PageHeader.MetaItem icon=...>` children. Renders below the title and the `description`. |
| `metaPosition` | `'title'`, `'below'` | `'title'` | Where `meta` goes. `title` (default): in the title's column, under the description, beside the actions. `below`: a row of its own under the title and the actions, as wide as the header, for a meta row too long to hold beside the actions (a state, a line of text, a group of buttons). A child with `ms-auto` ends that row at the header's end, under the actions. With `icon`, the row starts where the title does. |
| `icon` | `ElementType` | – | Icon in a rounded tile before the title and description: 48px, 40px below `sm`. It is decorative (`aria-hidden`); the title says what the page is. |
| `iconIntent` | `'neutral'`, `'brand'`, `'info'`, `'success'`, `'warning'`, `'danger'` | `'brand'` | Color of the icon tile, from `INTENT_STYLE`. Default `brand`. Needs `icon`. |
| `actions` | `ReactNode` | – | Actions at the end of the line (buttons, icon buttons, etc.). Below `sm` they take the whole line, at its start, and wrap when they don't fit on one: under the meta with the default `metaPosition` (`title`), above it with `below`, whose row comes last. |
| `className` | `string` | – | Classes added to the root element. |

### PageHeader.MetaItem

MetaItem — single icon+text item for the PageHeader `meta` slot.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `icon` | `React.ComponentType<{ className?: string; 'aria-hidden'?: boolean; }>` | – | Lucide icon (or any component accepting `className`). |
| `children` | `ReactNode` | **required** | The text of the item. |

## ProfileHeader

The block every profile page starts with: a cover, an avatar overlapping its
bottom edge, a name with badges and meta, actions, counters and a tab strip.

It composes `Avatar`, `Badge`, `PageHeader.MetaItem` and `Tabs.List`; it adds no colour logic of
its own. The page content goes below it.

The top of the page of a person: the cover, the photo, a few figures and what one can do.

```tsx
import { Badge, Button, ProfileHeader } from '@sckyzo/cosmos-react';

export const MemberHeader = ({ onMessage }: { onMessage?: () => void }) => (
  <ProfileHeader
    cover="/images/cover.jpg"
    avatar={{ name: 'Ana Ruiz', src: '/images/ana.jpg' }}
    name="Ana Ruiz"
    headline="Head of operations"
    badges={<Badge intent="success">Active</Badge>}
    stats={[
      { label: 'Projects', value: 12 },
      { label: 'Jobs', value: '4,821' },
    ]}
    actions={<Button onClick={onMessage}>Message</Button>}
  />
);
```

[Layout/Profile Header in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/layout-profile-header--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `cover` | `string \| null` | `null` | URL of the cover image. `null` (default) draws a soft gradient of the accent's tints. |
| `coverAlt` | `string` | `''` | Describes the cover. Empty by default: the cover is decorative. |
| `avatar` | `{ src?: string; name: string; }` | **required** | The person or organization. `src` falls back to the initials of `name` when missing or when it fails to load. Drawn at the `3xl` size of `Avatar` (`2xl` below `sm`), over the cover's bottom edge. |
| `name` | `string` | **required** | The name, as the heading of the block. |
| `as` | `'h1'`, `'h2'` | `'h2'` | Heading element of the name. Default `h2`; a page whose Topbar title is plain text passes `h1` so it keeps exactly one (same meaning as on `PageHeader`). |
| `headline` | `string` | – | A role or a one-line bio, under the name. |
| `badges` | `ReactNode` | – | `Badge` elements, on the name's line. |
| `meta` | `ReactNode` | – | `PageHeader.MetaItem` children (place, date, e-mail), wrapped in a row. |
| `actions` | `ReactNode` | – | Right-aligned actions (follow, message, edit). Below `sm` they share the row's width. |
| `stats` | `ProfileHeaderStat[]` | – | Counters, read as pairs of terms and values ("Followers 1,204"). |
| `tabs` | `ReactNode` | – | The `Tabs.List` of a `Tabs` that routes the page, placed under the block behind a border. The header lays it out; the content is the page's. |
| `className` | `string` | – | Classes added to the root element. |

Types: [`ProfileHeaderStat`](#profileheaderstat-type).

### ProfileHeaderStat (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | **required** | What is counted, under the value. Unique among the `stats`. |
| `value` | `ReactNode` | **required** | The figure, already written ("1,204"). |

## SectionCard

A card (24px padding) with title, optional icon and description, an optional
`action` at the end of the header, and children. Its body can load, come back empty or fail on
its own (`loading`, `empty`, `error`): the header stays, so the reader knows which card it is.

The de-facto building block for grouped content in a page. Use multiple
SectionCards stacked vertically (with `space-y-6`) or in a grid. The root is a `<section>` named
by the title, so a screen reader lists the cards of a page as regions.

The surface is the plain card of a `Card`, and changes with `intent` and `variant`; `halo` and
`accent` emphasise one card among the others.

A block of a page, with its title and its action. It draws its own skeleton, empty message and error with a retry, so the header stays while the data comes.

```tsx
import { RefreshCw, Server } from 'lucide-react';
import { Button, SectionCard } from '@sckyzo/cosmos-react';

type HostsCardProps = {
  hosts?: string[];
  loading?: boolean;
  error?: boolean;
  reload?: () => void;
};

export const HostsCard = ({
  hosts = ['node-a01', 'node-a02'],
  loading,
  error,
  reload,
}: HostsCardProps) => (
  <SectionCard
    title="Hosts"
    desc="The ones that answered in the last minute."
    icon={Server}
    action={
      <Button size="sm" variant="secondary" icon={RefreshCw} onClick={reload}>
        Refresh
      </Button>
    }
    loading={loading}
    error={error}
    errorMessage="The hosts could not be loaded."
    onRetry={reload}
    empty={hosts.length === 0}
  >
    <ul className="space-y-1">
      {hosts.map((host) => (
        <li key={host}>{host}</li>
      ))}
    </ul>
  </SectionCard>
);
```

[Layout/Section Card in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/layout-section-card--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `string` | – | On the root `<section>`, so a link or a section list can jump to the card. |
| `title` | `string` | **required** | Section title |
| `as` | `'h2'`, `'h3'` | `'h3'` | Heading element of the title. Default `h3`; under a page whose `PageHeader` is the `h1` (`as="h1"`), pass `h2` so the levels go up by one. |
| `titleRef` | `Ref<HTMLHeadingElement>` | – | A ref to the heading, for a page that moves the focus to the card: a link or a filter that leads to it, as the severity panels of a dashboard lead to its alerts. With it the heading takes `tabIndex={-1}`, so `focus()` reaches it, out of the tab order. |
| `desc` | `string` | – | Optional description shown below title |
| `icon` | `ComponentType<{ className?: string; }>` | – | Optional icon component (lucide-react or any React component accepting className) |
| `iconTone` | `'brand'`, `'blue'`, `'violet'`, `'green'`, `'amber'`, `'red'`, `'gray'` | – | Preset color theme for the icon (sets text + bg in one shot). |
| `iconColor` | `string` | – | Tailwind text-* class for the icon. Overridden by `iconTone` when both are set. |
| `iconBg` | `string` | – | Tailwind bg-* class for the icon container. Overridden by `iconTone` when both are set. |
| `badge` | `ReactNode` | – | A node next to the title: a `StatusBadge`, a count. It wraps under the title when the row is too narrow. |
| `iconPosition` | `'start'`, `'end'`, `'top'` | `'start'` | Where the icon tile sits. `start` (default) leads the title, `end` closes the title block, before the `action`, and `top` stacks it above the title. `start` and `end` follow the reading direction. |
| `iconShape` | `'square'`, `'round'` | `'square'` | The shape of the icon tile: `square` (default, rounded corners) or `round`. |
| `action` | `ReactNode` | – | At the end of the header: a button, a menu, a link. Below `sm` it goes under the title, except on an `xs` card, where it keeps the end of the title's line and the title wraps instead: keep it short there (a link, an icon button). It stays in every state; remove it yourself where it makes no sense (`action={empty ? undefined : …}`). |
| `loading` | `boolean` | `false` | The data is on its way: a skeleton replaces the body, the card is `aria-busy` and a status line says what loads. Wins over `error` and `empty`. |
| `error` | `boolean` | `false` | The request failed: a compact `ErrorState` replaces the body. Wins over `empty`. |
| `errorMessage` | `string` | – | What went wrong, as the title of the error. Default 'Something went wrong.' |
| `errorDescription` | `string` | – | A line under `errorMessage`: the cause, or what to do next. |
| `onRetry` | `() => void` | – | With `error`, shows a "Try again" button that calls it. |
| `empty` | `boolean` | `false` | There is nothing to show: a compact `EmptyState` replaces the body. |
| `emptyAction` | `ReactNode` | – | Under the empty message: the way to fill the card (a button, a link). |
| `minBodyHeight` | `string` | – | A Tailwind `min-h-*` class (`min-h-44`) the body keeps in every state, so a card alone in its row does not jump when it loads. In a grid the body already takes the height the row gives it. |
| `intent` | `'neutral'`, `'brand'`, `'info'`, `'success'`, `'warning'`, `'danger'` | `'neutral'` | The meaning of the card, as a color: `neutral` (default, the plain card), `brand`, `info`, `success`, `warning` or `danger`. On `outline` a meaning colors the border; `tinted` and `solid` fill the card with it. The icon tile follows it unless `iconTone`, `iconColor` or `iconBg` say otherwise. |
| `variant` | `'outline'`, `'tinted'`, `'solid'` | `'outline'` | The surface. `outline` (default) is the plain card, its border in the color of the `intent`. `tinted` takes a tint of the `intent` as its background. `solid` fills the card with the `intent` and writes in white (in dark ink on the warning orange; a neutral one is dark in a light theme and light in a dark one): meant for simple content, a figure and a sentence. A `Table`, a chart or a form keeps its own colors and does not read on a fill; the icon tile of a `solid` card is drawn in the card's ink and ignores `iconTone`. |
| `halo` | `boolean` | `false` | A glow around the card: its edge in a gradient of two hues of the `intent` (brand to violet, info to brand, success to cyan, warning to yellow, danger to pink, two grays for neutral), and a blurred copy of the gradient behind it. Static. It is drawn outside the card and takes no room, so leave `haloSize` of space around the card: an ancestor that clips (`overflow-hidden`) cuts it. |
| `haloSize` | `'sm'`, `'md'`, `'lg'` | `'md'` | How far the `halo` reaches, its spread and its blur: `sm`, `md` (default) or `lg`. |
| `accent` | `'neutral'`, `'brand'`, `'info'`, `'success'`, `'warning'`, `'danger'` | – | A band of 4px in this color on one side of the card, with the rest of the card in its own colors. Independent of `intent`: a neutral card can carry a danger band. |
| `accentSide` | `'top'`, `'end'`, `'bottom'`, `'start'` | `'top'` | The side of the `accent` band. `top` (default) or `bottom`; `start` and `end` follow the reading direction, so they swap in right to left. |
| `footer` | `ReactNode` | – | Under the body, full width and set off by a line: a timestamp, a link to the details, a pair of them (the node's children sit at the two ends of the row). It stays at the bottom of the card, whatever the height the row of a grid gives it, and in every state, as `action` does: remove it yourself where it makes no sense. |
| `flush` | `boolean` | `false` | The body runs edge to edge under the header, with a line above it and no padding, and ends on the card's bottom edge (or on the `footer`): for a `Table` or a list, whose rows run the full width. A `Table` or `DataTable` put directly in it loses its own border and corners, the card draws them. A card in `loading`, `error` or `empty` pads its state as usual. |
| `stale` | `boolean` | `false` | The data on show is old: the body is dimmed and `staleLabel` stands by the title. Only that: the header, `action` included, stays as it is, and the last data under a failure is the host's to put together (the cause in `desc`, "Retry" in `action`). The body is dimmed to 65%, and inside it the secondary and muted text colors read as the primary one, since their own would fall under 4.5:1 once dimmed (a color you set with a class of your own is only dimmed). A `solid` card is not dimmed, white ink dimmed over its fill would be unreadable, and neither is a `loading`, `error` or `empty` state, a message and not data: the label alone says it. |
| `staleLabel` | `string` | `labels.stale`\* | What the label by the title says. Default `labels.stale`, 'Stale'; say how old: 'Stale · 4 min ago'. |
| `labels` | `Partial<SectionCardLabels>` | – | The texts it writes (the loading and toggle names, the empty and stale defaults), over `LabelsProvider`'s `sectionCard` and the English defaults. |
| `collapsible` | `boolean` | `false` | A toggle at the end of the header folds the body away, and the footer with it: the header, with its `badge` and `action`, stays. The toggle is a button named "Toggle" and the title, with `aria-expanded` and `aria-controls`; the folded body is out of the tab order and of the reader's. |
| `open` | `boolean` | – | Whether the body is unfolded, for a host that owns it. With `defaultOpen` and `onOpenChange` it is the usual controlled and uncontrolled pair. Only read with `collapsible`. |
| `defaultOpen` | `boolean` | `true` | Whether the body starts unfolded, while uncontrolled. Default `true`. |
| `onOpenChange` | `(open: boolean) => void` | – | Called when the toggle is used, with the state to move to. |
| `togglePosition` | `'start'`, `'end'` | `'end'` | Where the toggle of a `collapsible` card sits. `end` (default): at the end of the header, its chevron pointing down while folded. `start`: before the title (and its icon), its chevron pointing toward the end of the line while folded and down once unfolded, as a disclosure. Follows the reading direction. |
| `size` | `'xs'`, `'sm'`, `'md'`, `'lg'` | `'lg'` | The padding of the card: `xs` (12px by 14px), `sm` (16px), `md` (20px) or `lg` (24px, default). The gap between the header and the body shrinks with it, from 16px to 12px, and 8px at `xs`, for a small card in a dense column; an `xs` card keeps its `action` on the title's line on a phone. |
| `children` | `ReactNode` | – | Card content |
| `className` | `string` | – | On the root `<section>`: the place for a grid span (`lg:col-span-2`) or a margin. |

Types: [`SectionCardLabels`](#sectioncardlabels-type).

### SectionCardLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `empty` | `string` | `'No data'` | The title of the empty state when the host gives no `emptyMessage`. Default `No data`. |
| `stale` | `string` | `'Stale'` | The label by the title of a `stale` card when the host gives no `staleLabel`. Default `Stale`. |
| `loading` | `(title: string) => string` | `Loading Sales…` | What a screen reader hears while the card loads, from its title (empty when it has none). Default `Loading Sales…`. |
| `toggle` | `(title: string) => string` | `Toggle Sales` | Name of the toggle of a `collapsible` card, from its title. Default `Toggle Sales`. |

## Shell

Application root layout.

Owns the sidebar collapsed state and shares it through a context with
everything inside: the `Sidebar` (width animation + brand), the `Topbar`
(built-in hamburger) and any `SidebarToggle`, wherever it sits. Pass
`sidebarCollapsed` to make this controlled, otherwise Shell manages it
internally. Composition is automatic, you only need to write

    <Shell topbar={<Topbar pageTitle="…" />} sidebar={<Sidebar>…</Sidebar>}>
      …
    </Shell>

The Shell owns two sidebar states: collapsed from `lg` up (the rail) and open below `lg`,
where the sidebar leaves the layout and the toggle opens it as a 288px drawer over a scrim
(`sidebarOpen`). It closes on the scrim, the close button, Escape, a swipe toward the start
edge, a click on a `Sidebar.Item` and when the viewport grows past `lg`.

The Shell's state is the only one inside it: the Topbar's
`sidebarCollapsed` and the Sidebar's `collapsed` are not read there, so a
value left on them can't freeze a toggle. Their `onCollapsedChange` still
fires when their own button is pressed.

The frame of an application: a top bar, a sidebar that folds into a rail (a drawer on a phone) and the page. Shell holds the state of the sidebar; give `active` to the item of the current route.

```tsx
import { useState } from 'react';
import { Bell, LayoutDashboard, Server, Settings } from 'lucide-react';
import { Button, PageContainer, PageHeader, Shell, Sidebar, Topbar } from '@sckyzo/cosmos-react';

const PAGES = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'hosts', label: 'Hosts', icon: Server },
];

export function App() {
  const [page, setPage] = useState('overview');
  const title = PAGES.find(({ id }) => id === page)?.label ?? 'Settings';
  return (
    <Shell
      topbar={
        <Topbar
          pageTitle={title}
          as="p"
          endActions={
            <Button variant="ghost" shape="square" icon={Bell} aria-label="Notifications" />
          }
        />
      }
      sidebar={
        <Sidebar>
          <Sidebar.Brand title="Acme" subtitle="Monitoring" logo={<Server className="h-5 w-5" />} />
          <Sidebar.Section label="Main">
            {PAGES.map(({ id, label, icon }) => (
              <Sidebar.Item
                key={id}
                icon={icon}
                label={label}
                active={page === id}
                onClick={() => setPage(id)}
              />
            ))}
          </Sidebar.Section>
          <Sidebar.SubMenu icon={Settings} label="Settings">
            <Sidebar.Item
              label="Members"
              active={page === 'members'}
              onClick={() => setPage('members')}
            />
          </Sidebar.SubMenu>
        </Sidebar>
      }
    >
      <PageContainer width="full">
        <PageHeader title={title} description="What this page is about." />
      </PageContainer>
    </Shell>
  );
}
```

[Layout/Shell in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/layout-shell--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `container` | `'fluid'`, `'boxed'` | `'fluid'` | `fluid` (default): the topbar, the sidebar and the content take the whole window. `boxed`: they sit together in a centred column of at most 1440px, with the page background on both sides and a hairline on the column's edges once the window is wider. Below 1440px the two are the same. The sidebar's drawer, below `lg`, is not part of the column. |
| `variant` | `'attached'`, `'floating'` | `'attached'` | `attached` (default): the sidebar against the window's edge, its end edge a line, the topbar and the page beside it on the base background. `floating`: the sidebar is a card 10px from the window's edges (border all round, rounded corners, a light shadow), and the topbar, the page and `secondary` sit together in a second card beside it, 10px away. The sidebar takes the tight gutter and the edge toggle (a strip along its edge that collapses it on click) unless it sets them. Below `lg`, where the sidebar is a drawer, the page fills the window as in `attached`. |
| `sidebarGutter` | `'default'`, `'tight'` | `'tight'`\* | The gutter of the Sidebar, when it sets none: `default` (20px) or `tight` (10px). Default `tight` in a floating Shell, `default` otherwise. |
| `topbar` | `ReactNode` | – | Top header bar: typically `<Topbar />`, or any header (a `<Navbar>`). Shell passes it no props: a Topbar or a `SidebarToggle` reads the sidebar state from Shell's context. |
| `sidebar` | `ReactNode` | – | Left sidebar: typically `<Sidebar />`, which reads its collapsed state from Shell's context. |
| `children` | `ReactNode` | **required** | Main content area. |
| `secondary` | `ReactNode` | – | Optional panel at the end of the line, for a page in three columns (sidebar, main, secondary). It sits beside `children`, below the topbar; below `lg` it stacks under them. |
| `secondaryWidthClassName` | `string` | `'w-80'` | Width class for the secondary panel. Default `w-80` (320px). |
| `defaultSidebarCollapsed` | `boolean` | `false` | Initial collapsed state of the sidebar. Default: `false`. |
| `sidebarCollapsed` | `boolean` | – | If you control the collapsed state externally (e.g. from a router or a playlist context), pass it here. When set, Shell becomes a controlled component and `defaultSidebarCollapsed` is ignored. |
| `onCollapsedChange` | `(collapsed: boolean) => void` | – | Fired when the user collapses or expands the sidebar, from any toggle in the Shell, with the new collapsed state. |
| `collapseControl` | `'topbar'`, `'sidebar'` | `'topbar'` | Where the built-in collapse control lives. `topbar` (default): the Topbar's hamburger. `sidebar`: a button at the bottom of the Sidebar, and the Topbar shows no hamburger. For both, or another place, put a `<SidebarToggle />` there (a Topbar's `startActions`, the Sidebar's `footer`, a custom header): it needs no props in a Shell. |
| `defaultSidebarOpen` | `boolean` | `false` | Initial open state of the sidebar drawer, below `lg`. Default: `false`. |
| `sidebarOpen` | `boolean` | – | Whether the sidebar drawer is open, when you control it. Below `lg` the sidebar is off screen and opens as a drawer; the collapsed state does not apply there, and this state does not apply from `lg` up. When set, `defaultSidebarOpen` is ignored. |
| `onSidebarOpenChange` | `(open: boolean) => void` | – | Fired when the sidebar drawer opens or closes (a toggle, the scrim, the close button, Escape, a click on a `Sidebar.Item`, or the viewport growing past `lg`), with the new open state. |
| `drawerBackdrop` | `'dim'`, `'blur'`, `'blur-dark'` | `'dim'`\* | The scrim behind the sidebar drawer, below `lg`: `dim` (default) is the colour alone, `blur` blurs the page by 8px under a light veil, `blur-dark` under a dark one. See `Backdrop`. |
| `skipLink` | `boolean` | `true` | A "Skip to content" link: the first tab stop of the page, off screen until it has the focus, then a pill at the top start corner. Enter or a click moves the focus to the page. Default `true`; `false` for an app with a skip link of its own. |
| `labels` | `Partial<ShellLabels>` | – | The texts it writes (the name of the drawer and the skip link), over `LabelsProvider`'s `shell` and the English defaults. |
| `className` | `string` | – | Optional className override on the root element. |

Types: [`ShellLabels`](#shelllabels-type).

### ShellLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `navigationMenu` | `string` | `'Navigation menu'` | Name of the drawer the sidebar becomes below `lg`. Default `Navigation menu`. |
| `skipToContent` | `string` | `'Skip to content'` | Text of the skip link, the first tab stop of the page. Default `Skip to content`. |

## Sidebar

Navigation panel at the start of the line.

Compound component: brand + items + groups + sub-menus + footer slot.
Smooth width transition when `collapsed` toggles. The `collapsed` state
is automatically threaded to every subcomponent via React context, so
children don't need to receive it as a prop.

Expanded, the width follows the rows: from `width` up to `maxWidth`, it grows to fit the widest
visible label, in a sub-menu that unfolds or a row that changes, and narrows back when that row
goes. Past `maxWidth` a label ends in an ellipsis and its row shows the full label in a tooltip.

With `expandOnHover` the collapsed sidebar opens while the pointer rests on it or focus is
inside, above the page (`overlay`) or pushing it (`push`), without touching the collapsed state.

Inside a `Shell`, the collapsed state is the Shell's: every SidebarToggle
in the Shell (the Topbar's, this footer's, a custom header's) moves it. Below `lg` the Shell
shows the sidebar as a drawer: it then fills the panel, is always expanded, and `Sidebar.Brand`
gets a close button.

The navigation of an application: the product, sections, a sub-menu, counts and the account at the bottom. `href` makes a row a link, and `active` marks the current one. Put it in the `sidebar` of a `Shell`, which folds it into a rail and turns it into a drawer on a phone.

```tsx
import { Bell, LayoutDashboard, Server, Settings } from 'lucide-react';
import { Avatar, Badge, Sidebar } from '@sckyzo/cosmos-react';

export const MainNavigation = ({ path = '/hosts' }: { path?: string }) => (
  <Sidebar footer={<Avatar name="Ana Ruiz" size="sm" />}>
    <Sidebar.Brand
      title="Acme"
      subtitle="Monitoring"
      logo={<Server className="h-5 w-5" />}
      href="/"
    />
    <Sidebar.Section label="Monitor">
      <Sidebar.Item icon={LayoutDashboard} label="Overview" href="/" active={path === '/'} />
      <Sidebar.Item icon={Server} label="Hosts" href="/hosts" active={path === '/hosts'} />
      <Sidebar.Item
        icon={Bell}
        label="Alerts"
        href="/alerts"
        active={path === '/alerts'}
        badge={
          <Badge intent="danger" size="sm">
            3
          </Badge>
        }
      />
    </Sidebar.Section>
    <Sidebar.Section label="Manage">
      <Sidebar.SubMenu icon={Settings} label="Settings" defaultOpen>
        <Sidebar.Item label="Members" href="/members" active={path === '/members'} />
        <Sidebar.Item label="Billing" href="/billing" active={path === '/billing'} />
      </Sidebar.SubMenu>
    </Sidebar.Section>
  </Sidebar>
);
```

[Layout/Sidebar in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/layout-sidebar--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | `'default'`, `'compact'` | `'default'` | `default` (default): expanded, or collapsed to an icon rail. `compact`: a fixed 88 px rail with the label under each icon, on at most two lines (the full name shows in a tooltip when it is cut). A sub-menu opens in a flyout, as in the collapsed rail. It has no collapsed state (`collapsed`, the Shell's toggles, `expandOnHover` and the bottom button do nothing there: with a Shell, set `collapseControl="sidebar"` to keep the Topbar free of a hamburger that would do nothing), and ignores `width`, `maxWidth` and `collapsedWidth`. Below `lg`, in the Shell's drawer, the sidebar is the default one. |
| `collapsed` | `boolean` | – | Whether the sidebar is in collapsed (icons-only) state, when controlled. Not read inside a `Shell`, which owns the state: control it with the Shell's `sidebarCollapsed`. |
| `defaultCollapsed` | `boolean` | `false` | Initial collapsed state, when uncontrolled. Default `false`. Not read inside a Shell. |
| `width` | `number` | `264` | Width when expanded (px), and the narrowest it gets: the sidebar grows to fit its widest row, up to `maxWidth`. Default: 264 |
| `maxWidth` | `number` | `320` | The widest the expanded sidebar grows to fit its rows (px), deep levels of a tree included. A label that needs more is cut with an ellipsis and shows in full in a tooltip. Set it to the same value as `width` for a fixed width; a smaller value is raised to `width`. Not read collapsed, nor in the Shell's drawer, where the panel sets the width. Default: 320 |
| `collapsedWidth` | `number` | `72` | Width when collapsed (px). Default: 72 |
| `children` | `ReactNode` | **required** | Sidebar content — typically Sidebar.Brand / .Item / .SubMenu / .Group / .Section. |
| `expandOnHover` | `false`, `'overlay'`, `'push'` | `false` | Expands the collapsed sidebar while the pointer rests on it, so the labels are one move away; the collapsed state doesn't change, and the toggles keep theirs.<br>- `false` (default): the rail stays a rail, with a tooltip on each icon.<br>- `'overlay'`: after 150 ms over the rail the sidebar opens at its expanded width above the page, with a shadow. The page doesn't move: the rail keeps its place in the layout.<br>- `'push'`: the width grows (300 ms) and the page makes room for it. The same 150 ms apply, so crossing the rail on the way to the page doesn't reflow it.<br>It closes 100 ms after the pointer leaves (a wobble at the edge doesn't flicker it). Focus does the same from the keyboard: it opens as soon as focus enters the sidebar with the keyboard (a click that focuses a row doesn't hold it open) and closes when focus leaves. Escape closes it, after an open popover or tooltip inside it, and it stays closed until focus leaves and comes back or the pointer re-enters. The tooltips stay for the rest.<br>Desktop only: from `lg` up and on a pointer that can hover (`(hover: hover) and (pointer: fine)`). Never on a touch screen, nor in the Shell's drawer, which is already expanded. A `footer` of your own that follows the collapsed state keeps showing its collapsed form: it reads your state, not the hover. |
| `footer` | `ReactNode` | – | Footer content (sticks to bottom — e.g. user profile + collapse btn). |
| `footerDivider` | `'full'`, `'inset'`, `'none'` | `'full'` | The line above the footer and the collapse button: `full` (default), `inset` (20 px in from each edge) or `none`. |
| `activeStyle` | `'tint'`, `'solid'` | `'tint'` | How the active row is drawn: `tint` (default) or `solid` (filled with the accent). |
| `gutter` | `'default'`, `'tight'` | – | How far the rows sit from the sidebar's edges, with the logo, the section titles and the footer following them: `default` (20 px) or `tight` (10 px). It sets `--cosmos-sidebar-gutter` on the sidebar; an app can set that variable itself for another distance. The collapsed rail and the compact one keep their own. Inside a Shell, the Shell's `sidebarGutter` is the default (`tight` in a floating Shell). |
| `subMenuGuides` | `boolean` | `true` | The line an open `Sidebar.SubMenu` draws along its rows, under the parent's icon or just before its label. Default `true`; `false` leaves the lines out, in the collapsed rail's panel and the compact rail's flyout too, and the indent alone shows the depth. |
| `edgeToggle` | `boolean` | `false`\* | A strip along the sidebar's end edge that collapses or expands it on click, and shows a line under the pointer: a large target next to the toggles, for the mouse (the keyboard has the toggles). Default `false`, `true` in a floating Shell. Not on the compact rail nor in the Shell's drawer. Outside a Shell it moves the sidebar's own state and calls `onCollapsedChange`. |
| `onCollapsedChange` | `(collapsed: boolean) => void` | – | Renders a collapse button (a `SidebarToggle`, `panel` variant) at the very bottom, under `footer`, and fires with the next state when it is clicked; an uncontrolled sidebar also moves to it. Leave it out when the control lives elsewhere (e.g. the Topbar hamburger). Inside a Shell, the button also shows with `collapseControl="sidebar"`, moves the Shell, and this is called after it. |
| `labels` | `Partial<SidebarLabels>` | – | The texts it and its parts write (the landmark's name, the close button of the drawer, the sub-menu toggles), over `LabelsProvider`'s `sidebar` and the English defaults. |
| `className` | `string` | – | Optional className override. |

Types: [`SidebarLabels`](#sidebarlabels-type).

### Sidebar.Brand

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `logo` | `ReactNode` | – | Logo node — typically a small icon, lucide component, or img. |
| `title` | `string` | **required** | Product / app name. |
| `subtitle` | `string` | – | Optional smaller subtitle below the title. |
| `href` | `string` | – | href to navigate when the brand is clicked. |
| `onClick` | `() => void` | – | click handler (alternative to href). |
| `collapsed` | `boolean` | – | Override the inherited collapsed state (defaults to `useContext`). |
| `divider` | `boolean` | `false` | Draws a line under the brand, at the height of the Topbar's bottom line. Default `false`: the Topbar's line stops at the sidebar's edge. |
| `logoStyle` | `'tint'`, `'solid'`, `'none'` | `'tint'` | The square behind `logo`: `tint` (default, the accent at 10 %), `solid` (filled with the accent, the logo in white) or `none` (no square: the logo as given). |
| `ref` | `Ref<HTMLAnchorElement \| HTMLButtonElement \| HTMLDivElement>` | – | Ref to the brand's root: an `<a>` when `href` is set, a `<button>` with `onClick`, otherwise a plain `<div>` (not focusable). |

### Sidebar.Item

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `icon` | `ComponentType<{ className?: string; }>` | – | Icon component (lucide-react or any React component accepting className). Drawn at the top level only, where it stays as the collapsed rail's mark (a dot without one); nested rows show their label alone. |
| `label` | `string` | **required** | Item label. |
| `active` | `boolean` | `false` | Whether the item is active (highlighted). |
| `href` | `string` | – | Link target — renders an `<a>` if set, otherwise a `<button>`. |
| `onClick` | `() => void` | – | Click handler (if not using href). In the Shell's drawer, below `lg`, a click on any item also closes the drawer, after this runs. |
| `badge` | `ReactNode` | – | Optional badge (count, "new"…) shown after the label. Hidden when collapsed. |
| `collapsed` | `boolean` | – | Override the inherited collapsed state. |
| `depth` | `number` | – | Indentation depth. Defaults to the nesting level: 0 at the top, one more inside each Sidebar.SubMenu. |
| `ref` | `Ref<HTMLAnchorElement \| HTMLButtonElement>` | – | Ref to the item's root: an `<a>` when `href` is set, a `<button>` otherwise. |

### Sidebar.Group

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | **required** | The text of the header, a button that folds the rows. The collapsed sidebar hides it. |
| `open` | `boolean` | – | Open state of the group, when controlled. |
| `defaultOpen` | `boolean` | `true` | Initial open state, when uncontrolled. Default `true`. |
| `onOpenChange` | `(open: boolean) => void` | – | Called with the open state to move to. |
| `collapsed` | `boolean` | – | Override the inherited collapsed state. |
| `children` | `ReactNode` | **required** | The rows: `Sidebar.Item` and `Sidebar.SubMenu`. |

### Sidebar.Section

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | – | The title above the rows. Without it, only the space (or the `divider`) sets the section apart. |
| `badge` | `ReactNode` | – | Optional badge (a count, "new"…) at the end of the title's line. Shown only with the title: not without a `label`, nor in the collapsed or compact rail. |
| `divider` | `boolean` | `false` | Opens the section with a line, which stays alone when the sidebar is collapsed. Default `false`: space sets the section apart, and a "···" mark when collapsed. |
| `collapsed` | `boolean` | – | Override the inherited collapsed state. |
| `children` | `ReactNode` | **required** | The rows: `Sidebar.Item` and `Sidebar.SubMenu`. |

### Sidebar.SubMenu

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `icon` | `ComponentType<{ className?: string; }>` | – | Icon component. Drawn at the top level only, like `Sidebar.Item`'s. |
| `label` | `string` | **required** | The text of the row. The collapsed sidebar hides it and keeps it as the name of the row. |
| `href` | `string` | – | The sub-menu's own page. The label then opens it, and unfolds the list, while a separate chevron only toggles the list. Without `href` or `onClick` the whole row toggles. |
| `onClick` | `() => void` | – | Click handler of the label, instead of `href`. It also unfolds the list. |
| `open` | `boolean` | – | Open state of the nested list, when controlled. The panel the collapsed sidebar opens beside the icon keeps its own state. |
| `defaultOpen` | `boolean` | `false` | Initial open state, when uncontrolled. Default `false`, or `true` when `active`. |
| `onOpenChange` | `(open: boolean) => void` | – | Called with the open state to move to. |
| `collapsed` | `boolean` | – | Override the inherited collapsed state. |
| `active` | `boolean` | `false` | Highlights the row with the active pill: for a sub-menu whose own page is open. A sub-menu holding an active row shows it without this, with the accent on its text. In the collapsed rail the nested rows aren't mounted: pass `active` there to mark the sub-menu. |
| `badge` | `ReactNode` | – | Optional badge shown after the label (hidden when collapsed). |
| `children` | `ReactNode` | **required** | Nested items: Sidebar.Item, or another Sidebar.SubMenu for a deeper level. |

### SidebarLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `landmark` | `string` | `'Main navigation'` | Name of the navigation landmark. Default `Main navigation`. |
| `expand` | `string` | `'Expand sidebar'` | Tooltip of the edge strip while the sidebar is collapsed. Default `Expand sidebar`. |
| `collapse` | `string` | `'Collapse sidebar'` | Tooltip of the edge strip while the sidebar is expanded. Default `Collapse sidebar`. |
| `closeNavigation` | `string` | `'Close navigation'` | Name of the close button `Sidebar.Brand` gets in the drawer. Default `Close navigation`. |
| `subMenu` | `(label: string) => string` | `Reports sub-menu` | Name of the button that unfolds a sub-menu that has a page of its own, from its label. Default `Reports sub-menu`. |

## SidebarToggle

The button that collapses and expands the sidebar.

Inside a `Shell` it needs no props: it reads the Shell's collapsed state, so it works in the
Topbar (which renders one), at the bottom of the Sidebar (`collapseControl="sidebar"`, or in
its `footer`), or in any custom header placed in the Shell, and every toggle stays in sync.
Outside a Shell, the host passes `collapsed` and `onCollapsedChange`; `collapsed` set
inside a Shell also takes over from the Shell, for a toggle that drives something else.

Named "Collapse sidebar" or "Expand sidebar", it says the current state with
`aria-expanded` and the element it collapses with `aria-controls`. Below `lg`, inside a Shell,
the sidebar is a drawer: the toggle is named "Open navigation" or "Close navigation", opens and
closes it, and `onCollapsedChange` is not called (the collapsed state doesn't move).

The button that folds the sidebar, for a top bar of your own. Inside `Shell` it needs no prop; `Topbar` already has one.

```tsx
import { PageContainer, Shell, Sidebar, SidebarToggle } from '@sckyzo/cosmos-react';

export const App = () => (
  <Shell
    topbar={
      <header className="flex h-16 items-center gap-3 px-4">
        <SidebarToggle />
        <strong>Acme</strong>
      </header>
    }
    sidebar={
      <Sidebar>
        <Sidebar.Item label="Overview" href="/" active />
        <Sidebar.Item label="Hosts" href="/hosts" />
      </Sidebar>
    }
  >
    <PageContainer>The page.</PageContainer>
  </Shell>
);
```

[Layout/Sidebar in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/layout-sidebar--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | `'hamburger'`, `'panel'` | `'hamburger'` | `hamburger` (default): a 40px bordered square with a three-line glyph, for a header; its name shows as a tooltip. `panel`: a full-width row with a panel icon and a "Collapse" label, icon only once collapsed (the tooltip then), for the bottom of the sidebar. |
| `collapsed` | `boolean` | – | Whether the sidebar is collapsed, when the host owns the state. Leave it out inside a `Shell`: the toggle then shows and moves the Shell's state. Outside a Shell, without it, the toggle renders nothing. |
| `onCollapsedChange` | `(collapsed: boolean) => void` | – | Called with the state to move to (`!collapsed`) when the toggle is pressed. Without `collapsed`, inside a Shell, it is called after the Shell moves, never instead. |
| `controls` | `string` | – | `id` of the element the toggle collapses, for `aria-controls`. Without `collapsed`, inside a Shell, it defaults to the Shell's Sidebar. |
| `labels` | `Partial<SidebarToggleLabels>` | – | The texts it writes, over `LabelsProvider`'s `sidebarToggle` and the English defaults. |
| `className` | `string` | – | Extra classes on the button. |
| `ref` | `Ref<HTMLButtonElement>` | – | Ref to the `<button>`. |

Types: [`SidebarToggleLabels`](#sidebartogglelabels-type).

### SidebarToggleLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `open` | `string` | `'Open navigation'` | Name of the toggle that opens the drawer below `lg`. Default `Open navigation`. |
| `close` | `string` | `'Close navigation'` | Name of the toggle that closes the drawer. Default `Close navigation`. |
| `expand` | `string` | `'Expand sidebar'` | Name of the toggle while the sidebar is collapsed. Default `Expand sidebar`. |
| `collapse` | `string` | `'Collapse sidebar'` | Name of the toggle while the sidebar is expanded. Default `Collapse sidebar`. |
| `closeText` | `string` | `'Close'` | The text of the `panel` variant in the drawer. Default `Close`. |
| `collapseText` | `string` | `'Collapse'` | The text of the `panel` variant while the sidebar is expanded. Default `Collapse`. |

## SiteFooter

The footer of a public page, the counterpart of `Navbar`: a `footer` landmark (`contentinfo`
when it follows `main` rather than sits inside it), built from `Brand`, link `Column`s with
their heading, a free `Aside`, an optional `Banner` and a `Bottom` row. `variant="compact"`
puts them on one line.

The foot of a site: its name, columns of links, and the legal line.

```tsx
import { SiteFooter } from '@sckyzo/cosmos-react';

export const Footer = () => (
  <SiteFooter>
    <SiteFooter.Brand href="/" description="Monitoring for clusters.">
      Acme
    </SiteFooter.Brand>
    <SiteFooter.Column title="Product">
      <SiteFooter.Link href="/monitoring">Monitoring</SiteFooter.Link>
      <SiteFooter.Link href="/alerts">Alerts</SiteFooter.Link>
    </SiteFooter.Column>
    <SiteFooter.Column title="Company">
      <SiteFooter.Link href="/about">About</SiteFooter.Link>
    </SiteFooter.Column>
    <SiteFooter.Bottom links={[{ label: 'Privacy', href: '/privacy' }]}>
      © 2027 Acme
    </SiteFooter.Bottom>
  </SiteFooter>
);
```

[Layout/Site Footer in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/layout-site-footer--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | **required** | The parts, in the order they are read: `SiteFooter.Banner`, `Brand`, `Column`, `Aside` and `Bottom`. The banner goes above and the bottom row below whatever the order. |
| `variant` | `'full'`, `'compact'` | `'full'` | `full` is the footer of a page: the brand, link columns, an end column and a bottom row. `compact` puts the same parts on one line, for the pages where the big footer would push the main action away (the cart, the checkout). Default `full`. |
| `theme` | `'light'`, `'dark'` | `'light'` | `light` follows the page theme (white, gray-800 in the dark themes); `dark` stays dark in every theme. The parts take it from here. Default `light`. |
| `maxWidth` | `'none'`, `'7xl'` | `'7xl'` | Constrain the content to a max-width column, as `Navbar` does. Default `7xl`. |
| `labels` | `Partial<SiteFooterLabels>` | – | The texts its parts write (the name of the legal links), over `LabelsProvider`'s `siteFooter` and the English defaults. |
| `ref` | `Ref<HTMLElement>` | – | |
| `className` | `string` | – | |

Also takes the other props of `<footer>`.

Types: [`SiteFooterLabels`](#sitefooterlabels-type), [`SiteFooterBottomLink`](#sitefooterbottomlink-type).

### SiteFooter.Brand

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `href` | `string` | – | Makes the logo and name a link, usually to the home page. |
| `description` | `ReactNode` | – | A line under the name. Only the `full` variant shows it. |
| `children` | `ReactNode` | **required** | The logo and the name: any node, as in `Navbar.Brand`. |
| `className` | `string` | – | |
| `ref` | `Ref<HTMLDivElement>` | – | |

Also takes the other props of `<div>`.

### SiteFooter.Column

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | **required** | `SiteFooter.Link`s: each one goes in a list item. |
| `title` | `ReactNode` | **required** | The heading of the column, and the name of its `nav`. The compact variant hides it. |
| `className` | `string` | – | |
| `ref` | `Ref<HTMLElement>` | – | |

Also takes the other props of `<nav>`.

### SiteFooter.Link

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `ref` | `Ref<HTMLAnchorElement>` | – | |
| `className` | `string` | – | |

Also takes the other props of `<a>`.

### SiteFooter.Title

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `ref` | `Ref<HTMLHeadingElement>` | – | |
| `className` | `string` | – | |

Also takes the other props of `<h2>`.

### SiteFooter.Aside

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `ref` | `Ref<HTMLDivElement>` | – | |
| `className` | `string` | – | |

Also takes the other props of `<div>`.

### SiteFooter.Banner

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `ref` | `Ref<HTMLDivElement>` | – | |
| `className` | `string` | – | |

Also takes the other props of `<div>`.

### SiteFooter.Bottom

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `links` | `SiteFooterBottomLink[]` | – | Legal links (terms, privacy, cookie settings), in a `nav` after the text. |
| `ref` | `Ref<HTMLDivElement>` | – | |
| `className` | `string` | – | |
| `children` | `ReactNode` | – | |

Also takes the other props of `<div>`.

### SiteFooterLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `legalLinks` | `string` | `'Legal'` | Name of the `nav` of the legal links of `SiteFooter.Bottom`. Default `Legal`. |

### SiteFooterBottomLink (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `ReactNode` | **required** | The text of the link. |
| `href` | `string` | **required** | Where the link goes. |

Also takes the other props of `<a>`, except `children`.

## SplitView

Two or three panes side by side, each scrolling on its own (mail: folders, list,
message; chat: conversations, thread; files: tree, list, preview).

The view fills the height of its parent (`h-full`): give it a parent with a height, or inside
`Shell` the panes scroll and the page does not. Below `collapseBelow` only the active pane
shows. The host switches (a list item selects `detail`, a Back button in the detail selects
`list`) through `activePane` / `onActivePaneChange`, or from inside with `useSplitView()`
while uncontrolled; the pane that appears takes focus.

    <SplitView defaultActivePane="list">
      <SplitView.Pane id="list" label="Messages" width="w-80">…</SplitView.Pane>
      <SplitView.Pane id="detail" label="Message">…</SplitView.Pane>
    </SplitView>

A list beside the message it opens. Below `lg` one pane shows at a time: `activePane` says which, and the detail has a button back to the list.

```tsx
import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Button, NotificationRow, SplitView } from '@sckyzo/cosmos-react';

const MESSAGES = [
  { id: 1, title: 'Maintenance on Sunday', text: 'Rack B is off from 8 to 10.' },
  { id: 2, title: 'New GPU nodes', text: 'Eight nodes joined the partition.' },
];

export function Inbox() {
  const [pane, setPane] = useState('list');
  const [open, setOpen] = useState(MESSAGES[0]);
  return (
    <SplitView activePane={pane} onActivePaneChange={setPane} className="h-96">
      <SplitView.Pane id="list" label="Messages" width="w-80">
        {MESSAGES.map((message) => (
          <NotificationRow
            key={message.id}
            intent="info"
            title={message.title}
            subtitle={message.text}
            onClick={() => {
              setOpen(message);
              setPane('detail');
            }}
          />
        ))}
      </SplitView.Pane>
      <SplitView.Pane id="detail" label="Message">
        <Button
          variant="ghost"
          size="sm"
          icon={ArrowLeft}
          className="lg:hidden"
          onClick={() => setPane('list')}
        >
          Messages
        </Button>
        <h2>{open.title}</h2>
        <p>{open.text}</p>
      </SplitView.Pane>
    </SplitView>
  );
}
```

[Layout/SplitView in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/layout-splitview--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | **required** | The panes: `SplitView.Pane`, in the order they sit along the line, the first at the start. |
| `collapseBelow` | `'md'`, `'lg'`, `'xl'` | `'lg'` | Below this breakpoint the panes no longer sit side by side: only the active one shows, and the host moves between them with `onActivePaneChange`. `md` (768px), `lg` (1024px) or `xl` (1280px). Default: `lg`. |
| `activePane` | `string` | – | Id of the pane shown below the breakpoint, when you control it. The pane that appears takes focus. Unset, SplitView manages it (see `defaultActivePane`). |
| `defaultActivePane` | `string` | – | Pane shown below the breakpoint at first, when uncontrolled. Default: the first pane. |
| `onActivePaneChange` | `(id: string) => void` | – | Fired when a descendant moves to another pane with `useSplitView().setActivePane`, in both modes, with the id of the pane to show. |
| `className` | `string` | – | Classes added to the root element. |

### SplitView.Pane

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `string` | **required** | Pane id, the value of `activePane`. Unique in the view. |
| `label` | `string` | **required** | Accessible name of the pane (the `aria-label` of its `<section>`). |
| `width` | `string` | – | A Tailwind width class (`w-56`, `w-80`, `w-1/3`). Without it the pane takes the remaining space. Below the breakpoint the active pane is full width whatever this says. |
| `children` | `ReactNode` | – | The content of the pane. |
| `className` | `string` | – | Classes added to the root element. |
| `ref` | `Ref<HTMLElement>` | – | Ref to the `<section>`. |

## Topbar

Application header bar.

Layout: [toggle] [brand] [startActions] [pageTitle] [center] [endActions]

The site brand belongs in `<Sidebar.Brand />`; the `brand` prop repeats the logo here while
the sidebar is off screen (below `lg` in a Shell). Otherwise the topbar carries only
the sidebar collapse button (a `SidebarToggle`, `hamburger` variant), the
current page title, and contextual actions.

Height: 72px. Background: `var(--color-bg-panel)` with a 500ms
background-color transition (eases the dark/light toggle).

The bar at the top of an application: the title of the page, a search in the middle, and the alerts and the account at the end. In the `topbar` of a `Shell` it draws the button of the sidebar itself.

```tsx
import { useState } from 'react';
import { Bell } from 'lucide-react';
import { Button, SearchInput, Topbar, UserMenu } from '@sckyzo/cosmos-react';

export function AppTopbar({ signOut }: { signOut?: () => void }) {
  const [query, setQuery] = useState('');
  return (
    <Topbar
      pageTitle="Hosts"
      center={<SearchInput value={query} onChange={setQuery} placeholder="Search a host" />}
      endActions={
        <>
          <Button variant="ghost" shape="square" icon={Bell} aria-label="Alerts" />
          <UserMenu align="end">
            <UserMenu.Trigger name="Ana Ruiz" />
            <UserMenu.Content>
              <UserMenu.Header name="Ana Ruiz" email="ana@example.com" />
              <UserMenu.Items>
                <UserMenu.Item onClick={signOut}>Sign out</UserMenu.Item>
              </UserMenu.Items>
            </UserMenu.Content>
          </UserMenu>
        </>
      }
    />
  );
}
```

[Layout/Topbar in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/layout-topbar--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `pageTitle` | `ReactNode` | – | Current page title (≠ site name — that lives in `Sidebar.Brand`). |
| `as` | `'h1'`, `'p'`, `'span'` | `'p'` | Element of `pageTitle`. Default `p`: plain text, so the page's own heading (a `PageHeader`) is its only `h1`. Pass `h1` when the Topbar carries the page's heading. |
| `sidebarCollapsed` | `boolean`, `null` | – | Outside a `Shell`: whether the sidebar is collapsed. Pass it with `onCollapsedChange` to render the built-in toggle (a `SidebarToggle`). Inside a Shell, leave it out: the toggle shows where the Shell puts its control (`collapseControl="topbar"`, the default) and follows the Shell's state, so a value here is not read. `null` hides the toggle in both cases (e.g. for pages without a sidebar). |
| `onCollapsedChange` | `(collapsed: boolean) => void` | – | Fired when the built-in toggle is pressed, with the collapsed state the sidebar should take: `!sidebarCollapsed`. Like `Sidebar.onCollapsedChange`. Inside a Shell, it is called after the Shell moves, never instead. |
| `brand` | `ReactNode` | – | The product logo (or name), right after the hamburger. Inside a `Shell` it shows only while the sidebar is off screen (below `lg`), where `Sidebar.Brand` isn't visible; outside a Shell it always shows. Keep it compact: it shares the bar with the hamburger and the actions. |
| `startActions` | `ReactNode` | – | Extra slot rendered between the hamburger and the page title (at the start of the bar). |
| `center` | `ReactNode` | – | Center area — typically search, breadcrumb, or empty. |
| `endActions` | `ReactNode` | – | Actions at the end of the bar — theme switcher, notifications, avatar… |
| `moreActions` | `ReactNode` | – | `Menu.Item`s (or `Menu.Group`s) for the actions that do not fit a phone. Below `sm` the Topbar shows a "More" menu with them, before `endActions`; from `sm` up the menu is gone. Hide the matching actions of `endActions` below `sm` (`max-sm:hidden`) and keep there only what must stay in reach, such as the profile menu. |
| `labels` | `Partial<TopbarLabels>` | – | The texts it writes, over `LabelsProvider`'s `topbar` and the English defaults. |
| `className` | `string` | – | Optional className override. |

Types: [`TopbarLabels`](#topbarlabels-type).

### TopbarLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `moreActions` | `string` | `'More actions'` | Name of the button and of the menu that hold `moreActions` below `sm`. Default `More actions`. |
