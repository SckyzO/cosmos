# Feedback: props

<!-- Written by `make api-docs` from the TypeScript sources. Do not edit. -->

The props of the components of the Feedback group. [All the groups](README.md).

A default is read in the code. One with a `*` is given by the comment of the prop alone.

## AlertBanner

A message in the page about what it shows, with what to do about it.

```tsx
import { AlertBanner, Button } from '@sckyzo/cosmos-react';

export const NodeDown = ({ onOpen }: { onOpen?: () => void }) => (
  <AlertBanner
    intent="danger"
    title="node-a02 is down"
    action={
      <Button size="sm" intent="danger" onClick={onOpen}>
        Open
      </Button>
    }
  >
    No answer for 4 minutes.
  </AlertBanner>
);
```

[Feedback/Alert Banner in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/feedback-alert-banner--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `intent` | `'info'`, `'success'`, `'warning'`, `'danger'` | `'info'` | Color and icon of the banner. Default `info`. |
| `appearance` | `'tinted'`, `'accent'` | `'tinted'` | Surface. `tinted` (default) = a full border and the tinted background. `accent` = the same background with a 4px edge at the start of the line in the intent color and no other border. |
| `title` | `ReactNode` | – | Bold first line. The icon aligns with it instead of centering on the whole banner. |
| `bodyTone` | `'intent'`, `'neutral'` | `'intent'` | Color of the body under the `title`. `intent` (default) = the intent color, as the title. `neutral` = gray, while the title keeps the intent color: for a long body. Without a `title` the body is the only line and keeps the intent color. |
| `children` | `ReactNode` | **required** | The message, under the `title` when there is one. |
| `bodyAs` | `'p'`, `'div'` | `'p'` | Element around `children`. `p` (default) holds text and inline elements only. `div` holds anything: a paragraph of its own, a list, a live line with its button. It looks the same. |
| `action` | `ReactNode` | – | Slot at the end of the line: a Link or a Button. |
| `onDismiss` | `() => void` | – | Shows a close button that calls this. The host removes the banner. |
| `role` | `'alert'`, `'status'`, `'none'` | `'alert'` | How assistive technology announces the banner. `alert` (default) interrupts what is being read, for a problem the user has to deal with. `status` waits until the reader is idle, for a state the page reports (a backup done, a maintenance window). `none` announces nothing: for a notice read with what it sits in (a dialog), whose text may change, or a body that holds a live region of its own. |
| `labels` | `Partial<AlertBannerLabels>` | – | The texts it writes (the close button), over `LabelsProvider`'s `alertBanner` and the English defaults. |
| `className` | `string` | – | Classes added to the banner. |

Types: [`AlertBannerLabels`](#alertbannerlabels-type).

### AlertBannerLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `dismiss` | `string` | `'Dismiss alert'` | Name of the close button, shown with `onDismiss`. Default `Dismiss alert`. |

## AnnouncementBar

A message across the top of the app, that stays away once closed.

```tsx
import { useState } from 'react';
import { AnnouncementBar } from '@sckyzo/cosmos-react';

export function MaintenanceNotice() {
  const [open, setOpen] = useState(true);
  if (!open) return null;
  return (
    <AnnouncementBar
      intent="warning"
      message="Rack B is off on Sunday from 8 to 10."
      action={<a href="/maintenance">Details</a>}
      dismissible
      onDismiss={() => setOpen(false)}
    />
  );
}
```

[Feedback/Announcement Bar in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/feedback-announcement-bar--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `intent` | `'brand'`, `'info'`, `'success'`, `'warning'`, `'danger'` | `'info'` | The color of the bar and its icon. `brand` is a solid fill of the accent, the others a tint. |
| `icon` | `ElementType \| null` | – | Override the default icon for the intent. Pass `null` to hide. |
| `message` | `ReactNode` | **required** | The text of the bar. |
| `action` | `ReactNode` | – | Slot at the end of the line — a Link, Button, etc. |
| `dismissible` | `boolean` | `false` | Render a close button. |
| `onDismiss` | `() => void` | – | Called when the user clicks close. |
| `sticky` | `boolean` | `false` | Stick to the top of the viewport. |
| `labels` | `Partial<AnnouncementBarLabels>` | – | The texts it writes (the close button), over `LabelsProvider`'s `announcementBar` and the English defaults. |
| `className` | `string` | – | Classes added to the bar itself, inside the box that `sticky` pins. |

Types: [`AnnouncementBarLabels`](#announcementbarlabels-type).

### AnnouncementBarLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `dismiss` | `string` | `'Dismiss announcement'` | Name of the close button, shown with `dismissible`. Default `Dismiss announcement`. |

## CookieBanner

The consent to cookies, asked once: the answer is kept, and the banner stays away.

```tsx
import { useState } from 'react';
import { CookieBanner } from '@sckyzo/cosmos-react';

const KEY = 'cookie-consent';
const answered = () => typeof localStorage !== 'undefined' && localStorage.getItem(KEY) !== null;

export function Consent({ onSettings }: { onSettings?: () => void }) {
  const [open, setOpen] = useState(() => !answered());
  const answer = (value: 'all' | 'none') => {
    localStorage.setItem(KEY, value);
    setOpen(false);
  };
  return (
    <CookieBanner
      open={open}
      message="We use cookies to measure the audience of the site."
      onAccept={() => answer('all')}
      onDeny={() => answer('none')}
      onSettings={onSettings}
    />
  );
}
```

[Feedback/Cookie Banner in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/feedback-cookie-banner--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `open` | `boolean` | – | Whether the banner shows, when controlled. |
| `defaultOpen` | `boolean` | `true` | Whether the banner shows at first, when uncontrolled. It remembers no answer: pass `false` once the app has one. |
| `onOpenChange` | `(open: boolean) => void` | – | Called with `false` after Accept or Deny. Settings does not close the banner. |
| `position` | `'bottom'`, `'top'`, `'floating'` | `'bottom'` | `bottom` and `top` run along that edge of the window, `floating` is a card above the bottom one. |
| `title` | `string` | `labels.title`\* | Default `labels.title`, 'We use cookies'. Empty, the banner has no title. |
| `ariaLabel` | `string` | – | Accessible name of the dialog, for a banner with no `title` to name it. With a `title`, the dialog is named after it and this is unnecessary. |
| `message` | `ReactNode` | **required** | What the cookies are for, under the title. |
| `onSettings` | `() => void` | – | Render the Settings button. Hidden if no handler. |
| `onDeny` | `() => void` | – | Render the Deny All button. Hidden if no handler. |
| `onAccept` | `() => void` | **required** | Required Accept handler — primary action. |
| `showIcon` | `boolean` | `true` | Show the Cookie icon next to the title. Default `true`. |
| `labels` | `Partial<CookieBannerLabels>` | – | The texts it writes, over `LabelsProvider`'s `cookieBanner` and the English defaults. |
| `className` | `string` | – | Classes added to the root element. |

Types: [`CookieBannerLabels`](#cookiebannerlabels-type).

### CookieBannerLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | `'We use cookies'` | The title when the host gives none. Default `We use cookies`. |
| `settings` | `string` | `'Cookie settings'` | The settings button, shown with `onSettings`. Default `Cookie settings`. |
| `deny` | `string` | `'Deny all'` | The deny button, shown with `onDeny`. Default `Deny all`. |
| `accept` | `string` | `'Accept all'` | The accept button. Default `Accept all`. |

## EmptyState

Friendly empty-list placeholder.

Use when an API call returns no results. Always show a description
if there's an action the user can take to populate the list.
`inline` is one line of text, for a small card.
It is static: nothing announces it, since nothing changed under the user.

A page with nothing in it yet, and what to do about it.

```tsx
import { Server } from 'lucide-react';
import { Button, EmptyState } from '@sckyzo/cosmos-react';

export const NoHost = ({ onAdd }: { onAdd?: () => void }) => (
  <EmptyState
    icon={Server}
    title="No host yet"
    description="Add a first one to see its health here."
    action={<Button onClick={onAdd}>Add a host</Button>}
  />
);
```

[Feedback/Empty State in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/feedback-empty-state--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | `labels.title`\* | Title, domain-specific. Default `labels.title`, "No data". |
| `as` | `'h1'`, `'h2'`, `'h3'` | – | Makes the title a heading of that level, drawn the same: `h1` on a page that shows only this state. Without it the title is a paragraph. |
| `description` | `string` | – | Optional description: below the title, or after it on the same line when `inline`. |
| `inline` | `boolean` | `false` | The text alone, in the secondary color, at the start of the line: for a small card, where the icon tile weighs more than what it says. Only the `title` and the `description` are drawn: `as`, `children`, `action`, `intent`, `icon` and `compact` are ignored. Default `false`. |
| `children` | `ReactNode` | – | Under the description, before the `action`: a short list of steps, a hint. It is start-aligned and up to 28rem wide, whatever the centering of the rest. |
| `action` | `ReactNode` | – | Optional call-to-action (button, link) |
| `intent` | `'neutral'`, `'brand'`, `'info'`, `'success'`, `'warning'` | `'neutral'` | What the emptiness means, as the color of the icon tile: `brand` for a first run, `success` for "all caught up", `info` or `warning` for a source that is offline. The title stays neutral. Default `neutral`. |
| `icon` | `ElementType` | `Inbox` | Icon drawn in the tile, any component taking `className`. Default `Inbox`, whatever the intent. |
| `compact` | `boolean` | – | Tighter spacing, for a card or a table body. |
| `labels` | `Partial<EmptyStateLabels>` | – | The texts it writes, over `LabelsProvider`'s `emptyState` and the English defaults. |
| `className` | `string` | – | Classes added to the root element. |

Types: [`EmptyStateLabels`](#emptystatelabels-type).

### EmptyStateLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | `'No data'` | The title when the host gives none. Default `No data`. |

## ErrorState

Error placeholder with an optional retry button and an optional `action`.

Use when an API call fails or rendering fails inside a section.
Pair with `<EmptyState>` when the error is "no data found" rather
than a real failure. It is announced to assistive technology (`role="alert"`).

The three states of a block that loads: waiting, failed with a way to try again, and there.

```tsx
import { useCallback, useEffect, useState } from 'react';
import { ErrorState, LoadingState } from '@sckyzo/cosmos-react';

const fetchHosts = () =>
  fetch('/api/hosts').then((response) => response.json() as Promise<string[]>);

export function Hosts() {
  const [hosts, setHosts] = useState<string[] | 'failed'>();
  const load = useCallback(() => {
    fetchHosts().then(setHosts, () => setHosts('failed'));
  }, []);
  useEffect(load, [load]);

  if (hosts === undefined) return <LoadingState message="Loading the hosts" />;
  if (hosts === 'failed')
    return (
      <ErrorState
        message="The hosts could not be loaded"
        description="Check your connection."
        onRetry={() => {
          setHosts(undefined);
          load();
        }}
      />
    );
  return (
    <ul>
      {hosts.map((host) => (
        <li key={host}>{host}</li>
      ))}
    </ul>
  );
}
```

[Feedback/Error State in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/feedback-error-state--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | `labels.title`\* | What went wrong. Default `labels.title`, 'Something went wrong.' |
| `as` | `'h1'`, `'h2'`, `'h3'` | – | Makes the title a heading of that level, drawn the same: `h1` on a page that shows only this state. Without it the title is a paragraph. |
| `description` | `string` | – | Detail under the title: the cause, or what to do next. |
| `message` | `string` | – | Alias of `title`, kept for existing callers. `title` wins when both are set. |
| `onRetry` | `() => void` | – | Optional retry callback. If set, a retry button appears. |
| `action` | `ReactNode` | – | A way out that is not a retry ("Back to tickets" on a record that does not exist), next to the retry button, which comes first. Alone when there is no `onRetry`. |
| `compact` | `boolean` | – | Tighter spacing, for a card or a table body. |
| `labels` | `Partial<ErrorStateLabels>` | – | The texts it writes (the retry button…), over `LabelsProvider`'s `errorState` and English. |
| `className` | `string` | – | Classes added to the root element. |

Types: [`ErrorStateLabels`](#errorstatelabels-type).

### ErrorStateLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | `'Something went wrong.'` | The title when the host gives none. Default `Something went wrong.` |
| `retry` | `string` | `'Try again'` | The retry button, shown with `onRetry`. Default `Try again`. |

## LoadingState

Spinning loader with a message.

Use inside a SectionCard or any container while data is being fetched.
Fills available height with vertical centering. It is a live region
(`role="status"`) named by its title.

```tsx
import { LoadingState } from '@sckyzo/cosmos-react';
```

Used in the example of [`ErrorState`](#errorstate).

[Feedback/Loading State in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/feedback-loading-state--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | `labels.title`\* | Line shown next to the spinner. Default `labels.title`, 'Loading…' |
| `description` | `string` | – | Detail under the title. |
| `message` | `string` | – | Alias of `title`, kept for existing callers. `title` wins when both are set. |
| `compact` | `boolean` | – | Tighter spacing, for a card or a table body. |
| `labels` | `Partial<LoadingStateLabels>` | – | The texts it writes, over `LabelsProvider`'s `loadingState` and the English defaults. |
| `className` | `string` | – | Classes added to the root element. |

Types: [`LoadingStateLabels`](#loadingstatelabels-type).

### LoadingStateLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | `'Loading…'` | The line next to the spinner when the host gives none. Default `Loading…` |

## NotificationCard

A message in the corner of the screen. `useToast` shows, stacks and removes them for you: draw one yourself only to place it elsewhere.

```tsx
import { useState } from 'react';
import { NotificationCard } from '@sckyzo/cosmos-react';

export function UploadDone() {
  const [open, setOpen] = useState(true);
  if (!open) return null;
  return (
    <NotificationCard
      intent="success"
      title="Report sent"
      description="Ana and Ben will get it by email."
      onDismiss={() => setOpen(false)}
    />
  );
}
```

[Feedback/Notification Card in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/feedback-notification-card--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `ReactNode` | **required** | Primary text. |
| `description` | `ReactNode` | – | Secondary text under the title. |
| `intent` | `'info'`, `'success'`, `'warning'`, `'danger'` | `'success'` | Visual intent for the leading icon. Default `success`. |
| `icon` | `LucideIcon` | – | Override the icon entirely (replaces the intent-derived one). |
| `onDismiss` | `() => void` | – | When provided, renders an X button that calls this on click. |
| `labels` | `Partial<NotificationCardLabels>` | – | The texts it writes (the close button), over `LabelsProvider`'s `notificationCard` and the English defaults. |
| `className` | `string` | – | Classes added to the root element. |

Types: [`NotificationCardLabels`](#notificationcardlabels-type).

### NotificationCard.Simple

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `ReactNode` | **required** | Primary text. |
| `description` | `ReactNode` | – | Secondary text under the title. |
| `intent` | `'info'`, `'success'`, `'warning'`, `'danger'` | `'success'` | Visual intent for the leading icon. Default `success`. |
| `icon` | `LucideIcon` | – | Override the icon entirely (replaces the intent-derived one). |
| `onDismiss` | `() => void` | – | When provided, renders an X button that calls this on click. |
| `labels` | `Partial<NotificationCardLabels>` | – | The texts it writes (the close button), over `LabelsProvider`'s `notificationCard` and the English defaults. |
| `className` | `string` | – | Classes added to the root element. |

### NotificationCard.Condensed

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `ReactNode` | **required** | Primary text, at the start of the line. |
| `actionLabel` | `ReactNode` | – | Inline action label (e.g., "Undo") — rendered as a link-styled button. |
| `onAction` | `() => void` | – | Called when the action is clicked. Required when `actionLabel` is set. |
| `onDismiss` | `() => void` | – | When provided, renders a trailing X button. |
| `labels` | `Partial<NotificationCardLabels>` | – | The texts it writes (the close button), over `LabelsProvider`'s `notificationCard` and the English defaults. |
| `className` | `string` | – | Classes added to the root element. |

### NotificationCardLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `dismiss` | `string` | `'Dismiss notification'` | Name of the close button, shown with `onDismiss`. Default `Dismiss notification`. |

## ProgressBar

How far something has come: one `value` out of `max`, several `segments` that share the track, or
a run of equal `steps`.

How far something is: a share, a whole split in parts, or a wait of unknown length.

```tsx
import { ProgressBar, ProgressRing } from '@sckyzo/cosmos-react';

export const DiskUsage = () => (
  <div className="space-y-6">
    <ProgressBar aria-label="Upload" value={64} label="outside" />
    <ProgressBar
      aria-label="Disk"
      max={100}
      segments={[
        { label: 'Data', value: 52, intent: 'brand' },
        { label: 'Logs', value: 18, intent: 'warning' },
      ]}
      free={{ label: 'Free' }}
      legend
    />
    <ProgressBar aria-label="Connecting" indeterminate />
    <ProgressRing aria-label="Memory" value={72} intent="warning">
      72%
    </ProgressRing>
  </div>
);
```

[Feedback/Progress Bar in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/feedback-progress-bar--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `size` | `'xs'`, `'sm'`, `'md'`, `'lg'` | `'md'` | Height of the bar: `xs` 4px, `sm` 8px, `md` 12px, `lg` 20px. |
| `labelContent` | `ReactNode` | – | Replace the auto-computed label (the %, or the count of `steps`) with custom content. |
| `aria-label` | `string` | – | Accessible name of the bar: what is progressing ("Storage used"). The bar has no text of its own, so without this or `aria-labelledby` a screen reader announces a bare percentage. The `label` text does not name it. |
| `aria-labelledby` | `string` | – | Id of the element that names the bar, when a visible label already says it. |
| `className` | `string` | – | Classes added to the root element. |

These sets of props exclude each other.

Without `segments` or `steps`:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `max` | `number` | `100` | What a full bar stands for. |
| `value` | `number` | `0` | How far it got, from 0 to `max`; beyond, it is held there. Not read with `indeterminate`. |
| `intent` | `'neutral'`, `'brand'`, `'info'`, `'success'`, `'warning'`, `'danger'` | `'brand'` | Color of the fill. `brand` (default) is the accent; `info`, `success`, `warning` and `danger` carry a meaning; `neutral` is gray, for a gauge with none (space used, a quota). |
| `label` | `'none'`, `'inside'`, `'outside'` | `'none'` | Where to render the % label. `inside` requires `lg` size. Default `none`. |
| `striped` | `boolean` | `false` | Animated diagonal stripes pattern over the filled bar. |
| `indeterminate` | `boolean` | `false` | Loop a small bar across the container when total progress is unknown. |

With `segments`:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `max` | `number` | `100` | What a full bar stands for. |
| `segments` | `ProgressBarSegment[]` | **required** | The parts, laid out in order. Their sum is held to `max`: what goes over is cut off, and the host shows the overflow itself ("112%"). |
| `minSegmentWidth` | `number` | `0` | The least width of a part that is not zero, in pixels: one node down out of 9,856 is less than a pixel and vanishes, `minSegmentWidth={4}` keeps it in sight. The room comes from the other parts, so the bar stays full and is no longer in exact proportion. When the track has no room for that many, the parts share it equally. Default `0`: in proportion. |
| `label` | `'none'`, `'outside'` | `'none'` | Where to render the total %. Default `none`. |
| `legend` | `boolean` | `false` | A row of swatch, label and value under the bar, with what is left on the track. Default `false`. |
| `free` | `{ label?: string; valueLabel?: string; }` | – | The entry of the legend and of the accessible text for what is left on the track. `label` defaults to `labels.free`, 'Free'. |
| `labels` | `Partial<ProgressBarLabels>` | – | The texts it writes, over `LabelsProvider`'s `progressBar` and the English defaults. |

With `steps`:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `steps` | `number` | **required** | How many steps the run has: the bar draws as many equal parts, 2px apart. For a run short enough to count, a dozen at most; past that, use `value` and `max`. |
| `value` | `number` | `0` | How many steps are done: the first ones are filled. Held between 0 and `steps`. Default `0`. |
| `intent` | `'neutral'`, `'brand'`, `'info'`, `'success'`, `'warning'`, `'danger'` | `'brand'` | Color of the steps done. Default `brand`. |
| `label` | `'none'`, `'outside'` | `'none'` | Where to write the count, "2 of 6". Default `none`. |
| `labels` | `Partial<ProgressBarLabels>` | – | The texts it writes, over `LabelsProvider`'s `progressBar` and the English defaults. |

Types: [`ProgressBarSegment`](#progressbarsegment-type), [`ProgressBarLabels`](#progressbarlabels-type).

### ProgressBarSegment (type)

One part of a segmented bar.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `number` | **required** | Its share of the track, in the unit of `max`. |
| `intent` | `'neutral'`, `'brand'`, `'info'`, `'success'`, `'warning'`, `'danger'` | `'brand'` | Colour of the part. The host picks it, so the meaning stays explicit. Default `brand`. |
| `color` | `string` | – | A CSS color for a part that is no status, in place of `intent`: the color of its series in a chart, as `seriesColor(index)` of `@sckyzo/cosmos-charts` gives it. Its legend mark takes it too. Keep it 3:1 or more against the track. |
| `label` | `string` | **required** | What the part is ("Documents"): the legend and the accessible text. |
| `valueLabel` | `string` | – | The value as the legend and the accessible text say it ("40 GB"). Default: the number. |

### ProgressBarLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `free` | `string` | `'Free'` | What is left on the track of a segmented bar, when `free.label` is not given. Default `Free`. |
| `steps` | `(done: number, total: number) => string` | `2 of 6` | The value of a bar of `steps`, read and written beside it. Default `2 of 6`. |

## ProgressRing

```tsx
import { ProgressRing } from '@sckyzo/cosmos-react';
```

Used in the example of [`ProgressBar`](#progressbar).

[Feedback/Progress Ring in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/feedback-progress-ring--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `number` | `0` | How far it got, from 0 to `max`; beyond, it is held there. Not read with `indeterminate`. |
| `max` | `number` | `100` | What a full ring stands for. |
| `size` | `ProgressRingSize \| number` | `'md'` | `sm` 32px, `md` 56px, `lg` 96px, or a side in pixels. Default `md`. |
| `thickness` | `number` | – | Stroke width in pixels. Default: about a tenth of the size. |
| `intent` | `'neutral'`, `'brand'`, `'info'`, `'success'`, `'warning'`, `'danger'` | `'brand'` | Color of the arc, as `ProgressBar`'s. The one that spins with `indeterminate` is always gray. |
| `children` | `ReactNode` | – | The centre: a value, an icon, a label. It sits inside the progressbar, so a screen reader reads the ring's name and value and not this text a second time; say what matters in `aria-label`. |
| `indeterminate` | `boolean` | `false` | A quarter arc that spins (not under reduced motion) when total progress is unknown. |
| `aria-label` | `string` | – | Accessible name of the ring: what is progressing ("Course progress"). Without this or `aria-labelledby` a screen reader announces a bare percentage. |
| `aria-labelledby` | `string` | – | Id of the element that names the ring, when a visible label already says it. |
| `className` | `string` | – | Classes added to the root element. |

Types: [`ProgressRingSize`](#progressringsize-type).

### ProgressRingSize (type)

```ts
type ProgressRingSize = 'sm' | 'md' | 'lg';
```

## Rating

Stars to pick, and the average of everyone beside it.

```tsx
import { useState } from 'react';
import { Rating } from '@sckyzo/cosmos-react';

export function Review() {
  const [stars, setStars] = useState(0);
  return (
    <div className="flex flex-col items-start gap-2">
      <Rating label="Your rating" value={stars} onChange={setStars} />
      <Rating label="Average" value={4.5} allowHalf readOnly showValue count="128 ratings" />
    </div>
  );
}
```

[Feedback/Rating in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/feedback-rating--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `number` | – | Rating, when controlled. `0` is "no rating", a value like any other. |
| `defaultValue` | `number` | `0` | Initial rating, when uncontrolled. Default `0`. |
| `onChange` | `(value: number) => void` | – | Called with the rating the user picked (a multiple of 1, or of 0.5 with `allowHalf`). |
| `max` | `number` | `5` | Number of stars. Default `5`. |
| `allowHalf` | `boolean` | `false` | Allow half stars: the pickable values move by 0.5, and a displayed value is rounded to the nearest half. Without it a displayed value is rounded to the nearest whole star. |
| `readOnly` | `boolean` | `false` | Only display the rating (`role="img"`), no way to pick one. Default `false`. |
| `size` | `'sm'`, `'md'`, `'lg'` | `'md'` | Star size. Default `md`. |
| `label` | `string` | – | Accessible name. Interactive: the name of the radio group (default `labels.group`, "Rating"). Read-only: the subject, read before the value ("Product: 4.5 out of 5"); without it, "Rated 4.5 out of 5". |
| `labels` | `Partial<RatingLabels>` | – | The texts it writes, over `LabelsProvider`'s `rating` and the English defaults. |
| `count` | `ReactNode` | – | Text after the stars, e.g. "(128 reviews)". |
| `showValue` | `boolean` | `false` | Show the number ("4.5") next to the stars. |
| `disabled` | `boolean` | `false` | Interactive only: the stars can't be picked. |
| `className` | `string` | – | Classes added to the root element. |
| `ref` | `Ref<HTMLSpanElement>` | – | Ref to the outer element. |

Types: [`RatingLabels`](#ratinglabels-type).

### RatingLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `group` | `string` | `'Rating'` | Name of the group of stars when the host gives no `label`. Default `Rating`. |
| `rated` | `(value: number, max: number) => string` | `Rated 4.5 out of 5` | Name of a read-only rating with no `label`. Default `Rated 4.5 out of 5`. |
| `ratedSubject` | `(subject: string, value: number, max: number) => string` | `Product: 4.5 out of 5` | Name of a read-only rating, from its `label`. Default `Product: 4.5 out of 5`. |
| `star` | `(value: number) => string` | `1 star` | Name of the star (or half star) that picks `value`. Default `1 star`, `3.5 stars`. |

## Sk

Primitive skeleton block (animated pulsing rectangle). Compose with
the Skeleton presets (SkeletonText / SkeletonTable / SkeletonList /
SkeletonAvatarText) or use directly for custom placeholders.

A skeleton says nothing to a screen reader. Put `aria-busy="true"` on the
region that is loading, and drop it (with the skeleton) once the content
arrives; a short `role="status"` message ("Loading messages…") announces
the wait.

A skeleton in the shape of what is coming. The region is `aria-busy` while it loads, and a hidden text says so: a skeleton alone says nothing to a screen reader.

```tsx
import { Card, Sk, SkeletonText } from '@sckyzo/cosmos-react';

export const ArticleLoading = () => (
  <Card aria-busy="true">
    <Card.Body className="space-y-4">
      <span role="status" className="sr-only">
        Loading the article…
      </span>
      <Sk h="h-40" w="w-full" />
      <Sk h="h-6" w="w-2/3" />
      <SkeletonText lines={4} />
    </Card.Body>
  </Card>
);
```

[Feedback/Skeleton in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/feedback-skeleton--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `h` | `string` | `'h-4'` | Tailwind height class — default `h-4`. |
| `w` | `string` | `'w-full'` | Tailwind width class — default `w-full`. |
| `round` | `string` | `'rounded-sm'` | Tailwind border-radius class — default `rounded-sm`. |
| `as` | `'div'`, `'span'` | `'div'` | Element to render — default `div`; `span` where only phrasing content is allowed (inside a button). |
| `className` | `string` | – | Classes added to the root element. |

## SkeletonAvatarText

A round avatar with a few lines of text: a comment, a profile row.

```tsx
import { SkeletonAvatarText } from '@sckyzo/cosmos-react';
```

Used in the example of [`SkeletonList`](#skeletonlist).

[Feedback/Skeleton in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/feedback-skeleton--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `lines` | `number` | `2` | Lines of text beside the avatar: a title, then shorter ones. Default 2. |
| `className` | `string` | – | Classes added to the root element. |

## SkeletonList

The skeletons ready made: a list, a table, and a person with two lines of text.

```tsx
import { SkeletonAvatarText, SkeletonList, SkeletonTable } from '@sckyzo/cosmos-react';

export const PageLoading = () => (
  <div aria-busy="true" className="space-y-6">
    <span role="status" className="sr-only">
      Loading…
    </span>
    <SkeletonAvatarText lines={2} />
    <SkeletonList rows={3} showAction />
    <SkeletonTable rows={5} cols={4} />
  </div>
);
```

[Feedback/Skeleton in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/feedback-skeleton--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `rows` | `number` | `4` | How many rows. |
| `showAction` | `boolean` | `true` | Draws the place of a button at the end of each row. |
| `className` | `string` | – | Classes added to the root element. |

## SkeletonTable

```tsx
import { SkeletonTable } from '@sckyzo/cosmos-react';
```

Used in the example of [`SkeletonList`](#skeletonlist).

[Feedback/Skeleton in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/feedback-skeleton--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `rows` | `number` | `4` | How many rows under the header. |
| `cols` | `number` | `4` | How many columns. |
| `className` | `string` | – | Classes added to the root element. |

## SkeletonText

```tsx
import { SkeletonText } from '@sckyzo/cosmos-react';
```

Used in the example of [`Sk`](#sk).

[Feedback/Skeleton in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/feedback-skeleton--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `lines` | `number` | `4` | How many lines, the first one thicker than the others, as a title. |
| `className` | `string` | – | Classes added to the root element. |

## Toaster

Messages that come and go in a corner. Put one `Toaster` in the app, and call `toast` anywhere: it is a plain function, no hook and no provider.

```tsx
import { Button, Toaster, toast } from '@sckyzo/cosmos-react';

export function App({ save = async () => {} }: { save?: () => Promise<void> }) {
  const submit = () =>
    save().then(
      () => toast.success('Settings saved'),
      () => toast.error('The settings could not be saved', { description: 'Try again.' })
    );
  return (
    <>
      <Button onClick={submit}>Save</Button>
      <Toaster />
    </>
  );
}
```

[Feedback/Toast in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/feedback-toast--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `labels` | `Partial<ToasterLabels>` | – | The texts it hands to sonner, over `LabelsProvider`'s `toaster` and the English defaults. |

Also takes the other props of `Toaster` from `sonner`.

Types: [`ToasterLabels`](#toasterlabels-type).

### ToasterLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `close` | `string` | `'Close toast'` | Name of the close button of a toast. Default `Close toast`. |
| `region` | `string` | `'Notifications'` | Name of the region that holds the toasts, before the hotkey. Default `Notifications`. |

## Tooltip

Shows `content` next to its trigger on hover and on keyboard
focus; Escape hides it. When the trigger is an element (a button, a link),
it gets `aria-describedby` pointing at the tooltip.

A few words on a control, on hover and on keyboard focus. The trigger is a button or a link, and an icon button keeps its own name in `aria-label`.

```tsx
import { RefreshCw, Save } from 'lucide-react';
import { Button, Tooltip } from '@sckyzo/cosmos-react';

export const Toolbar = ({ reload, save }: { reload?: () => void; save?: () => void }) => (
  <div className="flex gap-2">
    <Tooltip content="Reads the hosts again" position="bottom">
      <Button
        variant="secondary"
        shape="square"
        icon={RefreshCw}
        aria-label="Refresh"
        onClick={reload}
      />
    </Tooltip>
    <Tooltip content="Save the plan" shortcut={['Ctrl', 'S']} delay={300}>
      <Button icon={Save} onClick={save}>
        Save
      </Button>
    </Tooltip>
  </div>
);
```

[Feedback/Tooltip in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/feedback-tooltip--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `content` | `ReactNode` | **required** | What the tooltip says. Text, or inline elements: a tooltip takes no focus, so a link or a button in it is out of reach (use a `Popover`). |
| `children` | `ReactNode` | **required** | The trigger. Give it one focusable element, a button or a link, so that the keyboard shows the tooltip too. |
| `position` | `'top'`, `'bottom'`, `'start'`, `'end'` | `'top'` | The side of the trigger it opens on; it goes to the other side when there is no room. `start` and `end` follow the reading direction. Default `top`. |
| `variant` | `'dark'`, `'white'` | `'dark'` | Surface: `dark` (default) or `white`. Ignored while `intent` is set. |
| `intent` | `'brand'`, `'success'`, `'warning'`, `'danger'` | – | Colors the tooltip by meaning, over `variant`. Unset (default) keeps the plain surface. |
| `maxWidth` | `string` | `'max-w-xs'` | Tailwind max-width class — default `max-w-xs` (320px) |
| `shortcut` | `string[]` | – | Keys shown after the content, e.g. `['⌘', 'S']`. |
| `title` | `ReactNode` | – | Bold first line; `content` then reads as its explanation. |
| `block` | `boolean` | `false` | Lay the trigger's wrapper out as a block spanning its container, for a row that fills its width (a collapsed sidebar item), instead of hugging the trigger inline. Default `false`. |
| `arrow` | `boolean` | `true` | Draw the small arrow pointing at the trigger. Default `true`. |
| `delay` | `number` | `0` | Milliseconds to wait before showing on hover or focus. Default `0`. |
| `open` | `boolean` | – | Shown state, when controlled. Hover, focus and Escape then only report through `onOpenChange`. |
| `defaultOpen` | `boolean` | `false` | Initial shown state, when uncontrolled. Default `false`. |
| `onOpenChange` | `(open: boolean) => void` | – | Called with the shown state to move to. |
| `describeTrigger` | `boolean` | `true` | Link the tooltip to its trigger as its description (`aria-describedby`). Default `true`. `false` for a tooltip that only repeats the trigger's name, as an icon button's does: linked, the name would be read twice. Nothing points at it then, so it is in the page only from its opening to the end of its fade; a linked one stays while closed, hidden. |

## TooltipHelp

A question mark that explains a word, and a tooltip on a control of yours. Both open on hover and on keyboard focus.

```tsx
import { Button, Tooltip, TooltipHelp } from '@sckyzo/cosmos-react';

export const LoadTitle = () => (
  <div className="flex items-center gap-2">
    <h2>Load</h2>
    <TooltipHelp text="The mean of the last five minutes." />
    <Tooltip content="Compares with last week">
      <Button variant="secondary">Compare</Button>
    </Tooltip>
  </div>
);
```

[Feedback/Tooltip in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/feedback-tooltip--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `text` | `string` | **required** | What the tooltip says. |
| `position` | `'top'`, `'bottom'`, `'start'`, `'end'` | `'top'` | Side of the button the tooltip opens on, as `Tooltip`'s. |
| `variant` | `'dark'`, `'white'` | `'dark'` | Surface of the tooltip, as `Tooltip`'s. Ignored while `intent` is set. |
| `intent` | `'brand'`, `'success'`, `'warning'`, `'danger'` | – | Colors the tooltip by meaning, over `variant`. The plain surface when omitted. |
| `icon` | `'help'`, `'info'` | `'help'` | `help` (default): a question mark, named `labels.label`. `info`: an "i", named `labels.info`. |
| `labels` | `Partial<TooltipHelpLabels>` | – | The texts it writes (the button's name), over `LabelsProvider`'s `tooltipHelp` and the English defaults. |

Types: [`TooltipHelpLabels`](#tooltiphelplabels-type).

### TooltipHelpLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `'Help'` | Name of the help button. Default `Help`. |
| `info` | `string` | `'More information'` | Name of the button when `icon="info"`. Default `More information`. |
