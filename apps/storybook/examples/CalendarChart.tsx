// A square a day, darker as the value grows.

import { CalendarChart } from '@sckyzo/cosmos-charts';

export const JobsByDay = () => (
  <CalendarChart
    ariaLabel="Jobs by day"
    from="2026-10-01"
    to="2026-12-31"
    data={[
      { day: '2026-10-12', value: 84 },
      { day: '2026-11-03', value: 212 },
      { day: '2026-12-15', value: 147 },
    ]}
    formatValue={(value) => `${value} jobs`}
  />
);
