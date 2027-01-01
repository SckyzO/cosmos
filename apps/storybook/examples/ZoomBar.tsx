// The zoom of a plan or an image: a factor, which reads 100% at `1`. The app keeps it, and its limits.

import { useState } from 'react';
import { ZoomBar } from '@sckyzo/cosmos-react';

export function RoomPlan() {
  const [zoom, setZoom] = useState(1);
  return (
    <div className="space-y-3">
      <ZoomBar
        zoom={zoom}
        onZoomIn={() => setZoom(Math.min(zoom + 0.25, 4))}
        onZoomOut={() => setZoom(Math.max(zoom - 0.25, 0.25))}
        onReset={() => setZoom(1)}
      />
      <div className="overflow-auto">
        <div style={{ width: `${zoom * 100}%` }}>The plan of the room</div>
      </div>
    </div>
  );
}
