# Media: props

<!-- Written by `make api-docs` from the TypeScript sources. Do not edit. -->

The props of the components of the Media group. [All the groups](README.md).

A default is read in the code. One with a `*` is given by the comment of the prop alone.

## Carousel

Slides with arrows and dots. `basis` is the width of a slide: half the frame here, from 640px.

```tsx
import { Card, Carousel } from '@sckyzo/cosmos-react';

export const RoomTour = () => (
  <Carousel options={{ loop: true, align: 'start' }} aria-label="The rooms">
    <Carousel.Viewport>
      {['Room 1', 'Room 2', 'Room 3'].map((room) => (
        <Carousel.Slide key={room} basis="basis-full sm:basis-1/2">
          <Card>
            <Card.Body>{room}</Card.Body>
          </Card>
        </Carousel.Slide>
      ))}
    </Carousel.Viewport>
    <Carousel.Controls />
    <Carousel.Indicators />
  </Carousel>
);
```

[Media/Carousel in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/media-carousel--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `options` | `CarouselOptions` | – | Embla options forwarded to the hook (loop, align, slidesToScroll, …). |
| `autoplay` | `boolean \| number` | `false` | Auto-advance. Pass `true` for default 4 s, or a number (ms). |
| `stopOnInteraction` | `boolean` | `true` | Pause autoplay on user interaction. Default `true`. |
| `labels` | `Partial<CarouselLabels>` | – | The texts its controls, dots and thumbnails write, over `LabelsProvider`'s `carousel` and the English defaults. |
| `className` | `string` | – | Classes added to the root element. |
| `children` | `ReactNode` | **required** | The parts: `Carousel.Viewport`, then `Carousel.Controls`, `Carousel.Indicators` and `Carousel.Thumbnails` as needed. |

Types: [`CarouselOptions`](#carouseloptions-type), [`CarouselLabels`](#carousellabels-type).

### Carousel.Viewport

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | **required** | The slides: `Carousel.Slide`. |
| `className` | `string` | – | Classes added to the root element. |

### Carousel.Slide

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `basis` | `string` | `'basis-full'` | Slide width as a Tailwind class. Default `basis-full` (one per view). |
| `className` | `string` | – | Classes added to the root element. |
| `children` | `ReactNode` | **required** | The content of the slide: an image, a card. |

### Carousel.Controls

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `position` | `'inside'`, `'outside'` | `'inside'` | Place buttons. `inside` overlays them on the viewport edges; `outside` puts them above the indicators. Default `inside`. |
| `className` | `string` | – | Classes added to the row of the buttons, or to each button when they are `inside`. |

### Carousel.Indicators

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `position` | `'inside'`, `'outside'` | `'outside'` | Place the dots. `outside` puts them under the slide (default); `inside` sets them at the bottom center of the carousel, 12px from the edge, on a dark pill that keeps them readable over any image. `inside` is measured from the bottom of the carousel, so keep `outside` when `Carousel.Controls` is `outside` too: its row sits under the slide, and the dots would land on it. |
| `className` | `string` | – | Classes added to the root element. |

### Carousel.Thumbnails

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | **required** | One node per slide, usually a small `<img>`, matched to the slides by index. The button carries the name ("Go to slide N"), so an image takes `alt=""` unless it says more. |
| `className` | `string` | – | Classes added to the root element. |

### CarouselOptions (type)

```ts
type CarouselOptions = Parameters<typeof useEmblaCarousel>[0];
```

### CarouselLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `previous` | `string` | `'Previous slide'` | Name of the previous arrow. Default `Previous slide`. |
| `next` | `string` | `'Next slide'` | Name of the next arrow. Default `Next slide`. |
| `goTo` | `(position: number) => string` | `Go to slide 3` | Name of the dot or thumbnail of the 1-based `position`. Default `Go to slide 3`. |
| `thumbnails` | `string` | `'Slide thumbnails'` | Name of the strip of thumbnails. Default `Slide thumbnails`. |

## CodeBlock

A file to copy, with its name, its line numbers and one line marked. For colors, import the same component from `@sckyzo/cosmos-react/code`, which needs `shiki`.

```tsx
import { CodeBlock } from '@sckyzo/cosmos-react';

const CODE = `services:
  agent:
    image: acme/agent:2.4
    restart: always`;

export const ComposeFile = () => (
  <CodeBlock
    filename="compose.yml"
    language="yaml"
    code={CODE}
    lineNumbers
    highlightLines={[3]}
    showCopy
  />
);
```

[Media/CodeBlock in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/media-codeblock--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `code` | `string` | **required** | The code, as text. The copy button copies it. |
| `language` | `string` | – | The language of the code (`yaml`, `tsx`), written in the header and handed to `highlight`. |
| `highlight` | `(code: string, language?: string) => ReactNode` | – | Turns `code` into highlighted nodes, rendered inside the block's `<code>`. Without it the code is plain text; `@sckyzo/cosmos-react/code` exports a `CodeBlock` with a Shiki highlighter plugged in, and any other highlighter can be given here. A highlighter that renders its tokens as elements keeps working with `lineNumbers`, `highlightLines`, `diff` and `variant="terminal"`. The copy button always copies the code, not the highlighted nodes. |
| `showCopy` | `boolean` | `true` | Show the copy button (top corner at the end of the line, hover-revealed). Default `true`. |
| `lineNumbers` | `boolean` | `false` | A line-number gutter. It is not selected and not copied. Default `false`. |
| `highlightLines` | `ReadonlyArray<number \| string>` | – | Lines to emphasise, 1-based: `[3, '5-7']`. |
| `filename` | `string` | – | A header with the file name (and the language), next to the copy button. The file name also names the scrolling region of `maxHeight`. |
| `wrap` | `boolean` | `false` | Wrap long lines instead of scrolling sideways. Default `false`. |
| `maxHeight` | `number \| string` | – | Scroll inside the block past this height (a number is pixels, a string any CSS length). The block then takes the focus (Tab) and scrolls with the arrow keys, so a keyboard user can read it all; it is a labelled region. |
| `diff` | `boolean` | `false` | Show `code` as a diff, written as a unified diff is: the first column of each line is its sign, `+` added, `-` removed, a space unchanged. Added and removed lines are tinted and marked in a gutter with `+` and `−`; the sign column is not part of the copy. |
| `variant` | `'default'`, `'terminal'` | `'default'` | `terminal` shows a shell session: a line starting with `$ ` is a command (the prompt is drawn apart, a trailing `\` continues it onto the next line), any other line is its output. Only the commands are highlighted (as `bash`) and copied. Default `default`. |
| `labels` | `Partial<CodeBlockLabels>` | – | The texts it writes (the name of the scrolling region), over `LabelsProvider`'s `codeBlock` and the English defaults. |
| `className` | `string` | – | Classes added to the root element. |

Types: [`CodeBlockLabels`](#codeblocklabels-type).

### CodeBlockLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `untitled` | `string` | `'Code'` | What a block with no file name and no language is called. Default `Code`. |
| `region` | `(name: string) => string` | `app.ts, code` | Name of the scrolling code region, from the file name, the language or `untitled`. Default `app.ts, code`. |

## CodeBlock (@sckyzo/cosmos-react/code)

`CodeBlock` with the Shiki highlighter plugged in: `<CodeBlock language="yaml" code={…} />` is
coloured with no setup. The language loads on demand; until it has, and for a language with no
grammar, the block shows plain text. A `highlight` prop still overrides the built-in one.

The same component with colors. It is an entry of its own, which needs `shiki`: an app that shows no code in color does not ship it.

```tsx
import { CodeBlock } from '@sckyzo/cosmos-react/code';

export const Query = () => (
  <CodeBlock
    language="sql"
    code="select host, load from nodes where load > 80 order by load desc;"
  />
);
```

[Media/CodeBlock in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/media-codeblock--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `code` | `string` | **required** | The code, as text. The copy button copies it. |
| `language` | `string` | – | The language of the code (`yaml`, `tsx`), written in the header and handed to `highlight`. |
| `highlight` | `(code: string, language?: string) => ReactNode` | – | Turns `code` into highlighted nodes, rendered inside the block's `<code>`. Without it the code is plain text; `@sckyzo/cosmos-react/code` exports a `CodeBlock` with a Shiki highlighter plugged in, and any other highlighter can be given here. A highlighter that renders its tokens as elements keeps working with `lineNumbers`, `highlightLines`, `diff` and `variant="terminal"`. The copy button always copies the code, not the highlighted nodes. |
| `showCopy` | `boolean` | `true`\* | Show the copy button (top corner at the end of the line, hover-revealed). Default `true`. |
| `lineNumbers` | `boolean` | `false`\* | A line-number gutter. It is not selected and not copied. Default `false`. |
| `highlightLines` | `ReadonlyArray<number \| string>` | – | Lines to emphasise, 1-based: `[3, '5-7']`. |
| `filename` | `string` | – | A header with the file name (and the language), next to the copy button. The file name also names the scrolling region of `maxHeight`. |
| `wrap` | `boolean` | `false`\* | Wrap long lines instead of scrolling sideways. Default `false`. |
| `maxHeight` | `number \| string` | – | Scroll inside the block past this height (a number is pixels, a string any CSS length). The block then takes the focus (Tab) and scrolls with the arrow keys, so a keyboard user can read it all; it is a labelled region. |
| `diff` | `boolean` | – | Show `code` as a diff, written as a unified diff is: the first column of each line is its sign, `+` added, `-` removed, a space unchanged. Added and removed lines are tinted and marked in a gutter with `+` and `−`; the sign column is not part of the copy. |
| `variant` | `'default'`, `'terminal'` | `'default'`\* | `terminal` shows a shell session: a line starting with `$ ` is a command (the prompt is drawn apart, a trailing `\` continues it onto the next line), any other line is its output. Only the commands are highlighted (as `bash`) and copied. Default `default`. |
| `labels` | `Partial<CodeBlockLabels>` | – | The texts it writes (the name of the scrolling region), over `LabelsProvider`'s `codeBlock` and the English defaults. |
| `className` | `string` | – | Classes added to the root element. |

Types: [`CodeBlockLabels`](#codeblocklabels-type).

## ImageGrid

Photos in a grid, and the one clicked in full screen.

```tsx
import { useState } from 'react';
import { ImageGrid, Lightbox } from '@sckyzo/cosmos-react';

const PHOTOS = [
  { src: '/images/room-1.jpg', alt: 'Room 1, two rows of racks' },
  { src: '/images/room-2.jpg', alt: 'Room 2, still empty' },
];

export function RoomPhotos() {
  const [index, setIndex] = useState<number>();
  return (
    <>
      <ImageGrid>
        {PHOTOS.map(({ src, alt }, position) => (
          <ImageGrid.Item key={src} onClick={() => setIndex(position)}>
            <img src={src} alt={alt} />
          </ImageGrid.Item>
        ))}
      </ImageGrid>
      <Lightbox
        items={PHOTOS}
        open={index !== undefined}
        onOpenChange={() => setIndex(undefined)}
        index={index}
        onIndexChange={setIndex}
      />
    </>
  );
}
```

[Media/Image Grid in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/media-image-grid--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `layout` | `'grid'`, `'masonry'` | `'grid'` | `grid` (default) is rows of cells that share one shape. `masonry` keeps each picture's own aspect in CSS columns: the items flow down the first column, then the next, so DOM, tab and reading order agree. Give the images `width` and `height` so the columns don't rebalance as they load. |
| `columns` | `ImageGridColumns` | `3` | Number of columns (static) or per-breakpoint object. Default 3. |
| `gap` | `'sm'`, `'md'`, `'lg'` | `'md'` | Space between the pictures: `sm` 8px, `md` 16px, `lg` 24px. |
| `aspectRatio` | `string` | `'aspect-square'` | Tailwind aspect-* class applied to each cell. Default `aspect-square`. Ignored by `masonry`. |
| `rounded` | `boolean` | `true` | Round each cell. Default `true`. |
| `className` | `string` | – | Classes added to the root element. |
| `children` | `ReactNode` | **required** | The pictures: `ImageGrid.Item`, or anything else (an `<img>`), which gets a cell of its own. |

Types: [`ImageGridColumns`](#imagegridcolumns-type).

### ImageGrid.Item

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | **required** | The picture, usually an `<img>`. |
| `caption` | `ReactNode` | – | Text over the bottom edge, always visible; under the picture in `masonry`. |
| `overlay` | `ReactNode` | – | Content over the whole tile, shown on hover and keyboard focus (an action, a count…). |
| `href` | `string` | – | Makes the tile a link. Wins over `onClick` for the element, which is still called. |
| `onClick` | `(event: MouseEvent<HTMLElement>) => void` | – | Makes the tile a button. |
| `className` | `string` | – | Classes added to the tile; in `masonry`, to the item that holds the tile and its caption. |
| `ref` | `Ref<HTMLElement>` | – | The tile's element: the `<a>`, the `<button>` or the `<div>`. |

### ImageGridColumns (type)

```ts
type ImageGridColumns =
  1 | 2 | 3 | 4 | { sm?: 1 | 2 | 3 | 4; md?: 1 | 2 | 3 | 4; lg?: 1 | 2 | 3 | 4 };
```

## Lightbox

Lightbox: a fullscreen picture viewer, dark in every theme. A counter and the close button
on top, arrows on the sides (under the picture below `sm`), the caption at the bottom, and an
optional strip of thumbnails. The page opens it, usually from an `ImageGrid.Item` or a
`Carousel` slide (`onClick` sets `index` and `open`).

It is a modal dialog: focus moves in and comes back to what opened it, Escape closes the top
overlay only (a viewer opened from a modal leaves the modal open), and the page behind stops
scrolling. The arrow keys, a swipe and the arrows move between pictures, never in a loop, and
follow the reading direction in right to left. The picture shown and its neighbours are loaded.

Every text is a label with an English default.

Pictures in full screen, opened by a button of yours. The page holds `open`, and the viewer moves from one picture to the next by itself.

```tsx
import { useState } from 'react';
import { Button, Lightbox } from '@sckyzo/cosmos-react';

const PHOTOS = [
  {
    src: '/images/room-1.jpg',
    alt: 'Room 1, two rows of racks',
    caption: 'Room 1 before the move',
  },
  { src: '/images/room-2.jpg', alt: 'Room 2, still empty', caption: 'Room 2' },
];

export function RoomViewer() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        See the photos
      </Button>
      <Lightbox items={PHOTOS} open={open} onOpenChange={setOpen} thumbnails />
    </>
  );
}
```

[Media/Lightbox in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/media-lightbox--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | `LightboxItem[]` | **required** | The pictures, in order. |
| `open` | `boolean` | **required** | Whether the viewer is open. The page owns it: it opens the viewer, and closes it on `onOpenChange(false)`. |
| `onOpenChange` | `(open: boolean) => void` | **required** | Called with `false` from the close button, Escape and a click on the dark around the picture. |
| `index` | `number` | – | The picture shown (controlled). |
| `defaultIndex` | `number` | `0` | The picture shown first, while uncontrolled. Default 0. |
| `onIndexChange` | `(index: number) => void` | – | Called with the picture moved to, by the arrows, the keys, the thumbnails and a swipe. |
| `thumbnails` | `boolean` | `false` | Draws a strip of thumbnails under the picture, from `sm` up. Default `false`. |
| `ariaLabel` | `string` | `labels.viewer`\* | Accessible name of the viewer. Default `labels.viewer`, "Picture viewer". |
| `labels` | `Partial<LightboxLabels>` | – | The texts it writes (the names of the viewer and its controls, what is read out when the picture changes, the error), over `LabelsProvider`'s `lightbox` and the English defaults. |

Types: [`LightboxItem`](#lightboxitem-type), [`LightboxLabels`](#lightboxlabels-type).

### LightboxItem (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `src` | `string` | **required** | The large picture. The page's own grid or carousel keeps its small one. |
| `alt` | `string` | **required** | What the picture shows: its accessible name, and read out when the viewer reaches it. |
| `caption` | `ReactNode` | – | Under the picture, two lines at most (the whole text is still read out). |
| `thumbSrc` | `string` | `src` | The picture of the strip when `thumbnails` is set. Default `src`: the large picture, downloaded for it too. |

### LightboxLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `viewer` | `string` | `'Picture viewer'` | Name of the viewer. Default `Picture viewer`. |
| `previous` | `string` | `'Previous picture'` | Name of the previous arrow. Default `Previous picture`. |
| `next` | `string` | `'Next picture'` | Name of the next arrow. Default `Next picture`. |
| `close` | `string` | `'Close'` | Name of the close button. Default `Close`. |
| `counter` | `(position: number, total: number) => string` | `Picture 3 of 12` | What is read out when the picture changes, from the 1-based `position`. Default `Picture 3 of 12`. |
| `thumbnails` | `string` | `'Picture thumbnails'` | Name of the strip of thumbnails. Default `Picture thumbnails`. |
| `thumbnail` | `(position: number, total: number) => string` | `Go to picture 3` | Name of the thumbnail of the 1-based `position`. Default `Go to picture 3`. |
| `error` | `string` | `'This picture could not be loaded.'` | Shown when a picture can't be loaded. Default `This picture could not be loaded.` |
| `retry` | `string` | `'Try again'` | The button that loads the picture again. Default `Try again`. |

## MapMarkerList

The markers as a list of buttons, next to the map. A map alone cannot be used with a screen
reader or a keyboard beyond panning, so the list is the way to reach each place: choosing a row
opens its popup on the map.

```tsx
import { MapMarkerList } from '@sckyzo/cosmos-react/map';
```

Used in the example of [`MapView`](#mapview).

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `markers` | `readonly MapMarker[]` | **required** | The same array as the map's `markers`. |
| `selectedId` | `string \| null` | `null` | The marker that is open on the map. Pass the map's `selectedId`. |
| `onSelect` | `(id: string) => void` | – | A row was chosen: set the map's `selectedId` to it. |
| `ariaLabel` | `string` | `labels.places`\* | Names the list. Default `labels.places`, `Places`. |
| `labels` | `Partial<MapMarkerListLabels>` | – | The texts it writes, over `LabelsProvider`'s `mapMarkerList` and the English defaults. |
| `className` | `string` | – | Classes added to the root element. |

Types: [`MapMarker`](#mapmarker-type), [`MapMarkerListLabels`](#mapmarkerlistlabels-type).

### MapMarker (type)

A place on the map. The same array feeds `MapView` and `MapMarkerList`.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `string` | **required** | Identifies the marker in `selectedId` and in the list. Unique in the array. |
| `position` | `readonly [ lng: number, lat: number ]` | **required** | `[longitude, latitude]`, in degrees (the GeoJSON order). A marker outside the range is not drawn. |
| `label` | `string` | **required** | The name: the accessible name of the pin, the title of the popup and the text of the list row. |
| `description` | `ReactNode` | – | Shown under the title in the popup and in the list. Plain React: markup in data is text. |
| `intent` | `'neutral'`, `'brand'`, `'info'`, `'success'`, `'warning'`, `'danger'` | `'brand'` | The pin's colour. Default `brand`. |
| `icon` | `ReactNode` | – | An icon, or a short text such as a number, drawn in the pin. |

### MapMarkerListLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `places` | `string` | `'Places'` | Name of the list when the host gives no `ariaLabel`. Default `Places`. |

## MapView

An interactive map of places, drawn with MapLibre GL JS (the optional peer `maplibre-gl`): pins
in Cosmos colours with an icon or a number, a popup per pin, clusters, zoom buttons and a fit to
the markers. Load MapLibre's stylesheet once in the app: `import 'maplibre-gl/dist/maplibre-gl.css'`.

The pins, popups and buttons are React and HTML, so a title or description with markup shows as
text and the theme repaints them on its own. Only the base map (`style` / `darkStyle`) comes from
the host.

Places on a map, and the same places in a list beside it. It needs `maplibre-gl` and the address of a map style.

```tsx
import { useState } from 'react';
import { MapMarkerList, MapView, type MapMarker } from '@sckyzo/cosmos-react/map';

const SITES: MapMarker[] = [
  { id: 'par', position: [2.35, 48.86], label: 'Paris', description: '64 hosts' },
  { id: 'lyo', position: [4.84, 45.76], label: 'Lyon', description: '2 down', intent: 'danger' },
];

export function SitesMap() {
  const [selected, setSelected] = useState<string | null>(null);
  return (
    <div className="grid gap-4 md:grid-cols-[2fr_1fr]">
      <MapView
        markers={SITES}
        style="https://tiles.example.com/styles/light.json"
        ariaLabel="Sites"
        height={360}
        selectedId={selected}
        onSelectedIdChange={setSelected}
      />
      <MapMarkerList
        markers={SITES}
        ariaLabel="List of the sites"
        selectedId={selected}
        onSelect={setSelected}
      />
    </div>
  );
}
```

[Media/Map View in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/media-map-view--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `markers` | `readonly MapMarker[]` | **required** | The places to show. Define it once (state, memo or a constant): a new array redraws the pins. |
| `style` | `string \| StyleSpecification` | **required** | The light map style: a MapLibre style URL or object. Cosmos ships none, since a tile server has its own terms and sees every visitor. Pass a constant, not a new object on each render. |
| `darkStyle` | `string \| StyleSpecification` | – | The style under the dark themes (`.dark`, `.deep-blue`). Without it the light one is kept. |
| `variant` | `'interactive'`, `'static'` | `'interactive'` | `interactive` pans and zooms, takes the focus and shows the zoom buttons. `static` is a fixed view for a card or a detail page: no gesture, no focus stop, no popup, and the pins are pictures, so give the places to assistive technology with a `MapMarkerList`. |
| `ariaLabel` | `string` | `labels.map`\* | Names the map for assistive technology. Default `labels.map`, `Map`. |
| `height` | `number \| string` | `360` | Height of the map, in pixels or any CSS length. Default 360. |
| `fit` | `boolean` | `true` | Frame the markers on the first draw, and again when the set of markers changes. Default `true`. |
| `initialCenter` | `[ lng: number, lat: number ]` | – | The view when `fit` is off or there is no marker. Not controlled: the map owns it afterwards. |
| `initialZoom` | `number` | – | The zoom that goes with `initialCenter`. Default: the one of the map style, else 0. |
| `cluster` | `boolean` | `true` | Group the markers that are close at the current zoom into a counted circle. Default `true`. |
| `selectedId` | `string \| null` | – | The marker whose popup is open, `null` for none. |
| `defaultSelectedId` | `string \| null` | `null` | The marker whose popup is open at first, when uncontrolled. None when omitted. |
| `onSelectedIdChange` | `(id: string \| null) => void` | – | Called with the `id` of the marker picked, or `null` when its popup closes. |
| `onViewChange` | `(view: MapViewState) => void` | – | The view after each pan or zoom, however it was triggered (pointer, keyboard, buttons). |
| `labels` | `Partial<MapViewLabels>` | – | The texts it writes (the zoom buttons, the popup's close button…), over `LabelsProvider`'s `mapView` and the English defaults. `unavailable` is shown in place of the map when the browser cannot draw it (no WebGL). |
| `className` | `string` | – | Classes added to the root element. |
| `ref` | `Ref<HTMLDivElement>` | – | Ref to the root element, not to the MapLibre map. |

Types: [`MapViewState`](#mapviewstate-type), [`MapViewLabels`](#mapviewlabels-type), [`MapMarker`](#mapmarker-type).

### MapViewState (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `center` | `[ lng: number, lat: number ]` | **required** | `[longitude, latitude]` of the middle of the map. |
| `zoom` | `number` | **required** | MapLibre's zoom level: 0 shows the whole world, and each step up doubles the scale. |

### MapViewLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `map` | `string` | `'Map'` | Name of the map when the host gives no `ariaLabel`. Default `Map`. |
| `unavailable` | `string` | `'The map could not be displayed.'` | Shown in place of the map when the browser cannot draw it, when the host gives no `unavailableMessage`. Default `The map could not be displayed.` |
| `zoomIn` | `string` | `'Zoom in'` | Name of the zoom in button. Default `Zoom in`. |
| `zoomOut` | `string` | `'Zoom out'` | Name of the zoom out button. Default `Zoom out`. |
| `close` | `string` | `'Close'` | Name of the button that closes a pin's popup. Default `Close`. |
| `cluster` | `(count: number) => string` | `12 places, zoom in` | Name of a cluster of markers, from how many it groups. Default `12 places, zoom in`. |

## QrCode

A QR code drawn as one SVG path, from the `qr` package (an optional peer dependency of
the `/qr` entry).

The tile is white and the modules black in every theme, with the four-module quiet zone the
standard asks for inside it. A dark theme keeps the light tile instead of flipping the colors:
readers handle an inverted code unevenly. No semantic color variable fits (they all turn dark
with the theme), so the tile takes the two ends of the palette, `white` and `black`: the sand
theme tints the white slightly, and nothing else redefines either. Right to left does not
mirror it.

An address to scan with a phone. It is an entry of its own, which needs the `qr` package.

```tsx
import { QrCode } from '@sckyzo/cosmos-react/qr';

export const PairPhone = () => (
  <QrCode value="https://example.com/pair/4821" label="Link that pairs a phone" size={160} />
);
```

[Media/QR Code in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/media-qr-code--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string` | **required** | The text to encode: a link, an `otpauth://` URI, a pairing code. A value too long for the level (about 2.3 KB at `medium`) throws an error that names the level. |
| `label` | `string` | **required** | Accessible name: what the code is for ("Authenticator setup code"). A screen reader cannot read a code, so give the same data as text next to it. |
| `size` | `number` | `192` | Side of the square in pixels, quiet zone included. It shrinks in a narrower parent. Default `192`. |
| `ecc` | `'low'`, `'medium'`, `'quartile'`, `'high'` | `'medium'` | How much of the code can be lost and still scan: `low` 7%, `medium` 15%, `quartile` 25%, `high` 30%. A higher level draws more modules for the same text. Default `medium`. |
| `className` | `string` | – | Classes added to the root element. |
| `ref` | `Ref<SVGSVGElement>` | – | Ref to the `<svg>`. |

## VideoEmbed

A video that loads nothing from its site before the click on it (`facade`).

```tsx
import { VideoEmbed } from '@sckyzo/cosmos-react';

export const Introduction = () => (
  <VideoEmbed
    src="https://www.youtube-nocookie.com/embed/aqz-KE-bpKQ"
    title="Introduction to the cluster"
    poster="/images/introduction.jpg"
    facade
    rounded
  />
);
```

[Media/Video Embed in Storybook](https://sckyzo.github.io/cosmos/?path=/docs/media-video-embed--docs)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `src` | `string` | **required** | URL of the player's embed page, or of the file with `type="video"`. |
| `title` | `string` | **required** | Required for a11y — title of the embedded video. |
| `aspectRatio` | `VideoEmbedAspect` | `'16:9'` | Aspect ratio. Either a preset (`16:9`, `4:3`, `1:1`, `21:9`) or any Tailwind aspect-* class. |
| `rounded` | `boolean` | `true` | Render with rounded corners. Default `true`. |
| `type` | `'iframe'`, `'video'` | `'iframe'` | Embed type. `iframe` (default — YouTube, Vimeo, …) or `video` (native HTML5 file). |
| `allow` | `string` | `'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture'` | iframe `allow`: what the player may ask the browser for. The default lets it start on its own, play encrypted media and go picture-in-picture, among others. Only applies to `type="iframe"`. |
| `sandbox` | `string` | `'allow-scripts allow-same-origin allow-presentation allow-popups allow-popups-to-escape-sandbox'` | iframe `sandbox` tokens. The default lets the usual players run (scripts, their own origin, fullscreen presentation, popups) and nothing else: no top-level navigation, forms or downloads. Pass `''` for the strictest sandbox. Only applies to `type="iframe"`. |
| `referrerPolicy` | `''`, `'no-referrer'`, `'no-referrer-when-downgrade'`, `'origin'`, `'origin-when-cross-origin'`, `'same-origin'`, `'strict-origin'`, `'strict-origin-when-cross-origin'`, `'unsafe-url'` | `'strict-origin-when-cross-origin'` | iframe `referrerpolicy`. The default sends the origin only, which YouTube and Vimeo need to accept the embed. Only applies to `type="iframe"`. |
| `muted` | `boolean` | – | Starts without sound. Only applies to `type="video"`. |
| `autoPlay` | `boolean` | – | Starts on its own, which browsers mostly allow for a `muted` video only. Only applies to `type="video"`. |
| `loop` | `boolean` | – | Starts again at the end. Only applies to `type="video"`. |
| `controls` | `boolean` | `true` | Shows the browser's controls. Only applies to `type="video"`. |
| `poster` | `string` | – | Poster image: the native video's `poster`, and the backdrop of the `facade`. |
| `facade` | `boolean` | `false` | Click-to-load: show the poster and a play button, and put the iframe in the page only once the button is pressed, so the page loads no third-party player (and sets none of its cookies) until the visitor asks for the video. The player then starts on its own. Default `false`: the iframe is there from the start. Only applies to `type="iframe"`. |
| `labels` | `Partial<VideoEmbedLabels>` | – | The texts it writes (the play button's name), over `LabelsProvider`'s `videoEmbed` and the English defaults. |
| `className` | `string` | – | Classes added to the root element. |

Types: [`VideoEmbedAspect`](#videoembedaspect-type), [`VideoEmbedLabels`](#videoembedlabels-type).

### VideoEmbedAspect (type)

```ts
type VideoEmbedAspect = '16:9' | '4:3' | '1:1' | '21:9' | (string & {});
```

### VideoEmbedLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `play` | `(title: string) => string` | `Play Intro video` | Name of the play button of a `facade`, from the video's `title`. Default `Play Intro video`. |
