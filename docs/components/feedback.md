# Feedback

Storybook group: Feedback.

## Toast

Storybook: [Toast](https://sckyzo.github.io/cosmos/?path=/docs/feedback-toast--docs). Props: [Toaster](../api/feedback.md#toaster).

Mount one `Toaster` at the root of the app, then call `toast` from anywhere. Both come from
`@sckyzo/cosmos-react`: a `toast` imported from another copy of `sonner` shows nothing.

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

A toast stays 4 seconds, or the `duration` of the `Toaster` or of the toast itself. With
`showTimeLeft`, a thin bar at the bottom of each toast runs out with the time it has left, and stops
while the pointer is over the stack. A toast that stays until it is closed
(`duration: Infinity`) has no bar.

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

It interrupts a screen reader by default (`role="alert"`). Give a state that can wait
`role="status"`. `onDismiss` shows the close button, and the host removes the banner. In a banner too
narrow for the message and the `action`, the action goes under the message.

## Progress

Storybook: [Progress Bar](https://sckyzo.github.io/cosmos/?path=/docs/feedback-progress-bar--docs), [Progress Ring](https://sckyzo.github.io/cosmos/?path=/docs/feedback-progress-ring--docs).

`ProgressBar` shows one value (`value`, `max`, `intent`) or a list of parts
(`segments`), never both. Each segment has a `value`, a `label` and an `intent`
you pick yourself; the parts sit 2px apart, and their sum is held to `max`, so
show the overflow yourself ("112%"). `legend` adds a row of swatch, label and value
under the bar, with what is left on the track. `aria-valuetext` lists the parts
("Documents 40, Images 25, Free 35"); `valueLabel` puts a unit on a part.

A part that is no status takes a `color`, any CSS color, in place of its `intent`: the string
`seriesColor(index)` of `@sckyzo/cosmos-charts` gives, so the bar and a chart agree. Its legend mark
has the same color. Widths are in proportion, so one node down out of 9,856 is less than a pixel;
`minSegmentWidth={4}` keeps every part that is not zero at least that many pixels wide, and the other
parts give the room. It is off by default.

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

`steps` makes it a run of equal steps, the first `value` of them filled, for a run short enough to
count (a dozen at most). It is a `progressbar` from 0 to `steps`, read "2 of 6" (`labels.steps`), and
`label="outside"` writes that count beside it.

```tsx
import { ProgressBar } from '@sckyzo/cosmos-react';

<ProgressBar aria-label="Steps done" steps={6} value={2} intent="success" className="w-24" />;
```

`ProgressRing` is the same meter as an SVG ring (no dependency), drawn in the same colors as the
bar: `value`, `max`, `intent`, `size` (`sm` 32px, `md` 56px, `lg` 96px, or a number of pixels), `thickness`,
and `children` for the center (a value, an icon). It is a `progressbar` too, so name it
with `aria-label` or `aria-labelledby`; the center is not read a second time. `indeterminate`
spins a quarter arc, except under reduced motion.

```tsx
import { ProgressRing } from '@sckyzo/cosmos-react';

<ProgressRing aria-label="Course progress" value={68} intent="success">
  68%
</ProgressRing>;
```

## Tooltip

Storybook: [Tooltip](https://sckyzo.github.io/cosmos/?path=/docs/feedback-tooltip--docs). Props: [Tooltip](../api/feedback.md#tooltip).

Wrap one focusable element, so that the keyboard shows the tooltip too:

```tsx
import { Button, Tooltip } from '@sckyzo/cosmos-react';

<Tooltip content="Runs every check again" shortcut={['R']} position="bottom">
  <Button variant="secondary">Refresh</Button>
</Tooltip>;
```

A `Tooltip` fades in over `--cosmos-motion-fast` (120ms) and out over `--cosmos-motion-exit` (80ms),
and slides 4px out from its trigger: it waits that far toward the trigger, on the side it opened
on as the screen sees it, so `start` and `end` mirror in right to left. Linked to
its trigger, as it is by default, it stays mounted while it is hidden, since `aria-describedby`
points at it, with `display: none`: a screen reader still reads it as the description of its
trigger, and a test finds it with `getByRole('tooltip', { hidden: true })`.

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

A tooltip is linked to its trigger as its description. `describeTrigger={false}` leaves it
unlinked, for a tooltip that only repeats the trigger's name (an icon button's): linked, the name
would be read twice. `IconButton`'s `tooltip` does it for you. Nothing points at an unlinked tooltip,
so it is in the page only from its opening to the end of its fade: a test looks for a closed one
with `queryByRole` and finds none.

`TooltipHelp` is the small question-mark button that opens a `Tooltip`. Its `icon` prop is `help`
(default, a question mark named `labels.label`) or `info` (an "i" named `labels.info`, "More
information"), for a note that explains rather than helps. Size, colors, focus and tooltip are the same.

## Cookie banner

Storybook: [Cookie Banner](https://sckyzo.github.io/cosmos/?path=/docs/feedback-cookie-banner--docs).

A `CookieBanner` rises in from the edge it is fixed to (the bottom, the top, or the bottom with a
1rem gap when `position="floating"`) as it fades in, over 200ms, and leaves the same way on
Accept or Deny, over 120ms. While it leaves it is `inert` and takes no clicks; it is removed at
once when nothing animates (reduced motion).
