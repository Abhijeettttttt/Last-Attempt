import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import type { PassChanceData, YearlyStat } from '@/models/Exam';

interface PassChanceIndicatorProps {
  passData: PassChanceData;
}

function isValidYearlyStat(stat: YearlyStat): boolean {
  return (
    typeof stat.year === 'number' &&
    typeof stat.passPercentage === 'number' &&
    !isNaN(stat.year) &&
    !isNaN(stat.passPercentage) &&
    stat.passPercentage >= 0 &&
    stat.passPercentage <= 100
  );
}

function getMostRecent5Years(yearlyStats: YearlyStat[]): YearlyStat[] {
  const validStats = yearlyStats.filter(isValidYearlyStat);
  return validStats
    .sort((a, b) => b.year - a.year)
    .slice(0, 5)
    .sort((a, b) => a.year - b.year);
}

export function PassChanceIndicator({ passData }: PassChanceIndicatorProps) {
  if (!passData.available) {
    return (
      <section aria-label="Pass Chance" className="py-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Pass Chance</h2>
        <p className="text-gray-500 italic">Coming soon</p>
      </section>
    );
  }

  const chartData = getMostRecent5Years(passData.yearlyStats);
  const hasValidChartData = chartData.length > 0;

  return (
    <section aria-label="Pass Chance" className="py-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-4">Pass Chance</h2>

      <div className="space-y-6">
        {/* Pass Percentage Chart */}
        <div className="bg-white rounded-lg shadow p-3 sm:p-4">
          <h3 className="text-lg font-semibold text-gray-700 mb-3">
            Pass Percentage (Last {chartData.length} Years)
          </h3>
          {hasValidChartData ? (
            <div className="w-full h-48 sm:h-64" role="img" aria-label={`Bar chart showing pass percentages over ${chartData.length} years`}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  margin={{ top: 10, right: 30, left: 0, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="year" />
                  <YAxis domain={[0, 100]} unit="%" />
                  <Tooltip
                    formatter={(value) => [`${value}%`, 'Pass Rate']}
                    labelFormatter={(label) => `Year: ${label}`}
                  />
                  <Bar
                    dataKey="passPercentage"
                    fill="#6366f1"
                    radius={[4, 4, 0, 0]}
                    name="Pass Rate"
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="text-gray-500 italic">Data unavailable</p>
          )}
        </div>

        {/* Competition Ratio */}
        <div className="bg-white rounded-lg shadow p-3 sm:p-4">
          <h3 className="text-lg font-semibold text-gray-700 mb-3">
            Competition Ratio
          </h3>
          {passData.competitionRatio !== null &&
          !isNaN(passData.competitionRatio) ? (
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <div className="flex-shrink-0 w-16 h-16 rounded-full bg-indigo-100 flex items-center justify-center">
                <span className="text-indigo-700 font-bold text-lg">
                  {passData.competitionRatio}:1
                </span>
              </div>
              <p className="text-gray-600 break-words">
                For every available seat, there are approximately{' '}
                <span className="font-semibold text-gray-800">
                  {passData.competitionRatio}
                </span>{' '}
                applicants competing.
              </p>
            </div>
          ) : (
            <p className="text-gray-500 italic">Data unavailable</p>
          )}
        </div>
      </div>
    </section>
  );
}
