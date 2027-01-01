// The charts in French, next to the `LabelsProvider` of the components.

import { BarChart, ChartLabelsProvider } from '@sckyzo/cosmos-charts';
import { frenchChartLabels } from '@sckyzo/cosmos-charts/locales/fr';

export const App = () => (
  <ChartLabelsProvider labels={frenchChartLabels}>
    <BarChart
      height={240}
      categories={['cpu', 'gpu', 'bigmem']}
      series={[{ name: 'Travaux', data: [284, 96, 32] }]}
    />
  </ChartLabelsProvider>
);
