import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fireEvent, fn, userEvent, waitFor, within } from 'storybook/test';
import { LabelsProvider } from '../labels/LabelsProvider';
import { AvatarUploader } from './AvatarUploader';
import { expectTextContrast, inEachTheme } from '../storybook-helpers';

// "Lorelei" by Lisa Wischofsky, CC0 1.0, via DiceBear (https://www.dicebear.com/styles/lorelei/).
// `new URL(…, import.meta.url)` lets Vite emit it as an asset, base path included.
const SAMPLE_AVATAR = new URL('../storybook-assets/avatar-woman.svg', import.meta.url).href;

const meta = {
  title: 'Forms/Avatar Uploader',
  component: AvatarUploader,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  args: {
    name: 'Sophia Laurent',
    onUpload: fn(),
    onRemove: fn(),
  },
} satisfies Meta<typeof AvatarUploader>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {
  args: { src: null },
};

export const WithImage: Story = {
  args: { src: SAMPLE_AVATAR },
};

export const Large: Story = {
  args: { src: SAMPLE_AVATAR, size: 'lg' },
};

export const Loading: Story = {
  args: { src: SAMPLE_AVATAR, loading: true },
};

export const WithError: Story = {
  args: { src: null, error: 'Upload failed — please retry.' },
};

export const Disabled: Story = {
  args: { src: SAMPLE_AVATAR, disabled: true },
};

export const NoRemove: Story = {
  args: { src: SAMPLE_AVATAR, onRemove: undefined },
};

export const Controlled: Story = {
  render: (args) => {
    const [src, setSrc] = useState<string | null>(null);
    return (
      <AvatarUploader
        {...args}
        src={src}
        // The plain upload: `args` could hold the crop props of the other stories.
        cropTo={undefined}
        onCropped={undefined}
        onUpload={async (file) => {
          const reader = new FileReader();
          reader.onload = () => setSrc(reader.result as string);
          reader.readAsDataURL(file);
        }}
        onRemove={() => setSrc(null)}
      />
    );
  },
};

// ── Interaction tests ────────────────────────────────────────────────────────

export const RemoveCallsHandler: Story = {
  tags: ['!dev'],
  args: { src: SAMPLE_AVATAR, onRemove: fn() },
  play: async ({ args, canvas }) => {
    const removeBtn = canvas.getByRole('button', { name: /remove/i });
    await userEvent.click(removeBtn);
    await expect(args.onRemove).toHaveBeenCalledTimes(1);
  },
};

export const InvalidFileShowsError: Story = {
  tags: ['!dev'],
  args: { src: null, onUpload: fn() },
  play: async ({ args, canvas }) => {
    const fileInput = canvas.getByLabelText('Upload avatar') as HTMLInputElement;
    const fakeText = new File(['not an image'], 'note.txt', { type: 'text/plain' });
    // Input is `display:none` (Tailwind `hidden`) so userEvent.upload's
    // visibility check refuses it — fire the change event directly instead.
    fireEvent.change(fileInput, { target: { files: [fakeText] } });
    await expect(await canvas.findByText(/please select an image file/i)).toBeInTheDocument();
    await expect(args.onUpload).not.toHaveBeenCalled();
  },
};

export const LoadingShowsSpinner: Story = {
  tags: ['!dev'],
  args: { src: SAMPLE_AVATAR, loading: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('status', { name: /uploading/i })).toBeInTheDocument();
  },
};

// A color as the browser resolves it, read off a probe so the comparison does not depend on how
// the browser writes it (`rgb()`, `color(srgb …)`).
const colorOf = (value: string) => {
  const probe = document.createElement('div');
  probe.style.color = value;
  document.body.appendChild(probe);
  const color = getComputedStyle(probe).color;
  probe.remove();
  return color;
};

