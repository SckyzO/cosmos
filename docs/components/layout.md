# Layout

Storybook groups: Layout, Navigation and Examples (the auth pages).

## Application shell

Storybook: [Shell](https://sckyzo.github.io/cosmos/?path=/docs/layout-shell--docs), [Sidebar](https://sckyzo.github.io/cosmos/?path=/docs/layout-sidebar--docs), [Topbar](https://sckyzo.github.io/cosmos/?path=/docs/layout-topbar--docs), [Navbar](https://sckyzo.github.io/cosmos/?path=/docs/navigation-navbar--docs), [Command Palette Trigger](https://sckyzo.github.io/cosmos/?path=/docs/overlays-command-palette-trigger--docs), [Command Palette](https://sckyzo.github.io/cosmos/?path=/docs/overlays-command-palette--docs).

`Shell` lays out a `Topbar`, a `Sidebar` and the page. Props: [`Shell`](../api/layout.md#shell),
[`Topbar`](../api/layout.md#topbar), [`Sidebar`](../api/layout.md#sidebar),
[`SidebarToggle`](../api/layout.md#sidebartoggle).

After the skip link (`skipLink`, text `shell.skipToContent`), the next Tab reaches the first control
of the page; an app whose tests count tab stops can turn it off. Below `lg` the sidebar is a drawer
with a scrim (`drawerBackdrop`, see [Scrims](../guides/tokens.md#scrims)); any
[`Drawer`](../api/overlays.md#drawer) can also close on a swipe (`swipeToClose`).

Rows are 32px tall and 4px apart, with 16px icons; the `data-density` setting moves their height.
A `Sidebar.Section` or `Sidebar.Group` sets its block apart with 22px above its title, which is
written as given (not upper-cased) and starts on the column of the row icons, as the logo of
`Sidebar.Brand` is centred on it. A section's `badge` ends where the rows' badges end.

A `Sidebar.SubMenu` or a `Sidebar.Group` unfolds and folds back in 200 ms: its height runs from 0
to its natural size while its rows fade in and slide 4px, and the chevron turns with it. A closed
list stays mounted, `inert` and hidden from assistive technology from the moment it starts to
close, so a `Sidebar.Group` no longer unmounts its rows. The width that follows the labels is the
one of the end state: it counts the rows of a list as it opens and leaves them out as it closes,
whatever the height is doing. Collapsing the sidebar to its rail keeps the 300 ms of the width; the
labels, badges, section titles and the name next to the logo fade out in 120 ms as it narrows, and
come back once it has widened by a third. The rows draw the rail when the fade has played, and the
labels are out of the tab order and of the accessibility tree there, as they were. All of it
follows the motion setting: `prefers-reduced-motion`, or `data-motion="reduced"` on `<html>`, takes
the durations to 0 and everything happens at once.

`SidebarToggle` places the Topbar's toggle anywhere else in the Shell, in sync with the others:

```tsx
import { Shell, Sidebar, SidebarToggle, Topbar } from '@sckyzo/cosmos-react';

<Shell
  topbar={<Topbar pageTitle="Servers" />}
  sidebar={<Sidebar footer={<SidebarToggle variant="panel" />}>{/* items */}</Sidebar>}
>
  {/* page */}
</Shell>;
```

### Search in the Topbar

`CommandPaletteTrigger` is a search-like button that opens a `CommandPalette`; put it in the
Topbar's `center` slot and open the palette from its `onClick`. From `sm` up that slot asks for
12rem: a long `pageTitle` is cut before the search is squeezed. Props:
[`CommandPaletteTrigger`](../api/overlays.md#commandpalettetrigger),
[`CommandPalette`](../api/overlays.md#commandpalette).

```tsx
import { useState } from 'react';
import { CommandPalette, CommandPaletteTrigger, Topbar } from '@sckyzo/cosmos-react';

const [open, setOpen] = useState(false);

<Topbar
  pageTitle="Projects"
  center={
    <CommandPaletteTrigger
      labels={{ placeholder: 'Search projects' }}
      onClick={() => setOpen(true)}
    />
  }
/>
<CommandPalette open={open} onOpenChange={setOpen}>
  <CommandPalette.Input placeholder="Search…" />
  <CommandPalette.List>{/* items */}</CommandPalette.List>
</CommandPalette>
```

### Layout modes

`Sidebar variant="compact"` is a narrow rail with labels under the icons, and
`Shell container="boxed"` centres the application in a column.

A top navigation is a composition: a `Shell` with no `sidebar` and a
[`Navbar`](../api/navigation.md#navbar) in `topbar`. Items that do not fit move, from the last,
into a "More" menu (`labels.more` on `Navbar` renames it) and come back when there is room. Only
`Navbar.Item` and `Navbar.Menu` placed directly in `Navbar.Items` move; `Navbar.Items` inside a
`Navbar.Brand` takes the room the bar leaves, and anywhere else it needs a bounded width
(`min-w-0 flex-1`) to measure against. Below `md` the items leave the bar and
`Navbar.MobileMenuButton` opens your own menu.

```tsx
import { Menu, Navbar, Shell } from '@sckyzo/cosmos-react';

<Shell
  container="boxed"
  topbar={
    <Navbar>
      <Navbar.Brand>
        <Navbar.MobileMenuButton />
        <Navbar.Items>
          <Navbar.Item href="/" active>
            Dashboard
          </Navbar.Item>
          <Navbar.Menu label="Settings">
            <Menu.Item href="/profile">Profile</Menu.Item>
            <Menu.Item href="/team">Team</Menu.Item>
          </Navbar.Menu>
        </Navbar.Items>
      </Navbar.Brand>
    </Navbar>
  }
>
  {/* page */}
</Shell>;
```

## Section cards

Storybook: [Section Card](https://sckyzo.github.io/cosmos/?path=/docs/layout-section-card--docs).

`SectionCard` is the card of a page: a title, then a body that can load, come back empty or fail
while the header stays. Give each card of a page its own title: two regions with one name fail
axe's `landmark-unique`, and so does a table whose caption repeats the title of its card. Below
`sm` the `action` goes under the title in every card but an `xs` one, so the cards of a grid stay
aligned. "Try again" sets `loading` while `error` is still true, and `loading` wins, so the skeleton
comes back in front of the error. Props: [`SectionCard`](../api/layout.md#sectioncard).

```tsx
import { Button, SectionCard } from '@sckyzo/cosmos-react';
import { LineAreaChart } from '@sckyzo/cosmos-charts';

<SectionCard
  title="Revenue over time"
  desc="Weekly, last 30 days"
  action={<RangeMenu />}
  loading={query.isPending}
  error={query.isError}
  errorMessage="Couldn't load revenue"
  errorDescription="The request timed out."
  onRetry={() => query.refetch()}
  empty={query.data?.length === 0}
  labels={{ empty: "No revenue yet" }}
  emptyAction={<Button size="sm">Connect your store</Button>}
>
  <LineAreaChart ... />
</SectionCard>
```

- When `loading` ends, the body fades in over 200ms; a card that never loaded does not fade.
- The `ErrorState` of `error` is announced as an alert.
- For a richer empty state than `labels.empty` (an icon, a description), leave `empty` off and pass
  your own `EmptyState` as `children`.
- The state is centred in the body. `minBodyHeight` also suits a card whose chart has a fixed
  height.

The title is 16px and the description 14px (they were 14px and 12px up to 0.5.0), with 16px
between the header and the body.

### Surface, header and behavior

All of these are options and none changes a card that does not use them.

```tsx
import { Bell } from 'lucide-react';
import { Button, SectionCard, StatusBadge, Table } from '@sckyzo/cosmos-react';

<SectionCard
  title="Critical alerts"
  desc="+1 in the last hour"
  icon={Bell}
  intent="danger"
  halo
  flush
  size="md"
  badge={<StatusBadge status="CRIT" label="4" />}
  footer={
    <>
      <span>4 critical, 6 warning</span>
      <Button variant="link" size="sm">
        Show all 15 alerts
      </Button>
    </>
  }
>
  <Table aria-label="Critical alerts firing now">…</Table>
</SectionCard>;
```

- The white-on-fill of a `solid` card turns to dark ink on the warning orange, the theme's
  `--color-warning-500`.
- `haloSize` `sm`, `md` and `lg` are a spread of 2px, 4px and 8px with a blur of 8px, 16px and 24px.
- In a `flush` body, the first and last columns of a `Table` or `DataTable` line up with the card's
  padding; so do a `DataTable`'s tabs, toolbar and pager.
- Where the `action` of a `collapsible` card goes under the title, the toggle stays on the title's
  row.

## Page header

Storybook: [Page Header](https://sckyzo.github.io/cosmos/?path=/docs/layout-page-header--docs).

`PageHeader` is the top of a page. Its `badge` is read after the title and is not part of the
heading's name. Props: [`PageHeader`](../api/layout.md#pageheader).

```tsx
import { Badge, PageHeader } from '@sckyzo/cosmos-react';

<PageHeader title="Operations" badge={<Badge intent="info">Demo</Badge>} actions={…} />
```

## Cards

Storybook: [Card](https://sckyzo.github.io/cosmos/?path=/docs/layout-card--docs).

`Card` is the plain surface. With an `intent` it suits a line of parts that carries a state; a
single message is an `AlertBanner`. Props: [`Card`](../api/layout.md#card).

```tsx
import { Badge, Card } from '@sckyzo/cosmos-react';

<Card intent="warning" padding="none">
  <div className="flex flex-wrap items-center gap-3 px-3.5 py-2 text-sm">
    Next: 3. Drain the node <Badge>2 of 6 done</Badge>
  </div>
</Card>;
```

## Site footer

Storybook: [Site Footer](https://sckyzo.github.io/cosmos/?path=/docs/layout-site-footer--docs).

`SiteFooter` is the footer of a public page, the counterpart of `Navbar`, built from parts. Props:
[`SiteFooter`](../api/layout.md#sitefooter).

- Each `SiteFooter.Column` is a `nav` named by its heading, so the names have to differ.
- In `SiteFooter.Aside`, for a newsletter form or the social links, compose a form from `Input` and `Button`. To name the slot, give
  it `role="group"` and an `aria-labelledby` pointing at a `SiteFooter.Title`, the heading of a
  column, which also follows `theme`.
- `SiteFooter.Banner` is for one call to action, usually the newsletter.
- The legal links of `SiteFooter.Bottom` are in a `nav` named `Legal` (`labels.legalLinks`).

```tsx
import { SiteFooter } from '@sckyzo/cosmos-react';

<SiteFooter>
  <SiteFooter.Brand href="/" description="Slow-made ceramics and lighting.">
    <Logo /> Harbor &amp; Pine
  </SiteFooter.Brand>
  <SiteFooter.Column title="Shop">
    <SiteFooter.Link href="/shop">All products</SiteFooter.Link>
    <SiteFooter.Link href="/shop/lighting">Lighting</SiteFooter.Link>
  </SiteFooter.Column>
  <SiteFooter.Column title="Help">
    <SiteFooter.Link href="/help/shipping">Shipping</SiteFooter.Link>
    <SiteFooter.Link href="/help/returns">Returns</SiteFooter.Link>
  </SiteFooter.Column>
  <SiteFooter.Aside role="group" aria-labelledby="letter">
    <SiteFooter.Title id="letter">The studio letter</SiteFooter.Title>
    <NewsletterForm />
  </SiteFooter.Aside>
  <SiteFooter.Bottom
    links={[
      { label: 'Terms of sale', href: '/terms' },
      { label: 'Privacy', href: '/privacy' },
    ]}
  >
    &copy; 2026 Harbor &amp; Pine Studio
  </SiteFooter.Bottom>
</SiteFooter>;
```

The links go through `LinkProvider` like those of the other components, and `aria-current="page"`
marks the current page in bolder text. The parts are direct pieces of one wrapping row, so any
number of columns works and a part can sit inside a component of your own; the order you write
them in is the reading and tab order.

`variant="compact"` goes on one line from `lg` up: the column titles are kept for screen readers
only and the `Aside` sits at the end of the line. Below `lg` the parts stack and wrap.
`SiteFooter.Banner` is for the `full` variant. For a simple footer, give `compact` a
`SiteFooter.Bottom` and nothing else: it spreads over the line, the copyright at the start, the
legal links at the end, and the two stack on a phone.

`theme="dark"` is the usual footer of a storefront with a light page. Keep the same `theme` on the
`Navbar` and the footer to have the two match.

On a wide screen the brand, the columns and the `Aside` share one row (in the proportion 3, 2
each, 4); from `sm` the columns take a third of the row each, with the brand above and the
`Aside` below; under `sm` they go two by two, and the brand and the `Aside` take the full row.
Everything is laid out with logical properties: in right to left the brand moves to the right
and the order of the columns, the legal links and the icons reverses.

## Split panes

Storybook: [SplitView](https://sckyzo.github.io/cosmos/?path=/docs/layout-splitview--docs).

`SplitView` puts two or three panes side by side in one bordered frame (mail, chat, a file
manager). Below `collapseBelow` a change of pane moves the later of the two panes over the other:
it slides in from the end of the line in 300ms (from the left in right to left), and slides out the
same way when the view goes back to an earlier pane. The pane that stays is under it, out of reach
and of the accessibility tree, until the slide has played. Side by side nothing moves, and under
the reduced motion setting the panes change at once. Props:
[`SplitView`](../api/layout.md#splitview).

```tsx
import { SplitView } from '@sckyzo/cosmos-react';

<SplitView activePane={pane} onActivePaneChange={setPane}>
  <SplitView.Pane id="list" label="Messages" width="w-80">
    {/* list */}
  </SplitView.Pane>
  <SplitView.Pane id="detail" label="Message">
    {/* detail */}
  </SplitView.Pane>
</SplitView>;
```

## Auth layouts

Storybook: [Auth Layout](https://sckyzo.github.io/cosmos/?path=/docs/examples-auth-auth-layout--docs).

`AuthLayout` wraps the sign-in, sign-up, reset and two-step forms. Props:
[`AuthLayout`](../api/examples.md#authlayout).

```tsx
import { Activity } from 'lucide-react';
import { AuthLayout, SignInForm } from '@sckyzo/cosmos-react';

<AuthLayout variant="split" logo={Activity} title="Cosmos Cloud" subtitle="Monitor every rack.">
  <SignInForm />
</AuthLayout>
<AuthLayout variant="cover" cover={{ src: '/login.jpg' }} logo={Activity} title="Cosmos Cloud">
  <SignInForm />
</AuthLayout>
```

```tsx
import { Activity } from 'lucide-react';
import { AuthLayout } from '@sckyzo/cosmos-react';

<AuthLayout size="xl" logo={Activity} title="Cosmos">
  <PlanStep />
</AuthLayout>;
```

## Auth forms

Storybook: [New Password Form](https://sckyzo.github.io/cosmos/?path=/docs/examples-auth-new-password-form--docs), [Two Step Verification Form](https://sckyzo.github.io/cosmos/?path=/docs/examples-auth-two-step-verification-form--docs), [Sign Up Form](https://sckyzo.github.io/cosmos/?path=/docs/examples-auth-sign-up-form--docs).

Reset a password in two routes, each with its own form: `ResetPasswordForm` takes the e-mail
address, and `NewPasswordForm` is the page the e-mail link opens. Props:
[`ResetPasswordForm`](../api/examples.md#resetpasswordform),
[`NewPasswordForm`](../api/examples.md#newpasswordform),
[`SignUpForm`](../api/examples.md#signupform), [`SignInForm`](../api/examples.md#signinform).

```tsx
import { NewPasswordForm, ResetPasswordForm } from '@sckyzo/cosmos-react';

// /forgot-password
<ResetPasswordForm onSubmit={sendLink} sent={sent} sentEmail={email} signInHref="/sign-in" />

// /reset-password?token=…
<NewPasswordForm
  view={view} // 'form' (default) | 'expired' | 'done'
  onSubmit={(password) => updatePassword(token, password)}
  requestHref="/forgot-password"
  signInHref="/sign-in"
/>
```

The mismatch shows when the confirmation field is left (its show/hide button is part of it), not on
every key, and a screen reader announces it as it appears; a match is confirmed in words. When the
screen changes, the focus moves to the new heading; the first screen never takes it when it mounts,
which would scroll the page.

`NewPasswordForm` and `SignUpForm` take the same `rules` and `strength`, so one policy and one meter
(see [Password strength](forms.md#password-strength)) can serve both pages:

```tsx
import { NewPasswordForm, SignUpForm } from '@sckyzo/cosmos-react';

const policy = (password: string) => [
  { label: 'At least 14 characters', ok: password.length >= 14 },
  { label: 'One number', ok: /\d/.test(password) },
];

<NewPasswordForm rules={policy} strength={estimate} onSubmit={…} />
<SignUpForm rules={policy} strength={estimate} onSubmit={…} />
```

`SignInForm` without its e-mail field and "Keep me signed in" box suits an instance behind one
shared password. The "Forgot password?" link, alone on its line, sits at the end.

```tsx
import { SignInForm } from '@sckyzo/cosmos-react';

<SignInForm showEmail={false} showRemember={false} onSubmit={({ password }) => unlock(password)} />;
```

### Waiting between two resends

With `resendCooldown`, the waiting "Resend" button is `aria-disabled`, not `disabled`: it stays in
the tab order and a press does nothing. A screen reader reads the countdown ("available in 0:30")
as its description. The countdown changes every second and is not a live region; one polite status
says when a new link went out and when the button works again, and nothing else. `loading` still
disables the button for real. The server stays the authority: show its refusal (a 429)
through `error` in `TwoStepVerificationForm`, and beside the form in `ResetPasswordForm`, whose
`sent` view does not draw `error`. The form's `labels` take the words to translate: `resent`, `ready` and
`availableIn(seconds)`.

```tsx
import { ResetPasswordForm } from '@sckyzo/cosmos-react';

<ResetPasswordForm
  sent
  sentEmail={email}
  onResend={resend}
  resendCooldown={30}
  onSubmit={sendLink}
/>;
```

### Two-step verification

`TwoStepVerificationForm` takes the six-digit code. `backupCode` and `resendCooldown` are opt-in: a
page that sets neither renders as before. Each entry starts empty when the other is picked, and
focus moves to the new field. The resend button and its wait (see [Waiting between two
resends](#waiting-between-two-resends)) are hidden on the backup entry, which has nothing to resend.
Props: [`TwoStepVerificationForm`](../api/examples.md#twostepverificationform).

```tsx
import { TwoStepVerificationForm } from '@sckyzo/cosmos-react';

<TwoStepVerificationForm
  backupCode
  sentTo="ada@example.com"
  onSubmit={(code, method) => (method === 'backup' ? useBackupCode(code) : verify(code))}
  onResend={resend}
  resendCooldown={30}
/>;
```

`labels` takes the words to translate: the title, description and field of the backup entry
(`backupTitle`, `backupDescription`, `backupField`), the two links (`useBackupCode`,
`useVerificationCode`) and the three words of the wait (`resent`, `ready`, `availableIn`).

### Translating the forms

The words of `SignInForm`, `SignUpForm`, `ResetPasswordForm`, `NewPasswordForm`,
`TwoStepVerificationForm` and [`SocialAuthButtons`](../api/examples.md#socialauthbuttons) are their
`labels`: translate them once with `LabelsProvider` ([Translating](../guides/translating.md)), or
for one form with its own `labels` prop, which wins. The default password rules
(`defaultPasswordRules`) are worded by the `minLength`, `uppercase`, `lowercase`, `number` and
`symbol` keys of `passwordPolicyChecker`, and the strength meter by `passwordStrengthMeter` (`name`
and `levels`); a form given its own `rules` writes its own.
