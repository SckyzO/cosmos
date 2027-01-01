# Forms: labels

<!-- Written by `make api-docs` from the TypeScript sources. Do not edit. -->

The texts the components of the Forms group write, to translate or to reword: give them to `LabelsProvider` (`ChartLabelsProvider` for a chart) or to the `labels` of a component. [The props](../forms.md).

## AvatarUploaderLabels (type)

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

## CalendarLabels (type)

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

## CardExpiryInputLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `placeholder` | `string` | `'MM / YY'` | The placeholder when the host gives none. Default `MM / YY`. |

## CardFieldsLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `number` | `string` | `'Card number'` | Label of the number field. Default `Card number`. |
| `expiry` | `string` | `'Expiry date'` | Label of the expiry field. Default `Expiry date`. |
| `cvc` | `string` | `'Security code'` | Label of the security code field. Default `Security code`. |

## ColorInputLabels (type)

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

## ComboboxLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `empty` | `string` | `'No matches found.'` | The line the open list shows when no option matches the typed text. Default `No matches found.` |
| `emptyCustom` | `string` | – | With `allowCustomValue`, the line the open list shows when nothing matches: the typed text is accepted, so the list stays closed unless this is set ("Press Enter to use this text."). None by default. |
| `toggle` | `string` | `'Toggle options'` | Name of the button that opens and closes the list. Default `Toggle options`. |

## DatePickerLabels (type)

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

## DropzoneLabels (type)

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

## ErrorSummaryLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | `'There is a problem'` | The bold first line of the banner when the host gives no `title`. Default `There is a problem`. |
| `message` | `(count: number, links: ReactNode[]) => ReactNode` | `Fix 3 fields and try again: A, B and C need attention.` | The sentence under the title. It gets the number of fields and a link to each, in order, and returns what to draw around them. Default `Fix 3 fields and try again: A, B and C need attention.` (`Fix 1 field and try again: A needs attention.`). |

## FileInputLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `browse` | `string` | `'Browse'` | The button that opens the file picker. Default `Browse`. |
| `placeholder` | `string` | `'No file chosen'` | What the field says while no file is chosen, when the host gives no `placeholder`. Default `No file chosen`. |
| `file` | `(name: string, size?: string) => string` | `report.pdf — 1.2 MB` | One file chosen; `size` is `undefined` with `showSize={false}`. Default `report.pdf — 1.2 MB`. |
| `files` | `(count: number, total?: string) => string` | `3 files — 4.5 MB total` | Several files chosen; `total` is `undefined` with `showSize={false}`. Default `3 files — 4.5 MB total`. |
| `fileSize` | `(bytes: number) => string` | `1.2 MB` | A size in bytes. Default `1.2 MB`. |

## FormFooterLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `cancel` | `string` | `'Cancel'` | The cancel button, shown with `onCancel`. Default `Cancel`. |
| `submit` | `string` | `'Save changes'` | The submit button. Default `Save changes`. |

## IconPickerLabels (type)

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

## LineItemsLabels (type)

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

## MarkStylePickerLabels (type)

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

## MultiSelectLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `empty` | `string` | `'No matches found.'` | The line the open list shows when no option matches the typed text. Default `No matches found.` |
| `toggle` | `string` | `'Toggle options'` | Name of the button that opens and closes the list. Default `Toggle options`. |
| `none` | `string` | `'None selected'` | The count while nothing is chosen. Default `None selected`. |
| `selected` | `(count: number) => string` | `2 selected` | The count. Default `2 selected`. |
| `selectedOfMax` | `(count: number, max: number) => string` | `2 of 5 selected` | The count with `maxItems`. Default `2 of 5 selected`. |
| `added` | `(label: string, count: number) => string` | `Admin added, 2 selected` | Announced once an option is chosen, with the number chosen now. Default `Admin added, 2 selected`. |
| `removed` | `(label: string, count: number) => string` | `Admin removed, 1 selected` | Announced once an option is removed, with the number chosen now. Default `Admin removed, 1 selected`. |

## NumberInputLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `increase` | `string` | `'Increase'` | Name of the button that adds a step. Default `Increase`. |
| `decrease` | `string` | `'Decrease'` | Name of the button that takes a step off. Default `Decrease`. |

## OtpInputLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `code` | `string` | `'Verification code'` | Name of the group of cells when the host gives no `ariaLabel`. Default `Verification code`. |
| `digit` | `(name: string, n: number) => string` | `Verification code digit 2` | Name of one cell, from the name of the group and its place (`n`, from 1). Default `Verification code digit 2`. |

## PasswordInputLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `show` | `string` | `'Show password'` | Name of the button that shows the password. Default `Show password`. |
| `hide` | `string` | `'Hide password'` | Name of the button that hides it again. Default `Hide password`. |

## PasswordPolicyLabels (type)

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

## PasswordStrengthLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `string` | `'Password strength'` | The words before the level, in the visible text and in the announcement. Default `Password strength`. |
| `levels` | `PasswordStrengthLevels` | `['Very weak', 'Weak', 'Fair', 'Good', 'Strong']` | The level for each score, 0 to 4, from the weakest. Default `Very weak`, `Weak`, `Fair`, `Good`, `Strong`. |
| `separator` | `string` | `': '` | What goes between the words and the level, in the text and the announcement. Default `: `. |

## PermissionGridLabels (type)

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

## PhoneInputLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `country` | `(name: string) => string` | `Country: France,` | Name of the country button, before its visible text; `name` is the country. Default `Country: France,`. |
| `searchCountries` | `string` | `'Search countries'` | Name of the search field of the list. Default `Search countries`. |
| `search` | `string` | `'Search'` | Placeholder of that search field. Default `Search`. |
| `countries` | `string` | `'Countries'` | Name of the list of countries. Default `Countries`. |
| `noMatches` | `string` | `'No matches found.'` | The line shown when no country matches. Default `No matches found.` |
| `invalid` | `string` | `'Enter a phone number with 4 to 15 digits.'` | The error under a number that is left with too few or too many digits. Default `Enter a phone number with 4 to 15 digits.` |

## RepeaterLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `add` | `string` | `'Add'` | The button that adds a row. Default `Add`. |
| `row` | `(n: number) => string` | `Row 2` | The name of a row, by its number, when the host gives no `rowLabel`. Default `Row 2`. |
| `remove` | `(row: string) => string` | `Remove Row 2` | Name of the remove button of a row, from the row's name. Default `Remove Row 2`, `Remove Wiki`. |
| `empty` | `string` | `'Nothing added yet'` | What is shown while there is no row. Default `Nothing added yet`. |
| `added` | `(row: string) => string` | `Row 3 added` | Said when a row is added, from its name. Default `Row 3 added`. |
| `removed` | `(row: string, remaining: number) => string` | `Wiki removed, 2 left` | Said when a row is removed, from its name and how many are left. Default `Wiki removed, 2 left`. |
| `maxReached` | `(max: number) => string` | `Up to 5` | Next to the add button once `max` rows are there. Default `Up to 5`. |

## RichTextLabels (type)

What a host gives `RichTextEditor`'s `labels`: any of the texts.

```ts
type RichTextLabels = Partial<RichTextEditorLabels>;
```

## RichTextEditorLabels (type)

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

## SearchInputLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `placeholder` | `string` | `'Search…'` | The placeholder when the host gives none. Default `Search…` |

## SliderLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `minimum` | `(name: string) => string` | `Price minimum` | Name of the first handle of a range slider, from the name of the slider. Default `Price minimum`. |
| `maximum` | `(name: string) => string` | `Price maximum` | Name of the second handle of a range slider. Default `Price maximum`. |

## TagInputLabels (type)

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

## TimeRangeSelectLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `range` | `string` | `'Time range'` | Name of the select. Default `Time range`. |
| `pause` | `string` | `'Pause'` | The button that pauses the data. Default `Pause`. |
| `resume` | `string` | `'Resume'` | The button once paused. Default `Resume`. |
| `last` | `(count: number, unit: TimeRangeUnit) => string` | `Last 15 minutes` | The text of a range that has no `label`: `count` of `unit`, so plurals and word order stay with the language. Default `Last 15 minutes`, `Last hour`, `Last 7 days`. |

## UploadQueueLabels (type)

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

## ZoomBarLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `zoomOut` | `string` | `'Zoom out'` | Tooltip and name of the zoom out button. Default `Zoom out`. |
| `zoomIn` | `string` | `'Zoom in'` | Tooltip and name of the zoom in button. Default `Zoom in`. |
| `fit` | `string` | `'Fit to canvas'` | Tooltip and name of the fit button, shown with `onFit`. Default `Fit to canvas`. |
| `reset` | `string` | `'Reset to 100%'` | Tooltip and name of the reset button, shown with `onReset`. Default `Reset to 100%`. |
