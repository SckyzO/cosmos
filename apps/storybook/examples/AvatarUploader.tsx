// The photo of a profile, cropped to a 256px square before it is sent. `onCropped` gets the result
// as a data URL. Without a photo, the initials of `name` show.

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
