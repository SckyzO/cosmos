import { useState, type ReactNode } from 'react';
import type { ChartHeightProps, ChartLegendPosition, ChartSize } from '../types';

type LegendRoomOptions = ChartHeightProps &
  Pick<ChartSize, 'width'> & {
    position: ChartLegendPosition;
  };

type LegendRoom = {
  /**
   * What `legendProps` takes as `room`: the element the legend is drawn in, `null` on the first
   * render, before there is one; `undefined` when the legend takes its room from the plot.
   */
  room: HTMLElement | null | undefined;
  /** Puts the chart next to that element, or gives it back as it is. */
  inRoom: (chart: ReactNode) => ReactNode;
};

/**
 * `heightOf="plot"`: the legend is drawn over or under the chart and not in it, so the page lays it
 * out and the chart keeps its height whatever the legend takes. Nothing is measured, and the plot is
 * drawn once. A legend beside the plot takes no height from it, so it stays in the chart.
 */
export const useLegendRoom = ({
  heightOf,
  width = '100%',
  position,
}: LegendRoomOptions): LegendRoom => {
  const [room, setRoom] = useState<HTMLElement | null>(null);
  if (heightOf !== 'plot' || position === 'left' || position === 'right') {
    return { room: undefined, inRoom: (chart) => chart };
  }
  const legend = <div ref={setRoom} data-chart-legend-room="" />;
  return {
    room,
    inRoom: (chart) => (
      // `direction`: the legend reads left to right, as it does in the chart.
      <div style={{ width, maxWidth: '100%', direction: 'ltr' }}>
        {position === 'top' && legend}
        {chart}
        {position === 'bottom' && legend}
      </div>
    ),
  };
};
