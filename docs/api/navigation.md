# Navigation: props

<!-- Written by `make api-docs` from the TypeScript sources. Do not edit. -->

The props of the components of the Navigation group. [All the groups](README.md).

A default is read in the code. One with a `*` is given by the comment of the prop alone.

## Breadcrumb

Navigable path: Site → Room → Aisle → Rack → Device.

Each item except the last is clickable. Last item renders as plain text
(the current page). Use icons for the most important items in the path,
or `homeIcon` for the Home icon of a page header. In a box too narrow for the
trail, the labels shrink and end with an ellipsis; below `sm`, the trail first
folds the crumbs after the first into the "…" menu, as few as it needs, so the
first crumb and the current page read whole.

Where the page is in the app. The last item is the page itself, with no link.

```tsx
import { Breadcrumb } from '@sckyzo/cosmos-react';

export const HostTrail = () => (
  <Breadcrumb
    homeIcon
    items={[
      { label: 'Home', href: '/' },
      { label: 'Hosts', href: '/hosts' },
      { label: 'node-a01' },
    ]}
  />
);
```

[Navigation/Breadcrumb in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/navigation-breadcrumb--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | `BreadcrumbItem[]` | **required** | The trail, from the top of the site to the current page, which is the last one. |
| `separator` | `BreadcrumbSeparator` | `'chevron'` | Visual separator between items. Default `'chevron'`. Pass any ReactNode for full custom. |
| `homeIcon` | `boolean` | `false` | Put a Home icon on the first item (the usual page-header path). It is named "Home" for assistive technology, so a first item labelled "Home" reads twice: label it otherwise (a site name). An `icon` set on that item wins. |
| `aria-label` | `string` | `labels.landmark`\* | Name of the navigation landmark. Default `labels.landmark`, `'Breadcrumb'`. A page that holds several breadcrumbs gives each its own, or a screen reader cannot tell them apart. |
| `labels` | `Partial<BreadcrumbLabels>` | – | The texts the trail writes, over `LabelsProvider`'s `breadcrumb` and the English defaults. |
| `maxItems` | `number` | – | Most crumbs shown at once (at least 2). A longer trail keeps its first crumb and its last `maxItems - 1`, and the ones in between collapse into a "…" menu that links to them. Default: all of them, except below `sm`, where a trail that doesn't fit its box folds as few crumbs after the first as it needs for every label to read whole. Set, it applies at every width. |
| `className` | `string` | – | Classes added to the root element. |

Types: [`BreadcrumbItem`](#breadcrumbitem-type), [`BreadcrumbSeparator`](#breadcrumbseparator-type), [`BreadcrumbLabels`](#breadcrumblabels-type).

### BreadcrumbItem (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | **required** | The text of the crumb. |
| `icon` | `ComponentType<{ className?: string; }>` | – | Optional icon (lucide-react component) |
| `href` | `string` | – | Link target — last item is rendered as plain text (no link) regardless |
| `onClick` | `() => void` | – | Or click handler |

### BreadcrumbSeparator (type)

```ts
type BreadcrumbSeparator = 'chevron' | 'slash' | 'dot' | ReactNode;
```

### BreadcrumbLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `landmark` | `string` | `'Breadcrumb'` | Name of the navigation landmark when the host passes no `aria-label`. Default `Breadcrumb`. |
| `home` | `string` | `'Home'` | Name of the Home icon `homeIcon` puts on the first crumb. Default `Home`. |
| `showHidden` | `(count: number) => string` | `Show 2 more pages` | Name of the "…" button that holds the folded crumbs. Default `Show 2 more pages`. |
| `hiddenMenu` | `string` | `'Hidden pages'` | Name of the menu of folded crumbs. Default `Hidden pages`. |

## LinkProvider

Makes the components' links go through the app's router. Mount it once, at the
root. The links of `Sidebar`, `Navbar`, `Breadcrumb`, `Menu`, `Link`, `Tag`, `DataTable` rows,
`Row` and the other components that take an `href` then render `component` in place of `<a>`:
a click navigates without reloading the page, and middle-click and "Open in a new tab" keep
working, since the element is still a real link.

```tsx
// Next.js: its Link takes `href` as it is.
import NextLink from 'next/link';
<LinkProvider component={NextLink}>{app}</LinkProvider>

// React Router: its Link wants `to`.
import { Link } from 'react-router';
const AppLink = ({ href, ...props }: LinkComponentProps) => <Link to={href} {...props} />;
<LinkProvider component={AppLink}>{app}</LinkProvider>
```

Without a provider every link is a plain `<a>`, as before. These stay a plain `<a>` under one:
a link with `target="_blank"`, a link with no `href` or a bare `#`, and the links in chat
messages (user content). A nested provider replaces the outer one for its subtree, to send one
part of the page through another component.

`cosmos-react` imports no router: the adapter is yours. Keep it a plain pass-through (`ref`,
`className`, `onClick` and the `aria-*` and `data-*` attributes must reach the element), as a
component that reads them from its link, `DataTable` for one, relies on it. Define it once, at
module level: a function made on each render is a new component type, and every link remounts.

Every link of the components through the router of the app. With Next.js, give its `Link` as it is; with React Router, `AppLink` is `<Link to={href} {...props} />`.

```tsx
import { Breadcrumb, LinkProvider, type LinkComponentProps } from '@sckyzo/cosmos-react';

const navigate = (path: string) => history.pushState(null, '', path);

const AppLink = ({ href, onClick, children, ...props }: LinkComponentProps) => (
  <a
    {...props}
    href={href}
    onClick={(event) => {
      onClick?.(event);
      if (event.defaultPrevented || event.metaKey || event.ctrlKey) return;
      event.preventDefault();
      navigate(href);
    }}
  >
    {children}
  </a>
);

export const App = () => (
  <LinkProvider component={AppLink}>
    <Breadcrumb items={[{ label: 'Hosts', href: '/hosts' }, { label: 'node-a01' }]} />
  </LinkProvider>
);
```

[Navigation/LinkProvider in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/navigation-linkprovider--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `component` | `LinkComponent` | **required** | The component every internal link renders through, instead of `<a>`. It gets the props the `<a>` would have had (see `LinkComponentProps`), `ref` included: pass them all on. |
| `children` | `ReactNode` | **required** | The app, or the part of it whose links go through `component`. |

Types: [`LinkComponent`](#linkcomponent-type), [`LinkComponentProps`](#linkcomponentprops-type).

### LinkComponent (type)

A component that renders an internal link: your router's `Link`, or a thin adapter around it.

```ts
type LinkComponent = ComponentType<LinkComponentProps>;
```

### LinkComponentProps (type)

What a `LinkProvider`'s `component` receives: every prop the Cosmos component would have put on
its `<a>`, with `href` always set. That is `className`, `children` and `ref`, the `aria-*` and
`data-*` attributes, and `onClick`, `id`, `title`, `tabIndex`, `rel`, `target`… when the
component sets them. Pass them on to the element you render.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `href` | `string` | **required** | Where the link goes, as the app gave it. |

Also takes the other props of `<a>`.

## Navbar

The bar of a site: its name, its pages, a menu and a button. On a phone the pages go in a menu.

```tsx
import { Button, Menu, Navbar } from '@sckyzo/cosmos-react';

export const SiteBar = () => (
  <Navbar>
    <Navbar.Brand>
      <a href="/">Acme</a>
    </Navbar.Brand>
    <Navbar.Items>
      <Navbar.Item href="/" active>
        Home
      </Navbar.Item>
      <Navbar.Item href="/pricing">Pricing</Navbar.Item>
      <Navbar.Menu label="Product">
        <Menu.Item href="/monitoring">Monitoring</Menu.Item>
        <Menu.Item href="/alerts">Alerts</Menu.Item>
      </Navbar.Menu>
    </Navbar.Items>
    <Navbar.Actions>
      <Button>Sign up</Button>
    </Navbar.Actions>
  </Navbar>
);
```

[Navigation/Navbar in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/navigation-navbar--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | **required** | The parts of the bar: `Navbar.Brand`, `Navbar.Items`, `Navbar.Actions`, `Navbar.MobileMenuButton`. |
| `theme` | `'light'`, `'dark'` | `'light'` | `light` follows the page theme (white, gray-800 in the dark themes); `dark` stays dark in every theme. Also the default theme of the parts. Default `light`. |
| `maxWidth` | `'none'`, `'7xl'` | `'7xl'` | Constrain inner content to a max width container. Default `7xl`. |
| `heightClassName` | `string` | `'h-16'` | Override the inner row height. Default `h-16` (64px). |
| `labels` | `Partial<NavbarLabels>` | – | The texts its parts write ("More", the mobile button's name), over `LabelsProvider`'s `navbar` and the English defaults. |
| `ref` | `Ref<HTMLElement>` | – | |
| `className` | `string` | – | |

Also takes the other props of `<nav>`.

Types: [`NavbarLabels`](#navbarlabels-type).

### Navbar.Brand

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | – | |
| `children` | `ReactNode` | – | |

Also takes the other props of `<div>`.

### Navbar.Items

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | – | |
| `children` | `ReactNode` | – | |

Also takes the other props of `<div>`.

### Navbar.Item

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `active` | `boolean` | `false` | Marks the link of the current page: the active look, and `aria-current="page"`. |
| `theme` | `'light'`, `'dark'` | – | Defaults to the theme of the parent `<Navbar>`. |
| `className` | `string` | – | |
| `children` | `ReactNode` | – | |

Also takes the other props of `<a>`.

### Navbar.Menu

A dropdown group of links in a `Navbar`: a trigger with a chevron that opens a `Menu` (the
menu button pattern: Enter, Space and the arrows open it, the arrows move between the links,
Escape closes it and gives the focus back to the trigger, Tab leaves it).

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | **required** | Text of the trigger. It also names the group in the "More" menu when the bar is full. |
| `active` | `boolean` | `false` | Marks the group as holding the current page, the way `Navbar.Item`'s `active` marks a page. Mark the current link itself with `aria-current="page"`. |
| `theme` | `'light'`, `'dark'` | – | Defaults to the theme of the parent `<Navbar>`. |
| `open` | `boolean` | – | Open state, when controlled. |
| `defaultOpen` | `boolean` | `false`\* | Initial open state, when uncontrolled. Default `false`. |
| `onOpenChange` | `(open: boolean) => void` | – | Called with the open state to move to. |
| `align` | `'start'`, `'end'` | `'start'` | Edge of the trigger the panel lines up with. Default `start`. |
| `width` | `string` | `w-56`\* | Tailwind width class of the panel. Default `w-56` (224px). |
| `className` | `string` | – | Classes added to the trigger, not to the panel. |
| `children` | `ReactNode` | **required** | The links: `Menu.Item` with an `href`, `Menu.Group`, `Menu.Separator`. |

### Navbar.Actions

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | – | |
| `children` | `ReactNode` | – | |

Also takes the other props of `<div>`.

### Navbar.MobileMenuButton

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `theme` | `'light'`, `'dark'` | – | Defaults to the theme of the parent `<Navbar>`. |
| `className` | `string` | – | |
| `children` | `ReactNode` | – | |

Also takes the other props of `<button>`.

### NavbarLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `more` | `string` | `'More'` | The menu that takes the items that do not fit. Default `More`. |
| `toggleMenu` | `string` | `'Toggle menu'` | Name of `Navbar.MobileMenuButton`. Default `Toggle menu`. |

## Pagination

The pages of a list of your own. `DataTable` has its own pager.

```tsx
import { useState } from 'react';
import { Pagination } from '@sckyzo/cosmos-react';

const HOSTS = Array.from({ length: 48 }, (_, index) => `node-${index + 1}`);
const SIZE = 10;

export function HostPages() {
  const [page, setPage] = useState(1);
  return (
    <div className="space-y-4">
      <ul>
        {HOSTS.slice((page - 1) * SIZE, page * SIZE).map((host) => (
          <li key={host}>{host}</li>
        ))}
      </ul>
      <Pagination
        page={page}
        onPageChange={setPage}
        totalPages={Math.ceil(HOSTS.length / SIZE)}
        showInfo
        pageSize={SIZE}
        total={HOSTS.length}
      />
    </div>
  );
}
```

[Navigation/Pagination in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/navigation-pagination--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `page` | `number` | – | 1-indexed current page, when controlled. |
| `defaultPage` | `number` | `1` | 1-indexed first page, when uncontrolled. Default `1`. |
| `totalPages` | `number` | **required** | How many pages there are. Anything under 1 counts as one page. |
| `onPageChange` | `(page: number) => void` | – | Called with the page to go to. |
| `showInfo` | `boolean` | `false` | Render "Showing X to Y of Z". Requires `pageSize` + `total`. |
| `pageSize` | `number` | – | Rows per page, for the text of `showInfo` only: it does not change `totalPages`. |
| `total` | `number` | – | How many results there are over all the pages, for the text of `showInfo`. |
| `variant` | `'text'`, `'compact'` | `'text'` | `text` (default) shows numbered buttons, or "Page X / Y" below `sm` and where they do not fit. `compact` shows chevrons + "Page X of Y". |
| `size` | `'sm'`, `'md'` | `'sm'` | The height of the buttons: `sm` or `md`. |
| `prevNextLabel` | `'icon'`, `'text'` | `'icon'` | How Previous and Next read. `icon` (default) is a chevron alone; `text` adds the word beside the chevron ("‹ Previous", "Next ›"), for a long list or readers who don't take a chevron for a direction. The accessible names stay "Previous page" and "Next page", and the words stay in the short form. The buttons of `showEdges` keep their icon. |
| `showEdges` | `boolean` | `false` | Add "First page" and "Last page" buttons around Previous and Next, for long lists. They stay in the short form, as Previous and Next do. Default `false`. |
| `showAll` | `boolean` | `false` | Show every result on one page instead of paginating: the page buttons go away and the info reads "Showing all N results". Controlled only; pair it with `onShowAllChange`, which also adds the "Show all" / "Show paginated" button. |
| `onShowAllChange` | `(showAll: boolean) => void` | – | Called with the mode to switch to. |
| `controls` | `ReactNode` | – | A control that belongs with the paging ones (a rows-per-page select), shown before "Show all" and the page buttons. The group wraps when the row is too narrow for all of them. |
| `aria-label` | `string` | `labels.landmark`\* | Names the landmark. Default `labels.landmark`, `Pagination`; two pagers on one page need distinct names. |
| `labels` | `Partial<PaginationLabels>` | – | The texts it writes, over `LabelsProvider`'s `pagination` and the English defaults. |
| `className` | `string` | – | Classes added to the landmark. |

Types: [`PaginationLabels`](#paginationlabels-type).

### PaginationLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `landmark` | `string` | `'Pagination'` | Name of the landmark when the host passes no `aria-label`. Default `Pagination`. |
| `showingAll` | `(total: ReactNode) => ReactNode` | – | The info with `showAll`, "Showing all 95 results". The number arrives as a node, set apart (medium weight): put it in your own words and it keeps that emphasis. |
| `showing` | `(from: ReactNode, to: ReactNode, total: ReactNode) => ReactNode` | – | The info, "Showing 1 to 10 of 95". The three numbers arrive as nodes, set apart. |
| `showPaginated` | `string` | `'Show paginated'` | The button that goes back to the pages. Default `Show paginated`. |
| `showAll` | `string` | `'Show all'` | The button that puts every result on one page. Default `Show all`. |
| `first` | `string` | `'First page'` | Name of the button to the first page. Default `First page`. |
| `previous` | `string` | `'Previous page'` | Name of the previous button. Default `Previous page`. |
| `next` | `string` | `'Next page'` | Name of the next button. Default `Next page`. |
| `last` | `string` | `'Last page'` | Name of the button to the last page. Default `Last page`. |
| `previousText` | `string` | `'Previous'` | The word beside the chevron with `prevNextLabel="text"`. Default `Previous`. |
| `nextText` | `string` | `'Next'` | The word beside the chevron with `prevNextLabel="text"`. Default `Next`. |
| `page` | `(page: number) => string` | `Page 3` | Name of the button of a page. Default `Page 3`. |
| `pageOf` | `(page: ReactNode, total: ReactNode) => ReactNode` | – | The position of the `compact` variant, "Page 2 of 9". The numbers arrive as nodes, set apart. |
| `pageOfShort` | `(page: ReactNode, total: ReactNode) => ReactNode` | – | The position below `sm`, "Page 2 / 9". The numbers arrive as nodes, set apart. |

## RecordPager

The record before and the one after, on the page of one of them.

```tsx
import { useState } from 'react';
import { RecordPager } from '@sckyzo/cosmos-react';

const ALERTS = ['node-a02 is down', 'Load at 92% on node-b01', 'Fan alert on rack A'];

export function AlertPage() {
  const [index, setIndex] = useState(0);
  return (
    <div className="space-y-4">
      <RecordPager
        noun="alert"
        position={index + 1}
        total={ALERTS.length}
        onPrevious={index > 0 ? () => setIndex(index - 1) : undefined}
        onNext={index < ALERTS.length - 1 ? () => setIndex(index + 1) : undefined}
        backHref="/alerts"
      />
      <h1>{ALERTS[index]}</h1>
    </div>
  );
}
```

[Navigation/Record Pager in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/navigation-record-pager--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `position` | `number` | **required** | 1-indexed position of the record on show in the list. |
| `total` | `number` | **required** | How many records the list holds. |
| `previousHref` | `string` | – | Destination of Previous. A link, through the app's router (`LinkProvider`). |
| `nextHref` | `string` | – | Destination of Next. A link, through the app's router (`LinkProvider`). |
| `onPrevious` | `() => void` | – | Called when Previous is used. Alone it makes Previous a button; with `previousHref` it runs on the click of the link too. |
| `onNext` | `() => void` | – | Same as `onPrevious`, for Next. |
| `backHref` | `string` | – | Adds a "Back to list" link to this destination, before the pager. |
| `variant` | `'default'`, `'compact'` | `'default'` | `default` is the count between two labelled buttons; `compact` shrinks the buttons to icons (still named), for the actions of a `PageHeader`. |
| `noun` | `string` | `labels.noun`\* | What the list holds, in the singular and lower case: "order" gives "Previous order" and "Next order". Default `labels.noun`, `record`. |
| `labels` | `Partial<RecordPagerLabels>` | – | The texts it writes, over `LabelsProvider`'s `recordPager` and the English defaults: another language, or a wording `noun` can't build. |
| `hotkeys` | `RecordPagerHotkeys` | – | Keyboard shortcuts, off unless given: a default key would be taken from apps that never asked for one. They listen on the document and do nothing while a field is being typed in. List them for the user in a `HelpOverlay`; the pager doesn't register itself there. The keys are literal and do not follow the reading direction: where the page reads right to left, give Previous the arrow that points to the right if you want one. |
| `aria-label` | `string` | `labels.landmark`\* | Names the landmark. Default `labels.landmark`, `{Noun} navigation`; two pagers on one page need distinct names. |
| `className` | `string` | – | Classes added to the root element. |

Types: [`RecordPagerLabels`](#recordpagerlabels-type), [`RecordPagerHotkeys`](#recordpagerhotkeys-type).

### RecordPagerLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `noun` | `string` | `'record'` | What the list holds, in the singular, when the host gives no `noun`. Default `record`. |
| `previous` | `(noun: string) => string` | `Previous record` | Name of the previous button, from the `noun`. Default `Previous record`. |
| `next` | `(noun: string) => string` | `Next record` | Name of the next button, from the `noun`. Default `Next record`. |
| `back` | `string` | `'Back to list'` | The "Back to list" link. Default `Back to list`. |
| `count` | `(position: ReactNode, total: ReactNode) => ReactNode` | – | The position, "12 of 340" by default. Receives the 1-indexed position and the total as nodes, already set apart (medium weight, primary color) as in the English default: put them in your own words, `(position, total) => <>{position} sur {total}</>`, and they keep that emphasis in any language. |
| `landmark` | `(noun: string) => string` | `Record navigation` | Name of the landmark when the host passes no `aria-label`, from the `noun`. Default `Record navigation`. |

### RecordPagerHotkeys (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `previous` | `string` | – | A hotkey in the syntax of `HelpOverlay`'s: `'['`, `'k'`, `'mod+arrowleft'`. |
| `next` | `string` | – | Same as `previous`, for Next. |

## StepMark

The mark of one step in a list: a 24px circle with the step's number, a green tick once it is
done, filled with the accent for the next step, red for a failure.

`Stepper` draws a line of steps done in order. This is the mark alone, for steps done in any
order; `Checklist` draws one on each of its steps.

It is hidden from assistive technology: write the state in the text beside it.

The mark of a step, for a list of your own. `Checklist` and `Stepper` draw it for you.

```tsx
import { StepMark } from '@sckyzo/cosmos-react';

export const Deployment = () => (
  <ol className="space-y-2">
    <li className="flex items-center gap-2">
      <StepMark status="done" /> Build
    </li>
    <li className="flex items-center gap-2">
      <StepMark status="running" /> Deploy
    </li>
    <li className="flex items-center gap-2">
      <StepMark status="pending">3</StepMark> Check
    </li>
  </ol>
);
```

[Navigation/Step Mark in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/navigation-step-mark--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `status` | `'done'`, `'active'`, `'pending'`, `'running'`, `'failed'` | `'pending'` | Default `pending`. |
| `children` | `ReactNode` | – | The step's number, or an icon of 14px (`size-3.5`). A `done` step draws a tick in its place, and a `running` one a spinner. |
| `className` | `string` | – | |

Also takes the other props of `<span>`, except `aria-hidden`.

## Stepper

The steps of a form. The app keeps the current one, and shows its content under it.

```tsx
import { useState } from 'react';
import { Button, Stepper } from '@sckyzo/cosmos-react';

const STEPS = [
  { title: 'Account', description: 'Who you are' },
  { title: 'Cluster', description: 'What you monitor' },
  { title: 'Alerts', description: 'Who is told' },
];

export function Setup() {
  const [step, setStep] = useState(0);
  return (
    <div className="space-y-6">
      <Stepper current={step} clickable onStepClick={setStep}>
        {STEPS.map(({ title, description }) => (
          <Stepper.Step key={title} description={description}>
            {title}
          </Stepper.Step>
        ))}
      </Stepper>
      <p>The fields of “{STEPS[step].title}”.</p>
      <div className="flex justify-between">
        <Button variant="secondary" disabled={step === 0} onClick={() => setStep(step - 1)}>
          Back
        </Button>
        <Button disabled={step === STEPS.length - 1} onClick={() => setStep(step + 1)}>
          Next
        </Button>
      </div>
    </div>
  );
}
```

[Navigation/Stepper in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/navigation-stepper--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `current` | `number` | – | Current step (0-indexed), when controlled. Steps before are `done`, equal is `active`, after are `pending`. |
| `defaultCurrent` | `number` | `0` | First current step, when uncontrolled. Default `0`. A click on a step moves to it. |
| `orientation` | `'horizontal'`, `'vertical'` | `'horizontal'` | Which way the steps run. Only `indicators` reads it: `bars` and `panels` are always horizontal. |
| `size` | `'sm'`, `'md'` | `'md'` | Size of the circles: `sm` 28px, `md` 36px. Only `indicators` reads it. |
| `variant` | `'indicators'`, `'bars'`, `'panels'` | `'indicators'` | `indicators` is numbered circles on a line, `bars` a colored bar over each step, `panels` a framed row with a chevron between two steps. |
| `clickable` | `boolean` | `false` | Makes every step a button that moves to it, the ones ahead included. A `disabled` step stays out. |
| `onStepClick` | `(index: number) => void` | – | Called with the index of the step clicked, the step to move to. |
| `labels` | `Partial<StepperLabels>` | – | The texts it writes, over `LabelsProvider`'s `stepper` and the English defaults. |
| `className` | `string` | – | Classes added to the root element. |
| `children` | `ReactNode` | **required** | The steps: `Stepper.Step`. |

Types: [`StepperLabels`](#stepperlabels-type).

### Stepper.Step

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | **required** | Step label (the headline). |
| `description` | `string` | – | Optional secondary text shown under the label. |
| `icon` | `ComponentType<{ className?: string; }>` | – | Optional icon shown inside the step indicator. Overridden by a Check when status is `done`. |
| `disabled` | `boolean` | – | Disable user interaction for this step (only meaningful when the parent is `clickable`). |

### StepperLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `progress` | `string` | `'Progress'` | Name of the list of steps. Default `Progress`. |
| `step` | `(step: number) => string` | `Step 2` | The "Step 2" above a step of the `bars` variant, from its 1-based number. Default `Step 2`. |

## StickyScrollNav

On a long page, a row of buttons stays pinned at the top. Each one scrolls to
its section, found by `id`, and lands just under the bar, so the heading stays visible. The
button of the section being read is marked (`aria-current="location"`), by a fill that slides
from one button to the next as the page scrolls. On a phone the row becomes a select that shows
the section you are reading and moves to the one picked. For settings pages, docs and long
template pages.

With `orientation="vertical"` it is a list down the side of the page instead, one item per line;
the app puts it in a two-column grid of its own. It lands a section on its own top, since it
sits beside the sections and not above them. The nav is named ("On this page"), and a jump moves
the focus to the section when a button is clicked, in either orientation, so the next Tab goes
into it. The jump select scrolls and keeps the focus.

The sections of a long page, beside it: the one in view is marked. Each `id` is the one of a section.

```tsx
import { StickyScrollNav } from '@sckyzo/cosmos-react';

const SECTIONS = [
  { id: 'profile', label: 'Profile' },
  { id: 'security', label: 'Security' },
  { id: 'alerts', label: 'Alerts' },
];

export const SettingsPage = () => (
  <div className="grid gap-8 lg:grid-cols-[12rem_1fr]">
    <StickyScrollNav sections={SECTIONS} orientation="vertical" topOffset={80} />
    <div>
      {SECTIONS.map(({ id, label }) => (
        <section key={id} id={id} className="min-h-96">
          <h2>{label}</h2>
        </section>
      ))}
    </div>
  </div>
);
```

[Navigation/Sticky Scroll Nav in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/navigation-sticky-scroll-nav--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `sections` | `StickyScrollNavSection[]` | **required** | The sections, in the order of the page. |
| `orientation` | `'horizontal'`, `'vertical'` | `'horizontal'` | `horizontal` (default): a row of buttons. `vertical`: a list down the side of the page, one item per line, its label wrapping. The vertical nav draws its list and nothing around it: put it in a two-column grid of your own, beside the sections. Below `lg` it is the jump select, as the row is below `sm`. |
| `onNavigate` | `(id: string) => void` | – | Custom scroll behavior. Replaces the default, a smooth scroll that puts the top of the section just below the nav (on the nav's own top when the vertical list is beside the sections) and, from a button, the focus on the section. With it the host moves both. |
| `topOffset` | `number` | `0` | CSS top offset (px) of the sticky nav — pass the height of any fixed header above. A jump lands the section below the nav, so below that header too. |
| `labels` | `Partial<StickyScrollNavLabels>` | – | The texts it writes, over `LabelsProvider`'s `stickyScrollNav` and the English defaults. |
| `className` | `string` | – | Classes added to the root element. |

Types: [`StickyScrollNavSection`](#stickyscrollnavsection-type), [`StickyScrollNavLabels`](#stickyscrollnavlabels-type).

### StickyScrollNavSection (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `string` | **required** | The `id` of the section's element in the page. |
| `label` | `string` | **required** | The name of the section in the nav. |

### StickyScrollNavLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `jump` | `string` | `'Jump to section'` | Name of the jump menu shown below `sm` (below `lg` when vertical). Default `Jump to section`. |
| `landmark` | `string` | `'On this page'` | Name of the navigation landmark. Default `On this page`. |

## Tabs

Panels one at a time. Keep the value in the URL to open the page on a tab.

```tsx
import { useState } from 'react';
import { Bell, Server } from 'lucide-react';
import { Badge, Tabs } from '@sckyzo/cosmos-react';

export function HostTabs() {
  const [tab, setTab] = useState('overview');
  return (
    <Tabs value={tab} onChange={setTab}>
      <Tabs.List aria-label="node-a01">
        <Tabs.Trigger value="overview" icon={Server}>
          Overview
        </Tabs.Trigger>
        <Tabs.Trigger value="alerts" icon={Bell} badge={<Badge intent="danger">2</Badge>}>
          Alerts
        </Tabs.Trigger>
      </Tabs.List>
      <Tabs.Panel value="overview">Up for 42 days.</Tabs.Panel>
      <Tabs.Panel value="alerts">Two alerts since this morning.</Tabs.Panel>
    </Tabs>
  );
}
```

[Navigation/Tabs in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/navigation-tabs--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string` | – | Active tab, when controlled. Pass this or `defaultValue`: with neither, no tab is active. |
| `defaultValue` | `string` | – | First active tab, when uncontrolled. |
| `onChange` | `(value: string) => void` | – | Called with the tab to activate. |
| `orientation` | `'horizontal'`, `'vertical'` | `'horizontal'` | Layout direction. `horizontal` (default) puts the tab list on top; `vertical` puts it at the start of the line. |
| `variant` | `'underline'`, `'folder'`, `'pills'`, `'raised'` | `'underline'` | Visual style. `underline` (default) marks the active tab with an accent line. `folder` draws file-folder tabs attached to their panel, which then gets its own border, background and padding. `pills` puts rounded triggers on a tinted track and fills the active one with the accent. `raised` puts them on a neutral gray track and raises the active one on it, with no accent. |
| `labels` | `Partial<TabsLabels>` | – | The texts the tabs write, over `LabelsProvider`'s `tabs` and the English defaults. |
| `children` | `ReactNode` | **required** | One `Tabs.List` of `Tabs.Trigger`s, then one `Tabs.Panel` per trigger. |
| `className` | `string` | – | Classes added to the box around the list and the panels. |

Types: [`TabsLabels`](#tabslabels-type).

### Tabs.List

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | **required** | The `Tabs.Trigger`s, in order. |
| `className` | `string` | – | Classes added to the list. |
| `aria-label` | `string` | – | The name of the list. A list of links is a `nav`, named by default by `labels.navigation` (`Sections`): name it after what it moves between (`Host sections`). |

### Tabs.Trigger

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string` | **required** | Identifies the tab. The `Tabs.Panel` of the same `value` shows while it is active. |
| `children` | `ReactNode` | **required** | The text of the tab. |
| `href` | `string` | – | Makes the trigger a link to this address, for tabs that are pages of their own (routes): it is drawn through the app's `LinkProvider`, the one whose `value` is the `Tabs`' value is the current page (`aria-current="page"`), and the list becomes a `nav` of links, which the Tab key moves through. Give every trigger of the list an `href`. Pass the current page as the `Tabs`' `value`; there are no `Tabs.Panel`s, the page is the panel. |
| `icon` | `ElementType` | – | An icon component that takes a `className`, before the text. Default: none. |
| `badge` | `ReactNode` | – | A count or a short text in a pill after the tab's text, read as part of its name. |
| `dirty` | `boolean` | `false` | Marks the tab as holding unsaved changes: a small dot in the warning colour after its text, and the `dirty` label (`Unsaved changes`) added to its name for assistive technology. |
| `disabled` | `boolean` | `false`\* | The tab cannot be picked, and the arrow keys skip it. Default `false`. |
| `className` | `string` | – | Classes added to the tab. |

### Tabs.Panel

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string` | **required** | The `value` of its `Tabs.Trigger`. |
| `children` | `ReactNode` | **required** | What the tab shows. Mounted only while the tab is active: state kept inside is lost on a switch. |
| `className` | `string` | – | Classes added to the panel. |

### TabsLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `dirty` | `string` | `'Unsaved changes'` | Read out after the name of a tab marked `dirty`. Default `Unsaved changes`. |
| `navigation` | `string` | `'Sections'` | Name of a list of links (`Tabs.Trigger` with `href`), when it has no `aria-label`. Default `Sections`. |

## VerticalNavigation

The sections of a settings page, beside it. `active` marks the one in view.

```tsx
import { useState } from 'react';
import { Bell, Key, User } from 'lucide-react';
import { Badge, VerticalNavigation } from '@sckyzo/cosmos-react';

const SECTIONS = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'keys', label: 'API keys', icon: Key },
  { id: 'alerts', label: 'Alerts', icon: Bell, badge: <Badge>3</Badge> },
];

export function SettingsNavigation() {
  const [section, setSection] = useState('profile');
  return (
    <VerticalNavigation aria-label="Settings">
      {SECTIONS.map(({ id, label, icon, badge }) => (
        <VerticalNavigation.Item
          key={id}
          href={`#${id}`}
          icon={icon}
          badge={badge}
          active={section === id}
          onClick={() => setSection(id)}
        >
          {label}
        </VerticalNavigation.Item>
      ))}
    </VerticalNavigation>
  );
}
```

[Navigation/Vertical Navigation in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/navigation-vertical-navigation--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | **required** | The links: `VerticalNavigation.Item`, in a `VerticalNavigation.Section` for a group with a title. |
| `variant` | `'default'`, `'on-gray'` | `'default'` | `on-gray` draws the list on a gray surface of its own, with rounded corners and a padding. Default `default`. |
| `labels` | `Partial<VerticalNavigationLabels>` | – | The texts it writes (the landmark's name), over `LabelsProvider`'s `verticalNavigation` and the English defaults. |
| `ref` | `Ref<HTMLElement>` | – | |
| `className` | `string` | – | |

Also takes the other props of `<nav>`.

Types: [`VerticalNavigationLabels`](#verticalnavigationlabels-type).

### VerticalNavigation.Item

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `icon` | `ComponentType<{ className?: string; 'aria-hidden'?: boolean; }>` | – | Leading icon (lucide-react component). |
| `badge` | `ReactNode` | – | Trailing badge content (count, "new", etc.). |
| `active` | `boolean` | `false` | Marks the link of the current page: the active look, and `aria-current="page"`. |
| `ref` | `Ref<HTMLAnchorElement>` | – | |
| `className` | `string` | – | |
| `children` | `ReactNode` | – | |

Also takes the other props of `<a>`.

### VerticalNavigation.Section

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `ReactNode` | **required** | The title of the group, small and gray above its links. |
| `className` | `string` | – | |
| `children` | `ReactNode` | – | |

Also takes the other props of `<li>`.

### VerticalNavigationLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `landmark` | `string` | `'Sidebar'` | Name of the navigation landmark when the host passes no `aria-label`. Default `Sidebar`. |
