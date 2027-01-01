// A field for a file, with its name and size once picked. For a zone to drop files on, use
// `Dropzone`.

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
