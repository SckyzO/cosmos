/** The largest square centered in a `width` × `height` image: where it starts and its side. */
export const centerSquare = (width: number, height: number) => {
  const side = Math.min(width, height);
  return { x: (width - side) / 2, y: (height - side) / 2, side };
};

/** The side a crop is drawn at: a whole number of pixels, one at least. */
export const cropSide = (size: number) => Math.max(1, Math.round(size));

const decode = async (file: Blob): Promise<HTMLImageElement> => {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    // An SVG with no size of its own decodes to 0 × 0: there is nothing to crop.
    if (image.naturalWidth === 0 || image.naturalHeight === 0) throw new Error('Empty image');
    return image;
  } finally {
    URL.revokeObjectURL(url);
  }
};

/**
 * The picked image cropped to its centered square and drawn at `size` × `size` pixels, as a PNG data
 * URL. Rejects when the browser can't decode the file.
 */
export const cropImageToSquare = async (file: Blob, size: number): Promise<string> => {
  const image = await decode(file);
  const side = cropSide(size);
  const square = centerSquare(image.naturalWidth, image.naturalHeight);
  const canvas = document.createElement('canvas');
  canvas.width = side;
  canvas.height = side;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('No 2D canvas context');
  context.imageSmoothingQuality = 'high';
  context.drawImage(image, square.x, square.y, square.side, square.side, 0, 0, side, side);
  return canvas.toDataURL('image/png');
};
