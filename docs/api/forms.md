# Forms: props

<!-- Written by `make api-docs` from the TypeScript sources. Do not edit. -->

The props of the components of the Forms group. [All the groups](README.md).

A default is read in the code. One with a `*` is given by the comment of the prop alone.

## ActionPanel

One setting with its explanation and its button.

```tsx
import { ActionPanel, Button } from '@sckyzo/cosmos-react';

export const DeleteCluster = ({ onDelete }: { onDelete?: () => void }) => (
  <ActionPanel
    title="Delete this cluster"
    description="Its hosts, its alerts and its history are removed. This cannot be undone."
    layout="inline"
    action={
      <Button intent="danger" onClick={onDelete}>
        Delete
      </Button>
    }
  />
);
```

[Forms/Action Panel in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/forms-action-panel--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `ReactNode` | **required** | Section title (rendered as `<h3>`). |
| `description` | `ReactNode` | – | Body text shown under the title. |
| `action` | `ReactNode` | – | Trailing action — button, link, toggle, etc. |
| `layout` | `'stacked'`, `'inline'` | `'stacked'` | Layout. `stacked` (default): action sits below the description. `inline`: action floats at the top end. |
| `well` | `boolean` | `false` | Use a tinted gray surface instead of a white card. |
| `ref` | `Ref<HTMLDivElement>` | – | |
| `className` | `string` | – | |
| `children` | `ReactNode` | – | |

Also takes the other props of `<div>`.

## AvatarUploader

The photo of a profile, cropped to a 256px square before it is sent. `onCropped` gets the result as a data URL. Without a photo, the initials of `name` show.

```tsx
import { useState } from 'react';
import { AvatarUploader } from '@sckyzo/cosmos-react';

export function ProfilePhoto() {
  const [photo, setPhoto] = useState<string | null>(null);
  return (
    <AvatarUploader
      src={photo}
      name="Ana Ruiz"
      cropTo={256}
      onCropped={(dataUrl) => setPhoto(dataUrl)}
      onRemove={() => setPhoto(null)}
      maxSizeMB={2}
      helperText="PNG or JPEG, up to 2 MB."
    />
  );
}
```

[Forms/Avatar Uploader in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/forms-avatar-uploader--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `src` | `string \| null` | – | Current avatar URL (data URL or http). null/undefined → initials fallback. |
| `name` | `string` | – | Used for the initials fallback when `src` is empty. |
| `size` | `'md'`, `'lg'` | `'md'` | Visual size. `md` = 80px (default), `lg` = 96px. |
| `onRemove` | `() => void \| Promise<void>` | – | Called when the user clicks Remove. Hidden when omitted. |
| `loading` | `boolean` | – | Override the loading spinner externally (controlled). |
| `error` | `string` | – | External error message. Overrides any internal validation error. |
| `helperText` | `string` | – | Helper text below the actions. |
| `maxSizeMB` | `number` | `5` | Max file size in megabytes. Default 5. |
| `accept` | `string` | `'image/*'` | File picker accept attribute. Default `image/*`. |
| `disabled` | `boolean` | `false` | Disables the buttons that pick and remove the image, as `loading` does. |
| `labels` | `Partial<AvatarUploaderLabels>` | – | The texts it writes, over `LabelsProvider`'s `avatarUploader` and the English defaults. |
| `className` | `string` | – | Classes added to the root element. |

These sets of props exclude each other.

With `onUpload`:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `onUpload` | `(file: File) => void \| Promise<void>` | **required** | Called with the picked file once type/size validation has passed. |

With `cropTo` and `onCropped`:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `cropTo` | `number` | **required** | Crops the picked image to its centered square and redraws it at `cropTo` × `cropTo` pixels on a canvas, before `onCropped` gets it. `maxSizeMB` and the image type are checked first, on the picked file. An image the browser can't decode shows the `unreadable` error. |
| `onCropped` | `(dataUrl: string, file: File) => void \| Promise<void>` | **required** | Called with the cropped image as a PNG data URL, and the file it was cut from. |

Types: [`AvatarUploaderLabels`](#avataruploaderlabels-type).

### AvatarUploaderLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `upload` | `string` | `'Upload photo'` | The upload button while there is no photo. Default `Upload photo`. |
| `change` | `string` | `'Change photo'` | The upload button once there is a photo. Default `Change photo`. |
| `remove` | `string` | `'Remove'` | The remove button, shown with `onRemove`. Default `Remove`. |
| `helper` | `(maxSizeMB: number) => string` | `JPG, PNG or GIF — max 5 MB` | The line under the buttons when the host gives no `helperText`. Default `JPG, PNG or GIF — max 5 MB`. |
| `notImage` | `string` | `'Please select an image file'` | The error for a file that is not an image. Default `Please select an image file`. |
| `tooLarge` | `(maxSizeMB: number) => string` | `File too large — max 5 MB` | The error for a file over the limit. Default `File too large — max 5 MB`. |
| `failed` | `string` | `'Upload failed'` | The error when `onUpload` fails with something that carries no message. Default `Upload failed`. |
| `unreadable` | `string` | `'This image could not be read'` | The error when `cropTo` is set and the picked image can't be decoded. Default `This image could not be read`. |
| `uploading` | `string` | `'Uploading'` | Name of the spinner shown while the file goes up. Default `Uploading`. |
| `input` | `string` | `'Upload avatar'` | Name of the hidden file input. Default `Upload avatar`. |

## Calendar

Thin Cosmos wrapper around react-day-picker's `<DayPicker>`. All DayPicker
props are accepted (see https://daypicker.dev). Cosmos applies its own
Tailwind class names on top of the defaults so the calendar matches the
rest of the design system.

A day is named by the full date in the calendar's `locale`, prefixed with the
number it shows when the date writes it as an ordinal ("1, Thursday, October
1st, 2026"), so a voice user can say "click 1". Pass your own `components.Day`
and `components.DayButton` to name the days yourself.

The month slides when it changes, through react-day-picker's own `animate` option, over the
theme's base duration and in-out easing; the reduced setting stops it (the durations are 0).
Pass `animate={false}` to switch it off.

react-day-picker's structural styles are not imported here (a CSS import in
the bundle breaks `require` in Node): load `@sckyzo/cosmos-react/calendar.css`
once in your app.

A calendar always in view. It takes the props of react-day-picker; for a field that opens one, use `DatePicker`.

```tsx
import { useState } from 'react';
import { Calendar } from '@sckyzo/cosmos-react';

export function MaintenanceDay() {
  const [day, setDay] = useState<Date | undefined>(new Date(2027, 0, 17));
  return (
    <Calendar
      mode="single"
      selected={day}
      onSelect={setDay}
      defaultMonth={day}
      weekStartsOn={1}
      disabled={{ before: new Date(2027, 0, 1) }}
    />
  );
}
```

[Forms/Calendar in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/forms-calendar--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | – | Classes added to the root of the calendar, after its padding and text size. |
| `labels` | `Partial<CalendarLabels>` | – | The texts it writes (the names of the month buttons and dropdowns, of a day), over `LabelsProvider`'s `calendar` and the English defaults. They reach react-day-picker as its `labels`. The month and weekday names come from `locale`, not from here. react-day-picker's own `labels` (`labelNext`, `labelDayButton`…) go in the same prop and win over these. |
| `classNames` | `Partial<ClassNames>` | – | |
| `style` | `React.CSSProperties` | – | |
| `components` | `Partial<CustomComponents>` | – | |

Also takes the other props of `DayPicker` from `react-day-picker`.

Types: [`CalendarLabels`](#calendarlabels-type).

### CalendarLabels (type)

What a calendar writes: the names of its buttons, and of a day. The month and weekday names
come from react-day-picker's `locale`, not from here. A key the app gives reaches
react-day-picker as its `labels`; one it leaves out stays react-day-picker's, in the language
of the `locale` when that has its own.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `navigation` | `string` | `'Navigation bar'` | Name of the navigation bar that holds the month buttons. Default `Navigation bar`. |
| `previousMonth` | `string` | `'Go to the Previous Month'` | Name of the button to the month before. Default `Go to the Previous Month`. |
| `nextMonth` | `string` | `'Go to the Next Month'` | Name of the button to the month after. Default `Go to the Next Month`. |
| `monthDropdown` | `string` | `'Choose the Month'` | Name of the month dropdown, with `captionLayout="dropdown"`. Default `Choose the Month`. |
| `yearDropdown` | `string` | `'Choose the Year'` | Name of the year dropdown, with `captionLayout="dropdown"`. Default `Choose the Year`. |
| `day` | `(date: string, state: { today: boolean; selected: boolean; }) => string` | `Today, Thursday, May 7th, 2026, selected` | Name of a day: `date` is its full date, written by the calendar's `locale`, `state` says if it is today and if it is selected (a day with no `mode` is never). Default `Today, Thursday, May 7th, 2026, selected`. |
| `weekNumber` | `(week: number) => string` | `Week 12` | Name of a week number, with `showWeekNumber`. Default `Week 12`. |
| `weekNumberHeader` | `string` | `'Week Number'` | Name of the column of week numbers. Default `Week Number`. |

## CardCvcInput

The security code of a payment card (CVC, CVV, CID): digits only, 3 of them, or 4
for an Amex. A code longer than its brand allows is cut when the brand turns up, and `onChange`
is called with the shorter one. No `name` is set, so a plain form post never carries the code:
pass one if you mean it.

```tsx
import { CardCvcInput } from '@sckyzo/cosmos-react';
```

Used in the example of [`CardNumberInput`](#cardnumberinput).

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `required` | `boolean` | – | Marks the field required: an asterisk after the label, `required` and `aria-required` on the input. |
| `label` | `string` | – | The field's name, above it. Without it, give `aria-label`, or put the field in a `FormRow`, whose label it takes. |
| `description` | `string` | – | Helper text under the field. It stays when there is an error, above it. |
| `error` | `string` | – | Error message, under `description`. The page decides when and with which words. |
| `size` | `'sm'`, `'md'`, `'lg'` | `'md'`\* | Height and text size, aligned on Button's. Default `md`. |
| `labelTrailing` | `ReactNode` | – | Slot rendered next to the label text (e.g. a TooltipHelp). |
| `className` | `string` | – | Merged on the wrapper. |
| `value` | `string` | – | The security code as digits, when controlled. `''` is none. |
| `defaultValue` | `string` | `''` | Initial code, when uncontrolled. Empty when omitted. |
| `onChange` | `(value: string) => void` | – | Called with the digits. It is not checked: the code is complete at `cardCvcLength(brand)` digits, the page compares them when it chooses to. |
| `brand` | `'visa'`, `'mastercard'`, `'amex'`, `'discover'`, `'diners'`, `'jcb'`, `'unionpay'`, `null` | – | The brand the code belongs to: 4 digits for `'amex'`, 3 for any other brand and for `null`. Inside a CardFields group it follows the group's number, and a `brand` set here wins. |
| `placeholder` | `string` | – | |

Also takes the other props of `<input>`, except `type`, `inputMode`, `autoComplete` and `children`.

## CardExpiryInput

The expiry date of a payment card, shown as `MM / YY` while the value is
`MMYY`. A first digit from 2 to 9 becomes the month 02 to 09, Backspace takes the separator and
the digit before it together, and a pasted `12/2028` or `12 / 28` is accepted. No `name` is set,
so a plain form post never carries the date: pass one if you mean it.

```tsx
import { CardExpiryInput } from '@sckyzo/cosmos-react';
```

Used in the example of [`CardNumberInput`](#cardnumberinput).

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `required` | `boolean` | – | Marks the field required: an asterisk after the label, `required` and `aria-required` on the input. |
| `label` | `string` | – | The field's name, above it. Without it, give `aria-label`, or put the field in a `FormRow`, whose label it takes. |
| `description` | `string` | – | Helper text under the field. It stays when there is an error, above it. |
| `error` | `string` | – | Error message, under `description`. The page decides when and with which words. |
| `size` | `'sm'`, `'md'`, `'lg'` | `'md'`\* | Height and text size, aligned on Button's. Default `md`. |
| `labelTrailing` | `ReactNode` | – | Slot rendered next to the label text (e.g. a TooltipHelp). |
| `className` | `string` | – | Merged on the wrapper. |
| `value` | `string` | – | The expiry as `MMYY` (`'1228'` for December 2028), when controlled. `''` is none. |
| `defaultValue` | `string` | `''` | Initial expiry, when uncontrolled. Empty when omitted. |
| `onChange` | `(value: string) => void` | – | Called with `MMYY`, a partial one while it is typed. It is not checked: a month that exists and is not over is `expiryValid`, the page calls it when it chooses to. |
| `labels` | `Partial<CardExpiryInputLabels>` | – | The texts it writes, over `LabelsProvider`'s `cardExpiryInput` and the English defaults. |
| `placeholder` | `string` | – | |

Also takes the other props of `<input>`, except `type`, `inputMode`, `autoComplete` and `children`.

Types: [`CardExpiryInputLabels`](#cardexpiryinputlabels-type).

### CardExpiryInputLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `placeholder` | `string` | `'MM / YY'` | The placeholder when the host gives none. Default `MM / YY`. |

## CardFields

The three card fields as one group: a `<fieldset>` with a shared legend and error,
the number on its own line and the expiry and the code in two equal columns (still two at 375px),
and the brand handed from the number to the code through context, so an Amex asks four digits
with nothing to wire. The fields keep their own `error`; the group adds the card's. Each field is
also exported and works alone.

The number, the date and the code of a payment card, as one field. Send them to your payment provider: never to your own server.

```tsx
import { useState } from 'react';
import { Button, CardFields, type CardValue } from '@sckyzo/cosmos-react';

export function CardForm({ pay }: { pay?: (card: CardValue) => void }) {
  const [card, setCard] = useState<CardValue>({ number: '', expiry: '', cvc: '' });
  const [sent, setSent] = useState(false);
  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        setSent(true);
        if (card.number && card.expiry && card.cvc) pay?.(card);
      }}
    >
      <CardFields
        legend="Card"
        value={card}
        onChange={setCard}
        errors={
          sent
            ? {
                number: card.number ? undefined : 'Enter the number.',
                expiry: card.expiry ? undefined : 'Enter the date.',
                cvc: card.cvc ? undefined : 'Enter the code.',
              }
            : undefined
        }
      />
      <Button type="submit">Pay</Button>
    </form>
  );
}
```

[Forms/Card Fields in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/forms-card-fields--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `legend` | `string` | **required** | The group's name, drawn as its `<legend>` and read by a screen reader before each field. |
| `value` | `CardValue` | – | The three values, when controlled. |
| `defaultValue` | `CardValue` | `{ number: '', expiry: '', cvc: '' }` | Initial values, when uncontrolled. All empty when omitted. |
| `onChange` | `(value: CardValue) => void` | – | Called with the three values whenever one of them changes. |
| `errors` | `Partial<Record<CardFieldKey, string>>` | – | Error message under each field. The page decides when and with which words. |
| `error` | `string` | – | An error for the whole card ("Your card was declined."), under the three fields and read as the group's description. It is announced when it appears. |
| `labels` | `Partial<CardFieldsLabels>` | – | The texts it writes (the labels of the three fields), over `LabelsProvider`'s `cardFields` and the English defaults: `Card number`, `Expiry date` and `Security code`. |
| `size` | `'sm'`, `'md'`, `'lg'` | `'md'`\* | Height and text size of the three fields, aligned on Button's. Default `md`. |
| `required` | `boolean` | – | Marks the three fields required. |
| `disabled` | `boolean` | – | Disables the group and its three fields. |
| `onBrandChange` | `(brand: CardBrand \| null) => void` | – | Called when the brand the number points to changes, as `CardNumberInput`'s. |
| `inputRefs` | `Partial<Record<CardFieldKey, Ref<HTMLInputElement>>>` | – | Refs to the three `<input>`s, where focus belongs on the field a validation error names. |
| `className` | `string` | – | Merged on the `<fieldset>`. |

Types: [`CardValue`](#cardvalue-type), [`CardFieldKey`](#cardfieldkey-type), [`CardFieldsLabels`](#cardfieldslabels-type), [`CardBrand`](#cardbrand-type).

### CardValue (type)

What a card group holds: the number as digits, the expiry as `MMYY`, the code as digits.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `number` | `string` | **required** | The card number, digits only. |
| `expiry` | `string` | **required** | The expiry date as `MMYY`, without the slash the field draws. |
| `cvc` | `string` | **required** | The security code, digits only. |

### CardFieldKey (type)

A field of the card, by its key in `CardValue`.

```ts
type CardFieldKey = 'cvc' | 'expiry' | 'number';
```

### CardFieldsLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `number` | `string` | `'Card number'` | Label of the number field. Default `Card number`. |
| `expiry` | `string` | `'Expiry date'` | Label of the expiry field. Default `Expiry date`. |
| `cvc` | `string` | `'Security code'` | Label of the security code field. Default `Security code`. |

### CardBrand (type)

```ts
type CardBrand = 'visa' | 'mastercard' | 'amex' | 'discover' | 'diners' | 'jcb' | 'unionpay';
```

## CardNumberInput

The number of a payment card. Digits are grouped as they are typed (4-4-4-4,
an Amex 4-6-5) with the caret kept where it was, a pasted number with spaces or dashes is
accepted, and the brand the leading digits point to shows as text in a pill at the end of the
field. No `name` is set, so a plain form post never carries the number: pass one if you mean it.
Cosmos handles no real card data: a real checkout uses its payment provider's hosted fields.

The three fields of a card on their own, for a layout of yours. `CardFields` joins them into one.

```tsx
import { useState } from 'react';
import { CardCvcInput, CardExpiryInput, CardNumberInput } from '@sckyzo/cosmos-react';

export function CardInputs() {
  const [number, setNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');
  return (
    <div className="space-y-4">
      <CardNumberInput label="Card number" value={number} onChange={setNumber} />
      <div className="grid grid-cols-2 gap-4">
        <CardExpiryInput label="Expiry date" value={expiry} onChange={setExpiry} />
        <CardCvcInput label="Security code" value={cvc} onChange={setCvc} />
      </div>
    </div>
  );
}
```

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `required` | `boolean` | – | Marks the field required: an asterisk after the label, `required` and `aria-required` on the input. |
| `label` | `string` | – | The field's name, above it. Without it, give `aria-label`, or put the field in a `FormRow`, whose label it takes. |
| `description` | `string` | – | Helper text under the field. It stays when there is an error, above it. |
| `error` | `string` | – | Error message, under `description`. The page decides when and with which words. |
| `size` | `'sm'`, `'md'`, `'lg'` | `'md'` | Height and text size, aligned on Button's. Default `md`. |
| `labelTrailing` | `ReactNode` | – | Slot rendered next to the label text (e.g. a TooltipHelp). |
| `className` | `string` | – | Merged on the wrapper. |
| `value` | `string` | – | The card number as digits only (`4111111111111111`), when controlled. `''` is none. |
| `defaultValue` | `string` | `''` | Initial number, when uncontrolled. Empty when omitted. |
| `onChange` | `(digits: string) => void` | – | Called with the digits only, however the number is grouped on screen. It is not checked: the length for the brand and the Luhn checksum are `cardNumberLengths` and `luhnValid`, the page calls them when it chooses to. |
| `onBrandChange` | `(brand: CardBrand \| null) => void` | – | Called with the brand the leading digits point to (`'visa'`, `'amex'`…) and with `null` when they no longer do. Fires once on mount when the initial number has a brand. |
| `placeholder` | `string` | `'1234 1234 1234 1234'` | |

Also takes the other props of `<input>`, except `type`, `inputMode`, `autoComplete` and `children`.

Types: [`CardBrand`](#cardbrand-type).

## Checkbox

A box that ticks all the others, half ticked when only some are. For a plain list of options, use `CheckboxGroup`.

```tsx
import { useState } from 'react';
import { Checkbox } from '@sckyzo/cosmos-react';

const HOSTS = ['node-a01', 'node-a02', 'node-b01'];

export function HostPicker() {
  const [picked, setPicked] = useState(['node-a01']);
  const all = picked.length === HOSTS.length;
  return (
    <div className="flex flex-col items-start gap-2">
      <Checkbox
        label="All the hosts"
        description={`${picked.length} of ${HOSTS.length} picked`}
        checked={all}
        indeterminate={picked.length > 0 && !all}
        onChange={() => setPicked(all ? [] : HOSTS)}
      />
      {HOSTS.map((host) => (
        <Checkbox
          key={host}
          className="ms-6"
          label={host}
          checked={picked.includes(host)}
          onChange={(checked) =>
            setPicked(checked ? [...picked, host] : picked.filter((name) => name !== host))
          }
        />
      ))}
    </div>
  );
}
```

[Forms/Checkbox in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/forms-checkbox--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `ReactNode` | – | The text beside the box, and its name. Without it, name the box with `aria-label` or `aria-labelledby`. |
| `description` | `string` | – | A muted line under the label. |
| `onChange` | `(checked: boolean, e: ChangeEvent<HTMLInputElement>) => void` | – | Called with the next checked state. |
| `indeterminate` | `boolean` | `false` | When true, renders the indeterminate (minus) icon. Overrides `checked` visually. |
| `size` | `'sm'`, `'md'` | `'md'` | `md` (default) is an 18px box with `text-sm`, `sm` a 16px one with `text-xs`. |
| `className` | `string` | – | |
| `defaultChecked` | `boolean` | – | |
| `id` | `string` | – | |
| `ref` | `Ref<HTMLInputElement>` | – | |
| `disabled` | `boolean` | – | |
| `checked` | `boolean` | – | |

Also takes the other props of `<input>`, except `type` and `children`.

## CheckboxGroup

Several choices out of a few. The value is the list of what is checked.

```tsx
import { useState } from 'react';
import { CheckboxGroup } from '@sckyzo/cosmos-react';

export function AlertChannels() {
  const [channels, setChannels] = useState(['email']);
  return (
    <CheckboxGroup
      legend="Send alerts by"
      value={channels}
      onChange={setChannels}
      options={[
        { value: 'email', label: 'Email' },
        { value: 'sms', label: 'SMS', description: 'Critical alerts only.' },
        { value: 'webhook', label: 'Webhook' },
      ]}
      error={channels.length === 0 ? 'Pick one at least.' : undefined}
    />
  );
}
```

[Forms/Checkbox in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/forms-checkbox--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `legend` | `string` | – | The question the boxes answer, above them: the `<legend>` that names the group. |
| `description` | `string` | – | A muted line under the legend, above the boxes. |
| `value` | `string[]` | – | The `value` of each checked option, when controlled. |
| `defaultValue` | `string[]` | `[]` | The options checked at first, when uncontrolled. None when omitted. |
| `onChange` | `(value: string[]) => void` | – | Called with the whole list after a box is checked or unchecked. An option just checked comes last, whatever its place in `options`. |
| `options` | `CheckboxGroupOption[]` | **required** | The boxes, in the order shown. |
| `orientation` | `'vertical'`, `'horizontal'` | `'vertical'` | `vertical` puts one option per line, `horizontal` puts them in a row that wraps. |
| `error` | `string` | – | Error message in red, under the options. It changes nothing on the boxes themselves. |
| `name` | `string` | – | Shared `name` attribute for all checkboxes. |
| `size` | `'sm'`, `'md'` | `'md'` | Size of every box and of its label, as `Checkbox`'s. |
| `className` | `string` | – | Classes added to the root element. |

Types: [`CheckboxGroupOption`](#checkboxgroupoption-type).

### CheckboxGroupOption (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string` | **required** | What `value` and `onChange` hold for this option. Unique in the group. |
| `label` | `string` | **required** | The text beside the box, and its name. |
| `description` | `string` | – | A muted line under the option's label. |
| `disabled` | `boolean` | – | Dims this option alone: it can't be checked or unchecked, and stays in the value if it was there. |

## ColorInput

A colour as a row of named preset swatches (a radio group) and a hex field with a
preview square. The field keeps a draft while typing: `#abc`, `abc` and `#aabbcc` all give
`#aabbcc`, and only a valid hex reaches `onChange`. Leaving the field with an invalid draft shows
an error and keeps the value. There is no native colour input: it can't be styled and differs
per browser.

A color as a hexadecimal code, typed or picked, with a few ready.

```tsx
import { useState } from 'react';
import { ColorInput } from '@sckyzo/cosmos-react';

export function LabelColorField() {
  const [color, setColor] = useState('#2563eb');
  return (
    <ColorInput
      label="Color"
      value={color}
      onChange={setColor}
      presets={[
        { value: '#2563eb', label: 'Blue' },
        { value: '#0d9488', label: 'Teal' },
      ]}
    />
  );
}
```

[Forms/Color Input in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/forms-color-input--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `string` | – | The `id` of the control itself: its input, its button, or its group of radios. |
| `aria-label` | `string` | – | Names the control when no visible text does. It wins over the label of a `FormRow`. |
| `aria-labelledby` | `string` | – | Ids of the elements that name the control, ahead of `aria-label`. Without either, nor a `label` of its own, the control takes the label of the `FormRow` it sits in. |
| `aria-describedby` | `string` | – | Ids of the elements that describe the control. Without it, the description of the `FormRow` it sits in. |
| `label` | `string` | – | The field's name, above the swatches. Without it, the hex field takes `aria-label`, the label of the `FormRow` it sits in, or `labels.hex`. |
| `description` | `string` | – | Helper text under the field. It stays when there is an error, above it. |
| `error` | `string` | – | Error message, under `description`. It wins over the one shown for an invalid hex draft. |
| `size` | `'sm'`, `'md'`, `'lg'` | `'md'` | Height and text size of the hex field, aligned on Button's. Default `md`. |
| `required` | `boolean` | – | Marks the field required: an asterisk after the label and `aria-required` on the hex field. |
| `value` | `string` | – | The colour, as `#rrggbb`, when controlled. `''` is no colour. |
| `defaultValue` | `string` | `''` | Initial colour, when uncontrolled. None when omitted. |
| `onChange` | `(hex: string) => void` | – | Called with the lowercase `#rrggbb` when a preset is picked or a valid hex is typed. An invalid draft never reaches it. |
| `presets` | `ColorPreset[]` | – | The swatches above the field. Default: the eight Tailwind 500 hues. `[]` for the hex field alone. |
| `labels` | `Partial<ColorInputLabels>` | – | The texts it writes, over `LabelsProvider`'s `colorInput` and the English defaults. |
| `disabled` | `boolean` | `false` | Dims the swatches and the hex field: no color can be picked or typed. |
| `className` | `string` | – | Merged on the wrapper. |
| `ref` | `Ref<HTMLInputElement>` | – | Ref to the hex `<input>`. |

Types: [`ColorPreset`](#colorpreset-type), [`ColorInputLabels`](#colorinputlabels-type).

### ColorPreset (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string` | **required** | The colour as a hex: `#14b8a6`, `#1ba` or `14b8a6`. Stored lowercase as `#rrggbb`. |
| `label` | `string` | **required** | The colour's name ("Teal"): what a screen reader announces, never the hex alone. |

### ColorInputLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `presets` | `string` | `'Preset colours'` | Name of the group of swatches. Default `Preset colours`. |
| `hex` | `string` | `'Hex value'` | Name of the hex field when it has no label of its own. Default `Hex value`. |
| `invalid` | `string` | `'Enter a hex colour, such as #14b8a6.'` | The error under a hex field left with an invalid draft. Default `Enter a hex colour, such as #14b8a6.` |
| `red` | `string` | `'Red'` | Name of the default red swatch. Default `Red`. |
| `orange` | `string` | `'Orange'` | Name of the default orange swatch. Default `Orange`. |
| `amber` | `string` | `'Amber'` | Name of the default amber swatch. Default `Amber`. |
| `green` | `string` | `'Green'` | Name of the default green swatch. Default `Green`. |
| `teal` | `string` | `'Teal'` | Name of the default teal swatch. Default `Teal`. |
| `blue` | `string` | `'Blue'` | Name of the default blue swatch. Default `Blue`. |
| `violet` | `string` | `'Violet'` | Name of the default violet swatch. Default `Violet`. |
| `pink` | `string` | `'Pink'` | Name of the default pink swatch. Default `Pink`. |

## Combobox

A field that filters its options as you type, and keeps the value of the one picked. `secondary` is a second line on an option.

```tsx
import { useState } from 'react';
import { Combobox } from '@sckyzo/cosmos-react';

const HOSTS = [
  { value: 'a01', label: 'node-a01', secondary: 'Paris' },
  { value: 'a02', label: 'node-a02', secondary: 'Paris' },
  { value: 'b01', label: 'node-b01', secondary: 'Lyon' },
];

export function HostField() {
  const [host, setHost] = useState('');
  return (
    <Combobox
      label="Host"
      placeholder="Search a host"
      options={HOSTS}
      value={host}
      onChange={setHost}
      helperText={host ? `Picked: ${host}` : undefined}
    />
  );
}
```

The options come from an API: the field waits for them, then searches them as you type. It searches the options it holds, so give it the whole list.

```tsx
import { useEffect, useState } from 'react';
import { Combobox, type ComboboxOption } from '@sckyzo/cosmos-react';

const fetchProjects = async (): Promise<ComboboxOption[]> => {
  const response = await fetch('/api/projects');
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const projects: { id: string; name: string }[] = await response.json();
  return projects.map(({ id, name }) => ({ value: id, label: name }));
};

export function ProjectField({ load = fetchProjects }: { load?: typeof fetchProjects }) {
  const [options, setOptions] = useState<ComboboxOption[]>();
  const [failed, setFailed] = useState(false);
  const [project, setProject] = useState('');

  useEffect(() => {
    let current = true;
    load().then(
      (list) => current && setOptions(list),
      () => current && setFailed(true)
    );
    return () => {
      current = false;
    };
  }, [load]);

  return (
    <Combobox
      label="Project"
      placeholder={options || failed ? 'Search a project' : 'Loading…'}
      options={options ?? []}
      disabled={!options}
      error={failed ? 'The projects could not be loaded.' : undefined}
      value={project}
      onChange={setProject}
    />
  );
}
```

[Forms/Combobox in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/forms-combobox--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `ReactNode` | – | The field's name, above it. Without it, give `aria-label`. |
| `aria-label` | `string` | – | Names the input when there is no visible `label`, as for a field in a table row or a grid of lines. A `label` wins: the name is the one on screen. |
| `value` | `string` | – | Selected option value, when controlled. With `allowCustomValue` it is also any text the host holds as the value. |
| `defaultValue` | `string` | – | Initial option value, when uncontrolled. None selected when omitted. |
| `onChange` | `(value: string) => void` | – | Called when the user picks an option, with its `value`. With `allowCustomValue` it is also called on every keystroke, with the text typed. |
| `onSelect` | `(option: ComboboxOption) => void` | – | Called with the option the user picks (a click, or Enter on the active option). Typed text never fires it, which is how `allowCustomValue` tells a pick from typing. |
| `allowCustomValue` | `boolean` | `false` | Accepts the text typed as the value, when no option is picked: a field that suggests a catalogue and lets the user write their own entry. The text is the value (`onChange` fires on every keystroke) and stays in the field when focus leaves. Nothing is active until an arrow key moves there, so Enter keeps the text and lets an enclosing form submit; the list closes when no option matches, unless `labels.emptyCustom` is set. Keep the `value` of the options out of what people type: a text equal to one names that option. Default `false`: the typed text is only a filter, and the field goes back to the selected option when focus leaves. |
| `options` | `ComboboxOption[]` | **required** | The options, in the order listed. Typing keeps the ones whose `label` contains the text, whatever the case. |
| `placeholder` | `string` | – | Shown in the field while it is empty. None when omitted. |
| `labels` | `Partial<ComboboxLabels>` | – | The texts it writes, over `LabelsProvider`'s `combobox` and the English defaults. |
| `disabled` | `boolean` | `false` | Disable the input + dropdown. |
| `helperText` | `string` | – | Helper text under the input. |
| `error` | `string` | – | Error message — replaces helperText when set. |
| `size` | `'sm'`, `'md'`, `'lg'` | `'md'` | Height and text size, aligned on Button's. Default `md`. |
| `required` | `boolean` | – | Marks the field required: an asterisk after the label and `aria-required` on the input. |
| `className` | `string` | – | Classes added to the root element. |
| `ref` | `Ref<HTMLInputElement>` | – | Ref to the `<input role="combobox">`, not to the toggle button. |
| `open` | `boolean` | – | Open state of the list, when controlled. |
| `defaultOpen` | `boolean` | `false` | Initial open state, when uncontrolled. Default `false`. |
| `onOpenChange` | `(open: boolean) => void` | – | Called with the open state to move to. |

Types: [`ComboboxOption`](#comboboxoption-type), [`ComboboxLabels`](#comboboxlabels-type).

### ComboboxOption (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string` | **required** | What `value` and `onChange` hold for this option. Unique in the list. |
| `label` | `string` | **required** | The text of the option: what the list shows, what the typed text is searched in, and what the field shows once it is picked. |
| `secondary` | `ReactNode` | – | Optional secondary text shown to the right. |
| `leading` | `ReactNode` | – | Optional status dot/icon shown to the left. |
| `disabled` | `boolean` | – | Keeps the option in the list, dimmed: it can't be picked. |

### ComboboxLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `empty` | `string` | `'No matches found.'` | The line the open list shows when no option matches the typed text. Default `No matches found.` |
| `emptyCustom` | `string` | – | With `allowCustomValue`, the line the open list shows when nothing matches: the typed text is accepted, so the list stays closed unless this is set ("Press Enter to use this text."). None by default. |
| `toggle` | `string` | `'Toggle options'` | Name of the button that opens and closes the list. Default `Toggle options`. |

## DatePicker

One date, between two limits. `onChange` gets `undefined` when the date is cleared.

```tsx
import { useState } from 'react';
import { DatePicker } from '@sckyzo/cosmos-react';

export function DueDate() {
  const [due, setDue] = useState<Date | null>(null);
  return (
    <DatePicker
      label="Due date"
      value={due}
      onChange={(date) => setDue(date ?? null)}
      fromDate={new Date(2027, 0, 1)}
      toDate={new Date(2027, 11, 31)}
      weekStartsOn={1}
    />
  );
}
```

A range of dates with shortcuts beside the calendar, up to today. After the first click `to` is `undefined`: wait for both dates before loading anything.

```tsx
import { useState } from 'react';
import { DatePicker, type DateRange, type DateRangePreset } from '@sckyzo/cosmos-react';

const daysBefore = (date: Date, days: number) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate() - days);

const PRESETS: DateRangePreset[] = [
  { label: 'Last 7 days', range: (today) => ({ from: daysBefore(today, 6), to: today }) },
  { label: 'Last 30 days', range: (today) => ({ from: daysBefore(today, 29), to: today }) },
];

export function ReportPeriod({ load }: { load?: (from: Date, to: Date) => void }) {
  const [range, setRange] = useState<DateRange>({ from: undefined, to: undefined });
  return (
    <DatePicker
      mode="range"
      label="Period"
      value={range}
      onChange={(next) => {
        setRange(next);
        if (next.from && next.to) load?.(next.from, next.to);
      }}
      toDate={new Date()}
      presets={PRESETS}
    />
  );
}
```

[Forms/Date Picker in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/forms-date-picker--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | – | The field's name, above it. In a range it points at the start trigger. |
| `description` | `string` | – | A hint under the field. It stays when there is an error, above it. |
| `error` | `string` | – | The error, under the description: a red message, and `aria-invalid` on the field. |
| `size` | `'sm'`, `'md'`, `'lg'` | `'md'` | Height and text size of the trigger(s), aligned on Button's. Default `md`. |
| `required` | `boolean` | – | Marks the field required: an asterisk after the label. A button can't carry `aria-required`, so the label also tells assistive technology ("required"). |
| `disabled` | `boolean` | `false` | Dims the trigger, both of them in a range: the calendar can't be opened. |
| `fromDate` | `Date` | – | Earliest selectable date (inclusive). |
| `toDate` | `Date` | – | Latest selectable date (inclusive). |
| `fromYear` | `number` | – | First year the calendar goes to, from January. Not read when `fromDate` is set. Default: ten years before this one. |
| `toYear` | `number` | – | Last year the calendar goes to, through December. Not read when `toDate` is set. Default: ten years after this one. |
| `captionLayout` | `'dropdown'`, `'dropdown-months'`, `'dropdown-years'`, `'label'` | `'dropdown'` | Caption style. `dropdown` (default) shows month + year as `<select>`s. |
| `showTodayButton` | `boolean` | `true` | Single mode only — show a `labels.today` shortcut button below the calendar. Default `true`. |
| `format` | `(date: Date) => string` | `DD MMM YYYY`\* | Custom formatter for displayed dates. Default `DD MMM YYYY` in `LabelsProvider`'s `locale` (the browser's without one). |
| `calendarLocale` | `CalendarProps['locale']` | – | The calendar's locale, a date-fns `Locale` (`import { fr } from 'react-day-picker/locale'`): the names of the months and weekdays, and the first day of the week. Default English. |
| `weekStartsOn` | `0`, `1`, `2`, `3`, `4`, `5`, `6` | – | The first day of the calendar's week, from 0 (Sunday) to 6 (Saturday): `1` starts it on Monday, as `EventCalendar` does. Wins over `calendarLocale`'s. Default: `calendarLocale`'s, Sunday in English. |
| `calendarFooter` | `ReactNode` | – | Single mode only — fully replace the default footer (Today button) with custom JSX. |
| `labels` | `Partial<DatePickerLabels>` | – | The texts it writes, over `LabelsProvider`'s `datePicker` and the English defaults. |
| `fullWidth` | `boolean` | `false` | Stretch the trigger(s) to fill the parent. |
| `aria-describedby` | `string` | – | Ids of more elements that describe the trigger(s), read after the field's own `error` or `description`. |
| `className` | `string` | – | Classes added to the root element. |
| `open` | `boolean` | – | Open state of the calendar, when controlled. Opened this way, it anchors to the trigger the label points at, as a click on it does. |
| `defaultOpen` | `boolean` | `false` | Initial open state of the calendar, when uncontrolled. Default `false`. |
| `onOpenChange` | `(open: boolean) => void` | – | Called with the open state to move to. |
| `ref` | `Ref<HTMLButtonElement>` | – | Ref to the trigger `<button>` the label points at: the only one in `single` mode, the start date's in `range` mode. |

These sets of props exclude each other.

With `mode` left out or set to `'single'`:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `mode` | `'single'` | – | One date, picked from one trigger: what the picker does when `mode` is omitted. |
| `value` | `Date \| null` | – | The date, when controlled. `null` is an empty date the app holds. `undefined` after a date empties the field too, so the `undefined` of `onChange` can be passed back; a field that has only had `undefined` keeps its own date. |
| `defaultValue` | `Date` | – | The date picked at first, when uncontrolled. None when omitted. |
| `onChange` | `(date: Date \| undefined) => void` | – | Called with the date picked, and with `undefined` when the picked day is clicked again, which clears it. |
| `placeholder` | `string` | `labels.placeholder`\* | Placeholder for the (single) trigger. Default `labels.placeholder`. |

With `mode` set to `'range'`:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `mode` | `'range'` | **required** | A start and an end, each with its trigger, picked in the same calendar. |
| `value` | `DateRange` | – | The range, when controlled. `{ from: undefined, to: undefined }` is the empty one. |
| `defaultValue` | `DateRange` | – | The range at first, when uncontrolled. Empty when omitted. |
| `onChange` | `(range: DateRange) => void` | – | Called with the range. After the first day picked in the calendar `to` is `undefined`. |
| `fromPlaceholder` | `string` | `labels.fromPlaceholder`\* | Placeholder for the FROM trigger. Default `labels.fromPlaceholder`. |
| `toPlaceholder` | `string` | `labels.toPlaceholder`\* | Placeholder for the TO trigger. Default `labels.toPlaceholder`. |
| `presets` | `DateRangePreset[]` | – | Buttons beside the calendar that set the range in one click ("Last 7 days", "This month"). Picking one sets the range, as picking its two days would, and closes the calendar. The one whose days are the current range is marked `aria-current`, and one that falls outside `fromDate` or `toDate` is disabled. Below `sm` they sit under the calendar and wrap; from `sm` up they are a column at its end, after it in the tab order at every width. |
| `today` | `Date` | – | The date `presets` count from, and the one the calendar marks as today. Default now. Pass a fixed date to test the dates a preset makes. A preset gets it at the start of its day. |

Types: [`DatePickerLabels`](#datepickerlabels-type), [`DateRange`](#daterange-type), [`DateRangePreset`](#daterangepreset-type), [`Calendar`](#calendar).

### DatePickerLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `placeholder` | `string` | `'Pick a date'` | The placeholder of the single date trigger when the host gives none. Default `Pick a date`. |
| `fromPlaceholder` | `string` | `'Start date'` | The placeholder of the start date trigger of a range. Default `Start date`. |
| `toPlaceholder` | `string` | `'End date'` | The placeholder of the end date trigger of a range. Default `End date`. |
| `to` | `string` | `'to'` | The word between the two triggers of a range. Default `to`. |
| `today` | `string` | `'Today'` | The footer button that picks today, in `single` mode. Default `Today`. |
| `clear` | `string` | `'Clear'` | The footer button that empties a range. Default `Clear`. |
| `done` | `string` | `'Done'` | The footer button that closes the calendar of a range. Default `Done`. |
| `presets` | `string` | `'Date range presets'` | Name of the group of range presets. Default `Date range presets`. |
| `calendar` | `string` | `'Calendar'` | Name of the calendar panel when the field has no label. Default `Calendar`. |
| `calendarOf` | `(label: string) => string` | `Due date calendar` | Name of the calendar panel of a field labelled `label`. Default `Due date calendar`. |
| `required` | `string` | `'(required)'` | Read after the label of a required field, for assistive technology only. Default `(required)`. |

### DateRange (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `from` | `Date` | **required** | The first day, included. `undefined` while none is picked. |
| `to` | `Date` | **required** | The last day, included. `undefined` until it is picked. |

### DateRangePreset (type)

A button of the range picker that sets the range in one click.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | **required** | The text of the button: "Last 7 days". |
| `range` | `DateRange \| ((today: Date) => DateRange)` | **required** | The range it sets: fixed, or a function of today (see `today`) for one that moves with the date: `(today) => ({ from: subDays(today, 6), to: today })`. |

## Dropzone

A zone to drop files on, and the queue that shows each one on its way. The app sends the files and keeps their state.

```tsx
import { useState } from 'react';
import { Dropzone, UploadQueue, type UploadQueueItem } from '@sckyzo/cosmos-react';

export function DocumentsUpload({
  send = async () => {},
}: {
  send?: (file: File) => Promise<void>;
}) {
  const [items, setItems] = useState<UploadQueueItem[]>([]);
  const [error, setError] = useState<string>();

  const update = (id: string, next: Partial<UploadQueueItem>) =>
    setItems((current) => current.map((item) => (item.id === id ? { ...item, ...next } : item)));

  const add = (files: File[]) => {
    setError(undefined);
    for (const file of files) {
      const id = crypto.randomUUID();
      const { name, size } = file;
      setItems((current) => [...current, { id, name, size, status: 'uploading' }]);
      send(file).then(
        () => update(id, { status: 'done' }),
        () => update(id, { status: 'failed', error: 'The upload failed.' })
      );
    }
  };

  return (
    <div className="space-y-4">
      <Dropzone
        label="Documents"
        description="PDF, up to 10 MB each."
        accept=".pdf"
        multiple
        maxSize={10_000_000}
        hideFileList
        onFilesAdded={add}
        onReject={([first]) => setError(`${first.file.name} was refused.`)}
        error={error}
      />
      <UploadQueue
        items={items}
        onRemove={(id) => setItems((current) => current.filter((item) => item.id !== id))}
      />
    </div>
  );
}
```

[Forms/Dropzone in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/forms-dropzone--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | – | The name of the zone, above it, read before the text inside. Without it that text is the name. |
| `description` | `string` | – | A line inside the zone, such as the types and the size accepted. Not drawn when `children` replaces the content. |
| `error` | `string` | – | Error message under the zone, with a red border. It takes the place of the zone's own message about a file it turned down. |
| `multiple` | `boolean` | `false` | Accepts several files, and adds the new ones to the list. Without it the zone keeps one file, and a new one replaces it. |
| `accept` | `string` | – | The types accepted, as in a file input: MIME types and extensions separated by commas (`image/*,.pdf`). Checked on a drop too. Any file when omitted. |
| `disabled` | `boolean` | `false` | Dims the zone, which then opens no file dialog, takes no drop and leaves the tab order. The files listed stay, and their remove buttons are disabled. |
| `onChange` | `(files: File[]) => void` | – | Called with the new list of accepted files. |
| `value` | `File[]` | – | Controlled file list. |
| `onFilesAdded` | `(files: File[]) => void` | – | Called with only the files just accepted, in the order they came, so the host can start uploading them. `onChange` and `value` are unchanged: they carry the whole list. Not called when nothing was accepted. |
| `onReject` | `(rejections: DropzoneRejection[]) => void` | – | Switches the zone to per-file validation: the valid files of a drop are accepted, and the others come here one by one with their reason (type, size, or `maxFiles` once the list is full). The zone then draws no error line of its own, the host reports them (`error`, a toast, an `UploadQueue` row). Without it, one invalid file rejects the whole drop, as before. |
| `maxFiles` | `number` | – | Cap on file count when `multiple` is true. |
| `maxSize` | `number` | – | Max bytes per file. |
| `children` | `ReactNode` | – | Custom content shown inside the drop area (overrides defaults). |
| `hideFileList` | `boolean` | `false` | Hide the file list rendered below the drop area. Default `false`. |
| `className` | `string` | – | Classes added to the root element. |
| `labels` | `Partial<DropzoneLabels>` | – | The texts it writes, over `LabelsProvider`'s `dropzone` and the English defaults. |
| `ref` | `Ref<HTMLDivElement>` | – | Ref to the drop area (`<div role="button">`), the focusable element, not the hidden file input. |

Types: [`DropzoneRejection`](#dropzonerejection-type), [`DropzoneLabels`](#dropzonelabels-type).

### DropzoneRejection (type)

A file `Dropzone` turned down, and why, in the words it would have shown.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `file` | `File` | **required** | The file turned down. |
| `reason` | `string` | **required** | Why, in the words of `labels`: its type, its size, or a list already full. |

### DropzoneLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `upload` | `string` | `'Click to upload'` | The link-coloured start of the prompt. Default `Click to upload`. |
| `orDrop` | `string` | `'or drag and drop'` | The rest of the prompt, after a space. Default `or drag and drop`. |
| `notAllowed` | `(name: string, accept: string) => string` | `"photo.gif" type not allowed (image/png).` | The error for a file of a type `accept` turns down. Default `"photo.gif" type not allowed (image/png).` |
| `tooLarge` | `(name: string, size: string) => string` | `"photo.png" exceeds 2.0 MB.` | The error for a file over `maxSize`; `size` is `maxSize` written by `fileSize`. Default `"photo.png" exceeds 2.0 MB.` |
| `tooMany` | `(max: number) => string` | `Too many files (max 3).` | The error when a drop goes over `maxFiles`. Default `Too many files (max 3).` |
| `reasonNotAllowed` | `(accept: string) => string` | `Type not allowed (image/png).` | The `reason` of an `onReject` rejection for a type that is not allowed. Default `Type not allowed (image/png).` |
| `reasonTooLarge` | `(size: string) => string` | `Exceeds 2.0 MB.` | The `reason` of an `onReject` rejection for a file over `maxSize`. Default `Exceeds 2.0 MB.` |
| `reasonTooMany` | `(max: number) => string` | `Too many files (max 3).` | The `reason` of an `onReject` rejection once the list is full. Default `Too many files (max 3).` |
| `remove` | `(name: string) => string` | `Remove photo.png` | Name of the button that removes a file from the list. Default `Remove photo.png`. |
| `fileSize` | `(bytes: number) => string` | `2.0 MB` | A size in bytes, as shown next to a file and in the errors. Default `2.0 MB`. |

## ErrorSummary

`ErrorSummary` — the banner a form shows when it could not be submitted: how many fields need
attention, and a link to each that moves the focus to it. Put it above the form, where it is
seen, and draw each field's own message under the field.

    <ErrorSummary errors={[{ field: 'booking-url', label: 'Booking URL' }]} />

It is an `AlertBanner` in `danger`, so a screen reader announces it as it appears.

```tsx
import { ErrorSummary } from '@sckyzo/cosmos-react';
```

Used in the example of [`Input`](#input).

[Forms/Error Summary in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/forms-error-summary--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `errors` | `ErrorSummaryItem[]` | **required** | One entry per field in error, in the order of the page. Nothing is drawn for an empty list. |
| `title` | `string` | `labels.title`\* | Bold first line of the banner. Default `labels.title`, "There is a problem". |
| `labels` | `Partial<ErrorSummaryLabels>` | – | The texts it writes, over `LabelsProvider`'s `errorSummary` and the English defaults. |
| `className` | `string` | – | Classes added to the root element. |

Types: [`ErrorSummaryItem`](#errorsummaryitem-type), [`ErrorSummaryLabels`](#errorsummarylabels-type).

### ErrorSummaryItem (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `field` | `string` | **required** | The `id` of the field, or of any box around it. The link focuses the field if that is the field, else the first enabled control inside it (input, select, textarea or button). |
| `label` | `string` | **required** | What the link says: the name of the field ("Booking URL"). |

### ErrorSummaryLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | `'There is a problem'` | The bold first line of the banner when the host gives no `title`. Default `There is a problem`. |
| `message` | `(count: number, links: ReactNode[]) => ReactNode` | `Fix 3 fields and try again: A, B and C need attention.` | The sentence under the title. It gets the number of fields and a link to each, in order, and returns what to draw around them. Default `Fix 3 fields and try again: A, B and C need attention.` (`Fix 1 field and try again: A needs attention.`). |

## FileInput

A field for a file, with its name and size once picked. For a zone to drop files on, use `Dropzone`.

```tsx
import { useState } from 'react';
import { FileInput } from '@sckyzo/cosmos-react';

export function LicenceField() {
  const [file, setFile] = useState<File>();
  return (
    <FileInput
      label="Licence"
      description="The .lic file you received by email."
      accept=".lic"
      showSize
      onChange={([picked]) => setFile(picked)}
      error={file && file.size > 1_000_000 ? 'This file is too large.' : undefined}
    />
  );
}
```

[Forms/File Input in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/forms-file-input--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `placeholder` | `string` | `labels.placeholder`\* | Placeholder when no file is selected. Default `labels.placeholder`, "No file chosen". |
| `label` | `string` | – | The field's name, above it. Without it, give `aria-label`. |
| `description` | `string` | – | A hint under the field. It stays when there is an error, above it. |
| `error` | `string` | – | The error, under the description: a red border and message, and `aria-invalid`. |
| `onChange` | `(files: File[]) => void` | – | Called with the array of selected files. |
| `showSize` | `boolean` | `true` | Show file size next to the name. Default true. |
| `labels` | `Partial<FileInputLabels>` | – | The texts it writes, over `LabelsProvider`'s `fileInput` and the English defaults. |
| `className` | `string` | – | |
| `id` | `string` | – | |
| `aria-describedby` | `string` | – | |
| `ref` | `Ref<HTMLInputElement>` | – | |
| `disabled` | `boolean` | – | |
| `name` | `string` | – | |
| `accept` | `string` | – | |
| `multiple` | `boolean` | – | |

Also takes the other props of `<input>`, except `type` and `value`.

Types: [`FileInputLabels`](#fileinputlabels-type).

### FileInputLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `browse` | `string` | `'Browse'` | The button that opens the file picker. Default `Browse`. |
| `placeholder` | `string` | `'No file chosen'` | What the field says while no file is chosen, when the host gives no `placeholder`. Default `No file chosen`. |
| `file` | `(name: string, size?: string) => string` | `report.pdf — 1.2 MB` | One file chosen; `size` is `undefined` with `showSize={false}`. Default `report.pdf — 1.2 MB`. |
| `files` | `(count: number, total?: string) => string` | `3 files — 4.5 MB total` | Several files chosen; `total` is `undefined` with `showSize={false}`. Default `3 files — 4.5 MB total`. |
| `fileSize` | `(bytes: number) => string` | `1.2 MB` | A size in bytes. Default `1.2 MB`. |

## FormFooter

```tsx
import { FormFooter } from '@sckyzo/cosmos-react';
```

Used in the example of [`Input`](#input).

[Forms/Form Footer in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/forms-form-footer--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `onCancel` | `() => void` | – | Cancel button handler. Hidden when omitted. |
| `submitting` | `boolean` | `false` | When true, the submit button shows a spinner and is disabled. |
| `submitDisabled` | `boolean` | `false` | Disable the submit button (e.g. form invalid / not dirty). |
| `submitVariant` | `'primary'`, `'secondary'`, `'ghost'`, `'soft'`, `'link'` | `'primary'` | Emphasis of the submit button. Default `primary`. |
| `submitIntent` | `'brand'`, `'success'`, `'warning'`, `'danger'` | `'brand'` | Meaning of the submit button. `danger` for a destructive submit. Default `brand`. |
| `formId` | `string` | – | Form name attribute (used by submit when the button is outside the form). |
| `align` | `'end'`, `'between'` | `'end'` | Where to render the buttons: `end` is the end edge (the left one in right to left). Default `end`. |
| `bordered` | `boolean` | `true` | Render a top border separator. Default `true`. |
| `sticky` | `boolean` | `false` | A bar stuck to the bottom of its scroll container (the nearest scrollable ancestor, or the page): a raised surface, border, shadow and padding of its own, so `bordered` does not apply. While it is mounted it sets `scroll-padding-bottom` on that container to its own height plus its 16px offset, so a field that takes the focus is scrolled clear of the bar, and puts the previous value back when it goes: the one it read when it mounted, or the first footer's of the container. The container is found once, when the footer mounts (a footer moved to another scroll box mounts again), and the offset is the `bottom` the bar has at each measure. With two sticky footers in one container the last one mounted wins. Default `false`. |
| `submitDescribedBy` | `string` | – | Id of the element that says why the submit button is disabled, for its `aria-describedby`. |
| `extra` | `ReactNode` | – | Optional content shown opposite the buttons (helper text, last-saved indicator…). |
| `children` | `ReactNode` | – | Replace the entire button row (still keeps padding + border). |
| `labels` | `Partial<FormFooterLabels>` | – | The texts it writes, over `LabelsProvider`'s `formFooter` and the English defaults. |
| `className` | `string` | – | Classes added to the root element. |

Types: [`FormFooterLabels`](#formfooterlabels-type).

### FormFooterLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `cancel` | `string` | `'Cancel'` | The cancel button, shown with `onCancel`. Default `Cancel`. |
| `submit` | `string` | `'Save changes'` | The submit button. Default `Save changes`. |

## FormRow

Horizontal setting row : label (+ optional description and help)
at the start, control at the end. Below `sm` the label and its description stack
above the control, which takes the row's width; a switch (`Toggle`) stays beside its
label, as phones show a setting that turns on and off. Pair multiple FormRows inside a
`divide-y` container to build settings panels. The Cosmos controls inside (Input, Textarea,
Select, Toggle, NumberInput, PhoneInput, SearchInput, SegmentedControl, ColorInput, IconPicker,
MarkStylePicker, the card fields, AccentPicker, OptionPicker, PalettePicker) take the label as
their name and the description as their description, unless they have a name of their own
(`aria-label`, or their `label` when they have one). Any other control takes a function as
`children` and puts the ids it is given on itself, or has its own `aria-label`.

The rows of a settings page: the name and its explanation on one side, the control on the other. The function gives the ids that name a control with no label of its own.

```tsx
import { useState } from 'react';
import { Checkbox, FormRow, NumberInput, Slider, TimePicker } from '@sckyzo/cosmos-react';

export function AlertSettings() {
  const [minutes, setMinutes] = useState(5);
  const [load, setLoad] = useState(80);
  const [time, setTime] = useState('08:00');
  const [weekend, setWeekend] = useState(true);
  return (
    <div className="space-y-4">
      <FormRow label="Wait" description="How long a host is silent before an alert.">
        {({ labelId, descriptionId }) => (
          <NumberInput
            aria-labelledby={labelId}
            aria-describedby={descriptionId}
            value={minutes}
            onChange={setMinutes}
            min={1}
            max={60}
            integer
            unit="min"
          />
        )}
      </FormRow>
      <FormRow label="Load" description="Warn above this share.">
        <div className="w-48">
          <Slider
            label="Load"
            value={load}
            onChange={(value) => setLoad(Number(value))}
            formatValue={(value) => `${value}%`}
          />
        </div>
      </FormRow>
      <FormRow label="Daily report">
        {({ labelId }) => <TimePicker aria-labelledby={labelId} value={time} onChange={setTime} />}
      </FormRow>
      <FormRow label="Weekend">
        <Checkbox label="Send alerts" checked={weekend} onChange={setWeekend} />
      </FormRow>
    </div>
  );
}
```

[Forms/Form Row in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/forms-form-row--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `ReactNode` | **required** | The setting's name. A node may carry a sign beside the words (a warning); its text names the control, so mark a decorative icon `aria-hidden` or give a meaningful one a name of its own. |
| `description` | `string` | – | A muted line under the label, read as the description of the control. |
| `tooltip` | `string` | – | Renders a `(?)` help icon next to the label. |
| `children` | `ReactNode \| ((ids: FormRowIds) => ReactNode)` | **required** | The control. A function gets the ids of the label and the description, for a control that does not read the row by itself (a native `<select>`): `aria-labelledby={labelId}` and `aria-describedby={descriptionId}`. A wrapper component between the row and the control swallows what a `cloneElement` would hand it, so the ids come as arguments. |
| `className` | `string` | – | Classes added to the root element. |

Types: [`FormRowIds`](#formrowids-type).

### FormRowIds (type)

What a FormRow hands to its control: the id of its label and, if it has one, of its description.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `labelId` | `string` | **required** | The `id` of the row's label, for the control's `aria-labelledby`. |
| `descriptionId` | `string` | – | The `id` of the row's description, for `aria-describedby`. `undefined` when the row has none. |

## IconPicker

A field that picks one icon from a list the app gives: a sidebar link's icon, a
category's. The trigger is an icon button that shows the picked icon (a dashed circle for none,
or for a name in no list). It is named by the field (a FormRow's label, the app's `aria-label`,
else "Icon"), then by the picked icon's name: "Icon house".

It opens a panel: a search field, focused, then a grid of the icons, each a button named by its
icon's name, the picked one pressed. The search ignores case and reads a space as a hyphen
("arrow down" finds `arrow-down`). The grid draws at most 240 icons and says how many match past
that. With `loadMore`, an "All icons" button ends the grid: it loads the rest once and adds it
after the short list, keeping the search; a failed load offers a retry.

The grid is one tab stop: the arrow keys move by a cell and by a row (left and right follow the
reading direction), Home and End go to the first and the last icon, Enter or Space picks it,
closes the panel and gives the focus back to the trigger. Down from the search field enters the
grid. Escape, a click outside or the focus leaving it closes the panel.

An icon picked by its name among the ones you give. The value is the name, so it can be stored.

```tsx
import { useState } from 'react';
import { Cpu, Database, HardDrive, Server } from 'lucide-react';
import { IconPicker } from '@sckyzo/cosmos-react';

const ICONS = { Cpu, Database, HardDrive, Server };

export function GroupIcon() {
  const [icon, setIcon] = useState('Server');
  return <IconPicker icons={ICONS} value={icon} onChange={setIcon} />;
}
```

[Forms/Icon Picker in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/forms-icon-picker--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `string` | – | The `id` of the control itself: its input, its button, or its group of radios. |
| `aria-label` | `string` | – | Names the control when no visible text does. It wins over the label of a `FormRow`. |
| `aria-labelledby` | `string` | – | Ids of the elements that name the control, ahead of `aria-label`. Without either, nor a `label` of its own, the control takes the label of the `FormRow` it sits in. |
| `aria-describedby` | `string` | – | Ids of the elements that describe the control. Without it, the description of the `FormRow` it sits in. |
| `value` | `string` | – | The picked icon's name, as keyed in the maps, when controlled. `''` for none. |
| `defaultValue` | `string` | `''` | The icon picked at first, when uncontrolled. Default none (`''`). |
| `onChange` | `(name: string) => void` | – | Called with the name of the icon picked. |
| `open` | `boolean` | – | Whether the panel is open, when controlled. |
| `defaultOpen` | `boolean` | `false` | Whether the panel is open at first, when uncontrolled. |
| `onOpenChange` | `(open: boolean) => void` | – | Called with the open state to move to. |
| `icons` | `IconMap` | **required** | The short list, 20 to 50 icons, in the order shown. |
| `loadMore` | `() => Promise<IconMap>` | – | The rest, loaded on demand: once, from the "All icons" button at the end of the grid, or on mount when the value is in no icon of the short list. The app's function caches its own import. |
| `labels` | `Partial<IconPickerLabels>` | – | The texts it writes, over `LabelsProvider`'s `iconPicker` and the English defaults. |
| `disabled` | `boolean` | `false` | Dims the trigger: the panel can't be opened. |
| `className` | `string` | – | Classes added to the trigger button, not to the panel. |
| `ref` | `Ref<HTMLButtonElement>` | – | Ref to the trigger button. |

Types: [`IconMap`](#iconmap-type), [`IconPickerLabels`](#iconpickerlabels-type).

### IconMap (type)

Icons by name: the name is what the picker stores, the component what it draws.

```ts
type IconMap = Record<string, ComponentType<{ className?: string }>>;
```

### IconPickerLabels (type)

What IconPicker writes: the name of its trigger, its search field and the lines of its grid.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `'Icon'` | Name of the field when neither a FormRow nor the app names it. Default `Icon`. |
| `value` | `(name: string) => string` | – | The picked icon in words, read after the field's name on the trigger, given its name (empty when none is picked). Default the name, and `none` with none. |
| `search` | `string` | `'Search icons'` | Name and placeholder of the search field. Default `Search icons`. |
| `noResults` | `string` | `'No icon matches.'` | The line the grid shows when no icon matches. Default `No icon matches.` |
| `moreMatches` | `(count: number) => string` | `1,634 icons match. Type more to narrow them down.` | The line under a grid cut at its 240 icons, given how many match in all. Default `1,634 icons match. Type more to narrow them down.` |
| `allIcons` | `string` | `'All icons'` | The button that loads the rest of the icons, at the end of the grid. Default `All icons`. |
| `loading` | `string` | `'Loading icons…'` | Shown while the rest loads. Default `Loading icons…`. |
| `loadError` | `string` | `'The icons could not be loaded.'` | Shown when the rest could not be loaded. Default `The icons could not be loaded.` |
| `retry` | `string` | `'Retry'` | The button that loads them again. Default `Retry`. |

## Input

A field with its label, a hint and an icon. `error` takes the place of a valid state: a red border and the message under the field.

```tsx
import { useState } from 'react';
import { Mail } from 'lucide-react';
import { Input } from '@sckyzo/cosmos-react';

export function EmailField() {
  const [email, setEmail] = useState('');
  const wrong = email !== '' && !email.includes('@');
  return (
    <Input
      label="Email"
      type="email"
      icon={Mail}
      placeholder="ana@example.com"
      description="Where the alerts are sent."
      error={wrong ? 'Enter an address with an @.' : undefined}
      value={email}
      onChange={(event) => setEmail(event.target.value)}
    />
  );
}
```

A whole form: text fields, a select and a switch, checked when it is sent. `ErrorSummary` lists what is missing and links each field, and the first one takes the focus.

```tsx
import { useState, type FormEvent } from 'react';
import {
  Card,
  ErrorSummary,
  FormFooter,
  Input,
  Select,
  Textarea,
  Toggle,
} from '@sckyzo/cosmos-react';

type Host = { name: string; site: string; notes: string; alerts: boolean };

const SITES = [
  { value: 'paris', label: 'Paris' },
  { value: 'lyon', label: 'Lyon' },
];

const errorsOf = ({ name, site }: Host) => ({
  ...(name.trim() === '' && { name: 'Enter a name.' }),
  ...(site === '' && { site: 'Pick a site.' }),
});

export function HostForm({ save }: { save?: (host: Host) => Promise<void> }) {
  const [host, setHost] = useState<Host>({ name: '', site: '', notes: '', alerts: true });
  const [sent, setSent] = useState(false);
  const [saving, setSaving] = useState(false);

  const errors: { name?: string; site?: string } = sent ? errorsOf(host) : {};
  const change = (next: Partial<Host>) => setHost((current) => ({ ...current, ...next }));

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setSent(true);
    const [first] = Object.keys(errorsOf(host));
    if (first) {
      document.getElementById(`host-${first}`)?.focus();
      return;
    }
    setSaving(true);
    await save?.(host).finally(() => setSaving(false));
  };

  return (
    <Card>
      <form onSubmit={submit} noValidate className="space-y-4">
        <ErrorSummary
          errors={[
            ...(errors.name ? [{ field: 'host-name', label: 'Name' }] : []),
            ...(errors.site ? [{ field: 'host-site', label: 'Site' }] : []),
          ]}
        />
        <Input
          id="host-name"
          label="Name"
          required
          value={host.name}
          error={errors.name}
          onChange={(event) => change({ name: event.target.value })}
        />
        <Select
          id="host-site"
          label="Site"
          required
          placeholder="Pick a site"
          options={SITES}
          value={host.site}
          error={errors.site}
          onChange={(event) => change({ site: event.target.value })}
        />
        <Textarea
          label="Notes"
          value={host.notes}
          onChange={(event) => change({ notes: event.target.value })}
        />
        <Toggle
          label="Send alerts"
          checked={host.alerts}
          onChange={(alerts) => change({ alerts })}
        />
        <FormFooter submitting={saving} onCancel={() => history.back()} />
      </form>
    </Card>
  );
}
```

[Forms/Input in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/forms-input--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `prefix` | `ReactNode` | – | Attached prefix addon (e.g. `https://`, `€`, `@`). Renders as a bordered group. |
| `readOnly` | `boolean` | – | Shows a value that can't be edited: a muted surface instead of the white one. Unlike `disabled`, the field stays focusable and is submitted. |
| `required` | `boolean` | – | Marks the field required: an asterisk after the label, `required` and `aria-required` on the input. |
| `label` | `ReactNode` | – | The field's name, above it. A node sets part of it apart ("Type **17** to confirm"); its text is the field's accessible name, so keep the spaces between its parts in the text. |
| `description` | `string` | – | A hint under the field. It stays when there is an error or a success message, above it. |
| `error` | `string` | – | The error, under the description: a red border and message, and `aria-invalid`. |
| `success` | `string` | – | Message shown once the value is valid (a free username, an accepted code): a green border and message, and a check icon on the end edge, which `endSlot` replaces. The message is linked as the description, after the `description`, and announced politely when it appears. `error` wins when both are set. |
| `size` | `'sm'`, `'md'`, `'lg'` | `'md'` | Height and text size, aligned on Button's. Default `md`. Replaces the native `size` attribute (a character count), which is omitted from the props. |
| `icon` | `ElementType` | – | Optional icon at the start edge (lucide-react). Ignored when `prefix` is set. |
| `errorIcon` | `boolean` | `false` | Draws an alert icon on the end edge while `error` is set, so the state doesn't rest on the border color alone. Default `false`. Ignored when `endSlot` is set. |
| `endSlot` | `ReactNode` | – | Optional slot on the end edge — e.g. unit suffix, validation pill. Ignored when `suffix` is set. |
| `labelTrailing` | `ReactNode` | – | Slot rendered next to the label text (e.g. a TooltipHelp). |
| `suffix` | `ReactNode` | – | Attached suffix addon (e.g. `.com`, `kg`). Renders as a bordered group. |
| `className` | `string` | – | |
| `id` | `string` | – | |
| `aria-describedby` | `string` | – | |
| `aria-label` | `string` | – | |
| `aria-labelledby` | `string` | – | |
| `ref` | `Ref<HTMLInputElement>` | – | |

Also takes the other props of `<input>`.

## LineItemsEditor

The lines of an invoice or an order: an item (free text, or picked from a
catalogue), a quantity, a rate, and the amount worked out from them, with lines added and
removed, and the subtotal under them. From 42rem of its own width the lines are a grid with
the amounts aligned in a column; below, each line is a stacked card.

Each amount is rounded to the minor unit of the currency, then the amounts shown are added up,
so the subtotal is always what the rows say. Enter in a field does not add a line (it submits
the form around, or picks the option of the list): "Add line" is one Tab after the last field.
A removed line hands the focus to the remove button of the line that took its place, the one
of the new last line when it was the last, or "Add line" when none is left. A polite status
announces a line added or removed, and the subtotal once a cell is committed (focus leaves it,
or Enter), never on each keystroke.

The lines of an invoice: what, how many, at what rate. The second argument of `onChange` gives the total.

```tsx
import { useState } from 'react';
import { LineItemsEditor, type LineItem } from '@sckyzo/cosmos-react';

export function InvoiceLines() {
  const [lines, setLines] = useState<LineItem[]>([
    { id: '1', item: 'GPU hours', quantity: 120, rate: 2.5 },
  ]);
  const [total, setTotal] = useState(300);
  return (
    <>
      <LineItemsEditor
        currency="EUR"
        value={lines}
        onChange={(next, { subtotal }) => {
          setLines(next);
          setTotal(subtotal);
        }}
        catalogue={[
          { label: 'GPU hours', rate: 2.5 },
          { label: 'Storage, per TB', rate: 20 },
        ]}
      />
      <p>Sent as {total} EUR.</p>
    </>
  );
}
```

[Forms/Line Items Editor in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/forms-line-items-editor--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `LineItem[]` | – | The lines, when controlled. An empty list is `[]`: only `undefined` means uncontrolled. |
| `defaultValue` | `LineItem[]` | – | The lines to start from, when uncontrolled. Default none: the empty state. |
| `onChange` | `(lines: LineItem[], summary: LineItemsSummary) => void` | – | Called with the lines after every edit (a keystroke, a pick, a line added or removed) and what they add up to, for a page that shows the total itself (`footer={false}`). |
| `currency` | `string` | – | ISO 4217 code (`'EUR'`) of the rates and the amounts. Without it, they are plain numbers. |
| `locale` | `string` | – | BCP 47 locale of the figures. Default: the user's. Pass it when the page is in one. |
| `catalogue` | `LineItemsCatalogueEntry[]` | – | Entries the item field suggests: it becomes a `Combobox` that also takes what the user types, and picking an entry copies its `rate` to the line. Without a catalogue, a plain text field. |
| `quantity` | `{ min?: number; step?: number; }` | – | Bounds of the quantity: `min` (default 1) and `step` (default 1). `{ min: 0.5, step: 0.5 }` for hours. |
| `errors` | `Record<string, LineItemErrors>` | – | Messages of the cells, by line `id`. |
| `error` | `string` | – | A message about the editor as a whole ("Add at least one line"), under the lines. |
| `footer` | `false \| ((summary: LineItemsSummary) => ReactNode)` | – | Rows added to the totals block under the lines, after the subtotal: `Totals.Row` and `Totals.Total` for tax, a discount, the total due. They take the editor's currency and locale. `false` draws no block, for a page that shows the summary elsewhere and reads it from `onChange`. The block is hidden while there is no line. |
| `readOnly` | `boolean` | `false` | Shows the lines as text, with no field, no "Add line" and no remove button. |
| `labels` | `Partial<LineItemsLabels>` | – | The words of the editor, over `LabelsProvider`'s `lineItemsEditor` and the English defaults. |
| `className` | `string` | – | |
| `ref` | `Ref<HTMLDivElement>` | – | |

Also takes the other props of `<div>`, except `children`.

Types: [`LineItem`](#lineitem-type), [`LineItemsSummary`](#lineitemssummary-type), [`LineItemsCatalogueEntry`](#lineitemscatalogueentry-type), [`LineItemErrors`](#lineitemerrors-type), [`LineItemsLabels`](#lineitemslabels-type).

### LineItem (type)

One line of an invoice or an order. `quantity` and `rate` are numbers, `rate` in units.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `string` | **required** | Identifies the line across edits and removals: the key of its row and of its `errors`. |
| `item` | `string` | **required** | What is sold: free text, or the label of a catalogue entry. |
| `quantity` | `number` | **required** | How many units. The amount of the line is `quantity` × `rate`, rounded as the currency is. |
| `rate` | `number` | **required** | Price of one unit, in units of the currency (`24.5`, not 2450 cents). |

### LineItemsSummary (type)

What the lines add up to: given to a page that draws the total itself.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `subtotal` | `number` | **required** | The sum of the amounts shown, each rounded to the minor unit of the currency. |

### LineItemsCatalogueEntry (type)

An entry of the catalogue the item field suggests.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | **required** | What the line says once picked, and what the field suggests. Keep the labels unique. |
| `rate` | `number` | – | Unit price, in units of the currency: shown in the list, and copied to the line when picked. |

### LineItemErrors (type)

Error messages of one line, by cell. A cell with a message is marked invalid and describes it.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `item` | `string` | – | Shown under the item field. |
| `quantity` | `string` | – | Shown under the quantity field. |
| `rate` | `string` | – | Shown under the rate field. |

### LineItemsLabels (type)

The words of the editor, for another language. Every one has an English default.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `item` | `string` | `'Item'` | Column titles, and the names of the fields ("Quantity, line 2"). |
| `quantity` | `string` | `'Quantity'` | As `item`, for the quantity. |
| `rate` | `string` | `'Rate'` | As `item`, for the price of one unit. |
| `amount` | `string` | `'Amount'` | Title of the amount column, and what is read before an amount ("Amount, line 2"). |
| `itemPlaceholder` | `string` | – | Placeholder of the item field, whatever the editor holds: it wins over `selectItem` and `describeItem`. |
| `selectItem` | `string` | `'Select or type an item'` | Placeholder of the item field when there is a catalogue. Default `Select or type an item`. |
| `describeItem` | `string` | `'Describe the item'` | Placeholder of the item field when there is none. Default `Describe the item`. |
| `add` | `string` | `'Add line'` | The button that adds a line. |
| `subtotal` | `string` | `'Subtotal'` | The row of the default totals block. |
| `emptyTitle` | `string` | `'No lines yet'` | Title shown when there is no line. |
| `emptyDescription` | `string` | `'Add the first item to start the total.'` | The text under that title, left out when the editor is `readOnly`. |
| `line` | `(n: number) => string` | – | The title of a line in the stacked layout. |
| `fieldName` | `(column: string, n: number) => string` | – | The name of the field of `column` on line `n`. |
| `remove` | `(n: number, item: string) => string` | – | The name of the remove button of line `n`, whose item is `item` (possibly empty). |
| `added` | `(n: number, count: number) => string` | – | Announced once line `n` is added, with the number of lines now. |
| `removed` | `(n: number, count: number) => string` | – | Announced once line `n` is removed, with the number of lines left. |
| `subtotalAnnouncement` | `(amount: string) => string` | – | Announced when a cell is committed and the subtotal changed. `amount` is written. |

## MarkStylePicker

A field that shows how a NodeGrid mark looks (a color, a fill, a shape) and
opens a panel to change it. Made for an app's settings page, one picker per state of a map: a
picked style spreads into a state as it is, `{ id: 'mixed', label: 'Mixed', ...style }`.

The trigger is drawn with the field recipe, so it lines up with the other fields of a FormRow.
It holds the mark as NodeGrid draws it and the style in words ("Teal, half, square"), so the
field reads without the color; its name is the field's label, then those words. The panel is a
dialog with three radio groups, each one tab stop with the arrow keys inside: the colors (the
meaning colors on a line, the category colors on the next), the fills drawn in the current color
and shape, the shapes drawn in the current color and fill. A pick sets the value at once and the
panel stays open; Escape, a click outside or the focus leaving it closes it.

`intents`, `fills` and `shapes` restrict the options. A value outside them is still shown on
the trigger, no option of that part is checked, and development builds warn once.

The color, the fill and the shape of a state of `NodeGrid`, for the people who name their own.

```tsx
import { useState } from 'react';
import { MarkStylePicker, type MarkStyle } from '@sckyzo/cosmos-react';

export function StateStyle() {
  const [style, setStyle] = useState<MarkStyle>({
    intent: 'violet',
    fill: 'hatched',
    shape: 'square',
  });
  return <MarkStylePicker value={style} onChange={setStyle} />;
}
```

[Forms/Mark Style Picker in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/forms-mark-style-picker--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `string` | – | The `id` of the control itself: its input, its button, or its group of radios. |
| `aria-label` | `string` | – | Names the control when no visible text does. It wins over the label of a `FormRow`. |
| `aria-labelledby` | `string` | – | Ids of the elements that name the control, ahead of `aria-label`. Without either, nor a `label` of its own, the control takes the label of the `FormRow` it sits in. |
| `aria-describedby` | `string` | – | Ids of the elements that describe the control. Without it, the description of the `FormRow` it sits in. |
| `value` | `MarkStyle` | – | The style, when controlled. |
| `defaultValue` | `MarkStyle` | `{ intent: 'neutral', fill: 'solid', shape: 'square' }` | Default `{ intent: 'neutral', fill: 'solid', shape: 'square' }`. |
| `onChange` | `(style: MarkStyle) => void` | – | Called with the whole style each time one of its parts is picked. |
| `open` | `boolean` | – | Whether the panel is open, when controlled. |
| `defaultOpen` | `boolean` | `false` | Whether the panel is open at first, when uncontrolled. |
| `onOpenChange` | `(open: boolean) => void` | – | Called with the open state to move to. |
| `intents` | `readonly NodeGridIntent[]` | – | The colors offered. The meaning colors always come first, on a line of their own, then the category colors; each line keeps the order given here. Default: all ten. |
| `fills` | `readonly NodeGridFill[]` | `['solid', 'hatched', 'half', 'hollow', 'dashed']` | The fills offered, in this order. Default: all five. |
| `shapes` | `readonly NodeGridMark[]` | `['square', 'diamond', 'circle']` | The shapes offered, in this order. Default: all three. |
| `size` | `'sm'`, `'md'`, `'lg'` | `'md'` | As every field. Default `md`. |
| `disabled` | `boolean` | `false` | Dims the trigger: the panel can't be opened. |
| `labels` | `Partial<MarkStylePickerLabels>` | – | The texts it writes, over `LabelsProvider`'s `markStylePicker` and the English defaults. |
| `className` | `string` | – | Classes added to the trigger button, not to the panel. |
| `ref` | `Ref<HTMLButtonElement>` | – | Ref to the trigger button. |

Types: [`MarkStyle`](#markstyle-type), [`NodeGridIntent`](#nodegridintent-type), [`NodeGridFill`](#nodegridfill-type), [`MarkStylePickerLabels`](#markstylepickerlabels-type), [`NodeGridMark`](monitoring.md#nodegridmark-type).

### MarkStyle (type)

How a mark looks: the part of a `NodeGridState` that is not its id or its label.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `intent` | `'neutral'`, `'info'`, `'success'`, `'warning'`, `'danger'`, `'teal'`, `'violet'`, `'orange'`, `'pink'`, `'indigo'` | **required** | The color. In a style read back without one it is `neutral`; a color the picker doesn't know is kept and drawn gray. |
| `fill` | `'solid'`, `'hatched'`, `'half'`, `'hollow'`, `'dashed'` | **required** | How the shape is filled. One missing or unknown is read as `solid`. |
| `shape` | `'square'`, `'diamond'`, `'circle'` | **required** | The shape of the mark. One missing or unknown is read as `square`. |

### NodeGridIntent (type)

The color of a state or a marker: a meaning from `Intent`, or one of five category colors that
carry none: `teal`, `violet`, `orange`, `pink`, `indigo`. `brand` is left out: the accent can be
red, green or amber, and a state in it would pass for a status.

```ts
type NodeGridIntent = 'neutral' | 'info' | 'success' | 'warning' | 'danger' | 'teal' | 'violet' | 'orange' | 'pink' | 'indigo';
```

### NodeGridFill (type)

How a mark is filled: with its color, with stripes of it, its lower half, or not at all, inside a
border of it, solid (`hollow`) or dashed (`dashed`). A dashed square and a dashed circle are
smaller; a dashed diamond keeps the same 10px side, without its corners.

```ts
type NodeGridFill = 'solid' | 'hatched' | 'half' | 'hollow' | 'dashed';
```

### MarkStylePickerLabels (type)

What MarkStylePicker writes: its name, the headings of its panel and the words of a style.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `'Mark style'` | Name of the field when neither a FormRow nor the host names it. Default `Mark style`. |
| `color` | `string` | `'Color'` | Heading of the colors. Default `Color`. |
| `statusColors` | `string` | `'Status colors'` | Heading of the line of the meaning colors. Default `Status colors`. |
| `categoryColors` | `string` | `'Categories'` | Heading of the line of the category colors. Default `Categories`. |
| `fill` | `string` | `'Fill'` | Heading of the fills. Default `Fill`. |
| `shape` | `string` | `'Shape'` | Heading of the shapes. Default `Shape`. |
| `intents` | `Record<NodeGridIntent, string>` | `{ success: 'Green', warning: 'Amber', danger: 'Red', info: 'Blue', neutral: 'Gray', teal: 'Teal', violet: 'Violet', orange: 'Orange', pink: 'Pink', indigo: 'Indigo' }` | Each color, named by its hue and not by its meaning: a host gives Idle the green of `success`, and "Success" would mislead. Default `Green`, `Amber`, `Red`, `Blue`, `Gray`, `Teal`, `Violet`, `Orange`, `Pink`, `Indigo`. |
| `fills` | `Record<NodeGridFill, string>` | `{ solid: 'Solid', hatched: 'Hatched', half: 'Half', hollow: 'Hollow', dashed: 'Dashed' }` | Each fill. Default `Solid`, `Hatched`, `Half`, `Hollow`, `Dashed`. |
| `shapes` | `Record<NodeGridMark, string>` | `{ square: 'Square', diamond: 'Diamond', circle: 'Circle' }` | Each shape. Default `Square`, `Diamond`, `Circle`. |
| `value` | `(color: string, fill: string, shape: string) => string` | `Teal, half, square` | The style in words, on the trigger and in its name, given the three words above. A part with no word (a color of a later version, a key the labels leave out) comes as its key. Default `Teal, half, square`. |

## MultiSelect

A `Combobox` that holds several values. The chosen ones are removable `Tag`s
in the field, all visible, wrapping onto more lines as they come; the input after them filters
the list. The list stays open after a pick, a checkbox marks the chosen options, and Backspace
in an empty input removes the last value.

Several values out of a long list: the field filters it as you type, and each pick is a tag.

```tsx
import { useState } from 'react';
import { MultiSelect } from '@sckyzo/cosmos-react';

const PARTITIONS = [
  { value: 'cpu', label: 'CPU' },
  { value: 'gpu', label: 'GPU' },
  { value: 'bigmem', label: 'Large memory' },
];

export function PartitionsField() {
  const [partitions, setPartitions] = useState(['cpu']);
  return (
    <MultiSelect
      label="Partitions"
      placeholder="Pick partitions"
      options={PARTITIONS}
      value={partitions}
      onChange={setPartitions}
      maxItems={2}
      helperText="Two at most."
    />
  );
}
```

[Forms/MultiSelect in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/forms-multiselect--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `ReactNode` | – | The field's name, above it, and the only one its input takes: use `labelHidden` rather than leave it out. |
| `labelHidden` | `boolean` | `false` | Keeps the label for assistive technology only: the label and the count row leave the layout, so the field's top edge is the component's, for a toolbar where it lines up with buttons. |
| `value` | `string[]` | – | Chosen option values, when controlled. |
| `defaultValue` | `string[]` | `[]` | Initial option values, when uncontrolled. None chosen when omitted. |
| `onChange` | `(values: string[]) => void` | – | Called with the whole list of chosen values after a pick or a removal. |
| `options` | `MultiSelectOption[]` | **required** | The options, in the order listed. Typing keeps the ones whose `label` contains the text, whatever the case. |
| `placeholder` | `string` | – | Shown in the field while no value is chosen. None when omitted. |
| `labels` | `Partial<MultiSelectLabels>` | – | The texts it writes, over `LabelsProvider`'s `multiSelect` and the English defaults. |
| `maxItems` | `number` | – | The most values that can be chosen: the other options are then unavailable. No limit when omitted. |
| `disabled` | `boolean` | `false` | Disable the field: the tags cannot be removed and the list does not open. |
| `helperText` | `string` | – | Helper text under the field. |
| `error` | `string` | – | Error message — replaces helperText when set. |
| `size` | `'sm'`, `'md'`, `'lg'` | `'md'` | Height and text size, aligned on Button's. Default `md`. |
| `required` | `boolean` | – | Marks the field required: an asterisk after the label and `aria-required` on the input. |
| `className` | `string` | – | Classes added to the root element. |
| `ref` | `Ref<HTMLInputElement>` | – | Ref to the `<input role="combobox">`, not to the toggle button. |
| `open` | `boolean` | – | Open state of the list, when controlled. |
| `defaultOpen` | `boolean` | `false` | Initial open state, when uncontrolled. Default `false`. |
| `onOpenChange` | `(open: boolean) => void` | – | Called with the open state to move to. |

Types: [`MultiSelectOption`](#multiselectoption-type), [`MultiSelectLabels`](#multiselectlabels-type).

### MultiSelectOption (type)

An option of a `MultiSelect`: the shape of a `Combobox` option.

```ts
type MultiSelectOption = ComboboxOption;
```

### MultiSelectLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `empty` | `string` | `'No matches found.'` | The line the open list shows when no option matches the typed text. Default `No matches found.` |
| `toggle` | `string` | `'Toggle options'` | Name of the button that opens and closes the list. Default `Toggle options`. |
| `none` | `string` | `'None selected'` | The count while nothing is chosen. Default `None selected`. |
| `selected` | `(count: number) => string` | `2 selected` | The count. Default `2 selected`. |
| `selectedOfMax` | `(count: number, max: number) => string` | `2 of 5 selected` | The count with `maxItems`. Default `2 of 5 selected`. |
| `added` | `(label: string, count: number) => string` | `Admin added, 2 selected` | Announced once an option is chosen, with the number chosen now. Default `Admin added, 2 selected`. |
| `removed` | `(label: string, count: number) => string` | `Admin removed, 1 selected` | Announced once an option is removed, with the number chosen now. Default `Admin removed, 1 selected`. |

## NumberInput

Number field with step buttons. Replaces native
`<input type="number">` spinners for cross-browser consistency. `controls`
picks the layout: `−` / `+` on the outside edges (`sides`, the default) or
stacked ↑ / ↓ arrows embedded inside the right edge (`stacked`).

Typing can pass through an empty field or a value outside `min`…`max`;
only valid values reach `onChange`, and leaving the field, or Enter, clamps.

A number with its unit and its two buttons, kept between `min` and `max`.

```tsx
import { useId, useState } from 'react';
import { NumberInput } from '@sckyzo/cosmos-react';

export function CoresField() {
  const id = useId();
  const [cores, setCores] = useState(8);
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block">
        Cores
      </label>
      <NumberInput id={id} value={cores} onChange={setCores} min={1} max={128} integer />
    </div>
  );
}
```

[Forms/Number Input in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/forms-number-input--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `string` | – | The `id` of the control itself: its input, its button, or its group of radios. |
| `aria-label` | `string` | – | Names the control when no visible text does. It wins over the label of a `FormRow`. |
| `aria-labelledby` | `string` | – | Ids of the elements that name the control, ahead of `aria-label`. Without either, nor a `label` of its own, the control takes the label of the `FormRow` it sits in. |
| `aria-describedby` | `string` | – | Ids of the elements that describe the control. Without it, the description of the `FormRow` it sits in. |
| `name` | `string` | – | Name of the input in the form it is submitted with. Not submitted when omitted. |
| `value` | `number` | – | Value, when controlled. |
| `defaultValue` | `number` | `0`\* | Initial value, when uncontrolled. Default `0`, brought within `min`…`max`. |
| `onChange` | `(v: number) => void` | – | Called with the number while it is typed, if it is within `min` and `max`, and by the step buttons. Leaving the field or pressing Enter brings a number out of bounds back to the nearest one, and calls it then. |
| `min` | `number` | `-Infinity` | Lowest value. The button that lowers it is disabled there. No limit when omitted. |
| `max` | `number` | `Infinity` | Highest value. The button that raises it is disabled there. No limit when omitted. |
| `step` | `number` | `1` | What the buttons and the arrow keys add or take away. |
| `integer` | `boolean` | `false` | A whole-number field. Only a whole number reaches `onChange` while typing ("1.5" does not); leaving the field or pressing Enter rounds a decimal to the nearest whole number, then clamps it to `min`…`max`. The input takes `inputMode="numeric"`. `step` stays yours: give a whole one. |
| `unit` | `string` | – | Text after the value, inside the border: `s`, `ms`, `kg`. |
| `prefix` | `ReactNode` | – | Text before the value, inside the border, as `unit` follows it: a currency sign (`$`, `€`), a protocol. It sits on the start edge, so it moves to the right in right to left. |
| `size` | `'sm'`, `'md'`, `'lg'` | `'md'` | Height and text size, aligned on Button's. Default `md`. |
| `required` | `boolean` | – | Sets `aria-required` on the input. It has no label of its own to carry an asterisk. |
| `error` | `boolean` | `false` | Marks the field invalid: a red border and `aria-invalid`. It carries no message: write it under the field and point `aria-describedby` at it. |
| `controls` | `'sides'`, `'stacked'`, `'none'` | `'sides'` | Where the step buttons sit. `sides` (default): `−` / `+` on the outer edges, centered text. `stacked`: ↑ / ↓ arrows stacked in a column inside the end edge, start-aligned text: the compact form for settings panels. `none`: no button, start-aligned text, for a price or an amount where a step of one means nothing; the arrow keys of the field still step. |
| `width` | `string` | `'w-20'` | Tailwind width class for the inner input — default `w-20`. The buttons, the prefix and the unit come on top of it, so two fields with the same `width` and different units differ in width: use `controlWidth` to line fields up. |
| `controlWidth` | `string` | – | Tailwind width class for the whole control, buttons, prefix and unit included (`w-40`): the input takes what they leave, and `width` is not read. Fields with the same `controlWidth` line up whatever their unit. Default none: the control sizes to its content. `fullWidth` wins over it. |
| `fullWidth` | `boolean` | `false` | Stretch the whole control to fill its parent (`flex w-full`). Default `false` — the control sizes to its content (buttons + input width + unit). Use `fullWidth` for form grids where the column should be filled. |
| `labels` | `Partial<NumberInputLabels>` | – | The texts it writes (the step buttons), over `LabelsProvider`'s `numberInput` and the English defaults. |
| `disabled` | `boolean` | `false` | Dims the field and its buttons: the value can't be changed. |
| `className` | `string` | – | Classes added to the root element. |
| `ref` | `Ref<HTMLInputElement>` | – | Ref to the number `<input>`, not to the step buttons. |

Types: [`NumberInputLabels`](#numberinputlabels-type).

### NumberInputLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `increase` | `string` | `'Increase'` | Name of the button that adds a step. Default `Increase`. |
| `decrease` | `string` | `'Decrease'` | Name of the button that takes a step off. Default `Decrease`. |

## OtpInput

A six-digit code, one cell a digit; a pasted code fills them all. `onComplete` gets it once full.

```tsx
import { useState } from 'react';
import { OtpInput } from '@sckyzo/cosmos-react';

export function SignInCode({ check }: { check?: (code: string) => Promise<boolean> }) {
  const [code, setCode] = useState('');
  const [wrong, setWrong] = useState(false);
  return (
    <div className="space-y-2">
      <OtpInput
        length={6}
        value={code}
        onChange={(next) => {
          setCode(next);
          setWrong(false);
        }}
        onComplete={async (full) => setWrong(check ? !(await check(full)) : false)}
        error={wrong}
        ariaLabel="Code from your app"
      />
      <p role="status">{wrong ? 'This code is not valid.' : ''}</p>
    </div>
  );
}
```

[Forms/OTP Input in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/forms-otp-input--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `length` | `number` | `6` | Number of cells. Default 6. |
| `value` | `string` | – | Current value, when controlled. Length should be ≤ `length`. |
| `defaultValue` | `string` | `''` | Initial value, when uncontrolled. Default empty. |
| `onChange` | `(value: string) => void` | – | Called with the characters typed so far, as one string, each time a cell changes. |
| `onComplete` | `(value: string) => void` | – | Fired when the user reaches `length` characters. |
| `disabled` | `boolean` | `false` | Disables every cell. |
| `error` | `boolean` | `false` | Red border on every cell. Wins over `success`. |
| `success` | `boolean` | `false` | Green border on every cell, once the code is accepted. No tint, as `error` has none. The component has no message of its own: write "Code verified" next to it. |
| `alphanumeric` | `boolean` | `false` | Allow letters in addition to digits. Default `false` (digits only). |
| `mask` | `boolean` | `false` | Render each filled cell as a `•` instead of the actual character. |
| `autoFocus` | `boolean` | `false` | Focuses the first cell on mount, without scrolling the page to it. |
| `name` | `string` | – | Hidden input `name` for native form submission. |
| `className` | `string` | – | Classes added to the root element. |
| `ariaLabel` | `string` | `labels.code`\* | Name of the group of cells. Default `labels.code`, "Verification code". |
| `labels` | `Partial<OtpInputLabels>` | – | The texts it writes, over `LabelsProvider`'s `otpInput` and the English defaults. |
| `ref` | `Ref<HTMLInputElement>` | – | Ref to the first cell's `<input>`, where focus belongs on a validation error. The other cells are not exposed. |

Types: [`OtpInputLabels`](#otpinputlabels-type).

### OtpInputLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `code` | `string` | `'Verification code'` | Name of the group of cells when the host gives no `ariaLabel`. Default `Verification code`. |
| `digit` | `(name: string, n: number) => string` | `Verification code digit 2` | Name of one cell, from the name of the group and its place (`n`, from 1). Default `Verification code digit 2`. |

## PasswordInput

A password field with its own button to show what was typed. `autoComplete` tells the password manager whether to fill a password or to make a new one.

```tsx
import { useState } from 'react';
import { PasswordInput } from '@sckyzo/cosmos-react';

export function PasswordFields() {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  return (
    <div className="max-w-sm space-y-4">
      <PasswordInput
        label="Current password"
        required
        value={current}
        onChange={(event) => setCurrent(event.target.value)}
      />
      <PasswordInput
        label="New password"
        autoComplete="new-password"
        required
        description="Ten characters at least."
        error={next && next.length < 10 ? 'Too short.' : undefined}
        value={next}
        onChange={(event) => setNext(event.target.value)}
      />
    </div>
  );
}
```

[Forms/Password Input in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/forms-password-input--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `prefix` | `ReactNode` | – | Attached prefix addon (e.g. `https://`, `€`, `@`). Renders as a bordered group. |
| `label` | `ReactNode` | – | The field's name, above it. A node sets part of it apart ("Type **17** to confirm"); its text is the field's accessible name, so keep the spaces between its parts in the text. |
| `size` | `'sm'`, `'md'`, `'lg'` | `'md'`\* | Height and text size, aligned on Button's. Default `md`. Replaces the native `size` attribute (a character count), which is omitted from the props. |
| `description` | `string` | – | A hint under the field. It stays when there is an error or a success message, above it. |
| `success` | `string` | – | Message shown once the value is valid (a free username, an accepted code): a green border and message, and a check icon on the end edge, which `endSlot` replaces. The message is linked as the description, after the `description`, and announced politely when it appears. `error` wins when both are set. |
| `error` | `string` | – | The error, under the description: a red border and message, and `aria-invalid`. |
| `readOnly` | `boolean` | – | Shows a value that can't be edited: a muted surface instead of the white one. Unlike `disabled`, the field stays focusable and is submitted. |
| `required` | `boolean` | – | Marks the field required: an asterisk after the label, `required` and `aria-required` on the input. |
| `errorIcon` | `boolean` | `false`\* | Draws an alert icon on the end edge while `error` is set, so the state doesn't rest on the border color alone. Default `false`. Ignored when `endSlot` is set. |
| `suffix` | `ReactNode` | – | Attached suffix addon (e.g. `.com`, `kg`). Renders as a bordered group. |
| `helpText` | `string` | – | Tooltip text shown next to the label (uses TooltipHelp). |
| `labels` | `Partial<PasswordInputLabels>` | – | The texts it writes, over `LabelsProvider`'s `passwordInput` and the English defaults. |
| `ref` | `Ref<HTMLInputElement>` | – | |
| `disabled` | `boolean` | – | |
| `autoComplete` | `HTMLInputAutoCompleteAttribute` | `'current-password'` | |

Also takes the other props of `<input>`, except `type`.

Types: [`PasswordInputLabels`](#passwordinputlabels-type).

### PasswordInputLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `show` | `string` | `'Show password'` | Name of the button that shows the password. Default `Show password`. |
| `hide` | `string` | `'Hide password'` | Name of the button that hides it again. Default `Hide password`. |

## PasswordPolicyChecker

The rules of a password under its field, each checked as it is typed.

```tsx
import { useState } from 'react';
import { PasswordInput, PasswordPolicyChecker } from '@sckyzo/cosmos-react';

export function NewPassword() {
  const [password, setPassword] = useState('');
  return (
    <div className="space-y-2">
      <PasswordInput
        label="New password"
        autoComplete="new-password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
      />
      <PasswordPolicyChecker
        rules={[
          { label: '12 characters at least', ok: password.length >= 12 },
          { label: 'A digit', ok: /\d/.test(password) },
          { label: 'A capital letter', ok: /[A-Z]/.test(password) },
        ]}
      />
    </div>
  );
}
```

[Forms/Password Policy Checker in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/forms-password-policy-checker--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `rules` | `PasswordRule[]` | **required** | The rules, in the order shown, each already checked against the password: `defaultPasswordRules(password)`, or your own. An empty list shows `labels.empty`. |
| `title` | `string \| null` | `labels.title`\* | Title shown above the rules list. Default `labels.title`. Pass `null` to hide it. |
| `labels` | `Partial<PasswordPolicyLabels>` | – | The texts it writes, over `LabelsProvider`'s `passwordPolicyChecker` and the English defaults: the title, the line for no rule, and the words said after each rule's label for a screen reader only ("At least 12 characters, not met"), since the tick and the cross are drawn. |
| `className` | `string` | – | Classes added to the root element. |

Types: [`PasswordRule`](#passwordrule-type), [`PasswordPolicyLabels`](#passwordpolicylabels-type).

### PasswordRule (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | **required** | The requirement, in words: "At least 12 characters". |
| `ok` | `boolean` | **required** | Whether the password meets it: a check mark, or a cross. |

### PasswordPolicyLabels (type)

What a screen reader hears after each rule, since the tick and the cross are drawn.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | `'Password requirements'` | The title above the rules when the host gives no `title`. Default `Password requirements`. |
| `empty` | `string` | `'No requirements defined.'` | The line shown when there is no rule. Default `No requirements defined.` |
| `met` | `string` | `'met'` | Said after a rule that holds, for a screen reader only. Default `met`. |
| `notMet` | `string` | `'not met'` | Said after a rule that does not hold, for a screen reader only. Default `not met`. |
| `minLength` | `string` | `'At least 12 characters'` | The first rule of `defaultPasswordRules`. Default `At least 12 characters`. |
| `uppercase` | `string` | `'One uppercase letter'` | The second rule of `defaultPasswordRules`. Default `One uppercase letter`. |
| `lowercase` | `string` | `'One lowercase letter'` | The third rule of `defaultPasswordRules`. Default `One lowercase letter`. |
| `number` | `string` | `'One number'` | The fourth rule of `defaultPasswordRules`. Default `One number`. |
| `symbol` | `string` | `'One symbol'` | The fifth rule of `defaultPasswordRules`. Default `One symbol`. |

## PasswordStrengthMeter

A strength gauge for a password field: the level in words, and a bar of four slots with as many
lit as the score. A slot fills from the start edge when the score reaches it and empties when it
falls back, the colour fading as the level changes, in 300 ms; nothing moves with reduced motion.
It draws what the page works out and bundles no estimator.

The bar is decoration (`aria-hidden`); the text says the level. A polite status announces a new
level once the score has held for 800 ms, so a screen reader is not read to on every key, and
says nothing when the meter first shows.

How strong a password is, from 0 to 4. The app computes the score, here from its length and the kinds of characters in it.

```tsx
import { useState } from 'react';
import { PasswordInput, PasswordStrengthMeter } from '@sckyzo/cosmos-react';

const score = (password: string) =>
  [password.length >= 8, password.length >= 12, /\d/.test(password), /\W/.test(password)].filter(
    Boolean
  ).length;

export function PasswordField() {
  const [password, setPassword] = useState('');
  return (
    <div className="space-y-2">
      <PasswordInput
        label="Password"
        autoComplete="new-password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
      />
      <PasswordStrengthMeter score={score(password)} />
    </div>
  );
}
```

[Forms/Password Strength Meter in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/forms-password-strength-meter--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `score` | `number` | **required** | How strong the password is, from 0 to 4 (zxcvbn's scale). Cosmos bundles no estimator: the page works the score out. A value outside the range is held to it and rounded. |
| `id` | `string` | – | Id of the visible text ("Password strength: Fair"). Point the field's `aria-describedby` at it so the level is read when the field gets focus. Generated when omitted. |
| `labels` | `Partial<PasswordStrengthLabels>` | – | The texts it writes, over `LabelsProvider`'s `passwordStrengthMeter` and the English defaults. |
| `className` | `string` | – | Classes added to the root element. |

Types: [`PasswordStrengthLabels`](#passwordstrengthlabels-type), [`PasswordStrengthLevels`](#passwordstrengthlevels-type).

### PasswordStrengthLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `string` | `'Password strength'` | The words before the level, in the visible text and in the announcement. Default `Password strength`. |
| `levels` | `PasswordStrengthLevels` | `['Very weak', 'Weak', 'Fair', 'Good', 'Strong']` | The level for each score, 0 to 4, from the weakest. Default `Very weak`, `Weak`, `Fair`, `Good`, `Strong`. |
| `separator` | `string` | `': '` | What goes between the words and the level, in the text and the announcement. Default `: `. |

### PasswordStrengthLevels (type)

The five levels a score of 0 to 4 stands for, from the weakest.

```ts
type PasswordStrengthLevels = readonly [string, string, string, string, string];
```

## PermissionGrid

Permissions grouped by area down the side, actions or roles across the top, a
checkbox in each cell: the editor of a role, or the matrix of roles against permissions.

There is a box per row (first column), per column (header), per group (its header row) and one
for the whole grid (the corner). Each shows `indeterminate` when it covers some granted cells
and not all, and a click on a mixed box grants everything, then clears. Cells that do not apply
to a row, and cells that are read-only, are left out of every box and of the counts.

It is a `role="grid"`, not a table of checkboxes: one Tab stop, then arrows, Home and End,
Ctrl+Home and Ctrl+End move between cells (and Space toggles the box in focus). After a box
that selects several cells, a polite status says how many permissions are granted; a single
cell says nothing. The header row and the first column stay in view while the grid scrolls,
also at 375px, where it scrolls inside its own frame.

What a role may do: one line a resource, one column an action. The value lists what is granted, as `hosts:read`: `cellKey` writes it.

```tsx
import { useState } from 'react';
import { cellKey, PermissionGrid } from '@sckyzo/cosmos-react';

export function RolePermissions() {
  const [granted, setGranted] = useState([cellKey('hosts', 'read'), cellKey('alerts', 'read')]);
  return (
    <PermissionGrid
      ariaLabel="Permissions of the role"
      columns={[
        { id: 'read', label: 'Read' },
        { id: 'write', label: 'Write' },
      ]}
      groups={[
        {
          id: 'monitoring',
          label: 'Monitoring',
          rows: [
            { id: 'hosts', label: 'Hosts' },
            { id: 'alerts', label: 'Alerts' },
          ],
        },
      ]}
      value={granted}
      onChange={setGranted}
    />
  );
}
```

[Forms/Permission Grid in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/forms-permission-grid--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `groups` | `PermissionGridGroup[]` | **required** | The permissions, grouped by area: a header row per group, then one row per permission. Row ids are unique across the whole grid, group ids among the groups. |
| `columns` | `PermissionGridColumn[]` | **required** | What the permissions are granted for: actions (view, edit, delete) or roles. |
| `value` | `string[]` | – | The granted cells, as `cellKey(rowId, columnId)` keys: the row id, a colon and the column id (a colon or a backslash in a column id is escaped: build the keys with `cellKey`). With `defaultValue` and `onChange(value)`, as for every control. Keys the grid does not own (a read-only column's grants, a cell that does not apply) are kept as they are. |
| `defaultValue` | `string[]` | – | The cells granted at first, when uncontrolled, as the same keys. None when omitted. |
| `onChange` | `(value: string[]) => void` | – | Called with every granted key after a click on a cell, or on a box that covers several. |
| `readOnly` | `boolean` | `false` | Nobody can change anything: every cell shows what is granted as an icon, with a text for the screen reader, and no box is drawn. A single column is read-only with `column.readOnly`. |
| `error` | `string` | – | What is wrong ("Grant at least one permission"), written under the grid and read with it. |
| `labels` | `Partial<PermissionGridLabels>` | – | Replaces the texts the grid writes itself, e.g. for another language. |
| `ariaLabel` | `string` | **required** | Accessible name of the grid. |
| `maxHeight` | `number \| string` | – | Height past which the grid scrolls vertically, its header row staying in view. The grid always scrolls sideways in its own box when the columns do not fit, its first column staying in view. |
| `className` | `string` | – | Classes added to the root element. |

Types: [`PermissionGridGroup`](#permissiongridgroup-type), [`PermissionGridColumn`](#permissiongridcolumn-type), [`PermissionGridLabels`](#permissiongridlabels-type), [`PermissionGridRow`](#permissiongridrow-type).

### PermissionGridGroup (type)

An area of permissions: a header row over its permissions.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `string` | **required** | Unique among the groups: two groups with one id share their box and their count. |
| `label` | `string` | **required** | Names the group in its header row, and in its box that grants every permission under it. |
| `rows` | `PermissionGridRow[]` | **required** | The permissions of the group, in the order shown. |

### PermissionGridColumn (type)

A column: an action (view, edit…) or a role.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `string` | **required** | Unique among the columns. |
| `label` | `string` | **required** | Names the column, and is read as part of the name of each of its cells. |
| `readOnly` | `boolean` | – | A column nobody can edit, such as a built-in role. Its cells show what is granted as an icon and a text for the screen reader, and its box in the header is left out. |

### PermissionGridLabels (type)

Every text the grid writes itself, to translate or reword.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `rowHeader` | `string` | `'Permission'` | The header over the first column. Default `Permission`. |
| `selectAll` | `string` | `'Select all'` | Name of the box in the corner, which selects every cell. Default `Select all`. |
| `selectAllFor` | `(label: string) => string` | `Select all for <label>` | Name of the box of a row, a column or a group. Default `Select all for <label>`. |
| `cell` | `(row: string, column: string) => string` | `<row>, <column>` | Name of the box of one cell. Default `<row>, <column>`, e.g. `Edit invoices, Admin`. |
| `readOnlyCell` | `(cell: string, granted: boolean) => string` | `<cell>: granted, read-only` | What a read-only cell says, in place of a box. Default `<cell>: granted, read-only`. |
| `notApplicable` | `(cell: string) => string` | `<cell>: not applicable` | What an empty cell, a column the row does not apply to, says. Default `<cell>: not applicable`. |
| `readOnlyColumn` | `string` | `'Read-only'` | Read after the name of a read-only column. Default `Read-only`. |
| `summary` | `(granted: number, total: number) => string` | `8 of 26 permissions granted` | Announced after a box that selects several cells. Default `8 of 26 permissions granted`. |

### PermissionGridRow (type)

A permission: one row of the grid.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `string` | **required** | Unique in the whole grid, across every group: two rows with one id share their cells. |
| `label` | `string` | **required** | Names the row, and is read as part of the name of each of its cells. |
| `columns` | `string[]` | – | The ids of the columns this permission applies to. A column that is not listed has an empty cell that no one can grant, and that no count includes. Omitted: every column. |

## PhoneInput

A country picker joined to the number field, in one border with one focus ring. The
country shows its flag (decorative: the ISO code carries the meaning), ISO code and calling
code; its list searches by name, ISO code or calling code. Typing a number that starts with `+`
and a known calling code switches the country; picking a country keeps the digits typed. The
value is the E.164 number. The check is light (digits only, 4 to 15): `format` and `validate`
let a host plug real per-country rules in.

A phone number with its country. The value is the whole number, as `+33612345678`.

```tsx
import { useState } from 'react';
import { PhoneInput } from '@sckyzo/cosmos-react';

export function OnCallPhone() {
  const [phone, setPhone] = useState('');
  return (
    <PhoneInput
      label="On-call phone"
      description="For critical alerts only."
      defaultCountry="FR"
      countries={['FR', 'DE', 'GB', 'US']}
      value={phone}
      onChange={setPhone}
    />
  );
}
```

[Forms/Phone Input in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/forms-phone-input--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `string` | – | The `id` of the control itself: its input, its button, or its group of radios. |
| `aria-label` | `string` | – | Names the control when no visible text does. It wins over the label of a `FormRow`. |
| `aria-labelledby` | `string` | – | Ids of the elements that name the control, ahead of `aria-label`. Without either, nor a `label` of its own, the control takes the label of the `FormRow` it sits in. |
| `aria-describedby` | `string` | – | Ids of the elements that describe the control. Without it, the description of the `FormRow` it sits in. |
| `label` | `string` | – | The field's name, above it. Without it, give `aria-label`, or put the field in a `FormRow`, whose label it takes. |
| `description` | `string` | – | Helper text under the field. It stays when there is an error, above it. |
| `error` | `string` | – | Error message, under `description`. It wins over the one shown for an invalid number. |
| `size` | `'sm'`, `'md'`, `'lg'` | `'md'` | Height and text size, aligned on Button's. Default `md`. |
| `required` | `boolean` | – | Marks the field required: an asterisk after the label, `required` and `aria-required` on the number. |
| `value` | `string` | – | The number in E.164 (`+33612345678`), or `''` for none, when controlled. A number that is not valid yet is reported as `''`. |
| `defaultValue` | `string` | `''` | Initial number, when uncontrolled. |
| `onChange` | `(value: string) => void` | – | Called with the E.164 number once it is valid, and with `''` while it is empty or not valid. |
| `defaultCountry` | `string` | `'US'` | ISO 3166-1 alpha-2 code of the country selected until a number or the user says otherwise. Default `US` (the first of `countries` when it is not in that list). |
| `countries` | `string[]` | – | The countries the list offers, as ISO 3166-1 alpha-2 codes. Every country when omitted. |
| `format` | `(country: string, national: string) => string` | – | Formats the national digits as the user types (`libphonenumber-js`'s `AsYouType`, say). The field then shows what it returns for the digits typed; the caret is the host's concern. |
| `validate` | `(value: string) => string \| undefined` | – | Checks a number the light rule (4 or more digits, 15 at most with the country code) accepted: return the message to show when it is not valid, nothing when it is. A number it rejects is reported as `''`. |
| `placeholder` | `string` | – | Shown in the number field while it is empty. None when omitted. |
| `labels` | `Partial<PhoneInputLabels>` | – | The texts it writes, over `LabelsProvider`'s `phoneInput` and the English defaults. |
| `disabled` | `boolean` | `false` | Dims the field: the number can't be edited nor the country changed. |
| `className` | `string` | – | Merged on the wrapper. |
| `ref` | `Ref<HTMLInputElement>` | – | Ref to the number `<input>`. |

Types: [`PhoneInputLabels`](#phoneinputlabels-type).

### PhoneInputLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `country` | `(name: string) => string` | `Country: France,` | Name of the country button, before its visible text; `name` is the country. Default `Country: France,`. |
| `searchCountries` | `string` | `'Search countries'` | Name of the search field of the list. Default `Search countries`. |
| `search` | `string` | `'Search'` | Placeholder of that search field. Default `Search`. |
| `countries` | `string` | `'Countries'` | Name of the list of countries. Default `Countries`. |
| `noMatches` | `string` | `'No matches found.'` | The line shown when no country matches. Default `No matches found.` |
| `invalid` | `string` | `'Enter a phone number with 4 to 15 digits.'` | The error under a number that is left with too few or too many digits. Default `Enter a phone number with 4 to 15 digits.` |

## Radio

Radio buttons laid out by hand: one `name` makes them one choice. `RadioGroup` does it from a list.

```tsx
import { useState } from 'react';
import { Radio } from '@sckyzo/cosmos-react';

export function Retention() {
  const [days, setDays] = useState(30);
  return (
    <fieldset>
      <legend className="mb-2">Keep the metrics</legend>
      <div className="flex gap-6">
        {[7, 30, 90].map((option) => (
          <Radio
            key={option}
            name="retention"
            label={`${option} days`}
            checked={days === option}
            onChange={() => setDays(option)}
          />
        ))}
      </div>
    </fieldset>
  );
}
```

[Forms/Radio in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/forms-radio--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `ReactNode` | – | The text beside the dot, and its name. Without it, name the radio with `aria-label` or `aria-labelledby`. |
| `description` | `string` | – | A line under the label. It is the radio's description (`aria-describedby`), not part of its name: a disabled choice's reason ("c301 is not in maintenance.") is read after the choice. |
| `onChange` | `(checked: boolean, e: ChangeEvent<HTMLInputElement>) => void` | – | Called with the next checked state (true when this radio becomes selected). |
| `size` | `'sm'`, `'md'` | `'md'` | `md` is an 18px dot with `text-sm`, `sm` a 16px one with `text-xs`. |
| `className` | `string` | – | |
| `defaultChecked` | `boolean` | – | |
| `id` | `string` | – | |
| `aria-describedby` | `string` | – | |
| `aria-label` | `string` | – | |
| `aria-labelledby` | `string` | – | |
| `ref` | `Ref<HTMLInputElement>` | – | |
| `disabled` | `boolean` | – | |
| `checked` | `boolean` | – | |

Also takes the other props of `<input>`, except `type` and `children`.

## RadioGroup

One choice out of a few, each with a line that explains it.

```tsx
import { useState } from 'react';
import { RadioGroup } from '@sckyzo/cosmos-react';

export function UpdatePolicy() {
  const [policy, setPolicy] = useState('manual');
  return (
    <RadioGroup
      legend="Updates"
      value={policy}
      onChange={setPolicy}
      options={[
        { value: 'auto', label: 'Automatic', description: 'Installed on Sunday night.' },
        { value: 'manual', label: 'Manual', description: 'You start each one.' },
      ]}
    />
  );
}
```

[Forms/Radio in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/forms-radio--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `legend` | `string` | – | The question the options answer, above them: the `<legend>` that names the group. |
| `description` | `string` | – | A muted line under the legend, above the options. |
| `value` | `string` | – | The `value` of the option picked, when controlled. One that matches no option (`''`) picks none. |
| `defaultValue` | `string` | – | The option picked at first, when uncontrolled. None when omitted. |
| `onChange` | `(value: string) => void` | – | Called with the `value` of the option just picked. |
| `options` | `RadioGroupOption[]` | **required** | The choices, in the order shown. |
| `orientation` | `'vertical'`, `'horizontal'` | `'vertical'` | `vertical` puts one option per line, `horizontal` puts them in a row that wraps. |
| `error` | `string` | – | Error message in red, under the options. It changes nothing on the radios themselves. |
| `name` | `string` | – | Shared `name` for the radios (auto-generated via useId if omitted). |
| `size` | `'sm'`, `'md'` | `'md'` | Size of every dot and of its label, as `Radio`'s. |
| `className` | `string` | – | Classes added to the root element. |

Types: [`RadioGroupOption`](#radiogroupoption-type).

### RadioGroupOption (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string` | **required** | What `value` and `onChange` hold for this option. Unique in the group. |
| `label` | `string` | **required** | The text beside the dot, and its name. |
| `description` | `string` | – | A line under the option's label, read as its description. |
| `disabled` | `boolean` | – | Dims this option alone: it can't be picked. |

## Repeater

A list of rows of the host's fields, each with a remove button, and an "Add" button
under them: links of a menu, headers of a request, environment variables.

The rows are controlled (`value`, `onChange`) or not (`defaultValue`), of any item type. "Add"
appends `create()` and moves the focus to the first field of the new row. A removed row hands
the focus to the remove button of the row that took its place, or of the new last row, or to
"Add" when none is left, so a keyboard user keeps their place. Both are said in a live region.

The row's fields are the host's: name them with the row's `label` ("Name, Wiki") so two rows
don't read the same.

```tsx
<Repeater
  value={links}
  onChange={setLinks}
  create={() => ({ name: '', url: 'https://' })}
  rowLabel={(link, i) => link.name || `Link ${i + 1}`}
  labels={{ add: 'Add a link', empty: 'No custom link' }}
>
  {(link, { label, update }) => (
    <div className="flex gap-2">
      <Input aria-label={`Name, ${label}`} value={link.name}
        onChange={(e) => update({ ...link, name: e.target.value })} />
      <Input aria-label={`URL, ${label}`} value={link.url}
        onChange={(e) => update({ ...link, url: e.target.value })} />
    </div>
  )}
</Repeater>
```

Rows of fields to add and remove: here the headers a webhook sends. `update` replaces one row, and `label` names its fields.

```tsx
import { useState } from 'react';
import { Input, Repeater } from '@sckyzo/cosmos-react';

type Header = { name: string; value: string };

export function WebhookHeaders() {
  const [headers, setHeaders] = useState<Header[]>([{ name: 'X-Source', value: 'atlas' }]);
  return (
    <Repeater
      value={headers}
      onChange={setHeaders}
      create={() => ({ name: '', value: '' })}
      rowLabel={(header, index) => header.name || `Header ${index + 1}`}
      max={10}
      labels={{ add: 'Add a header', empty: 'No header' }}
    >
      {(header, { label, update }) => (
        <div className="grid gap-2 sm:grid-cols-2">
          <Input
            aria-label={`Name, ${label}`}
            value={header.name}
            onChange={(event) => update({ ...header, name: event.target.value })}
          />
          <Input
            aria-label={`Value, ${label}`}
            value={header.value}
            onChange={(event) => update({ ...header, value: event.target.value })}
          />
        </div>
      )}
    </Repeater>
  );
}
```

[Forms/Repeater in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/forms-repeater--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `T[]` | – | The rows, when controlled. An empty list is `[]`: only `undefined` means uncontrolled. |
| `defaultValue` | `T[]` | – | The rows to start from, when uncontrolled. Default none: the empty state. |
| `onChange` | `(items: T[]) => void` | – | Called with the rows after every change: an edit, a row added or removed. |
| `create` | `() => T` | **required** | The item of a new row, called each time "Add" is clicked. |
| `children` | `(item: T, row: RepeaterRow<T>) => ReactNode` | **required** | The fields of a row, for its item. The repeater adds the remove button after them. |
| `rowLabel` | `(item: T, index: number) => string` | `Row 2`\* | The name of a row (a link's name), said by its remove button and its group. Default `Row 2`. |
| `max` | `number` | – | The most rows: "Add" is disabled once they are there. Default no limit. |
| `disabled` | `boolean` | `false` | Disables "Add" and every remove button. The fields are the host's to disable. |
| `labels` | `Partial<RepeaterLabels>` | – | The texts it writes, over `LabelsProvider`'s `repeater` and the English defaults. |
| `className` | `string` | – | Classes added to the root element. |

Types: [`RepeaterRow`](#repeaterrow-type), [`RepeaterLabels`](#repeaterlabels-type).

### RepeaterRow (type)

What the render function of a row gets, next to the row's item.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `index` | `number` | **required** | Where the row is, from 0. |
| `label` | `string` | **required** | The row's name: `rowLabel`, or `Row 2`. Put it in the names of the row's fields. |
| `update` | `(next: T \| ((current: T) => T)) => void` | **required** | Replaces the row's item, or updates it from the current one. |
| `remove` | `() => void` | **required** | Removes the row, as its remove button does. |

### RepeaterLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `add` | `string` | `'Add'` | The button that adds a row. Default `Add`. |
| `row` | `(n: number) => string` | `Row 2` | The name of a row, by its number, when the host gives no `rowLabel`. Default `Row 2`. |
| `remove` | `(row: string) => string` | `Remove Row 2` | Name of the remove button of a row, from the row's name. Default `Remove Row 2`, `Remove Wiki`. |
| `empty` | `string` | `'Nothing added yet'` | What is shown while there is no row. Default `Nothing added yet`. |
| `added` | `(row: string) => string` | `Row 3 added` | Said when a row is added, from its name. Default `Row 3 added`. |
| `removed` | `(row: string, remaining: number) => string` | `Wiki removed, 2 left` | Said when a row is removed, from its name and how many are left. Default `Wiki removed, 2 left`. |
| `maxReached` | `(max: number) => string` | `Up to 5` | Next to the add button once `max` rows are there. Default `Up to 5`. |

## RichTextEditor

A formatted text field, built on Tiptap: bold, italic, underline, strike, headings, lists,
quote, code and code blocks, alignment, links, images, undo and redo, behind a toolbar, a bubble
over the selection, or only keyboard shortcuts. Part of the `@sckyzo/cosmos-react/editor` entry,
which needs the optional peer dependencies (`@tiptap/react`, `@tiptap/starter-kit`,
`@tiptap/extensions`, `@tiptap/extension-text-align`, `@tiptap/extension-image`,
`@tiptap/core`, `@tiptap/pm`).

The schema holds paragraphs, headings (1 to 3), bullet and numbered lists, quotes, code blocks,
hard breaks, images and the marks above: nothing else survives a paste or `value`, and no image
comes in by paste or drop (the toolbar's field and the host's `value` are its ways in). Links go
through `isSafeLinkUrl` (http(s), mailto, relative) and an image's source through `isHttpUrl`
(http(s) only); alignment is `center` or `end`, written as `style="text-align: …"`. That is the
editor's guarantee, not the server's: the HTML a host stores has to be sanitised again where it
is read back.

A text with its formatting. It is an entry of its own: install the Tiptap packages it lists.

```tsx
import { useState } from 'react';
import { RichTextEditor } from '@sckyzo/cosmos-react/editor';

export function NoteEditor() {
  const [html, setHtml] = useState('<p>node-a02 is <strong>down</strong>.</p>');
  return <RichTextEditor label="Note" value={html} onChange={setHtml} />;
}
```

[Forms/Rich Text Editor in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/forms-rich-text-editor--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `format` | `F` | `'html'` | What `value`, `defaultValue` and `onChange` carry. Default `html`. |
| `value` | `RichTextValue<F>` | – | The content, when the host owns it. HTML is `''` when empty. |
| `defaultValue` | `RichTextValue<F>` | – | The starting content, when the editor owns it. |
| `onChange` | `(value: RichTextValue<F>) => void` | – | Called with the new content after every edit, in `format`. An empty document is `''` in HTML. |
| `variant` | `'toolbar'`, `'bubble'`, `'minimal'` | `'toolbar'` | Default `toolbar`. |
| `toolbar` | `readonly RichTextAction[]` | – | The buttons, in order. Default: all of `RICH_TEXT_ACTIONS` for `toolbar`, the inline marks and the link for `bubble`. Ignored by `minimal`. |
| `labels` | `RichTextLabels` | – | Replaces any text the editor draws itself: the buttons, their tooltips and menus, the link and image fields. |
| `label` | `string` | – | The field's name, above it; a click on it focuses the text. Without it, give `aria-label`. |
| `description` | `string` | – | A hint under the editor. It stays when there is an error, above it. |
| `error` | `string` | – | Message under the description, in red. The editable text is `aria-invalid` and described by it, after the description. |
| `required` | `boolean` | – | Marks the field required: an asterisk after the label and `aria-required` on the text. |
| `labelTrailing` | `ReactNode` | – | Slot rendered next to the label text (e.g. a TooltipHelp). |
| `size` | `'sm'`, `'md'`, `'lg'` | `'md'` | Text size and padding, aligned on the other fields. Default `md`. |
| `placeholder` | `string` | – | Shown while the document is empty. None when omitted. |
| `readOnly` | `boolean` | `false` | The text can be selected and its links followed, not changed. The toolbar is hidden. |
| `disabled` | `boolean` | `false` | Greyed out: the text and the buttons do nothing and are skipped by Tab. |
| `maxLength` | `number` | – | Most characters of text (markup not counted), with a `<used> / <max>` counter. Typing stops at the limit and a paste is cut there. A `defaultValue` or first `value` over it is kept and flagged as invalid (`aria-invalid`, red counter) until it is cut below; a later `value` that puts the text over the limit is not loaded. |
| `rows` | `number` | `4` | Minimum height, in lines of text. Default `4`. |
| `autoFocus` | `boolean` | `false` | Focus the text, caret at the end, on mount. Default `false`. |
| `id` | `string` | – | Id of the editable text. Default: generated. |
| `name` | `string` | – | Posts the content with a native form: a hidden input of this name holds it (JSON as text). |
| `aria-label` | `string` | – | Accessible name when there is no `label`. |
| `className` | `string` | – | Classes added to the root element. |

Types: [`RichTextValue`](#richtextvalue-type), [`RichTextAction`](#richtextaction-type), [`RichTextLabels`](#richtextlabels-type), [`RichTextEditorLabels`](#richtexteditorlabels-type).

### RichTextValue (type)

```ts
type RichTextValue<F extends RichTextFormat> = F extends 'json' ? JSONContent : string;
```

### RichTextAction (type)

The buttons a toolbar can hold, in the order `RICH_TEXT_ACTIONS` lists them.

```ts
type RichTextAction = 'bold' | 'italic' | 'underline' | 'strike' | 'heading' | 'bulletList' | 'orderedList' | 'blockquote' | 'code' | 'codeBlock' | 'align' | 'link' | 'image' | 'undo' | 'redo';
```

### RichTextLabels (type)

What a host gives `RichTextEditor`'s `labels`: any of the texts.

```ts
type RichTextLabels = Partial<RichTextEditorLabels>;
```

### RichTextEditorLabels (type)

Every text the editor draws itself, so a host can translate it. The buttons are named by their
action (`bold`, `heading`, `align`, `image`…) and the items of the heading and alignment menus
by their choice (`paragraph`, `heading1`, `alignCenter`…).

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `toolbar` | `string` | `'Text formatting'` | Accessible name of the toolbar. Default `Text formatting`. |
| `linkUrl` | `string` | `'Link URL'` | Accessible name of the field where a link's URL is typed. Default `Link URL`. |
| `linkPlaceholder` | `string` | `'https://'` | Placeholder of that field. Default `https://`. |
| `linkDialog` | `string` | `'Edit link'` | Accessible name of the link popover. Default `Edit link`. |
| `linkApply` | `string` | `'Apply'` | Default `Apply`. |
| `linkRemove` | `string` | `'Remove link'` | Default `Remove link`. |
| `linkInvalid` | `string` | `'Enter an http(s), mailto or relative link.'` | Shown when the URL is refused. Default `Enter an http(s), mailto or relative link.` |
| `imageDialog` | `string` | `'Image details'` | Accessible name of the image popover. Default `Image details`. |
| `imageUrl` | `string` | `'Image URL'` | Label of the field where an image's URL is typed. Default `Image URL`. |
| `imagePlaceholder` | `string` | `'https://'` | Placeholder of that field. Default `https://`. |
| `imageAlt` | `string` | `'Description (alt text)'` | Label of the description field, the image's `alt`. Default `Description (alt text)`. |
| `imageDecorative` | `string` | `'Decorative image, no description'` | Label of the box that marks an image as decorative. Default `Decorative image, no description`. |
| `imageApply` | `string` | `'Apply'` | Default `Apply`. |
| `imageInvalid` | `string` | `'Enter an http(s) image address.'` | Shown when the URL is refused. Default `Enter an http(s) image address.` |
| `imageAltRequired` | `string` | `'Describe the image, or mark it decorative.'` | Shown when an image has no description and is not marked decorative. Default `Describe the image, or mark it decorative.` |
| `align` | `string` | `'Text alignment'` | |
| `blockquote` | `string` | `'Quote'` | |
| `code` | `string` | `'Code'` | |
| `link` | `string` | `'Link'` | |
| `image` | `string` | `'Image'` | |
| `underline` | `string` | `'Underline'` | |
| `heading` | `string` | `'Heading'` | |
| `codeBlock` | `string` | `'Code block'` | |
| `bold` | `string` | `'Bold'` | |
| `italic` | `string` | `'Italic'` | |
| `strike` | `string` | `'Strikethrough'` | |
| `bulletList` | `string` | `'Bulleted list'` | |
| `orderedList` | `string` | `'Numbered list'` | |
| `undo` | `string` | `'Undo'` | |
| `redo` | `string` | `'Redo'` | |
| `paragraph` | `string` | `'Paragraph'` | |
| `heading1` | `string` | `'Heading 1'` | |
| `heading2` | `string` | `'Heading 2'` | |
| `heading3` | `string` | `'Heading 3'` | |
| `alignStart` | `string` | `'Align start'` | |
| `alignCenter` | `string` | `'Align center'` | |
| `alignEnd` | `string` | `'Align end'` | |

## SearchInput

A search over a list, with a button that empties it.

```tsx
import { useState } from 'react';
import { SearchInput } from '@sckyzo/cosmos-react';

const HOSTS = ['node-a01', 'node-a02', 'node-b01'];

export function HostSearch() {
  const [query, setQuery] = useState('');
  return (
    <div className="space-y-3">
      <SearchInput
        aria-label="Search the hosts"
        placeholder="Search"
        value={query}
        onChange={setQuery}
      />
      <ul>
        {HOSTS.filter((host) => host.includes(query.toLowerCase())).map((host) => (
          <li key={host}>{host}</li>
        ))}
      </ul>
    </div>
  );
}
```

[Forms/Search Input in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/forms-search-input--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `string` | – | The `id` of the control itself: its input, its button, or its group of radios. |
| `aria-label` | `string` | – | Names the control when no visible text does. It wins over the label of a `FormRow`. |
| `aria-labelledby` | `string` | – | Ids of the elements that name the control, ahead of `aria-label`. Without either, nor a `label` of its own, the control takes the label of the `FormRow` it sits in. |
| `aria-describedby` | `string` | – | Ids of the elements that describe the control. Without it, the description of the `FormRow` it sits in. |
| `name` | `string` | – | Name of the input in the form it is submitted with. Not submitted when omitted. |
| `value` | `string` | – | Text, when controlled. |
| `defaultValue` | `string` | `''` | Initial text, when uncontrolled. Default empty. |
| `onChange` | `(v: string) => void` | – | Called with the text each time it changes. |
| `placeholder` | `string` | `labels.placeholder`\* | What the field asks for. Default `labels.placeholder`, "Search…". |
| `labels` | `Partial<SearchInputLabels>` | – | The texts it writes, over `LabelsProvider`'s `searchInput` and the English defaults. |
| `size` | `'sm'`, `'md'`, `'lg'` | `'md'` | Height and text size, aligned on Button's. Default `md`. |
| `required` | `boolean` | – | Sets `aria-required` on the input. It has no label of its own to carry an asterisk. |
| `className` | `string` | – | Classes added to the root element. |
| `ref` | `Ref<HTMLInputElement>` | – | Ref to the text `<input>`. `data-*` attributes land on the same element. |

Also takes `data-*` attributes.

Types: [`SearchInputLabels`](#searchinputlabels-type).

### SearchInputLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `placeholder` | `string` | `'Search…'` | The placeholder when the host gives none. Default `Search…` |

## SegmentedControl

A choice between two to five short options, all in view. The type of the value follows the options.

```tsx
import { useState } from 'react';
import { LayoutGrid, List } from 'lucide-react';
import { SegmentedControl } from '@sckyzo/cosmos-react';

type View = 'grid' | 'list';

export function ViewSwitch() {
  const [view, setView] = useState<View>('grid');
  return (
    <SegmentedControl<View>
      aria-label="View"
      value={view}
      onChange={setView}
      options={[
        { value: 'grid', label: 'Grid', icon: LayoutGrid },
        { value: 'list', label: 'List', icon: List },
      ]}
    />
  );
}
```

[Forms/Segmented Control in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/forms-segmented-control--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `string` | – | The `id` of the control itself: its input, its button, or its group of radios. |
| `aria-label` | `string` | – | Names the control when no visible text does. It wins over the label of a `FormRow`. |
| `aria-labelledby` | `string` | – | Ids of the elements that name the control, ahead of `aria-label`. Without either, nor a `label` of its own, the control takes the label of the `FormRow` it sits in. |
| `aria-describedby` | `string` | – | Ids of the elements that describe the control. Without it, the description of the `FormRow` it sits in. |
| `options` | `SegmentOption<T>[]` | **required** | The options, in the order shown. |
| `value` | `T` | – | Selected value, when controlled. |
| `defaultValue` | `T` | – | Initial value, when uncontrolled. None selected when omitted. |
| `onChange` | `(v: T) => void` | – | Called with the `value` of the option clicked, or reached with an arrow key. A click on the selected one calls it again. |
| `appearance` | `'segments'`, `'pills'` | `'segments'` | `segments` (default) is a bordered row of joined segments. `pills` is a rounded track holding separate pills, the selected one filled with the accent. |
| `size` | `'sm'`, `'md'` | `'md'` | Height and text size: `md` (default) or the more compact `sm`. |
| `iconOnly` | `boolean` | `false` | Draws each option as its `icon` alone, in a square segment: a grid / list switch. The `label` stays the radio's accessible name, and shows as a tooltip on hover and keyboard focus (a visual one: it is not read again as the description). An option with no `icon` keeps its text and its `badge`. Default `false`. |
| `icon` | `ElementType` | – | Icon shown in a cell before the first option, for the whole group. |
| `fullWidth` | `boolean` | `false` | Stretch the group to fill its parent (`flex w-full`). Default `false`: the group sizes to its options. |
| `narrow` | `'row'`, `'select'` | `'row'` | What the control is below `sm` (640px). `row` (default) keeps the row of options. `select` puts a `Select` in its place, with the same options, value and `onChange`, for a row too wide for a phone. The `Select` lists each option's `narrowLabel`, or its `label`, without its icon or badge, the group's `icon` is not drawn, and it shows an empty field while no option is selected. The switch is a CSS one (`max-sm:`), so a server render and the first frame agree. `className` goes to both; `ref` follows the one that shows; `id` stays on the row, hidden below `sm`. |
| `className` | `string` | – | Classes added to the row of options, and to the box of the `Select` that `narrow="select"` puts in its place. |
| `ref` | `RefObject<HTMLButtonElement \| HTMLSelectElement \| null> \| RefCallback<HTMLButtonElement> \| null` | – | Ref to the segment `<button>` that is the group's tab stop: the selected one, or the first when none is. It follows the selection. With `narrow="select"`, the `<select>` below `sm`, where the row is hidden: it follows the width too. Type its ref object `HTMLButtonElement \| HTMLSelectElement` then, and the parameter of a callback, which gets the `<select>` too. |

Types: [`SegmentOption`](#segmentoption-type).

### SegmentOption (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | **required** | The text of the option, and its name. |
| `value` | `T` | **required** | What `value` and `onChange` hold for this option. Unique in the group. |
| `icon` | `ElementType` | – | Icon before the label, or in its place with `iconOnly`. |
| `badge` | `ReactNode` | – | A count or short text in a small pill after the label. It is part of the radio's accessible name ("Active 4"). Not shown on an option that shows its icon alone (`iconOnly` and an `icon`). |
| `narrowLabel` | `string` | – | What the option says in the `Select` of `narrow="select"`, which shows text alone: put there what the badge or the icon tells, "Terrain (warning)". Default: the `label`. |
| `disabled` | `boolean` | – | Offered but not available: drawn greyed out, `aria-disabled`, and never checked, by a click or an arrow key. It stays focusable, so an arrow key lands on it and the keyboard reaches its `disabledReason`; the next arrow moves on. |
| `disabledReason` | `string` | – | Why a `disabled` option is not available, short: shown in a tooltip on hover and keyboard focus and read as the radio's description. Under `narrow="select"`, the select's option is disabled and the reason is not shown. |

## Select

Styled native `<select>`. `onChange` receives the native change
event and `ref` the `<select>`, like any native field. `className` goes to
the `<select>` itself.

The open list belongs to the browser. Where the browser can draw it from CSS
(`appearance: base-select`, Chromium for now) it takes the look of the
Combobox list, with rows as tall as its own and a check mark on the picked
one; everywhere else it stays the native list, and on a phone the native
picker. For a list that looks the same in every browser, use `Combobox`.

`label`, `description` and `error` are rendered around it and wired through
`htmlFor` and `aria-describedby`. Without a `label`, it takes its name and
description from the enclosing FormRow instead, like the other bare controls;
a row description or an `aria-describedby` you pass is read after the
`description` and the `error`, never in place of them.

A native select the app controls: `onChange` gets the event, and `placeholder` shows while nothing is picked.

```tsx
import { useState } from 'react';
import { Select } from '@sckyzo/cosmos-react';

export function SiteSelect() {
  const [site, setSite] = useState('');
  return (
    <Select
      label="Site"
      placeholder="Pick a site"
      options={[
        { value: 'paris', label: 'Paris' },
        { value: 'lyon', label: 'Lyon' },
      ]}
      value={site}
      onChange={(event) => setSite(event.target.value)}
    />
  );
}
```

[Forms/Select in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/forms-select--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `required` | `boolean` | – | Marks the field required: an asterisk after the label, `required` and `aria-required` on the select. |
| `options` | `SelectOption[]` | **required** | The options, in the order listed, after the `placeholder`. |
| `label` | `string` | – | The field's name, above it. Without it, give `aria-label`, or put the field in a `FormRow`, whose label it takes. |
| `description` | `string` | – | A hint under the field. It stays when there is an error or a success message, above it. |
| `error` | `string` | – | The error, under the description: a red border and message, and `aria-invalid`. |
| `success` | `string` | – | Message shown once the choice is valid: a green border and message, and a check icon beside the chevron. The message is linked as the description, after the `description`, and announced politely when it appears. `error` wins when both are set. |
| `size` | `'sm'`, `'md'`, `'lg'` | `'md'` | Height and text size, aligned on Button's. Default `md`. Replaces the native `size` attribute (the number of visible rows), which is omitted from the props. |
| `icon` | `ElementType` | – | Icon at the start of the field (lucide-react), as on Input. An option's own `icon` takes its place while that option is picked. |
| `placeholder` | `string` | – | Hint shown while nothing is picked: a disabled option with an empty value, listed first. A Select without `value` or `defaultValue` starts on it; a controlled one shows it while `value` is `''`. |
| `fullWidth` | `boolean` | `true` | Fill the width of the parent. Default `true`. `false` makes the control as wide as its widest option, inline with its siblings (a Select in a FormRow or a toolbar). |
| `className` | `string` | – | |
| `id` | `string` | – | |
| `aria-describedby` | `string` | – | |
| `aria-label` | `string` | – | |
| `aria-labelledby` | `string` | – | |
| `onChange` | `ChangeEventHandler<HTMLSelectElement, HTMLSelectElement>` | – | |
| `ref` | `Ref<HTMLSelectElement>` | – | |

Also takes the other props of `<select>`, except `children`.

Types: [`SelectOption`](#selectoption-type).

### SelectOption (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string` | **required** | What the `<select>` holds once the option is picked: `event.target.value` in `onChange`. Unique in the list. |
| `label` | `string` | **required** | The text of the option. |
| `disabled` | `boolean` | – | Keeps the option in the list: it can't be picked. |
| `icon` | `ElementType` | – | Icon of the option (lucide-react). The closed field shows it at its start while the option is picked, in place of the Select's `icon`. In the open list it is drawn before the label where the browser draws that list from CSS (`appearance: base-select`, Chromium); the native list of other browsers shows the label alone. |

## Slider

A position on a scale, or a range of it with two handles. One `value`, whose shape picks
the handles: a number draws one, a pair draws two. The handles move with the pointer, with touch
and with the keyboard (arrows by `step`, Page Up and Page Down by ten, Home and End to the ends),
and the two handles of a range can meet but never cross.

The header shows the `label`, its `tooltip` and the current value; the end labels under the
track show `min` and `max`, and `reference` points out one more value between them.
`formatValue` writes all of them.

A value on a line, or two for a range: give a pair of numbers.

```tsx
import { useState } from 'react';
import { Slider, type SliderValue } from '@sckyzo/cosmos-react';

export function Limits() {
  const [load, setLoad] = useState<SliderValue>(80);
  const [range, setRange] = useState<SliderValue>([18, 27]);
  return (
    <div className="space-y-6">
      <Slider label="Load" value={load} onChange={setLoad} formatValue={(value) => `${value}%`} />
      <Slider
        label="Temperature"
        min={10}
        max={40}
        value={range}
        onChange={setRange}
        formatValue={(value) => `${value} °C`}
      />
    </div>
  );
}
```

[Forms/Slider in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/forms-slider--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `SliderValue` | – | Value, when controlled. A number is one handle, a pair is a range. |
| `defaultValue` | `SliderValue` | `min`\* | Initial value, when uncontrolled: a number for one handle, a pair for a range. Default `min` (one handle). |
| `onChange` | `(value: SliderValue) => void` | – | Called with the value to move to, in the shape of the current one: a number for one handle, a pair `[minimum, maximum]` for a range. |
| `min` | `number` | `0` | Lowest value. Default `0`. |
| `max` | `number` | `100` | Highest value. Default `100`. |
| `step` | `number` | `1` | What the arrow keys and the pointer snap to. Default `1`. |
| `label` | `string` | – | Names the slider, at the start of the header row. The handles take it as their accessible name; a range names them with `labels.minimum` and `labels.maximum` ("\<label> minimum" and "\<label> maximum"). |
| `tooltip` | `string` | – | A help text, shown by a `?` after the label (`TooltipHelp`), as on `FormRow`. |
| `aria-label` | `string` | – | Names the handles when there is no visible `label`. It wins over `label` as the name. |
| `formatValue` | `(value: number) => string` | – | Writes one number: the current value in the header (a range reads `$200 – $800`), the two end labels under the track, and the value a screen reader announces. Default: the number as it is. |
| `intent` | `'brand'`, `'success'`, `'warning'`, `'danger'` | `'brand'` | Color of the filled part and of the handle's border. Default `brand`. |
| `marks` | `boolean` | `false` | Draws a tick under the track at every `step`. A fine step makes a dense row of ticks: use it with a coarse one. |
| `reference` | `number` | – | A value to point out under the track, such as the default a reset returns to: its tick and its label (`formatValue`) take the value's color, between the two end labels. A value off the scale is not drawn. |
| `labels` | `Partial<SliderLabels>` | – | The texts it writes (the names of a range's two handles), over `LabelsProvider`'s `slider` and the English defaults. |
| `disabled` | `boolean` | `false` | Dims the slider and its texts: the handles don't move and leave the tab order. |
| `className` | `string` | – | Classes added to the root element. |

Types: [`SliderValue`](#slidervalue-type), [`SliderLabels`](#sliderlabels-type).

### SliderValue (type)

A number draws one handle, a pair `[minimum, maximum]` draws two.

```ts
type SliderValue = number | [number, number];
```

### SliderLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `minimum` | `(name: string) => string` | `Price minimum` | Name of the first handle of a range slider, from the name of the slider. Default `Price minimum`. |
| `maximum` | `(name: string) => string` | `Price maximum` | Name of the second handle of a range slider. Default `Price maximum`. |

## TagInput

Free-text tags. Each tag is a removable `Tag` in the field, wrapping onto more lines
as they come, with a borderless input after them. Enter and comma (`separators`) turn the typed
text into a tag, a pasted list adds each of its items, a text already added is skipped, and
Backspace in an empty input removes the last tag. `suggestions` offer ready texts in a list,
`validate` rejects the others, and a live region announces every addition and removal.

Free values as tags: Enter or a comma adds what is typed. `validate` refuses a value.

```tsx
import { useState } from 'react';
import { TagInput } from '@sckyzo/cosmos-react';

export function Recipients() {
  const [emails, setEmails] = useState(['ana@example.com']);
  return (
    <TagInput
      label="Recipients"
      placeholder="Add an address"
      value={emails}
      onChange={setEmails}
      validate={(text) => text.includes('@')}
      invalidMessage="Enter an address with an @."
      suggestions={['ben@example.com', 'chloe@example.com']}
      maxTags={5}
    />
  );
}
```

[Forms/TagInput in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/forms-taginput--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `ReactNode` | – | The field's name, above it, and the only one its input takes. |
| `value` | `string[]` | – | The tags, when controlled. |
| `defaultValue` | `string[]` | `[]` | Initial tags, when uncontrolled. None when omitted. |
| `onChange` | `(values: string[]) => void` | – | Called with the whole list of tags after one is added or removed. |
| `onInputChange` | `(text: string) => void` | – | Called with the text being typed each time it changes, `''` when it becomes a tag or is cleared. For an app that must know a text was typed and not entered, such as a form about to be sent without it. |
| `placeholder` | `string` | – | Shown in the field while it holds no tag. None when omitted. |
| `suggestions` | `string[]` | – | Texts offered in a list under the field while typing; the ones already added are left out. |
| `validate` | `(text: string) => boolean` | – | Called with the trimmed text of a tag about to be added. Return `false` to reject it: the field shows `invalidMessage`. A typed text stays in the input, and the message with it until the text changes. A pasted list stops there and is not kept in the input, nor is a suggestion: the message goes when the tags or the typed text change. |
| `invalidMessage` | `string` | `labels.invalid`\* | Shown when `validate` rejects a text. Default `labels.invalid`, `"<text>" is not a valid tag.` |
| `separators` | `string[]` | `['Enter', ',']` | The keys that add the typed text as a tag: `KeyboardEvent.key` values, so `Enter`, `Tab`, or a character such as `,`, `;` or a space. Default `['Enter', ',']`. A pasted text is split on the characters among them (and on line breaks when `Enter` is one). |
| `maxTags` | `number` | – | The most tags the field holds. No limit when omitted. The count shows at the end of the helper line (`labels.count`, `3 / 5`), and `labels.limit` replaces it once the limit is reached. |
| `disabled` | `boolean` | `false` | Disable the field: the tags cannot be removed. |
| `helperText` | `string` | `labels.helper`\* | Helper text under the field. Default `labels.helper`, which names the `separators` ("Press Enter or comma to add a tag."). |
| `labels` | `Partial<TagInputLabels>` | – | The texts it writes, over `LabelsProvider`'s `tagInput` and the English defaults. |
| `error` | `string` | – | Error message, shown in place of the helper text and of `invalidMessage`. |
| `size` | `'sm'`, `'md'`, `'lg'` | `'md'` | Height and text size, aligned on Button's. Default `md`. |
| `required` | `boolean` | – | Marks the field required: an asterisk after the label and `aria-required` on the input. |
| `className` | `string` | – | Classes added to the root element. |
| `ref` | `Ref<HTMLInputElement>` | – | Ref to the `<input>`. |
| `open` | `boolean` | – | Open state of the suggestions, when controlled. |
| `defaultOpen` | `boolean` | `false` | Initial open state of the suggestions, when uncontrolled. Default `false`. |
| `onOpenChange` | `(open: boolean) => void` | – | Called with the open state to move to. |

Types: [`TagInputLabels`](#taginputlabels-type).

### TagInputLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `suggestions` | `string` | `'Suggestions'` | Name of the list of suggestions. Default `Suggestions`. |
| `helper` | `(keys: string[]) => string` | `Press Enter or comma to add a tag.` | The helper line when the host gives no `helperText`: `keys` are the names of the `separators`, in order (`Enter`, `comma`…). Default `Press Enter or comma to add a tag.` |
| `comma` | `string` | `'comma'` | The name of the comma key, in the helper line. Default `comma`. |
| `semicolon` | `string` | `'semicolon'` | The name of the semicolon key, in the helper line. Default `semicolon`. |
| `space` | `string` | `'space'` | The name of the space key, in the helper line. Default `space`. |
| `invalid` | `(tag: string) => string` | `"abc" is not a valid tag.` | The error under the field when `validate` turns `tag` down and the host gives no `invalidMessage`. Default `"abc" is not a valid tag.` |
| `count` | `(count: number, max: number) => string` | `3 / 5` | The count shown with `maxTags`. Default `3 / 5`. |
| `limit` | `string` | `'Limit reached'` | Shown in place of the count once `maxTags` is reached. Default `Limit reached`. |
| `tagCount` | `(count: number) => string` | `1 tag` | The count read with the field, without `maxTags`. Default `1 tag`, `3 tags`. |
| `tagCountOfMax` | `(count: number, max: number) => string` | `3 of 5 tags` | The count read with the field, with `maxTags`. Default `3 of 5 tags`. |
| `added` | `(tags: string[], count: number) => string` | `a, b added, 3 tags` | Announced once tags are added, with the number held now. Default `a, b added, 3 tags`. |
| `removed` | `(tag: string, count: number) => string` | `a removed, 2 tags` | Announced once a tag is removed, with the number held now. Default `a removed, 2 tags`. |
| `alreadyAdded` | `(tag: string) => string` | `design is already added` | Announced when the text typed is a tag already there. Default `design is already added`. |
| `maxReached` | `(max: number) => string` | `Maximum of 5 tags reached` | Announced when `maxTags` is reached. Default `Maximum of 5 tags reached`. |

## Textarea

A text of several lines that grows with what is typed, up to eight, and counts its characters.

```tsx
import { useState } from 'react';
import { Textarea } from '@sckyzo/cosmos-react';

export function IncidentNote() {
  const [note, setNote] = useState('');
  return (
    <Textarea
      label="What happened"
      value={note}
      onChange={(event) => setNote(event.target.value)}
      autoResize
      maxRows={8}
      maxLength={500}
      showCount
    />
  );
}
```

[Forms/Textarea in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/forms-textarea--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `readOnly` | `boolean` | – | Shows a text that can't be edited: a muted surface instead of the white one, as on `Input`. Unlike `disabled`, the field stays focusable and is submitted. |
| `required` | `boolean` | – | Marks the field required: an asterisk after the label, `required` and `aria-required` on the textarea. |
| `label` | `string` | – | The field's name, above it. Without it, give `aria-label`, or put the field in a `FormRow`, whose label it takes. |
| `description` | `string` | – | A hint under the field. It stays when there is an error or a success message, above it. |
| `error` | `string` | – | The error, under the description: a red border and message, and `aria-invalid`. |
| `success` | `string` | – | Message shown once the text is valid: a green border and message, no icon. The message is linked as the description, after the `description`, and announced politely when it appears. `error` wins when both are set, and so does going over `maxLength`. |
| `size` | `'sm'`, `'md'`, `'lg'` | `'md'` | Text size and padding, aligned on Button's. Default `md`. The height follows `rows`. |
| `labelTrailing` | `ReactNode` | – | Slot rendered next to the label text (e.g. a TooltipHelp). |
| `resize` | `'none'`, `'vertical'`, `'horizontal'`, `'both'` | `'vertical'` | Resize behaviour. Default `vertical`; with `autoResize` the handle goes and this is ignored. |
| `autoResize` | `boolean` | `false` | Grow with the content: `rows` becomes the minimum height, and the field scrolls past `maxRows` (never, by default). Default `false`. |
| `maxRows` | `number` | – | With `autoResize`, the number of rows the field grows to before it scrolls. |
| `showCount` | `boolean` | – | Show a `<used> / <max>` counter below the field. Default: auto when `maxLength` is set. |
| `ref` | `Ref<HTMLTextAreaElement>` | – | |
| `maxLength` | `number` | – | |
| `rows` | `number` | `4` | |
| `value` | `string \| readonly string[] \| number` | – | |
| `onChange` | `ChangeEventHandler<HTMLTextAreaElement, HTMLTextAreaElement>` | – | |
| `defaultValue` | `string \| number \| readonly string[]` | – | |
| `className` | `string` | – | |
| `id` | `string` | – | |
| `aria-describedby` | `string` | – | |
| `aria-label` | `string` | – | |
| `aria-labelledby` | `string` | – | |

Also takes the other props of `<textarea>`.

## TimePicker

A time field that writes its own text, on the clock of `hourCycle` whatever the browser's
language, and reads what is typed (`830`, `8:30`, `20h30`, `8:30 pm`). A click, or the Up and
Down arrows, open the list of the times of the day (every `step`, from `min` to `max`); the focus
stays in the field, the arrows move in the list, Enter picks, Escape closes. The value is HH:MM on
24 hours, and with `name` a form gets it as that.

A time of the day, as `HH:mm`, listed every quarter of an hour.

```tsx
import { useState } from 'react';
import { TimePicker } from '@sckyzo/cosmos-react';

export function BackupTime() {
  const [time, setTime] = useState('02:30');
  return (
    <TimePicker
      label="Backup"
      description="While the cluster is quiet."
      value={time}
      onChange={setTime}
      min="00:00"
      max="06:00"
      step={15}
    />
  );
}
```

[Forms/Time Picker in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/forms-time-picker--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `defaultValue` | `string` | – | The time at first, when uncontrolled, as HH:MM (24h). None when omitted. |
| `max` | `string` | – | Latest time the list offers (HH:MM). Before `min`, the list runs over midnight. |
| `min` | `string` | – | Earliest time the list offers (HH:MM). Its steps count from it. |
| `required` | `boolean` | – | Marks the field required: an asterisk after the label, `required` and `aria-required` on the input. |
| `step` | `number` | `1`\* | Minute granularity of the list: every `step` minutes from 15 up, every 30 minutes below (the first multiple of `step` from 30). Default 1, which lists every 30 minutes. A typed time is taken to the minute. |
| `label` | `string` | – | The field's name, above it. Without it, give `aria-label`. |
| `description` | `string` | – | A hint under the field. It stays when there is an error, above it. |
| `error` | `string` | – | The error, under the description: a red message, and `aria-invalid` on the field. |
| `size` | `'sm'`, `'md'`, `'lg'` | `'md'` | Height and text size, aligned on Button's. Default `md`. Replaces the native `size` attribute, which is omitted from the props. |
| `value` | `string` | – | HH:MM (24h) string. `''` for no time. |
| `onChange` | `(time: string, e: ChangeEvent<HTMLInputElement>) => void` | – | Called with the new HH:MM time (`''` once the field is emptied) and the input's change event: when what is typed reads as a time, when a time of the list is picked, and when the field is left on a bare hour (`8` becomes 08:00). |
| `hourCycle` | `'h12'`, `'h23'` | – | The clock the field writes on: `h23` (`08:30`, `20:30`) or `h12` (`8:30 AM`, `8:30 PM`), the same in every browser. Default: the clock of `LabelsProvider`'s `locale`, else the browser's. The value stays HH:MM on 24 hours, and a day period is read in either (`8:30 pm`). |
| `labelSpace` | `boolean` | `false` | Keeps the room of a label above a field that has none, so that it lines up with a labelled field beside it (a time next to its date). Name the field with `aria-label`. |
| `fullWidth` | `boolean` | `false` | Stretch the input to fill its parent (`w-full`). Default `false` — the input sizes itself with a sensible `min-w-[140px]`. Use `fullWidth` in form grids that should fill the column. |
| `className` | `string` | – | |
| `id` | `string` | – | |
| `aria-describedby` | `string` | – | |
| `aria-label` | `string` | – | |
| `onBlur` | `FocusEventHandler<HTMLInputElement>` | – | |
| `onKeyDown` | `KeyboardEventHandler<HTMLInputElement>` | – | |
| `onClick` | `MouseEventHandler<HTMLInputElement>` | – | |
| `ref` | `Ref<HTMLInputElement>` | – | |
| `disabled` | `boolean` | – | |
| `name` | `string` | – | |

Also takes the other props of `<input>`, except `type`.

## TimeRangeSelect

The window of a chart or a page: a select of relative ranges ("Last 6
hours") and, optionally, a Pause button for the data behind it. The range and the pause are
each a controlled or uncontrolled pair. The range can change while paused. The two wrap on a
narrow screen. `TIME_RANGES` is exported, so a host finds the `ms` of a value it got from a URL.

The period of a live page, with a button that pauses it. `ms` is the length to query.

```tsx
import { useState } from 'react';
import { TimeRangeSelect, type TimeRangeOption } from '@sckyzo/cosmos-react';

const RANGES: TimeRangeOption[] = [
  { value: '15m', ms: 15 * 60_000 },
  { value: '1h', ms: 60 * 60_000 },
  { value: '24h', ms: 24 * 60 * 60_000 },
];

export function LivePeriod() {
  const [range, setRange] = useState('1h');
  const [paused, setPaused] = useState(false);
  return (
    <TimeRangeSelect
      ranges={RANGES}
      value={range}
      onChange={setRange}
      paused={paused}
      onPausedChange={setPaused}
    />
  );
}
```

[Forms/Time Range Select in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/forms-time-range-select--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `ranges` | `readonly TimeRangeOption[]` | `TIME_RANGES` | Default `TIME_RANGES`: 5 and 15 and 30 minutes, 1 and 6 and 24 hours, 7 days. |
| `value` | `string` | – | The picked range's `value`, when controlled. It must be one of `ranges`. |
| `defaultValue` | `string` | – | Default: the first range. It must be one of `ranges`. |
| `onChange` | `(value: string) => void` | – | Called with the `value` of the range picked. |
| `paused` | `boolean` | – | Whether the data is paused, when controlled. The Pause button shows when `paused`, `defaultPaused` or `onPausedChange` is given. |
| `defaultPaused` | `boolean` | `false`\* | Whether the data is paused at first, when uncontrolled. Default `false`. |
| `onPausedChange` | `(paused: boolean) => void` | – | Called with the state to move to when the Pause button is pressed. |
| `size` | `'sm'`, `'md'`, `'lg'` | `'md'` | As every field. Default `md`. |
| `labels` | `Partial<TimeRangeSelectLabels>` | – | The texts it writes, over `LabelsProvider`'s `timeRangeSelect` and the English defaults. |
| `className` | `string` | – | Classes added to the root element. |

Types: [`TimeRangeOption`](#timerangeoption-type), [`TimeRangeSelectLabels`](#timerangeselectlabels-type), [`TimeRangeUnit`](#timerangeunit-type).

### TimeRangeOption (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string` | **required** | What `value` holds, and what a URL can carry: `'15m'`. |
| `ms` | `number` | **required** | Its length, in ms. |
| `label` | `string` | `labels.last(count, unit)` | The text of the option. Default `labels.last(count, unit)`, from `ms`: "Last 15 minutes". |

### TimeRangeSelectLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `range` | `string` | `'Time range'` | Name of the select. Default `Time range`. |
| `pause` | `string` | `'Pause'` | The button that pauses the data. Default `Pause`. |
| `resume` | `string` | `'Resume'` | The button once paused. Default `Resume`. |
| `last` | `(count: number, unit: TimeRangeUnit) => string` | `Last 15 minutes` | The text of a range that has no `label`: `count` of `unit`, so plurals and word order stay with the language. Default `Last 15 minutes`, `Last hour`, `Last 7 days`. |

### TimeRangeUnit (type)

```ts
type TimeRangeUnit = 'second' | 'minute' | 'hour' | 'day';
```

## Toggle

A switch for a setting that applies at once. In a form sent by a button, a `Checkbox` says better that nothing has changed yet.

```tsx
import { useState } from 'react';
import { Toggle } from '@sckyzo/cosmos-react';

export function AlertsToggle() {
  const [alerts, setAlerts] = useState(true);
  return (
    <div className="space-y-4">
      <Toggle
        label="Alerts"
        description="An email when a host stops answering."
        checked={alerts}
        onChange={setAlerts}
      />
      <Toggle label="At night too" size="sm" defaultChecked={false} disabled={!alerts} />
    </div>
  );
}
```

[Forms/Toggle in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/forms-toggle--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `string` | – | The `id` of the control itself: its input, its button, or its group of radios. |
| `aria-label` | `string` | – | Names the control when no visible text does. It wins over the label of a `FormRow`. |
| `aria-labelledby` | `string` | – | Ids of the elements that name the control, ahead of `aria-label`. Without either, nor a `label` of its own, the control takes the label of the `FormRow` it sits in. |
| `aria-describedby` | `string` | – | Ids of the elements that describe the control. Without it, the description of the `FormRow` it sits in. |
| `checked` | `boolean` | – | Checked state, when controlled. |
| `defaultChecked` | `boolean` | `false` | Initial checked state, when uncontrolled. Default `false`. |
| `onChange` | `(checked: boolean) => void` | – | Called with the state to move to. |
| `size` | `'sm'`, `'md'`, `'lg'` | `'md'` | `md` (default) is a 44×24 track; `sm` a 36×20 one, `lg` a 52×28 one for a settings page. The label stays in the same `<label>`. |
| `intent` | `'brand'`, `'success'`, `'warning'`, `'danger'` | `'brand'` | The colour of the track while on. Default `brand`. The track is gray while off, whatever it is. |
| `labelPosition` | `'start'`, `'end'` | `'end'` | Which side of the switch the label sits on. `start` puts it before the switch, which then rests on the end edge of the row: the layout of a settings list. Follows the reading direction. Default `end`. |
| `name` | `string` | – | The field a native form posts: `value` while the switch is on, nothing while it is off or disabled, as a checkbox does. Without it, nothing is posted. |
| `value` | `string` | `'on'` | What a native form posts for `name` while the switch is on. Default `on`. |
| `disabled` | `boolean` | `false` | The switch cannot be flipped. Default `false`. |
| `label` | `string` | – | The text beside the switch, and its name unless `aria-label` or `aria-labelledby` says otherwise. Without it the switch takes the label of the FormRow it sits in. |
| `description` | `string` | – | A line under the label. It describes the switch (`aria-describedby`, with the FormRow's description and the host's) and is not part of its name. A click on it flips the switch. |
| `ref` | `Ref<HTMLButtonElement>` | – | Ref to the switch `<button role="switch">`, the element to focus on a validation error. |

## UploadQueue

The uploads in progress, failed and done, as one card. The app owns the transfer, as it owns the
messages of a chat: it keeps `items` up to date and answers `onRetry` and `onRemove`. Pair it with
a `Dropzone` (`hideFileList`, `onFilesAdded`) so the zone and the queue do not both list the files.

```tsx
import { UploadQueue } from '@sckyzo/cosmos-react';
```

Used in the example of [`Dropzone`](#dropzone).

[Forms/Upload Queue in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/forms-upload-queue--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | `UploadQueueItem[]` | **required** | The uploads, in the order shown. Nothing is drawn while the list is empty. |
| `onRetry` | `(id: string) => void` | – | Adds a Retry button to the failed rows. |
| `onRemove` | `(id: string) => void` | – | Adds a button to every row: "Cancel {name}" while queued or uploading, "Dismiss {name}" once done, "Remove {name}" when failed. The host stops the transfer and drops the item. |
| `label` | `string` | `labels.title`\* | Title of the card and name of the region. Default `labels.title`, `Uploads`. |
| `labels` | `Partial<UploadQueueLabels>` | – | The texts it writes, over `LabelsProvider`'s `uploadQueue` and the English defaults. |
| `className` | `string` | – | Classes added to the root element. |
| `ref` | `Ref<HTMLElement>` | – | Ref to the card (`<section>`). |

Types: [`UploadQueueItem`](#uploadqueueitem-type), [`UploadQueueLabels`](#uploadqueuelabels-type).

### UploadQueueItem (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `string` | **required** | Stable key of the upload: what `onRetry` and `onRemove` get back. |
| `name` | `string` | **required** | The file's name, shown in the row and said in the names of its buttons. |
| `size` | `number` | – | Bytes. Without it the row shows no size and the progress is a bare percentage. |
| `status` | `'queued'`, `'uploading'`, `'done'`, `'failed'` | **required** | Where the upload is: `queued` waits, `uploading` draws the progress bar, `done` a check mark, `failed` the `error`. |
| `progress` | `number` | – | 0 to 100, while `uploading`. Without it the bar is indeterminate. |
| `error` | `string` | – | Why it failed, shown in place of the progress while `failed`. |
| `kind` | `'folder'`, `'image'`, `'video'`, `'audio'`, `'pdf'`, `'document'`, `'spreadsheet'`, `'archive'`, `'code'`, `'other'` | – | Icon and tint. Default: read from the extension of `name`. |

### UploadQueueLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | `'Uploads'` | The title of the card and the name of the region when the host gives no `label`. Default `Uploads`. |
| `progress` | `(done: number, total: number) => string` | `2 of 5 done` | How many uploads are done. Default `2 of 5 done`. |
| `uploaded` | `(sent: string, total: string, percent: number) => string` | `1.2 MB of 4.5 MB · 27%` | The size line of a file on its way: what went up, the whole size, and the percentage. Default `1.2 MB of 4.5 MB · 27%`. |
| `uploadProgress` | `(name: string) => string` | `Upload progress of report.pdf` | Name of the progress bar of a file. Default `Upload progress of report.pdf`. |
| `failed` | `string` | `'Upload failed.'` | The line of a failed upload that carries no `error`. Default `Upload failed.` |
| `done` | `string` | `'Done'` | The line of a finished upload. Default `Done`. |
| `waiting` | `string` | `'Waiting'` | The line of an upload that has not started. Default `Waiting`. |
| `retry` | `string` | `'Retry'` | The visible text of the retry button. Default `Retry`. |
| `retryFile` | `(name: string) => string` | `Retry report.pdf` | Name of the retry button of a file. Default `Retry report.pdf`. |
| `cancel` | `(name: string) => string` | `Cancel report.pdf` | Name of the button of a queued or running upload, shown with `onRemove`. Default `Cancel report.pdf`. |
| `dismiss` | `(name: string) => string` | `Dismiss report.pdf` | Name of the button of a finished upload. Default `Dismiss report.pdf`. |
| `remove` | `(name: string) => string` | `Remove report.pdf` | Name of the button of a failed upload. Default `Remove report.pdf`. |
| `announceDone` | `(name: string) => string` | `report.pdf: upload complete` | Announced when an upload finishes. Default `report.pdf: upload complete`. |
| `announceFailed` | `(name: string) => string` | `report.pdf: upload failed` | Announced when an upload fails. Default `report.pdf: upload failed`. |
| `fileSize` | `(bytes: number) => string` | `1.2 MB` | A size in bytes. Default `1.2 MB`. |

## ZoomBar

Inline zoom control group: [−] [xx%] [+] [fit] [reset].
Use for canvas, map, and visualization views.

The zoom of a plan or an image: a factor, which reads 100% at `1`. The app keeps it, and its limits.

```tsx
import { useState } from 'react';
import { ZoomBar } from '@sckyzo/cosmos-react';

export function RoomPlan() {
  const [zoom, setZoom] = useState(1);
  return (
    <div className="space-y-3">
      <ZoomBar
        zoom={zoom}
        onZoomIn={() => setZoom(Math.min(zoom + 0.25, 4))}
        onZoomOut={() => setZoom(Math.max(zoom - 0.25, 0.25))}
        onReset={() => setZoom(1)}
      />
      <div className="overflow-auto">
        <div style={{ width: `${zoom * 100}%` }}>The plan of the room</div>
      </div>
    </div>
  );
}
```

[Forms/Zoom Bar in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/forms-zoom-bar--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `zoom` | `number` | **required** | The zoom as a factor, shown as a whole percentage: `1` reads 100%. |
| `onZoomOut` | `() => void` | **required** | Called by the − button. It is never disabled: stop at your own lowest zoom. |
| `onZoomIn` | `() => void` | **required** | Called by the + button. It is never disabled: stop at your own highest zoom. |
| `onFit` | `() => void` | – | Called by the button that fits the content to the view, drawn only when it is given. |
| `onReset` | `() => void` | – | Called by the reset button, drawn only when it is given. |
| `fullWidth` | `boolean` | `false` | Stretch the zoom group to fill its parent (`flex w-full`). Default `false` — the group sizes to its content. Zoom bars are usually floated over a canvas, so the compact default is the right one. |
| `labels` | `Partial<ZoomBarLabels>` | – | The texts it writes (the buttons' names and tooltips), over `LabelsProvider`'s `zoomBar` and the English defaults. |
| `className` | `string` | – | Classes added to the root element. |

Types: [`ZoomBarLabels`](#zoombarlabels-type).

### ZoomBarLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `zoomOut` | `string` | `'Zoom out'` | Tooltip and name of the zoom out button. Default `Zoom out`. |
| `zoomIn` | `string` | `'Zoom in'` | Tooltip and name of the zoom in button. Default `Zoom in`. |
| `fit` | `string` | `'Fit to canvas'` | Tooltip and name of the fit button, shown with `onFit`. Default `Fit to canvas`. |
| `reset` | `string` | `'Reset to 100%'` | Tooltip and name of the reset button, shown with `onReset`. Default `Reset to 100%`. |
