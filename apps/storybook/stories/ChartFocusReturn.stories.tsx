import type { Meta, StoryObj } from '@storybook/react-vite';
import { useEffect, useState, type ComponentProps, type ReactNode } from 'react';
import {
  BarChart,
  CalendarChart,
  FunnelChart,
  HeatmapChart,
  LineAreaChart,
  SunburstChart,
  TreemapChart,
  WorldMap,
} from '../../../packages/charts/src';
import { CommandPalette, Drawer, Modal } from '../../../packages/react/src';

// Charts whose marks draw their own ring, next to the overlays of `react`, which give the focus
// back while React commits. The keys and clicks have to be real ones for `:focus-visible`, so
// `tests/e2e/specs/chart-focus-return.spec.ts` drives these stories.

type Overlay = 'drawer' | 'modal' | 'palette';

const KEYS: Record<string, Overlay> = { d: 'drawer', m: 'modal', p: 'palette' };

type Draw = { open: () => void; revision: number };

/** `d`, `m` and `p` open an overlay, `r` gives the chart new data, `u` removes it. */
const Host = ({ chart }: { chart: (draw: Draw) => ReactNode }) => {
  const [overlay, setOverlay] = useState<Overlay>();
  const [revision, setRevision] = useState(0);
  const [removed, setRemoved] = useState(false);
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLInputElement) return;
      if (KEYS[event.key]) {
        event.preventDefault();
        setOverlay(KEYS[event.key]);
      }
      if (event.key === 'r') setRevision((value) => value + 1);
      if (event.key === 'u') setRemoved(true);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);
  const close = () => setOverlay(undefined);

  return (
    <div style={{ width: 520 }}>
      <button type="button" data-before="">
        Before the chart
      </button>
      {!removed && chart({ open: () => setOverlay('drawer'), revision })}
      <Drawer open={overlay === 'drawer'} onClose={close}>
        <Drawer.Header title="Details" onClose={close} />
        <Drawer.Body>Details of the mark.</Drawer.Body>
      </Drawer>
      <Modal open={overlay === 'modal'} onClose={close}>
        <Modal.Header title="Details" onClose={close} />
        <Modal.Body>Details of the mark.</Modal.Body>
      </Modal>
      <CommandPalette open={overlay === 'palette'} onOpenChange={(open) => !open && close()}>
        <CommandPalette.Input />
        <CommandPalette.List>
          <CommandPalette.Item>Item</CommandPalette.Item>
        </CommandPalette.List>
      </CommandPalette>
    </div>
  );
};

// A chart with no selection of its own opens the drawer from a click on one of its marks.
const onMark = (mark: string, open: () => void, chart: ReactNode) => (
  <div onClick={(event) => (event.target as Element).closest(mark) && open()}>{chart}</div>
);

type Geography = ComponentProps<typeof WorldMap>['geography'];

// Two squares in place of the countries: the map only needs something to focus.
const GEOGRAPHY = {
  type: 'Topology',
  arcs: [
    [
      [-100, 30],
      [-100, 50],
      [-80, 50],
      [-80, 30],
      [-100, 30],
    ],
    [
      [0, 40],
      [0, 60],
      [20, 60],
      [20, 40],
      [0, 40],
    ],
  ],
  objects: {
    countries: {
      type: 'GeometryCollection',
      geometries: [
        { type: 'Polygon', arcs: [[0]], id: '840', properties: { name: 'United States' } },
        { type: 'Polygon', arcs: [[1]], id: '250', properties: { name: 'France' } },
      ],
    },
  },
} as unknown as Geography;

const meta = {
  title: 'Charts/Focus Return',
  tags: ['!dev', '!autodocs', 'not-a-component'],
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Sunburst: Story = {
  render: () => (
    <Host
      chart={({ open }) => (
        <SunburstChart
          height={240}
          onSelect={open}
          data={[
            { name: 'Compute', value: 4 },
            { name: 'Storage', value: 3 },
          ]}
        />
      )}
    />
  ),
};

export const Bar: Story = {
  render: () => (
    <Host
      chart={({ open, revision }) => (
        <BarChart
          height={240}
          onBarSelect={open}
          categories={['Mon', 'Tue', 'Wed']}
          series={[{ name: 'Deploys', data: [4, 7 + revision, 3] }]}
        />
      )}
    />
  ),
};

export const Line: Story = {
  render: () => (
    <Host
      chart={({ open }) => (
        <LineAreaChart
          height={240}
          onPointSelect={open}
          categories={['Mon', 'Tue', 'Wed']}
          series={[{ name: 'Deploys', data: [4, 7, 3] }]}
        />
      )}
    />
  ),
};

export const Treemap: Story = {
  render: () => (
    <Host
      chart={({ open }) =>
        onMark(
          '[data-tile]',
          open,
          <TreemapChart
            height={240}
            series={[
              {
                data: [
                  { x: 'Compute', y: 5 },
                  { x: 'Storage', y: 3 },
                ],
              },
            ]}
          />
        )
      }
    />
  ),
};

export const Heatmap: Story = {
  render: () => (
    <Host
      chart={({ open }) =>
        onMark(
          '[data-heat-cell]',
          open,
          <HeatmapChart
            height={200}
            categories={['Mon', 'Tue', 'Wed']}
            series={[{ name: 'web', data: [1, 5, 9] }]}
          />
        )
      }
    />
  ),
};

export const Calendar: Story = {
  render: () => (
    <Host
      chart={({ open }) =>
        onMark(
          '[data-heat-cell]',
          open,
          <CalendarChart
            data={[{ day: '2026-03-02', value: 3 }]}
            from="2026-03-02"
            to="2026-04-26"
          />
        )
      }
    />
  ),
};

export const Funnel: Story = {
  render: () => (
    <Host
      chart={({ open }) =>
        onMark(
          '[data-funnel-stage]',
          open,
          <FunnelChart
            stages={[
              { label: 'Visits', value: 100 },
              { label: 'Signups', value: 40 },
            ]}
          />
        )
      }
    />
  ),
};

export const Map: Story = {
  render: () => (
    <Host
      chart={({ open }) => (
        <WorldMap geography={GEOGRAPHY} data={{ US: 20, FR: 10 }} onSelect={open} />
      )}
    />
  ),
};
