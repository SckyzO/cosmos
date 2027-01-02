# Media

Storybook group: Media. The syntax highlighting of `CodeBlock` is an optional entry:
[Optional entries](../guides/optional-entries.md#code). The map and the QR code are too, in
[the same page](../guides/optional-entries.md#map).

## CodeBlock

Storybook: [CodeBlock](https://sckyzo.github.io/cosmos/?path=/docs/media-codeblock--docs).

`CodeBlock` shows a snippet with a copy button, and needs no highlighter. A block that a long line
makes scroll sideways is a Tab stop too. Props: [`CodeBlock`](../api/media.md#codeblock).

## QrCode

Storybook: [QR Code](https://sckyzo.github.io/cosmos/?path=/docs/media-qr-code--docs).

`QrCode` draws a QR code, in the `/qr` entry:
[Optional entries](../guides/optional-entries.md#qr-code). Next to it, show what the code holds as
text (a `SecretValue` for a setup key), for a person who can't scan. Props:
[`QrCode`](../api/media.md#qrcode).

## Lightbox

Storybook: [Lightbox](https://sckyzo.github.io/cosmos/?path=/docs/media-lightbox--docs).

`Lightbox` is a fullscreen picture viewer, usually opened from an `ImageGrid.Item` or a `Carousel`
slide; the page keeps `open` and the picture shown. Props: [`Lightbox`](../api/media.md#lightbox).

```tsx
import { useState } from 'react';
import { ImageGrid, Lightbox } from '@sckyzo/cosmos-react';

const [open, setOpen] = useState(false);
const [index, setIndex] = useState(0);

<ImageGrid layout="masonry" columns={{ sm: 2, md: 3, lg: 4 }}>
  {photos.map((photo, i) => (
    <ImageGrid.Item
      key={photo.src}
      overlay="View"
      onClick={() => {
        setIndex(i);
        setOpen(true);
      }}
    >
      <img src={photo.thumb} alt={photo.alt} width={photo.width} height={photo.height} />
    </ImageGrid.Item>
  ))}
</ImageGrid>

<Lightbox
  items={photos.map(({ src, alt, caption }) => ({ src, alt, caption }))}
  open={open}
  onOpenChange={setOpen}
  index={index}
  onIndexChange={setIndex}
/>;
```

Without `index`, the viewer remembers the picture it was on. A click on the picture itself does
nothing. The arrows are off at the first and last picture. The current thumbnail is ringed. Tab stays inside the
viewer, Home and End go to the first and last picture, and a polite live region reads the counter
with the picture's name. A picture that is loading shows a skeleton and a spinner; one that can't be
loaded offers "Try again", which requests it again.

It opens like a dialog: the dark surface fades in and the picture grows from 95%, over 200ms, and
both leave over 120ms. Moving to another picture with the arrows, the keys or a thumbnail
cross-fades: the picture left stays over the new one and fades out in 200ms. A swipe keeps the drag
of the carousel. Under the reduced motion setting all of it happens at once.

Below `sm` the picture takes the width of the screen and the arrows leave the edges for the band
under it (44px each, where a thumb reaches them). In right to left the previous arrow moves to the
right with its chevron turned around, the arrow keys and the direction of the swipe flip with it
(the next picture is always toward the end of the line), and the counter and the close button swap
sides; the figures of the counter keep their order. There is no zoom and no download button.
