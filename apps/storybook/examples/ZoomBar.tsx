// The zoom of a plan or an image, in percent. The app keeps it, and its limits.

import { useState } from 'react';
import { ZoomBar } from '@sckyzo/cosmos-react';

export function RoomPlan() {
  const [zoom, setZoom] = useState(100);
  return (
    <div className="space-y-3">
      <ZoomBar
        zoom={zoom}
        onZoomIn={() => setZoom(Math.min(zoom + 25, 400))}
        onZoomOut={() => setZoom(Math.max(zoom - 25, 25))}
        onReset={() => setZoom(100)}
      />
      <div className="overflow-auto">
        <div style={{ width: `${zoom}%` }}>The plan of the room</div>
      </div>
    </div>
  );
}
