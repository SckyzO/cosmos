# Navigation

Storybook group: Navigation. For the links of the components and your router, see [Links and your router](../guides/refs-and-routing.md#links-and-your-router).

## Pagination

Storybook: [Pagination](https://sckyzo.github.io/cosmos/?path=/docs/navigation-pagination--docs). Props: [Pagination](../api/navigation.md#pagination).

Pages count from 1. `totalPages` is yours to compute; `pageSize` and `total` only feed the text of
`showInfo` ("Showing 26 to 50 of 340").

```tsx
import { useState } from 'react';
import { Pagination } from '@sckyzo/cosmos-react';

export function HostsPager({ total }: { total: number }) {
  const [page, setPage] = useState(1);
  const pageSize = 25;
  return (
    <Pagination
      page={page}
      onPageChange={setPage}
      totalPages={Math.ceil(total / pageSize)}
      pageSize={pageSize}
      total={total}
      showInfo
    />
  );
}
```

`DataTable` has a pager of its own.

## Breadcrumb

Storybook: [Breadcrumb](https://sckyzo.github.io/cosmos/?path=/docs/navigation-breadcrumb--docs). Props: [Breadcrumb](../api/navigation.md#breadcrumb).

```tsx
import { Breadcrumb } from '@sckyzo/cosmos-react';

<Breadcrumb
  items={[
    { label: 'Hosts', href: '/hosts' },
    { label: 'Rack B12', href: '/hosts/b12' },
    { label: 'web-01' },
  ]}
/>;
```

The last item is the current page, drawn as text even with an `href`.

## Record pager

Storybook: [Record Pager](https://sckyzo.github.io/cosmos/?path=/docs/navigation-record-pager--docs).

`RecordPager` moves through the records of a list from a detail page: "12 of 340", Previous, Next
and an optional "Back to list". `Pagination` stays for pages of a list; the order and filters of the
list are the host's to keep (URL or state).

```tsx
import { RecordPager } from '@sckyzo/cosmos-react';

<RecordPager
  position={12}
  total={340}
  noun="order"
  previousHref="/orders/20430"
  nextHref="/orders/20432"
  backHref="/orders"
  hotkeys={{ previous: '[', next: ']' }}
/>;
```

- Links when `previousHref` / `nextHref` are given (through `LinkProvider`), buttons with
  `onPrevious` / `onNext` otherwise. A side with nowhere to go, or at the first or last record, is a
  disabled button, never a link.
- `noun` builds the labels ("Previous order"); `labels` (`previous` and `next`, functions of the
  noun, `back`, `count`, `landmark`, `noun`) replaces any of them, for another language. `count` receives the position and the total as nodes,
  already set apart in medium weight as in "12 of 340", so a translation keeps them that way:
  `count: (position, total) => <>{position} sur {total}</>`.
- `variant="compact"` draws icon buttons (still named) and the count, for a `PageHeader`'s `actions`.
- Below `sm`, the default variant shows the icons only too, so a long label never wraps; the label
  stays the button's name.
- Shortcuts are off unless `hotkeys` is given. They listen on the document, do nothing while a
  field is being typed in, and click the control, so a link goes through your router. List them
  yourself in a `HelpOverlay`.

## Stepper

Storybook: [Stepper](https://sckyzo.github.io/cosmos/?path=/docs/navigation-stepper--docs).

In the default `indicators` variant, a connector is a gray line with an accent fill that grows
along it when the step before it completes: from the start of the line in a horizontal stepper (so
from the right in right to left), downward in a vertical one, over `--cosmos-motion-slow` (300ms).
The check then comes in over the number or the icon, in 120ms, once the line has filled. Going back
empties the line the same way and brings the number back at once. Nothing plays on the first
render: a stepper that starts at step 3 is drawn as it is. The number of a completed step is
hidden from assistive technology, as the step never exposed it. `bars` and `panels` have no
connector and change at once. Under the reduced motion setting everything does.

## Step mark

Storybook: [Step Mark](https://sckyzo.github.io/cosmos/?path=/docs/navigation-step-mark--docs).

`StepMark` is the mark of one step, for a list of your own: a 24px circle with the step's number (or
an icon) as its child. `status` is `pending` (default), `active` (the next step, filled with the
accent), `running` (a spinner), `done` (a green tick) or `failed` (red). `Stepper` draws steps done
in order; the mark is for steps done in any order. It is hidden from assistive technology, so say
the state in the text beside it, as [`Checklist`](lists.md#checklist) does.

```tsx
import { StepMark } from '@sckyzo/cosmos-react';

<StepMark status="active">2</StepMark>;
```

## Sticky scroll nav

Storybook: [Sticky Scroll Nav](https://sckyzo.github.io/cosmos/?path=/docs/navigation-sticky-scroll-nav--docs).

On a long page, `StickyScrollNav` pins a row of buttons at the top, one per section
(`sections={[{ id, label }]}`), as on a settings page. A button scrolls to the element with its `id`
and lands it just under the row, so the heading stays visible. The button of the section being
read carries `aria-current="location"` and the accent tint, and follows the scroll: the tint is one
element that slides from button to button (200ms, easing in and out, as the underline of `Tabs`),
placed with no transition the first time and after a resize. `topOffset`
keeps the row below a fixed header, and `onNavigate` replaces the scroll with your own. Below
`sm` the row becomes a native select named by `labels.jump` that shows the section being read and
goes to the one picked.

The nav is a landmark named by `labels.landmark` ("On this page"), since a page with a sidebar has
two. After a click on a button the focus moves to the section, without scrolling a second time, so
the next Tab starts inside it and not back in the nav. The jump select scrolls and keeps the focus,
as its arrow keys change the value and moving the focus on a change would take the control from
under the reader (WCAG 3.2.2). A section with no `tabindex` takes `tabIndex={-1}`, as the
target of a skip link does. This is a change for the row too: before, the focus stayed on the
button. With `onNavigate` the scroll and the focus are yours.

`orientation="vertical"` is a list down the side of the page instead of a row: one full-width item
per line, the label wrapping, the same marker and `aria-current="location"`. It draws the list and
nothing around it: put it in a two-column grid of your own, beside the sections, and it sticks at
`topOffset` in its column. A jump lands the section on the top of the nav, and the section being
read is the last one whose top has reached it. Below `lg` the list is the jump select.
The list never grows past the screen: its height is capped at the viewport minus `topOffset`, and it
scrolls inside the nav when there are more sections than fit. Under the reduced motion setting
(`data-motion="reduced"` or the device's) a jump scrolls at once instead of smoothly. Below `lg`, the select is a bar above
the sections, and a section lands under it.

```tsx
import { StickyScrollNav } from '@sckyzo/cosmos-react';

<div className="grid gap-6 lg:grid-cols-[14rem_1fr]">
  <StickyScrollNav orientation="vertical" sections={sections} topOffset={16} />
  <div>{/* the sections, each with its id */}</div>
</div>;
```

```tsx
import { StickyScrollNav } from '@sckyzo/cosmos-react';

<StickyScrollNav
  topOffset={8}
  sections={[
    { id: 'profile', label: 'Profile' },
    { id: 'security', label: 'Security' },
  ]}
/>
<section id="profile">…</section>
<section id="security">…</section>
```

## Tabs

Storybook: [Tabs](https://sckyzo.github.io/cosmos/?path=/docs/navigation-tabs--docs).

In `Tabs` the underline of the `underline` variant, and the fill of `pills` and `raised`, are one
element that slides from the active tab to the next in 200ms, easing in and out, along the line
(from the end in right to left, as the tabs are). It is measured again when a tab changes size, with
the text size or a web font, and it is placed with no transition the first time. Until it is
measured (a server render) the active tab draws its own line or fill. `folder` has no marker: its
active tab is joined to the panel. Under the reduced motion setting the marker jumps.

`Tabs` are for panels of one page. When each tab is a page of its own (a route), give every
`Tabs.Trigger` an `href`: the triggers are drawn as links through the app's `LinkProvider`, and the
list is a `nav` of links named by `Tabs.List`'s `aria-label` (`labels.navigation`, "Sections", by
default) instead of a `tablist`. Pass the current page, read from the router, as the `Tabs`'
`value`: its link takes `aria-current="page"` and the marker. There are no `Tabs.Panel`s, the page
is the panel. The Tab key moves through the links, as through any links, and the arrow keys are the
page's. The row keeps what the tabs do on a narrow screen: it scrolls sideways inside itself, and
the current link scrolls into view. When the page changes while the focus was on the row, or was
lost because the router drew the links again, the focus goes to the new current link. Put the
triggers in the list directly, in a fragment or from a `map`: the list reads their `href` to know
it holds links.

```tsx
import { Tabs } from '@sckyzo/cosmos-react';

<Tabs value={section}>
  <Tabs.List aria-label="Host sections">
    {SECTIONS.map((s) => (
      <Tabs.Trigger key={s.id} value={s.id} href={`/hosts/${host}/${s.id}`} badge={s.count}>
        {s.label}
      </Tabs.Trigger>
    ))}
  </Tabs.List>
</Tabs>;
```

An app that shows its list only when there is more than one tab can keep its `Tabs.Panel`: while no
tab of its value is in the page, the panel is a plain box, with no role, no name and no Tab stop.
What it holds stays mounted, and keeps what was typed in it, as the tabs come and go.

## Vertical navigation

Storybook: [Vertical Navigation](https://sckyzo.github.io/cosmos/?path=/docs/navigation-vertical-navigation--docs).

In `VerticalNavigation` the background of the active item (`active`, which sets
`aria-current="page"`) is one element that slides to the item you pick in 200ms, easing in and out,
across the items of its sections too. It is placed with no transition the first time and after a
resize, follows the reading direction, and until it is measured (a server render) the item draws
its own background. Under the reduced motion setting it jumps.
