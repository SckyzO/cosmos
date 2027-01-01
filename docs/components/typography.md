# Typography

Storybook group: Typography.

## Highlight

Storybook: [Highlight](https://sckyzo.github.io/cosmos/?path=/docs/typography-highlight--docs).

`Highlight` draws `text` with the words of `query` wrapped in `<mark>`, for a search result or a
filtered list. It renders inline and takes the style of where it sits, so it goes inside a heading,
a snippet or a table cell:

```tsx
import { Highlight } from '@sckyzo/cosmos-react';

<h3>
  <Highlight text={result.title} query={query} />
</h3>;
```

- The query is split on spaces and each word is marked wherever it occurs, whatever its case, with
  the case of `text` kept (`alert disk` marks `Disk` and `alert` in "Disk alert"). Where two words
  start at the same place, the longer one wins.
- Every character of the query is plain text: `(a+`, `.*` and `c++` are searched for as typed, and
  none of them throws.
- Nothing is marked for an empty query, or one made of spaces.
- `text` is drawn as text: markup in it shows as written, matched or not. The component builds
  text nodes and `<mark>` elements, never HTML.
- The mark is the accent tint with the primary text colour on top, so it reads in the four themes
  and on every accent, even over muted or coloured text.

Matching is on the letters as written: by default it does not ignore accents (`cafe` does not mark
`café`). Set `ignoreAccents` and both sides are compared without their accents: `ete` marks `été`
and `café` marks `cafe`, while the text is still drawn as written. It covers the accents Unicode
decomposes (`é`, `ü`, `å`, `ñ`); a letter such as `ø` or `ß` is its own letter and only matches
itself. Filter the list yourself: `Highlight` only marks what you decide to show, so a filter that
ignores accents needs the same rule on your side.

## Description list

Storybook: [Description List](https://sckyzo.github.io/cosmos/?path=/docs/typography-description-list--docs).

`DescriptionList` lists terms and their values (`<dl>`). `layout` sets how: `wide` (default), the
label above the value on a phone and a third of the width from `sm`; `compact` (the same as the
`compact` prop), flat rows with the value at the end; `columns`, the labels in a column of their
own and each value right after its label, at every width, for the identity of a thing in a card.
`labelWidth` sets that column (`110px`, `8rem`); without it the column is as wide as the longest
label, up to 40% of the list. `divided={false}` takes the lines between the rows away, in any
layout; a `columns` list then keeps 6px between its rows.

```tsx
import { DescriptionList } from '@sckyzo/cosmos-react';

<DescriptionList layout="columns" labelWidth="110px" divided={false}>
  <DescriptionList.Item label="Address" mono>
    10.10.3.42
  </DescriptionList.Item>
  <DescriptionList.Item label="Rack">C01, unit 12</DescriptionList.Item>
</DescriptionList>;
```