// The spinner is white on the dark overlay in every theme: a white arc over a 30% white track. It
// is read in all four themes, so a color that wins by its place in the generated CSS (as the
// spinner's own arc did in the dark themes) shows up as the wrong color.
export const SpinnerIsWhiteOnOverlay: Story = {
  tags: ['!dev', '!autodocs'],
  args: { src: SAMPLE_AVATAR, loading: true },
  play: async ({ canvas }) => {
    const overlay = canvas.getByRole('status', { name: /uploading/i });
    const spinner = within(overlay).getByRole('status', { name: 'Loading' });
    inEachTheme(() => {
      const style = getComputedStyle(spinner);
      expect(style.borderTopColor, 'arc').toBe(colorOf('var(--color-white)'));
      for (const track of [
        style.borderRightColor,
        style.borderBottomColor,
        style.borderLeftColor,
      ]) {
        expect(track, 'track').toBe(
          colorOf('color-mix(in oklab, var(--color-white) 30%, transparent)')
        );
      }
    });
  },
};

export const DisabledBlocksUpload: Story = {
  tags: ['!dev'],
  args: { src: SAMPLE_AVATAR, disabled: true, onUpload: fn(), onRemove: fn() },
  play: async ({ args, canvas }) => {
    const uploadBtn = canvas.getByRole('button', { name: /change photo/i });
    const removeBtn = canvas.getByRole('button', { name: /remove/i });
    await expect(uploadBtn).toBeDisabled();
    await expect(removeBtn).toBeDisabled();
    await userEvent.click(removeBtn);
    await expect(args.onRemove).not.toHaveBeenCalled();
  },
};

// red-500 error text fell under 4.5:1 (#151).
export const ErrorTextContrastInLight: Story = {
  ...WithError,
  tags: ['!dev', '!autodocs'],
  globals: { theme: 'light' },
  play: async ({ canvas }) => {
    expectTextContrast(canvas.getByText('Upload failed — please retry.'));
  },
};

/** The provider's French reaches the uploader, and its own `labels` win over the provider's. */
export const LabelsFromProviderAndProp: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <LabelsProvider
      labels={{
        avatarUploader: {
          upload: 'Téléverser une photo',
          change: 'Changer la photo',
          remove: 'Supprimer',
          helper: (maxSizeMB) => `JPG, PNG ou GIF — ${maxSizeMB} Mo max`,
          notImage: 'Choisissez un fichier image',
          uploading: 'Envoi en cours',
          input: "Téléverser l'avatar",
        },
      }}
    >
      <div className="space-y-6">
        <div role="group" aria-label="Avec photo">
          <AvatarUploader
            src={SAMPLE_AVATAR}
            name="Sophia Laurent"
            onUpload={fn()}
            onRemove={fn()}
            labels={{ remove: 'Retirer' }}
          />
        </div>
        <div role="group" aria-label="Sans photo">
          <AvatarUploader src={null} name="Sophia Laurent" onUpload={fn()} />
        </div>
        <div role="group" aria-label="En cours">
          <AvatarUploader src={SAMPLE_AVATAR} name="Sophia Laurent" loading onUpload={fn()} />
        </div>
      </div>
    </LabelsProvider>
  ),
  play: async ({ canvas }) => {
    const withPhoto = within(canvas.getByRole('group', { name: 'Avec photo' }));
    await expect(withPhoto.getByRole('button', { name: 'Changer la photo' })).toBeVisible();
    await expect(withPhoto.getByRole('button', { name: 'Retirer' })).toBeVisible();
    await expect(withPhoto.queryByRole('button', { name: 'Supprimer' })).toBeNull();
    await expect(withPhoto.getByText('JPG, PNG ou GIF — 5 Mo max')).toBeVisible();

    const without = within(canvas.getByRole('group', { name: 'Sans photo' }));
    await expect(without.getByRole('button', { name: 'Téléverser une photo' })).toBeVisible();
    const note = new File(['not an image'], 'note.txt', { type: 'text/plain' });
    fireEvent.change(without.getByLabelText("Téléverser l'avatar"), { target: { files: [note] } });
    await expect(await without.findByText('Choisissez un fichier image')).toBeVisible();

    const busy = within(canvas.getByRole('group', { name: 'En cours' }));
    await expect(busy.getByRole('status', { name: 'Envoi en cours' })).toBeVisible();
  },
};

// ── Crop and resize ──────────────────────────────────────────────────────────

// The crop stories take `onCropped` in place of `onUpload`, which `args` can't say: their spy is
// their own, cleared before each play.
const onCropped = fn();

/**
 * `cropTo` crops the picked image to its centered square and redraws it at that size, in the
 * browser: `onCropped` gets a PNG data URL ready to show or store, and the file it was cut from.
 */
