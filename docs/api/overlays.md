# Overlays: props

<!-- Written by `make api-docs` from the TypeScript sources. Do not edit. -->

The props of the components of the Overlays group. [All the groups](README.md).

A default is read in the code. One with a `*` is given by the comment of the prop alone.

## CommandPalette

A palette to go anywhere from the keyboard, opened with Ctrl K or with the button that looks like a search field.

```tsx
import { Bell, Server } from 'lucide-react';
import { useState } from 'react';
import { CommandPalette, CommandPaletteTrigger } from '@sckyzo/cosmos-react';

export function Commands({ go }: { go?: (path: string) => void }) {
  const [open, setOpen] = useState(false);
  const select = (path: string) => () => {
    setOpen(false);
    go?.(path);
  };
  return (
    <>
      <CommandPaletteTrigger onClick={() => setOpen(true)} />
      <CommandPalette open={open} onOpenChange={setOpen} hotkey="mod+k">
        <CommandPalette.Input placeholder="Search a page or a host" />
        <CommandPalette.List>
          <CommandPalette.Empty>Nothing found.</CommandPalette.Empty>
          <CommandPalette.Group heading="Pages">
            <CommandPalette.Item icon={Bell} onSelect={select('/alerts')}>
              Alerts
            </CommandPalette.Item>
          </CommandPalette.Group>
          <CommandPalette.Group heading="Hosts">
            <CommandPalette.Item icon={Server} description="Paris" onSelect={select('/hosts/a01')}>
              node-a01
            </CommandPalette.Item>
          </CommandPalette.Group>
        </CommandPalette.List>
      </CommandPalette>
    </>
  );
}
```

