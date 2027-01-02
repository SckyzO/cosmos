# Navigation

Storybook group: Navigation. For the links of the components and your router, see [Links and your router](../guides/refs-and-routing.md#links-and-your-router).

## Pagination

Storybook: [Pagination](https://sckyzo.github.io/cosmos/?path=/docs/navigation-pagination--docs). Props: [Pagination](../api/navigation.md#pagination).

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

## Record pager

Storybook: [Record Pager](https://sckyzo.github.io/cosmos/?path=/docs/navigation-record-pager--docs).

`RecordPager` moves through the records of a list from a detail page; `Pagination` stays for pages
of a list. The order and filters of the list are the host's to keep (URL or state). Props:
[`RecordPager`](../api/navigation.md#recordpager).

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

- A side with nowhere to go, or at the first or last record, is a disabled button, never a link.
- Below `sm`, the default variant shows the icons only too, so a long label never wraps; the label
  stays the button's name.
- A shortcut of `hotkeys` clicks the control, so a link goes through your router.

## Stepper

Storybook: [Stepper](https://sckyzo.github.io/cosmos/?path=/docs/navigation-stepper--docs).

In the default `indicators` variant, a connector is a gray line with an accent fill that grows
along it when the step before it completes: from the start of the line in a horizontal stepper (so
from the right in right to left), downward in a vertical one, over `--cosmos-motion-slow` (300ms).
The check then comes in over the number or the icon, in 120ms, once the line has filled. Going back
empties the line the same way and brings the number back at once. Nothing plays on the first
render: a stepper that starts at step 3 is drawn as it is. The number of a completed step is
hidden from assistive technology, as the step never exposed it. `bars` and `panels` have no
connector and change at once. Under the reduced motion setting everything does. Props:
[`Stepper`](../api/navigation.md#stepper).

## Step mark

Storybook: [Step Mark](https://sckyzo.github.io/cosmos/?path=/docs/navigation-step-mark--docs).

`StepMark` is the mark of one step, for a list of your own. `Stepper` draws steps done in order; the
mark is for steps done in any order, as in [`Checklist`](lists.md#checklist). Props:
[`StepMark`](../api/navigation.md#stepmark).

```tsx
import { StepMark } from '@sckyzo/cosmos-react';

<StepMark status="active">2</StepMark>;
```

## Sticky scroll nav

Storybook: [Sticky Scroll Nav](https://sckyzo.github.io/cosmos/?path=/docs/navigation-sticky-scroll-nav--docs).

`StickyScrollNav` pins the sections of a long page, such as a settings page, in a row or, with
`orientation="vertical"`, a list. Props: [`StickyScrollNav`](../api/navigation.md#stickyscrollnav).

The accent tint of the section being read is one element that slides from button to button (200ms,
easing in and out, as the underline of `Tabs`), placed with no transition the first time and after a
resize. The landmark has a name since a page with a sidebar has two. The focus moves to the section
without scrolling a second time, so the next Tab does not go back to the nav. The jump select keeps
the focus because its arrow keys change the value, and moving the focus on a change would take the
control from under the reader (WCAG 3.2.2). A section with no `tabindex` takes `tabIndex={-1}`, as
the target of a skip link does. This is a change for the row too: before, the focus stayed on the
button.

The vertical list has the same marker and `aria-current="location"`, and sticks at `topOffset` in
its column. The section being read is the last one whose top has reached the top of the nav. The
list never grows past the screen: its height is capped at the viewport minus `topOffset`, and it
scrolls inside the nav when there are more sections than fit. Below `lg`, the select is a bar above
the sections, and a section lands under it. Under the reduced motion setting
(`data-motion="reduced"` or the device's) a jump scrolls at once instead of smoothly.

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
active tab is joined to the panel. Under the reduced motion setting the marker jumps. Props:
[`Tabs`](../api/navigation.md#tabs).

`Tabs` are for panels of one page. When each tab is a page of its own (a route), give every
`Tabs.Trigger` an `href`: the list is then a `nav`, not a `tablist`, and the arrow keys are the
page's. On a narrow screen the row scrolls
sideways inside itself, and the current link scrolls into view. When the page changes while the
focus was on the row, or was lost because the router drew the links again, the focus goes to the new
current link. Put the triggers in the list directly, in a fragment or from a `map`: the list reads
their `href` to know it holds links.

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

In `VerticalNavigation` the background of the active item is one element that slides to the item
you pick in 200ms, easing in and out, across the items of its sections too. It is placed with no
transition the first time and after a resize, follows the reading direction, and until it is
measured (a server render) the item draws its own background. Under the reduced motion setting it
jumps. Props: [`VerticalNavigation`](../api/navigation.md#verticalnavigation).
