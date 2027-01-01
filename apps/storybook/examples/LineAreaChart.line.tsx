// One line alone, with no fill, and a skeleton while its data loads.

import { LineAreaChart } from '@sckyzo/cosmos-charts';

type Point = { day: string; jobs: number };

const WEEK: Point[] = [
  { day: 'Mon', jobs: 212 },
  { day: 'Tue', jobs: 264 },
  { day: 'Wed', jobs: 241 },
  { day: 'Thu', jobs: 318 },
  { day: 'Fri', jobs: 287 },
];

export const JobsByDay = ({ points = WEEK, loading }: { points?: Point[]; loading?: boolean }) => (
  <LineAreaChart
    ariaLabel="Jobs by day"
    variant="line"
    markers
    categories={points.map(({ day }) => day)}
    series={[{ name: 'Jobs', data: points.map(({ jobs }) => jobs) }]}
    yTitle="Jobs"
    loading={loading}
  />
);