[Overlays/Command Palette in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/overlays-command-palette--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `hotkey` | `'mod+k' \| 'mod+/' \| '/' \| string \| null` | `'mod+k'` | Optional global hotkey that toggles the palette open/closed when the matching keyboard combination is pressed. Common values: `'mod+k'` (Cmd on macOS, Ctrl elsewhere), `'mod+shift+p'`, `'/'`. Pass `null` to skip registering a hotkey. |
| `backdrop` | `'dim'`, `'blur'`, `'blur-dark'` | `'dim'` | The scrim behind the palette: `dim` (default) is the colour alone, `blur` blurs the page by 8px under a light veil, `blur-dark` under a dark one. Same look as `Backdrop`'s `variant`. |
| `labels` | `Partial<CommandPaletteLabels>` | – | The texts it writes (the name of the dialog, the close button of the input), over `LabelsProvider`'s `commandPalette` and the English defaults. `label`, cmdk's name for the dialog, wins over `labels.dialog`. |
| `className` | `string` | – | |
| `children` | `React.ReactNode` | – | |
| `label` | `string` | – | |
| `open` | `boolean` | – | |
| `onOpenChange` | `{ bivarianceHack(open: boolean): void; }['bivarianceHack']` | – | |
| `overlayClassName` | `string` | – | |
| `contentClassName` | `string` | – | |

Also takes the other props of `Command.Dialog` from `cmdk`.

Types: [`CommandPaletteLabels`](#commandpalettelabels-type).

### CommandPalette.Input

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `onClose` | `() => void` | – | Shows a close button at the end of the input, which calls this (usually `() => onOpenChange(false)`). No button without it. |
| `className` | `string` | – | |
| `ref` | `Ref<HTMLInputElement>` | – | |

Also takes the other props of `Command.Input` from `cmdk`.

### CommandPalette.List

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | – | |
| `ref` | `Ref<HTMLDivElement>` | – | |

Also takes the other props of `Command.List` from `cmdk`.

### CommandPalette.Group

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | – | |
| `heading` | `React.ReactNode` | – | |
| `ref` | `Ref<HTMLDivElement>` | – | |

Also takes the other props of `Command.Group` from `cmdk`.

### CommandPalette.Item

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `icon` | `ElementType` | – | Icon before the label. |
| `shortcut` | `ReactNode` | – | Keyboard shortcut hint at the end of the item (e.g. "⌘D"). |
| `description` | `ReactNode` | – | Second line under the label: what the command does, or why it is disabled. The item stays one line without it. The option stays named by its label alone, and the description is linked with `aria-describedby`. |
| `meta` | `ReactNode` | – | Trailing text before the shortcut: a path, a count, a type. |
| `children` | `ReactNode` | **required** | The label, cut to one line. |
| `className` | `string` | – | |
| `ref` | `Ref<HTMLDivElement>` | – | |

Also takes the other props of `Command.Item` from `cmdk`.

### CommandPalette.Separator

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | – | |
| `ref` | `Ref<HTMLDivElement>` | – | |
| `alwaysRender` | `boolean` | – | |

Also takes the other props of `Command.Separator` from `cmdk`, except `asChild`.

### CommandPalette.Empty

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | – | |
| `ref` | `Ref<HTMLDivElement>` | – | |

Also takes the other props of `Command.Empty` from `cmdk`.

### CommandPalette.Loading

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | – | |
| `ref` | `Ref<HTMLDivElement>` | – | |

Also takes the other props of `Command.Loading` from `cmdk`.

### CommandPalette.Footer

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | – | Classes added to the root element. |
| `children` | `ReactNode` | **required** | The hints of the line under the list, such as the keys to use. The first one sits at the start, the last one at the end. |

### CommandPaletteLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `dialog` | `string` | `'Command palette'` | Name of the dialog when the host gives no `label`. Default `Command palette`. |
| `close` | `string` | `'Close'` | Name of the close button of the input. Default `Close`. |

## CommandPaletteTrigger

`CommandPaletteTrigger` — a button drawn like a search field, which opens a `CommandPalette`:
a placeholder, a magnifier and the hotkey as a key hint. Not an input: nothing is typed here,
the palette holds the field, so a screen reader announces a button that opens a dialog.

The palette owns the hotkey (its `hotkey` prop, `mod+k` by default) and the open state. This
button registers no key listener: it takes `onClick={() => setOpen(true)}` and the same hotkey
for its hint, so the keys never toggle the palette twice.

Below `sm` it shrinks to a square icon button; the placeholder stays as its accessible name.

```tsx
import { CommandPaletteTrigger } from '@sckyzo/cosmos-react';
```

Used in the example of [`CommandPalette`](#commandpalette).

[Overlays/Command Palette Trigger in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/overlays-command-palette-trigger--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `labels` | `Partial<CommandPaletteTriggerLabels>` | – | The texts it writes, over `LabelsProvider`'s `commandPaletteTrigger` and the English defaults. |
| `shortcut` | `string \| null` | `'mod+k'` | The hotkey that opens the palette, written as `CommandPalette`'s `hotkey` (`'mod+k'`), shown as a key hint: `⌘K` on Apple platforms, `Ctrl K` elsewhere. It only labels the button: the `CommandPalette` listens for the keys, so give both the same value. `null` hides the hint (a palette with `hotkey={null}`). Default `'mod+k'`. |
| `size` | `'sm'`, `'md'`, `'lg'` | `'md'` | Height and text size, aligned on the form fields'. Default `md`. |
| `className` | `string` | – | |
| `ref` | `Ref<HTMLButtonElement>` | – | |

Also takes the other props of `<button>`, except `children`.

Types: [`CommandPaletteTriggerLabels`](#commandpalettetriggerlabels-type).

### CommandPaletteTriggerLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `placeholder` | `string` | `'Search…'` | The text of the field-like button. Below `sm` it is read out only. Default `Search…`. |

## ConfirmationModal

Focused dialog for unsaved-changes guards or
destructive-action confirmation. Three actions: Stay (cancel) /
Discard (negative) / Save (primary). Set `hideSave` for binary confirm.

Built on the dialog `Modal` uses: portaled into `document.body`, focus
trapped inside and given back on close, an `alertdialog` named by its title
and described by its message. The Stay button, the close icon, the backdrop
and `Escape` call `onClose`.

A question before what can't be undone. With `requireText` the button waits for the name to be typed.

```tsx
import { useState } from 'react';
import { Button, ConfirmationModal } from '@sckyzo/cosmos-react';

export function DeleteCluster({ remove }: { remove?: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button intent="danger" onClick={() => setOpen(true)}>
        Delete the cluster
      </Button>
      <ConfirmationModal
        open={open}
        onClose={() => setOpen(false)}
        title="Delete atlas?"
        message="Its hosts and its history are removed."
        intent="danger"
        requireText="atlas"
        hideSave
        onDiscard={() => {
          remove?.();
          setOpen(false);
        }}
        labels={{ discard: 'Delete' }}
      />
    </>
  );
}
```

[Overlays/Confirmation Modal in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/overlays-confirmation-modal--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `open` | `boolean` | **required** | Whether the dialog is open. The app owns it: no button closes the dialog by itself. |
| `title` | `string` | `labels.title`\* | Default `labels.title`, 'Unsaved changes'. |
| `message` | `string` | `labels.message`\* | Default `labels.message`, 'You have unsaved changes. What would you like to do?'. |
| `onClose` | `() => void` | **required** | Called by the Stay button, the close icon, the backdrop and Escape. |
| `onDiscard` | `() => void` | – | Called by the discard button, which is only there when this is given. `onClose` is not called with it. |
| `onSave` | `() => void` | – | Called by the Save button, which is only there when this is given. `onClose` is not called with it. |
| `saving` | `boolean` | `false`\* | Shows a spinner in the Save button, which can't be pressed meanwhile. The others still can. Default `false`. |
| `icon` | `ElementType \| null` | `Save`\* | Icon of the confirm button: a lucide-react component, or `null` for none. Default `Save`. |
| `hideSave` | `boolean` | – | Hide the Save button — for simple confirm/cancel flows. |
| `intent` | `'warning'`, `'danger'` | `'warning'`\* | What the dialog warns about. `warning` (default) is the amber triangle and a quiet discard button; `danger` is a red tile with a trash icon and a solid red discard button. |
| `requireText` | `string` | – | Text the user has to type, exactly (case-sensitive), before the discard action is enabled: a field appears, and Enter in it triggers `onDiscard` once it matches. The field is empty each time the dialog opens. |
| `labels` | `Partial<ConfirmationModalLabels>` | – | The texts it writes, over `LabelsProvider`'s `confirmationModal` and the English defaults. |
| `backdrop` | `'dim'`, `'blur'`, `'blur-dark'` | `'dim'`\* | The scrim behind the dialog: `dim` (default) is the colour alone, `blur` blurs the page by 8px under a light veil, `blur-dark` under a dark one. See `Backdrop`. |
| `returnFocus` | `RefObject<HTMLElement \| null>` | – | The element that takes the focus back when it closes. Focus goes out, first match wins: this, what had the focus when it opened, then, when that is gone or inert (a menu item whose menu closed), what had the focus when the overlay it sat in opened, and so on. Without any of them the focus is left where the browser puts it. |

Types: [`ConfirmationModalLabels`](#confirmationmodallabels-type).

### ConfirmationModalLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | `'Unsaved changes'` | The title when the host gives none. Default `Unsaved changes`. |
| `message` | `string` | `'You have unsaved changes. What would you like to do?'` | The message when the host gives none. Default `You have unsaved changes. What would you like to do?` |
| `stay` | `string` | `'Stay'` | The button that closes the dialog and changes nothing. Default `Stay`. |
| `discard` | `string` | `'Discard'` | The button that calls `onDiscard`. Default `Discard`. |
| `save` | `string` | `'Save & go'` | The button that calls `onSave`. Default `Save & go`. |
| `requireText` | `(text: string) => string` | `Type "name" to confirm` | Label of the field that gates the discard button, from the `requireText`. Default `Type "name" to confirm`. |
| `close` | `string` | `'Close'` | Name of the close icon. Default `Close`. |

## Drawer

A panel from the edge of the screen, for the details of what was clicked.

```tsx
import { useState } from 'react';
import { Button, DescriptionList, Drawer } from '@sckyzo/cosmos-react';

export function HostDetails() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>node-a01</Button>
      <Drawer open={open} onClose={close}>
        <Drawer.Header title="node-a01" description="Rack A, slot 12" onClose={close} />
        <Drawer.Body>
          <DescriptionList>
            <DescriptionList.Item label="Site">Paris</DescriptionList.Item>
            <DescriptionList.Item label="Address" mono>
              10.0.4.12
            </DescriptionList.Item>
          </DescriptionList>
        </Drawer.Body>
        <Drawer.Footer>
          <Button variant="secondary" onClick={close}>
            Close
          </Button>
        </Drawer.Footer>
      </Drawer>
    </>
  );
}
```

[Overlays/Drawer in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/overlays-drawer--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `open` | `boolean` | **required** | Whether the drawer is open. Always controlled: `onClose` asks, and the host sets it to `false`. Keep the `Drawer` rendered while closed, so that it can slide out. |
| `onClose` | `() => void` | **required** | Called when the user asks to close it: Escape, a click on the backdrop, the outside close button (`closeOutside`) or a swipe (`swipeToClose`). The close button of `Drawer.Header` calls the `onClose` of the header. |
| `side` | `'start'`, `'end'`, `'bottom'` | `'end'` | The edge the panel slides in from. `start` and `end` give a full-height panel, on the edge the text starts at and ends at: left and right, swapped under `dir="rtl"`. `bottom` gives a sheet: full width, as tall as its content up to 85% of the viewport (`Drawer.Body` scrolls past that), rounded on top, with a grab `handle`, and the scrim stays visible above it. All three are the same dialog, with the same focus trap, Escape and `Drawer.Header`, `Body` and `Footer`. Default `end`. |
| `size` | `'sm'`, `'md'`, `'lg'` | `'md'` | The width of a `start` or `end` drawer. Ignored on `bottom`, where the content sets the height. Default `md`. |
| `width` | `string` | – | A Tailwind width class for a `start` or `end` drawer, in place of the width of `size`: a panel past `lg` (28rem), such as `w-[45rem]`. The screen still caps it. Ignored on `bottom`. |
| `handle` | `boolean` | `true` | Show a grab handle at the top of a bottom sheet: a visual cue that the sheet can be dragged away, not a control (`aria-hidden`). Set `false` to remove it. Only `side="bottom"` has one. Default `true`. |
| `withBackdrop` | `boolean` | `true` | Render a translucent overlay behind the panel that closes on click. Default `true`, which makes the drawer a modal dialog (`aria-modal`). Set `false` to keep the page usable behind the panel; the drawer is then a non-modal dialog: the focus still moves in as it opens and back as it closes, but Tab leaves it at either end. |
| `backdrop` | `'dim'`, `'blur'`, `'blur-dark'` | `'dim'` | The scrim behind the panel, when there is one: `dim` (default) is the colour alone, `blur` blurs the page by 8px under a light veil, `blur-dark` under a dark one. See `Backdrop`. |
| `closeOutside` | `boolean` | `false` | Render the close button on the backdrop (outside the panel), opposite the chosen `side`. Leave `onClose` out of `Drawer.Header` then, or the drawer has two close buttons. Default `false`. Has no effect when `withBackdrop` is `false`. |
| `swipeToClose` | `boolean` | `false` | Let a touch or pen swipe on the panel, toward its edge (toward the start of the line for `side="start"`, the end for `side="end"`, down for `side="bottom"`), close the drawer. The panel follows the finger and never goes past its open position; released past a third of its width (its height for `bottom`), or as a fast flick, it calls `onClose`, otherwise it springs back (without the animation under `prefers-reduced-motion`). A mouse does not swipe. Scrolling inside the panel is left to the browser: vertical on `start` and `end`; on `bottom`, a `Drawer.Body` that scrolls keeps the vertical drag, so the sheet is dragged by its handle, header, footer or a body that fits. Default `false`. |
| `ariaLabel` | `string` | – | Accessible name for the drawer when it has no `Drawer.Header` title to point at. With a `Drawer.Header title=…` present the drawer is labelled by it automatically and this is unnecessary. |
| `initialFocus` | `RefObject<HTMLElement \| null> \| 'title'` | – | The element that takes the focus when it opens. Focus goes in, first match wins: this, an element inside that already has the focus (`autoFocus`), the first focusable element, the panel itself. `'title'` names the title of `Drawer.Header`, which then takes the focus without being a Tab stop (`tabindex="-1"`): a screen reader starts on what the panel is about. |
| `returnFocus` | `RefObject<HTMLElement \| null>` | – | The element that takes the focus back when it closes. Focus goes out, first match wins: this, what had the focus when it opened, then, when that is gone or inert (a menu item whose menu closed), what had the focus when the overlay it sat in opened, and so on. Without any of them the focus is left where the browser puts it. |
| `labels` | `Partial<DrawerLabels>` | – | The texts it writes (the close buttons), over `LabelsProvider`'s `drawer` and the English defaults. |
| `className` | `string` | – | Classes added to the panel. |
| `children` | `ReactNode` | **required** | `Drawer.Header`, `Drawer.Body` and `Drawer.Footer`, or any content. |

Types: [`DrawerLabels`](#drawerlabels-type).

### Drawer.Header

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `ReactNode` | **required** | The title, a heading of level 2. It names the drawer. |
| `titleRef` | `Ref<HTMLHeadingElement>` | – | Ref to the title's heading, for a drawer that stays open while its content moves to another item: `titleRef.current?.focus()`, once the new title is drawn, starts the reader on it. With it the title can take the focus, without being a Tab stop. |
| `icon` | `ElementType` | – | An icon component that takes a `className`, in a gray tile before the title. Default: none. |
| `description` | `ReactNode` | – | A line under the title. It describes the drawer for a screen reader. |
| `onClose` | `() => void` | – | Shows the close button, which calls it: pass the `onClose` of the `Drawer`. Without it the header has no close button. |
| `className` | `string` | – | Classes added to the header. |
| `children` | `ReactNode` | – | Controls at the end of the header, before the close button. |

### Drawer.Body

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | **required** | The content. It scrolls when it is taller than the panel leaves room for. |
| `className` | `string` | – | Classes added to the root element. |

### Drawer.Footer

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | **required** | The actions, at the end of the line, under a body that scrolls without them. |
| `className` | `string` | – | Classes added to the root element. |

### DrawerLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `close` | `string` | `'Close drawer'` | Name of the close buttons (the header's and the one on the scrim). Default `Close drawer`. |

## Dropdown

A choice in a menu, for a filter or a view. In a form, use `Select`.

```tsx
import { useState } from 'react';
import { ArrowDownAZ, Clock } from 'lucide-react';
import { Dropdown } from '@sckyzo/cosmos-react';

export function SortMenu() {
  const [order, setOrder] = useState('recent');
  return (
    <Dropdown
      label="Sort by"
      value={order}
      onChange={setOrder}
      options={[
        { value: 'recent', label: 'Most recent', icon: Clock },
        { value: 'name', label: 'Name', icon: ArrowDownAZ },
      ]}
    />
  );
}
```

[Overlays/Dropdown in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/overlays-dropdown--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | – | Names the menu, and is the text of the trigger while nothing is selected, unless there is a `placeholder`. |
| `icon` | `ElementType` | – | Icon at the start of the trigger, whatever the option picked. |
| `options` | `DropdownItem[]` | **required** | The options, in the order shown, with a `{ divider: true }` between two groups. |
| `value` | `string` | – | Selected value, when controlled. |
| `defaultValue` | `string` | – | Initial value, when uncontrolled. None selected when omitted. |
| `onChange` | `(value: string) => void` | – | Called with the `value` of the option picked, the selected one included. |
| `placeholder` | `string` | `label`\* | What the trigger says while nothing is selected. Default `label`, else `labels.placeholder`. |
| `align` | `'start'`, `'end'` | `'start'` | Edge of the trigger the menu lines up with: where the text starts or ends. Default `start`. |
| `disabled` | `boolean` | `false` | Dims the trigger: the menu can't be opened from it. |
| `className` | `string` | – | Classes added to the root element. |
| `open` | `boolean` | – | Open state of the menu, when controlled. |
| `defaultOpen` | `boolean` | `false` | Initial open state, when uncontrolled. Default `false`. |
| `onOpenChange` | `(open: boolean) => void` | – | Called with the open state to move to. |
| `labels` | `Partial<DropdownLabels>` | – | The texts it writes, over `LabelsProvider`'s `dropdown` and the English defaults. |

Types: [`DropdownItem`](#dropdownitem-type), [`DropdownLabels`](#dropdownlabels-type), [`DropdownOption`](#dropdownoption-type), [`DropdownDivider`](#dropdowndivider-type).

### DropdownItem (type)

```ts
type DropdownItem = DropdownOption | DropdownDivider;
```

### DropdownLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `placeholder` | `string` | `'Select…'` | The trigger's text when nothing is selected and the host gives no `placeholder` or `label`. Default `Select…`. |

### DropdownOption (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string` | **required** | What `value` and `onChange` hold for this option. Unique in the menu. |
| `label` | `string` | **required** | The text of the option, and of the trigger once it is picked. |
| `icon` | `ElementType` | – | Icon before the label, in the menu only: the trigger keeps its own. |
| `disabled` | `boolean` | – | Keeps the option in the menu, dimmed: it can't be picked. |

### DropdownDivider (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `divider` | `true` | **required** | Draws a line between two groups of options. |

## HelpOverlay

The keyboard shortcuts of the app, opened with `?`.

```tsx
import { HelpOverlay, Kbd } from '@sckyzo/cosmos-react';

export const Shortcuts = () => (
  <>
    <p>
      Press <Kbd>?</Kbd> for the shortcuts.
    </p>
    <HelpOverlay hotkey="?">
      <HelpOverlay.Section title="Navigation">
        <HelpOverlay.Shortcut keys={['G', 'H']} description="Go to the hosts" />
        <HelpOverlay.Shortcut keys={['G', 'A']} description="Go to the alerts" />
      </HelpOverlay.Section>
      <HelpOverlay.Section title="Actions">
        <HelpOverlay.Shortcut keys="/" description="Search" />
      </HelpOverlay.Section>
    </HelpOverlay>
  </>
);
```

[Overlays/Help Overlay in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/overlays-help-overlay--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `open` | `boolean` | – | Controlled open state. Omit to use the internal hotkey-driven state. |
| `defaultOpen` | `boolean` | `false` | Initial open state, when uncontrolled. Default `false`. |
| `onOpenChange` | `(open: boolean) => void` | – | Called when the overlay opens or closes (controlled or uncontrolled). |
| `hotkey` | `string \| null` | `'?'` | Global hotkey that toggles the overlay. Defaults to `'?'`. Pass `null` to skip registering a hotkey (controlled-only usage). |
| `title` | `ReactNode` | `labels.title`\* | Header title. Default `labels.title`, 'Keyboard shortcuts'. |
| `description` | `ReactNode` | – | Optional descriptive subtitle below the title. |
| `footer` | `ReactNode` | `Press Esc to close`\* | Footer hint text. Default `Press Esc to close`, from `labels`. |
| `backdrop` | `'dim'`, `'blur'`, `'blur-dark'` | `'dim'`\* | The scrim behind the overlay, as `Modal`'s `backdrop`. Default `dim`. |
| `labels` | `Partial<HelpOverlayLabels>` | – | The texts it writes, over `LabelsProvider`'s `helpOverlay` and the English defaults. |
| `className` | `string` | – | Classes added to the panel of the dialog. |
| `children` | `ReactNode` | **required** | The `HelpOverlay.Section`s, in two columns from `sm` up. |

Types: [`HelpOverlayLabels`](#helpoverlaylabels-type).

### HelpOverlay.Section

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `ReactNode` | **required** | What the shortcuts under it are about: "Navigation", "Editing". |
| `className` | `string` | – | Classes added to the root element. |
| `children` | `ReactNode` | **required** | The `HelpOverlay.Shortcut`s of the section, one per line. |

### HelpOverlay.Shortcut

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `keys` | `string \| readonly string[]` | **required** | Either a single combo (`'mod+k'`) or a sequence of combos to press in order (`['g', 'h']`), the syntax `useShortcut` takes. For chord display, separate parts with `+` inside each string. A key is drawn as it is written: a lone letter keeps its case (`'s'` shows "s", write `'S'` for a capital), a letter after a modifier is a capital (`'shift+s'` shows "⇧ S"). |
| `description` | `ReactNode` | **required** | What the shortcut does, at the start of the line; the keys are at its end. |
| `className` | `string` | – | Classes added to the root element. |

### HelpOverlayLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | `'Keyboard shortcuts'` | The title when the host gives none. Default `Keyboard shortcuts`. |
| `close` | `string` | `'Close keyboard shortcuts'` | Name of the close button. Default `Close keyboard shortcuts`. |
| `closeHintBefore` | `string` | `'Press'` | The words before the Esc key in the footer hint. Default `Press`. |
| `closeHintAfter` | `string` | `'to close'` | The words after the Esc key in the footer hint. Default `to close`. |
| `then` | `string` | `'then'` | Between the two combos of a sequence (`g` then `h`). Default `then`. |

## Menu

The actions of a button: a few items, a shortcut, and the one that deletes apart.

```tsx
import { useState } from 'react';
import { Copy, Pencil, Trash2 } from 'lucide-react';
import { Menu } from '@sckyzo/cosmos-react';

export function HostMenu({ run }: { run?: (action: string) => void }) {
  const [watched, setWatched] = useState(true);
  return (
    <Menu>
      <Menu.Trigger variant="secondary" chevron>
        Actions
      </Menu.Trigger>
      <Menu.Content>
        <Menu.Item icon={Pencil} shortcut="E" onSelect={() => run?.('edit')}>
          Edit
        </Menu.Item>
        <Menu.Item icon={Copy} onSelect={() => run?.('copy')}>
          Copy the address
        </Menu.Item>
        <Menu.CheckboxItem checked={watched} onCheckedChange={setWatched}>
          Watch
        </Menu.CheckboxItem>
        <Menu.Separator />
        <Menu.Item icon={Trash2} intent="danger" onSelect={() => run?.('delete')}>
          Delete
        </Menu.Item>
      </Menu.Content>
    </Menu>
  );
}
```

[Overlays/Menu in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/overlays-menu--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `open` | `boolean` | – | Whether the menu is open, when controlled. |
| `defaultOpen` | `boolean` | `false` | Whether the menu is open at first, when uncontrolled. |
| `onOpenChange` | `(open: boolean) => void` | – | Called with the open state to move to. |
| `align` | `'start'`, `'end'` | `'start'` | Edge of the trigger the menu lines up with: where the text starts or ends, so the right under `dir="rtl"` for `start`. Default `start`. |
| `children` | `ReactNode` | **required** | A `Menu.Trigger` and a `Menu.Content`. |

### Menu.Trigger

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | `'unstyled'`, `'primary'`, `'secondary'`, `'ghost'`, `'soft'`, `'link'` | `'unstyled'` | `unstyled` (default) is a bare button. A Button variant draws the trigger as that Button. |
| `intent` | `'brand'`, `'success'`, `'warning'`, `'danger'` | `'brand'` | Meaning of a drawn trigger, as on `Button`. Default `brand`. |
| `size` | `'xs'`, `'sm'`, `'md'`, `'lg'`, `'xl'`, `'2xl'`, `'3xl'` | `'md'` | Size of a drawn trigger, as on `Button`. Default `md`. |
| `shape` | `'rounded'`, `'pill'`, `'circle'`, `'square'` | `'rounded'` | Shape of a drawn trigger, as on `Button`. Default `rounded`. |
| `icon` | `ElementType` | – | Icon of a drawn trigger. |
| `iconPosition` | `'start'`, `'end'` | `'start'` | `start` leads the label, `end` follows it. Default `start`. |
| `chevron` | `boolean` | `true`\* | A chevron after the text, turned while the menu is open. Default `true` on a drawn trigger with text, `false` on an icon-only shape (`circle`, `square`). Ignored when `unstyled`. With `shape="circle"` or `"square"` the box has a fixed width, so a chevron does not fit: it is meant for text triggers. |
| `ref` | `Ref<HTMLButtonElement>` | – | |
| `className` | `string` | – | |
| `children` | `ReactNode` | – | |
| `onKeyDown` | `KeyboardEventHandler<HTMLButtonElement>` | – | |
| `onClick` | `MouseEventHandler<HTMLButtonElement>` | – | |

Also takes the other props of `<button>`.

### Menu.Content

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `width` | `string` | `'w-56'` | Tailwind width class. Default `w-56` (224px). |
| `aria-label` | `string` | – | Name of the menu. Default: the trigger's. |
| `className` | `string` | – | Classes added to the panel of the menu. |
| `children` | `ReactNode` | **required** | The items (`Menu.Item`, `Menu.CheckboxItem`, `Menu.RadioItem`), and the `Menu.Group` and `Menu.Separator` that arrange them. |

### Menu.Group

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | – | Heading of the group. The group is named by it. |
| `icon` | `ComponentType<{ className?: string; }>` | – | An icon drawn before the heading, in its colour. Decoration: the group stays named by `label`. |
| `className` | `string` | – | Classes added to the root element. |
| `children` | `ReactNode` | **required** | The items of the group. |

### Menu.Item

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `rel` | `string` | – | With `href`: the link's `rel`. |
| `children` | `ReactNode` | **required** | The label of the item, and its name. |
| `icon` | `ComponentType<{ className?: string; }>` | – | Icon before the label. |
| `intent` | `'neutral'`, `'danger'` | `'neutral'` | `danger` colors a destructive item (delete, sign out) red. Default `neutral`. |
| `shortcut` | `ReactNode` | – | Keyboard shortcut hint, shown at the end (e.g. "⌘D"). It is a hint, not a binding. |
| `badge` | `ReactNode` | – | Trailing badge, before the shortcut: a `<Badge size="sm">` with a count or a tag. |
| `description` | `ReactNode` | – | A second line under the label, in muted text: a sentence on what the item does. It wraps. The label above it turns weight 500, in the primary text colour (a danger item's stays red). The item stays named by its label alone, and the description is linked with `aria-describedby`. |
| `href` | `string` | – | Makes the item a link (`<a role="menuitem">`) instead of a button: middle-click, "open in a new tab" and a router's link interception work. `onSelect` still runs and the menu still closes. A disabled link item has no `href` and `aria-disabled="true"`. |
| `target` | `string` | – | With `href`: where the link opens (`_blank`…). |
| `onSelect` | `() => void` | – | Runs when the item is chosen, by click, Enter or Space. |
| `closeOnSelect` | `boolean` | `true` | Closes the menu once the item is chosen. Default true. |
| `className` | `string` | – | |
| `onClick` | `MouseEventHandler<HTMLButtonElement>` | – | |
| `ref` | `Ref<HTMLButtonElement>` | – | |
| `disabled` | `boolean` | – | |

Also takes the other props of `<button>`, except `type`.

### Menu.CheckboxItem

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | **required** | The label of the item, and its name. The box is drawn before it. |
| `checked` | `boolean` | – | Controlled state. Only `undefined` means uncontrolled. |
| `defaultChecked` | `boolean` | `false` | Whether the item is on at first, when uncontrolled. |
| `onCheckedChange` | `(checked: boolean) => void` | – | Called with the state to move to, on click, Enter or Space. |
| `closeOnSelect` | `boolean` | `false` | Closes the menu once the item is toggled. Default false: a list of options stays open. |
| `className` | `string` | – | |
| `onClick` | `MouseEventHandler<HTMLButtonElement>` | – | |
| `ref` | `Ref<HTMLButtonElement>` | – | |
| `disabled` | `boolean` | – | |

Also takes the other props of `<button>`, except `onSelect`, `type` and `role`.

### Menu.RadioItem

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | **required** | The label of the item, and its name. The dot is drawn before it. |
| `checked` | `boolean` | **required** | Whether this is the picked item of its group. The host owns it: the item never flips itself. |
| `onSelect` | `() => void` | – | Runs when the item is chosen, by click, Enter or Space (also when it is already checked). |
| `closeOnSelect` | `boolean` | `true` | Closes the menu once the item is chosen. Default true: picking an option is a choice made. |
| `className` | `string` | – | |
| `onClick` | `MouseEventHandler<HTMLButtonElement>` | – | |
| `ref` | `Ref<HTMLButtonElement>` | – | |
| `disabled` | `boolean` | – | |

Also takes the other props of `<button>`, except `type` and `role`.

### Menu.Separator

Takes no props.

## Modal

A dialog with a form. It takes the focus, gives it back to the button, and closes on Escape.

```tsx
import { useState, type FormEvent } from 'react';
import { Button, Input, Modal } from '@sckyzo/cosmos-react';

export function AddHost({ add }: { add?: (name: string) => void }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const close = () => setOpen(false);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    add?.(name);
    setName('');
    close();
  };
  return (
    <>
      <Button onClick={() => setOpen(true)}>Add a host</Button>
      <Modal open={open} onClose={close} size="sm">
        <Modal.Header onClose={close}>Add a host</Modal.Header>
        <form onSubmit={submit}>
          <Modal.Body>
            <Input
              label="Name"
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={close}>
              Cancel
            </Button>
            <Button type="submit">Add</Button>
          </Modal.Footer>
        </form>
      </Modal>
    </>
  );
}
```

[Overlays/Modal in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/overlays-modal--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `open` | `boolean` | **required** | Whether the dialog is open. Always controlled: `onClose` asks, and the host sets it to `false`. Keep the `Modal` rendered while closed, so that it can fade out. |
| `onClose` | `() => void` | **required** | Called when the user asks to close it: Escape or a click on the backdrop. The close button of `Modal.Header` calls the `onClose` of the header. |
| `size` | `'sm'`, `'md'`, `'lg'`, `'xl'`, `'full'` | `'md'`\* | The width: `sm` 384px, `md` 448px, `lg` 512px, `xl` 672px, or `full` for the whole screen. Default `md`. |
| `backdrop` | `'dim'`, `'blur'`, `'blur-dark'` | `'dim'`\* | The scrim behind the dialog: `dim` (default) is the colour alone, `blur` blurs the page by 8px under a light veil, `blur-dark` under a dark one. See `Backdrop`. |
| `className` | `string` | – | Classes added to the dialog. |
| `ariaLabel` | `string` | – | Accessible name for the dialog when it has no `Modal.Header` title to point at. When a `Modal.Header title=…` is present, the dialog is labelled by it automatically and this is unnecessary. |
| `ariaDescribedBy` | `string` | – | The id of the element that describes the dialog, for `aria-describedby`: what it asks, the list of what it changes. Without it, the description of `Modal.Header` describes the dialog. |
| `initialFocus` | `RefObject<HTMLElement \| null>` | – | The element that takes the focus when it opens. Focus goes in, first match wins: this, an element inside that already has the focus (`autoFocus`), the first focusable element, the dialog itself. |
| `returnFocus` | `RefObject<HTMLElement \| null>` | – | The element that takes the focus back when it closes. Focus goes out, first match wins: this, what had the focus when it opened, then, when that is gone or inert (a menu item whose menu closed), what had the focus when the overlay it sat in opened, and so on. Without any of them the focus is left where the browser puts it. |
| `labels` | `Partial<ModalLabels>` | – | The texts it writes (the close button of `Modal.Header`), over `LabelsProvider`'s `modal` and the English defaults. |
| `children` | `ReactNode` | **required** | `Modal.Header`, `Modal.Body` and `Modal.Footer`, or any content. |

Types: [`ModalLabels`](#modallabels-type).

### Modal.Header

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `ReactNode` | – | The title, a heading. It names the dialog. |
| `description` | `ReactNode` | – | A line under the title. It describes the dialog for a screen reader. |
| `onClose` | `() => void` | – | Shows the close button, which calls it: pass the `onClose` of the `Modal`. Without it the header has no close button. |
| `className` | `string` | – | Classes added to the header. |
| `children` | `ReactNode` | – | Anything else, under the title and the description. |

### Modal.Body

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `ariaLabel` | `string` | – | The name a screen reader gives the body while it scrolls and is a Tab stop. Without it, the body takes the name of the dialog: the `ariaLabel` of `Modal`, or the title of `Modal.Header`. Give it in a dialog that has neither, or to tell two bodies of one dialog apart. |
| `className` | `string` | – | Classes added to the root element. |
| `children` | `ReactNode` | **required** | The content. It scrolls in a dialog taller than the screen. |

### Modal.Footer

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | **required** | The actions, at the end of the line, under a body that scrolls without them. |
| `className` | `string` | – | Classes added to the root element. |

### Modal.Alert

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `open` | `boolean` | **required** | Whether the alert is open. |
| `onClose` | `() => void` | **required** | Called by Escape and the backdrop, and by the two buttons unless `onConfirm` and `onCancel` are given. |
| `intent` | `'info'`, `'success'`, `'warning'`, `'danger'` | `'info'` | The icon and its color. `danger` also turns the primary button red. |
| `title` | `string` | **required** | What happened, or the question asked. It names the dialog. |
| `message` | `ReactNode` | – | The text under the title, read as the description of the dialog. None when omitted. |
| `cancelLabel` | `string` | – | Cancel action label. When omitted, no cancel button is rendered. |
| `onConfirm` | `() => void` | `onClose`\* | Called when the primary action is clicked. Defaults to `onClose`. |
| `onCancel` | `() => void` | `onClose`\* | Called when Cancel is clicked. Defaults to `onClose`. |
| `loading` | `boolean` | `false` | When true, the primary button shows a spinner and both buttons are disabled. |
| `layout` | `'centered'`, `'horizontal'` | `'centered'` | Visual layout. `centered` (default): icon + title + buttons stacked vertically and centered. `horizontal`: icon before the title/message, with buttons in a separate gray footer aligned to the end. |
| `fullWidthAction` | `boolean` | `false` | In `centered` layout, render the primary action as a single full-width button. Has no effect in `horizontal` layout. |
| `backdrop` | `'dim'`, `'blur'`, `'blur-dark'` | `'dim'`\* | The scrim behind the alert, as `Modal`'s `backdrop`. Default `dim`. |
| `returnFocus` | `RefObject<HTMLElement \| null>` | – | The element that takes the focus back when it closes, as `Modal`'s `returnFocus`: this, then what had the focus when it opened, then the opener of the overlay that sat in, and so on. |
| `labels` | `Partial<ModalLabels>` | – | The texts it writes (the primary button), over `LabelsProvider`'s `modal` and the English defaults. |

### ModalLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `close` | `string` | `'Close modal'` | Name of the close button of `Modal.Header`. Default `Close modal`. |
| `confirm` | `string` | `'OK'` | The primary button of `Modal.Alert`. Default `OK`. |

## NotificationsPanel

The bell of the top bar, with the count of what is new and the list it opens.

```tsx
import { useState } from 'react';
import { NotificationsPanel } from '@sckyzo/cosmos-react';

const ALERTS = [
  { id: 1, intent: 'danger', title: 'node-a02 is down', time: '2 min', unread: true },
  { id: 2, intent: 'warning', title: 'Load at 92% on node-b01', time: '1 h', unread: true },
] as const;

export function AlertsBell({ open }: { open?: (id: number) => void }) {
  const [read, setRead] = useState<number[]>([]);
  const unread = ALERTS.filter(({ id }) => !read.includes(id));
  return (
    <NotificationsPanel align="end">
      <NotificationsPanel.Trigger count={unread.length} />
      <NotificationsPanel.Content>
        <NotificationsPanel.Header
          title="Alerts"
          onMarkAllRead={() => setRead(ALERTS.map(({ id }) => id))}
        />
        <NotificationsPanel.List>
          {ALERTS.map(({ id, ...alert }) => (
            <NotificationsPanel.Item
              key={id}
              {...alert}
              unread={!read.includes(id)}
              onClick={() => {
                setRead([...read, id]);
                open?.(id);
              }}
            />
          ))}
        </NotificationsPanel.List>
        <NotificationsPanel.Footer>
          <a href="/alerts">All alerts</a>
        </NotificationsPanel.Footer>
      </NotificationsPanel.Content>
    </NotificationsPanel>
  );
}
```

[Overlays/Notifications Panel in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/overlays-notifications-panel--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `open` | `boolean` | – | Controlled open state. If omitted, the panel manages its own state. |
| `defaultOpen` | `boolean` | `false` | Whether the panel is open at first, when uncontrolled. |
| `onOpenChange` | `(open: boolean) => void` | – | Called with the open state to move to. |
| `align` | `'start'`, `'end'` | `'end'` | Edge of the trigger the panel lines up with: where the text starts or ends. Default `end`. |
| `labels` | `Partial<NotificationsPanelLabels>` | – | The texts its parts write (the trigger's name, "Mark all as read", the empty state), over `LabelsProvider`'s `notificationsPanel` and the English defaults. |
| `children` | `ReactNode` | **required** | A `NotificationsPanel.Trigger` and a `NotificationsPanel.Content`. |

Types: [`NotificationsPanelLabels`](#notificationspanellabels-type), [`NotificationRowLabels`](lists.md#notificationrowlabels-type).

### NotificationsPanel.Trigger

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `count` | `number` | `0` | Number to show in the badge. 0 hides the badge. Values > 9999 render as "9999+". Up to two characters the badge sits in the corner of the bell; from three it sits beside it, and the button is wider. |
| `muted` | `boolean` | `false` | When true, shows the BellOff icon and dims the badge ping animation. |
| `ping` | `boolean` | – | When true, shows the ping animation around the badge. Default: count > 0 && !muted. |
| `className` | `string` | – | |
| `ref` | `Ref<HTMLButtonElement>` | – | |

Also takes the other props of `<button>`, except `onClick` and `children`.

### NotificationsPanel.Content

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `width` | `string` | `'w-96'` | Tailwind width class. Default `w-96` (384px). |
| `className` | `string` | – | Classes added to the panel. |
| `children` | `ReactNode` | **required** | What the panel shows: a `NotificationsPanel.Header`, a `NotificationsPanel.List` or `NotificationsPanel.Empty`, a `NotificationsPanel.Footer`. |

### NotificationsPanel.Header

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | **required** | The heading of the panel. |
| `onMarkAllRead` | `() => void` | – | Shows a "Mark all as read" button in the header, which calls this. The button is not rendered without it, and the panel stays open: the host clears its `unread` items. |
| `children` | `ReactNode` | – | Slot at the end of the line — pills, action buttons, etc. |
| `className` | `string` | – | Classes added to the root element. |

### NotificationsPanel.Counters

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `crit` | `number` | – | Critical alerts, in a red badge. No badge at 0 or when omitted. |
| `warn` | `number` | – | Warnings, in an amber badge. No badge at 0 or when omitted. |
| `info` | `number` | – | Notices, in a blue badge. No badge at 0 or when omitted. |

### NotificationsPanel.HeaderAction

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `icon` | `ComponentType<{ className?: string; }>` | **required** | The icon. The button shows nothing else: name it with `aria-label`. |
| `active` | `boolean` | `false`\* | Fills the button in gray, for a setting that is on, such as a muted panel. It is only a look: pass `aria-pressed` too. Default `false`. |
| `ref` | `Ref<HTMLButtonElement>` | – | |
| `className` | `string` | – | |

Also takes the other props of `<button>`.

### NotificationsPanel.List

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `maxHeight` | `string` | `'max-h-96'` | Optional max height. Default `max-h-96`. |
| `className` | `string` | – | Classes added to the root element. |
| `children` | `ReactNode` | **required** | The `NotificationsPanel.Item`s, with a line between them. |

### NotificationsPanel.Item

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | **required** | What happened, cut to one line. |
| `intent` | `'info'`, `'success'`, `'warning'`, `'danger'` | **required** | Color of the chip and the badge, and the icon unless `icon` replaces it. |
| `icon` | `ComponentType<{ className?: string; }>` | – | Icon of the chip, in place of the one `intent` picks (a comment, an invoice, a deploy). The chip keeps the color of the intent. |
| `subtitle` | `string` | – | A muted line under the title, cut to one line. |
| `caption` | `string` | – | Small mono caption shown below the subtitle (e.g. check id, error code). |
| `time` | `ReactNode` | – | When the notification happened, as a line under the text (e.g. "2 min ago"). |
| `unread` | `boolean` | – | Not read yet: a dot before the title and a tinted row. Default false. |
| `interactive` | `boolean` | `true`\* | Whether the row opens something. Pass `false` for a notification with nothing to open ("The service answers again"): the row is then a `<div>`, with no tab stop and no hover, and not a button a screen reader announces. Its `actions` still work. `onClick` and `ref` are not used then; of the other props of the button, `id`, `style` and the `data-*` attributes go on the row. Default `true`. |
| `badgeLabel` | `string` | – | Badge label at the end of the row. If omitted, derived from `intent` (`labels`: CRIT/WARN/INFO/OK). |
| `labels` | `Partial<NotificationRowLabels>` | – | The texts it writes, over `LabelsProvider`'s `notificationRow` and the English defaults. |
| `actions` | `ReactNode` | – | Controls at the end of the row (mark as read, delete…): icon buttons named for their row (`aria-label="Delete: {title}"`), or a menu. They come after the row's own button and are siblings of it, never inside it, so each is a stop of its own for the keyboard and a click on one is not a click on the row. With `actions` the row is a `<div>` around that button and them: `className` styles the `<div>`, and `ref` and the other props stay on the button. They line up with the badge, at the top of the row. |
| `closeOnClick` | `boolean` | `true` | When true, the panel auto-closes after the item is clicked. Default true. |
| `onClick` | `MouseEventHandler<HTMLButtonElement>` | – | |

Also takes the other props of `<button>`.

### NotificationsPanel.Empty

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | `labels.emptyTitle`\* | Default `labels.emptyTitle`, 'No active alerts'. |
| `subtitle` | `string` | `labels.emptySubtitle`\* | Default `labels.emptySubtitle`, 'All systems nominal.'. |
| `icon` | `ComponentType<{ className?: string; }>` | `Bell` | Icon above the title. |

### NotificationsPanel.Footer

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | **required** | The text of the button, which takes the width of the panel. |
| `closeOnClick` | `boolean` | `true` | When true, the panel auto-closes after the footer is clicked. Default true. |
| `className` | `string` | – | |
| `onClick` | `MouseEventHandler<HTMLButtonElement>` | – | |

Also takes the other props of `<button>`.

### NotificationsPanelLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `trigger` | `(count: string, muted: boolean) => string` | `Notifications` | Name of the trigger. `count` is the number as the badge shows it (`9999+` past 9999) and '' when there is none. Default `Notifications`, `Notifications (muted), 12`. |
| `panel` | `string` | `'Notifications'` | Name of the panel. Default `Notifications`. |
| `markAllRead` | `string` | `'Mark all as read'` | The button of the header, shown with `onMarkAllRead`. Default `Mark all as read`. |
| `emptyTitle` | `string` | `'No active alerts'` | The title of `Empty` when the host gives none. Default `No active alerts`. |
| `emptySubtitle` | `string` | `'All systems nominal.'` | The line under it when the host gives none. Default `All systems nominal.` |

## Popover

A small panel next to its button, with anything in it. For a list of actions, use `Menu`.

```tsx
import { useState } from 'react';
import { buttonClass, Popover, Toggle } from '@sckyzo/cosmos-react';

export function ViewOptions() {
  const [idle, setIdle] = useState(true);
  return (
    <Popover>
      <Popover.Trigger className={buttonClass({ variant: 'secondary' })}>Options</Popover.Trigger>
      <Popover.Content aria-label="View options" width="16rem">
        <Toggle label="Show idle hosts" checked={idle} onChange={setIdle} />
      </Popover.Content>
    </Popover>
  );
}
```

[Overlays/Popover in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/overlays-popover--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `open` | `boolean` | – | Open state, when controlled. |
| `defaultOpen` | `boolean` | `false` | Initial open state, when uncontrolled. Default `false`. |
| `onOpenChange` | `(open: boolean) => void` | – | Called with the open state to move to: a click on the trigger, Escape, or a click outside. |
| `children` | `ReactNode` | **required** | One `Popover.Trigger` and one `Popover.Content`. |

### Popover.Trigger

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `ref` | `Ref<HTMLButtonElement>` | – | |
| `className` | `string` | – | |
| `children` | `ReactNode` | – | |
| `onClick` | `MouseEventHandler<HTMLButtonElement>` | – | |

Also takes the other props of `<button>`.

### Popover.Content

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `position` | `'top'`, `'bottom'`, `'start'`, `'end'` | `'bottom'` | Side of the trigger the panel opens on. `start` / `end` follow the reading direction. Default `bottom`. |
| `align` | `'center'`, `'end'` | `'center'` | Alignment with the trigger along the line for `top` / `bottom`: `center` (default) or `end`, flush with the trigger's end edge (its right edge, its left under `dir="rtl"`) — for triggers near the end of the line. `end` also caps the width so the panel keeps 16px from the other side of the screen. Ignored for `start` / `end` positions. |
| `aria-label` | `string` | – | Accessible name of the dialog. Name it with this or `aria-labelledby`: a dialog needs a name. |
| `aria-labelledby` | `string` | – | Id of an element inside the panel, a heading say, that names the dialog, instead of `aria-label`. |
| `offset` | `number` | `8` | Distance from the trigger edge in px. Default 8. |
| `arrow` | `boolean` | `false` | Show a small arrow pointing to the trigger. Default false. |
| `width` | `string` | `'w-64'` | Tailwind width class. Default `w-64`. |
| `padding` | `string` | `'p-4'` | Tailwind padding class. Default `p-4`. |
| `className` | `string` | – | Classes added to the panel. |
| `children` | `ReactNode` | **required** | What the panel shows. It can hold controls, unlike a `Tooltip`. |

## UserMenu

The menu of the account, at the end of the top bar.

```tsx
import { LogOut, Settings } from 'lucide-react';
import { UserMenu } from '@sckyzo/cosmos-react';

export const AccountMenu = ({
  openSettings,
  signOut,
}: {
  openSettings?: () => void;
  signOut?: () => void;
}) => (
  <UserMenu align="end">
    <UserMenu.Trigger name="Ana Ruiz" />
    <UserMenu.Content>
      <UserMenu.Header name="Ana Ruiz" email="ana@example.com" />
      <UserMenu.Items>
        <UserMenu.Item icon={Settings} onClick={openSettings}>
          Settings
        </UserMenu.Item>
        <UserMenu.Separator />
        <UserMenu.Item icon={LogOut} intent="danger" onClick={signOut}>
          Sign out
        </UserMenu.Item>
      </UserMenu.Items>
    </UserMenu.Content>
  </UserMenu>
);
```

[Overlays/User Menu in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/overlays-user-menu--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `open` | `boolean` | – | Whether the menu is open, when controlled. |
| `defaultOpen` | `boolean` | `false`\* | Whether the menu is open at first, when uncontrolled. Default `false`. |
| `onOpenChange` | `(open: boolean) => void` | – | Called with the open state to move to. |
| `align` | `'start'`, `'end'` | `'end'` | Edge of the trigger the menu lines up with: where the text starts or ends. Default `end`. |
| `labels` | `Partial<UserMenuLabels>` | – | The texts its parts write (the trigger's and the menu's names), over `LabelsProvider`'s `userMenu` and the English defaults. |
| `children` | `ReactNode` | **required** | A `UserMenu.Trigger` and a `UserMenu.Content`. |

Types: [`UserMenuLabels`](#usermenulabels-type).

### UserMenu.Trigger

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `string` | **required** | Display name shown next to the avatar. Also used for initials fallback. |
| `avatarSrc` | `string` | – | Avatar image URL. Falls back to initials of `name`. |
| `hideName` | `boolean` | `false` | Hide the textual name (icon-only trigger). Useful on small viewports. |
| `className` | `string` | – | |

Also takes the other props of `<button>`, except `onClick` and `children`.

### UserMenu.Content

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `width` | `string` | `'w-56'` | Tailwind width class. Default `w-56` (224px). |
| `className` | `string` | – | Classes added to the panel of the menu. |
| `children` | `ReactNode` | **required** | What the menu shows: a `UserMenu.Header`, then `UserMenu.Items` with a `UserMenu.Separator` between them. |

### UserMenu.Header

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `string` | **required** | The user's name, and the initials of the avatar when it has no picture. |
| `email` | `string` | – | The line under the name. None when omitted. |
| `avatarSrc` | `string` | – | URL of the picture. The initials of `name` take its place when it is omitted or fails to load. |
| `badge` | `ReactNode` | – | Shown after the name on the same line, for what the user is here: a `Badge` with their role or plan. The name gives way to it (it truncates), the badge never shrinks. |
| `className` | `string` | – | Classes added to the root element. |

### UserMenu.Items

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | **required** | The `UserMenu.Item`s of one group. |

### UserMenu.Item

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | **required** | The label of the item, and its name. |
| `icon` | `ComponentType<{ className?: string; }>` | – | Icon before the label. |
| `intent` | `'neutral'`, `'danger'` | `'neutral'`\* | `danger` colors a destructive item (sign out, delete) red. Default `neutral`. |
| `closeOnClick` | `boolean` | `true` | Auto-close the menu after click. Default true. |

Also takes the other props of `<button>`, except `onSelect`.

### UserMenu.Separator

Takes no props.

### UserMenuLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `trigger` | `string` | `'User menu for'` | Read out before the user's name in the trigger's name. Default `User menu for`. |
| `menu` | `string` | `'User menu'` | Name of the menu. Default `User menu`. |