export const CropTo: Story = {
  render: (args) => {
    const [src, setSrc] = useState<string | null>(null);
    return (
      <AvatarUploader
        name={args.name}
        src={src}
        cropTo={128}
        onCropped={(dataUrl) => setSrc(dataUrl)}
        onRemove={() => setSrc(null)}
        helperText="JPG, PNG or GIF, up to 5 MB. Cropped to 128 × 128 px."
      />
    );
  },
};

// A 200 × 100 PNG: a green square in the middle, red bands of 50px on each side, so a crop that
// is not centered shows red.
const bandedImage = async (type = 'image/png') => {
  const canvas = document.createElement('canvas');
  canvas.width = 200;
  canvas.height = 100;
  const context = canvas.getContext('2d')!;
  context.fillStyle = '#ff0000';
  context.fillRect(0, 0, 200, 100);
  context.fillStyle = '#00ff00';
  context.fillRect(50, 0, 100, 100);
  const blob = await new Promise<Blob>((resolve) => canvas.toBlob((b) => resolve(b!), type));
  return new File([blob], 'banded.png', { type });
};

const pixelsOf = async (dataUrl: string) => {
  const image = new Image();
  image.src = dataUrl;
  await image.decode();
  const canvas = document.createElement('canvas');
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  const context = canvas.getContext('2d')!;
  context.drawImage(image, 0, 0);
  const at = (x: number, y: number) => Array.from(context.getImageData(x, y, 1, 1).data);
  return { width: image.naturalWidth, height: image.naturalHeight, at };
};

export const CropToHandsOverACenteredSquare: Story = {
  tags: ['!dev', '!autodocs'],
  render: (args) => <AvatarUploader name={args.name} cropTo={32} onCropped={onCropped} />,
  play: async ({ canvas }) => {
    onCropped.mockClear();
    const file = await bandedImage();
    fireEvent.change(canvas.getByLabelText('Upload avatar'), { target: { files: [file] } });
    await waitFor(() => expect(onCropped).toHaveBeenCalledTimes(1));
    const [dataUrl, original] = onCropped.mock.calls[0] as [string, File];
    await expect(original).toBe(file);
    await expect(dataUrl).toMatch(/^data:image\/png;base64,/);
    const pixels = await pixelsOf(dataUrl);
    await expect([pixels.width, pixels.height]).toEqual([32, 32]);
    // Every corner of the crop is in the green middle: the red bands were cut off.
    for (const [x, y] of [
      [1, 1],
      [30, 1],
      [1, 30],
      [30, 30],
    ]) {
      const [r, g] = pixels.at(x, y);
      await expect(r).toBeLessThan(40);
      await expect(g).toBeGreaterThan(200);
    }
  },
};

export const CropToKeepsTheChecks: Story = {
  tags: ['!dev', '!autodocs'],
  render: (args) => (
    <AvatarUploader name={args.name} cropTo={32} maxSizeMB={0.0001} onCropped={onCropped} />
  ),
  play: async ({ canvas }) => {
    onCropped.mockClear();
    const input = canvas.getByLabelText('Upload avatar');
    fireEvent.change(input, {
      target: { files: [new File(['not an image'], 'note.txt', { type: 'text/plain' })] },
    });
    await expect(await canvas.findByText('Please select an image file')).toBeVisible();
    fireEvent.change(input, { target: { files: [await bandedImage()] } });
    await expect(await canvas.findByText(/File too large/)).toBeVisible();
    await expect(onCropped).not.toHaveBeenCalled();
  },
};

export const CropToUnreadableImageShowsError: Story = {
  tags: ['!dev', '!autodocs'],
  render: (args) => <AvatarUploader name={args.name} cropTo={32} onCropped={onCropped} />,
  play: async ({ canvas }) => {
    onCropped.mockClear();
    const broken = new File(['these bytes are no PNG'], 'broken.png', { type: 'image/png' });
    fireEvent.change(canvas.getByLabelText('Upload avatar'), { target: { files: [broken] } });
    await expect(await canvas.findByText('This image could not be read')).toBeVisible();
    await expect(onCropped).not.toHaveBeenCalled();
    // The spinner is gone: the uploader is ready for another file.
    await expect(canvas.queryByRole('status', { name: 'Uploading' })).toBeNull();
  },
};
