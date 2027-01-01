// A zone to drop files on, and the queue that shows each one on its way. The app sends the files
// and keeps their state.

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
