# Feedback

Storybook group: Feedback.

## Toast

Storybook: [Toast](https://sckyzo.github.io/cosmos/?path=/docs/feedback-toast--docs). Props: [Toaster](../api/feedback.md#toaster).

`Toaster` and `toast` both come from `@sckyzo/cosmos-react`: a `toast` imported from another copy of
`sonner` shows nothing.

```tsx
import { Button, Toaster, toast } from '@sckyzo/cosmos-react';

export function App() {
  return (
    <>
      <Button
        onClick={() =>
          toast.success('Backup completed', { description: '42 hosts in 3 min 12 s.' })
        }
      >
        Back up
      </Button>
      <Toaster />
    </>
  );
}
```

`toast.info`, `toast.warning` and `toast.error` take the other colors, and
`toast.promise(promise, { loading, success, error })` follows a promise. A toast goes away: an error
the user has to act on belongs in an `AlertBanner`.

A toast stays 4 seconds, or the `duration` of the `Toaster` or of the toast itself.

```tsx
import { Toaster } from '@sckyzo/cosmos-react';

<Toaster showTimeLeft duration={6000} />;
```

## Alert banner

Storybook: [Alert Banner](https://sckyzo.github.io/cosmos/?path=/docs/feedback-alert-banner--docs). Props: [AlertBanner](../api/feedback.md#alertbanner).

```tsx
import { AlertBanner, Button } from '@sckyzo/cosmos-react';

<AlertBanner
  intent="danger"
  title="3 hosts do not answer"
  action={
    <Button size="sm" variant="secondary">
      See them
    </Button>
  }
  onDismiss={() => console.log('dismissed')}
>
  Last contact 12 minutes ago.
</AlertBanner>;
```

## Progress

Storybook: [Progress Bar](https://sckyzo.github.io/cosmos/?path=/docs/feedback-progress-bar--docs), [Progress Ring](https://sckyzo.github.io/cosmos/?path=/docs/feedback-progress-ring--docs).

`ProgressBar` shows one value, a list of parts (`segments`) or a run of `steps`. The parts of
`segments` sit 2px apart, and `aria-valuetext` lists them ("Documents 40, Images 25, Free 35").
Props: [`ProgressBar`](../api/feedback.md#progressbar),
[`ProgressRing`](../api/feedback.md#progressring).

```tsx
import { ProgressBar } from '@sckyzo/cosmos-react';

<ProgressBar
  aria-label="Storage"
  legend
  segments={[
    { label: 'Documents', value: 40, valueLabel: '40 GB' },
    { label: 'Images', value: 25, intent: 'success', valueLabel: '25 GB' },
  ]}
  free={{ valueLabel: '35 GB' }}
/>;
```

```tsx
import { ProgressBar } from '@sckyzo/cosmos-react';

<ProgressBar
  aria-label="Nodes by state"
  legend
  max={9856}
  minSegmentWidth={4}
  segments={[
    { label: 'Up', value: 9855, intent: 'success' },
    { label: 'Down', value: 1, intent: 'danger' },
  ]}
/>;
```

A bar of `steps` is a `progressbar` from 0 to `steps`.

```tsx
import { ProgressBar } from '@sckyzo/cosmos-react';

<ProgressBar aria-label="Steps done" steps={6} value={2} intent="success" className="w-24" />;
```

`ProgressRing` is the same meter as an SVG ring (no dependency), in the same colors as the bar.

```tsx
import { ProgressRing } from '@sckyzo/cosmos-react';

<ProgressRing aria-label="Course progress" value={68} intent="success">
  68%
</ProgressRing>;
```

## Tooltip

Storybook: [Tooltip](https://sckyzo.github.io/cosmos/?path=/docs/feedback-tooltip--docs). Props: [Tooltip](../api/feedback.md#tooltip).

```tsx
import { Button, Tooltip } from '@sckyzo/cosmos-react';

<Tooltip content="Runs every check again" shortcut={['R']} position="bottom">
  <Button variant="secondary">Refresh</Button>
</Tooltip>;
```

A `Tooltip` fades in over `--cosmos-motion-fast` (120ms) and out over `--cosmos-motion-exit` (80ms),
and slides 4px out from its trigger: it waits that far toward the trigger, on the side it opened
on as the screen sees it, so `start` and `end` mirror in right to left. A linked one is hidden with
`display: none` while closed: a screen reader still reads it as the description of its trigger, and
a test finds it with `getByRole('tooltip', { hidden: true })`.

Shown, it is drawn in the landmark of its trigger (`<main>`, `<aside>`…), and so is every panel that
opens next to a trigger: `Menu`, `Dropdown`, `Popover`, `DatePicker`… It is in the browser's top
layer there, in front of the whole page whatever its `z-index`, a toast included. To keep something
of your own in front of an open panel, make it a popover too (`popover="manual"`, then
`showPopover()`): the last one shown is in front. While a panel is open, its landmark has one more
child, just before the last one: a rule of yours that counts the children of a landmark
(`:nth-child`), or pairs its last two (`p + section`), sees it.

A modal overlay that opens over a shown tooltip (a `Modal`, a `Drawer` with a backdrop) hides it,
so the tooltip never sits above the scrim and the first Escape closes the dialog. A tooltip inside
that overlay stays. A trigger that takes the focus and loses it in one task, as a menu does when
the item it closes on opens a dialog, leaves its tooltip hidden.

`IconButton`'s `tooltip` leaves a tooltip that only repeats the button's name unlinked
(`describeTrigger={false}`). A test looks for a closed unlinked one with `queryByRole` and finds
none.

[`TooltipHelp`](../api/feedback.md#tooltiphelp) is the small question-mark button that opens a
`Tooltip`; `icon="info"` is for a note that explains rather than helps, and is otherwise the same.

## Cookie banner

Storybook: [Cookie Banner](https://sckyzo.github.io/cosmos/?path=/docs/feedback-cookie-banner--docs).

A [`CookieBanner`](../api/feedback.md#cookiebanner) rises in from the edge it is fixed to (the
bottom, the top, or the bottom with a 1rem gap when `position="floating"`) as it fades in, over
200ms, and leaves the same way on Accept or Deny, over 120ms. While it leaves it is `inert` and
takes no clicks; it is removed at once when nothing animates (reduced motion).
