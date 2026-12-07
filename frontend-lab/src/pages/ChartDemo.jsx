
import { useState, lazy, Suspense } from 'react';

const HeavyChart = lazy(() =>
  import('../components/HeavyChart.jsx')
);

export default function ChartDemo() {
  const [showChart, setShowChart] = useState(false);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold">Lazy Chart Demo</h1>

      <button
        onClick={() => setShowChart(true)}
        className="bg-blue-600 text-white px-4 py-2 rounded"
      >
        Load Chart
      </button>

      {showChart && (
        <Suspense fallback={<p>Loading chart...</p>}>
          <HeavyChart />
        </Suspense>
      )}
    </div>
  );
}
