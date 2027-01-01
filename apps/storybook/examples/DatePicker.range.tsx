// A range of dates with shortcuts beside the calendar, up to today. After the first click `to` is
// `undefined`: wait for both dates before loading anything.

import { useState } from 'react';
import { DatePicker, type DateRange, type DateRangePreset } from '@sckyzo/cosmos-react';

const daysBefore = (date: Date, days: number) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate() - days);

const PRESETS: DateRangePreset[] = [
  { label: 'Last 7 days', range: (today) => ({ from: daysBefore(today, 6), to: today }) },
  { label: 'Last 30 days', range: (today) => ({ from: daysBefore(today, 29), to: today }) },
];

export function ReportPeriod({ load }: { load?: (from: Date, to: Date) => void }) {
  const [range, setRange] = useState<DateRange>({ from: undefined, to: undefined });
  return (
    <DatePicker
      mode="range"
      label="Period"
      value={range}
      onChange={(next) => {
        setRange(next);
        if (next.from && next.to) load?.(next.from, next.to);
      }}
      toDate={new Date()}
      presets={PRESETS}
    />
  );
}
