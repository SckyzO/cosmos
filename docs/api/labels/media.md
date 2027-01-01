# Media: labels

<!-- Written by `make api-docs` from the TypeScript sources. Do not edit. -->

The texts the components of the Media group write, to translate or to reword: give them to `LabelsProvider` (`ChartLabelsProvider` for a chart) or to the `labels` of a component. [The props](../media.md).

## CarouselLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `previous` | `string` | `'Previous slide'` | Name of the previous arrow. Default `Previous slide`. |
| `next` | `string` | `'Next slide'` | Name of the next arrow. Default `Next slide`. |
| `goTo` | `(position: number) => string` | `Go to slide 3` | Name of the dot or thumbnail of the 1-based `position`. Default `Go to slide 3`. |
| `thumbnails` | `string` | `'Slide thumbnails'` | Name of the strip of thumbnails. Default `Slide thumbnails`. |

## CodeBlockLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `untitled` | `string` | `'Code'` | What a block with no file name and no language is called. Default `Code`. |
| `region` | `(name: string) => string` | `app.ts, code` | Name of the scrolling code region, from the file name, the language or `untitled`. Default `app.ts, code`. |

## LightboxLabels (type)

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

## MapMarkerListLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `places` | `string` | `'Places'` | Name of the list when the host gives no `ariaLabel`. Default `Places`. |

## MapViewLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `map` | `string` | `'Map'` | Name of the map when the host gives no `ariaLabel`. Default `Map`. |
| `unavailable` | `string` | `'The map could not be displayed.'` | Shown in place of the map when the browser cannot draw it, when the host gives no `unavailableMessage`. Default `The map could not be displayed.` |
| `zoomIn` | `string` | `'Zoom in'` | Name of the zoom in button. Default `Zoom in`. |
| `zoomOut` | `string` | `'Zoom out'` | Name of the zoom out button. Default `Zoom out`. |
| `close` | `string` | `'Close'` | Name of the button that closes a pin's popup. Default `Close`. |
| `cluster` | `(count: number) => string` | `12 places, zoom in` | Name of a cluster of markers, from how many it groups. Default `12 places, zoom in`. |

## VideoEmbedLabels (type)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `play` | `(title: string) => string` | `Play Intro video` | Name of the play button of a `facade`, from the video's `title`. Default `Play Intro video`. |
