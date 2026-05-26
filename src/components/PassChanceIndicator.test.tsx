import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { PassChanceIndicator } from './PassChanceIndicator';
import type { PassChanceData } from '@/models/Exam';

// Mock Recharts to avoid rendering issues in jsdom
vi.mock('recharts', () => ({
  ResponsiveContainer: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="responsive-container">{children}</div>
  ),
  BarChart: ({ children, data }: { children: React.ReactNode; data: unknown[] }) => (
    <div data-testid="bar-chart" data-chart-items={data.length}>
      {children}
    </div>
  ),
  Bar: ({ dataKey }: { dataKey: string }) => (
    <div data-testid={`bar-${dataKey}`} />
  ),
  XAxis: () => <div data-testid="x-axis" />,
  YAxis: () => <div data-testid="y-axis" />,
  CartesianGrid: () => <div data-testid="cartesian-grid" />,
  Tooltip: () => <div data-testid="tooltip" />,
}));

describe('PassChanceIndicator', () => {
  it('displays "Coming soon" when passData.available is false', () => {
    const passData: PassChanceData = {
      available: false,
      yearlyStats: [],
      competitionRatio: null,
    };

    render(<PassChanceIndicator passData={passData} />);

    expect(screen.getByText('Coming soon')).toBeInTheDocument();
    expect(screen.queryByTestId('bar-chart')).not.toBeInTheDocument();
  });

  it('renders the chart when valid yearly stats are provided', () => {
    const passData: PassChanceData = {
      available: true,
      yearlyStats: [
        { year: 2020, passPercentage: 30, totalApplicants: 10000, totalPassed: 3000 },
        { year: 2021, passPercentage: 32, totalApplicants: 11000, totalPassed: 3520 },
        { year: 2022, passPercentage: 28, totalApplicants: 12000, totalPassed: 3360 },
        { year: 2023, passPercentage: 35, totalApplicants: 13000, totalPassed: 4550 },
        { year: 2024, passPercentage: 33, totalApplicants: 14000, totalPassed: 4620 },
      ],
      competitionRatio: 50,
    };

    render(<PassChanceIndicator passData={passData} />);

    expect(screen.getByTestId('bar-chart')).toBeInTheDocument();
    expect(screen.getByTestId('bar-chart')).toHaveAttribute('data-chart-items', '5');
  });

  it('shows only the 5 most recent years when more than 5 are provided', () => {
    const passData: PassChanceData = {
      available: true,
      yearlyStats: [
        { year: 2018, passPercentage: 25, totalApplicants: 8000, totalPassed: 2000 },
        { year: 2019, passPercentage: 27, totalApplicants: 9000, totalPassed: 2430 },
        { year: 2020, passPercentage: 30, totalApplicants: 10000, totalPassed: 3000 },
        { year: 2021, passPercentage: 32, totalApplicants: 11000, totalPassed: 3520 },
        { year: 2022, passPercentage: 28, totalApplicants: 12000, totalPassed: 3360 },
        { year: 2023, passPercentage: 35, totalApplicants: 13000, totalPassed: 4550 },
        { year: 2024, passPercentage: 33, totalApplicants: 14000, totalPassed: 4620 },
      ],
      competitionRatio: 50,
    };

    render(<PassChanceIndicator passData={passData} />);

    expect(screen.getByTestId('bar-chart')).toHaveAttribute('data-chart-items', '5');
  });

  it('displays competition ratio when available', () => {
    const passData: PassChanceData = {
      available: true,
      yearlyStats: [
        { year: 2024, passPercentage: 33, totalApplicants: 14000, totalPassed: 4620 },
      ],
      competitionRatio: 50,
    };

    render(<PassChanceIndicator passData={passData} />);

    expect(screen.getByText('50:1')).toBeInTheDocument();
    expect(screen.getByText('50')).toBeInTheDocument();
  });

  it('displays "Data unavailable" for competition ratio when null', () => {
    const passData: PassChanceData = {
      available: true,
      yearlyStats: [
        { year: 2024, passPercentage: 33, totalApplicants: 14000, totalPassed: 4620 },
      ],
      competitionRatio: null,
    };

    render(<PassChanceIndicator passData={passData} />);

    expect(screen.getByText('Data unavailable')).toBeInTheDocument();
  });

  it('displays "Data unavailable" when chart data is invalid (empty stats)', () => {
    const passData: PassChanceData = {
      available: true,
      yearlyStats: [],
      competitionRatio: 10,
    };

    render(<PassChanceIndicator passData={passData} />);

    expect(screen.getByText('Data unavailable')).toBeInTheDocument();
  });

  it('filters out invalid yearly stats (NaN passPercentage)', () => {
    const passData: PassChanceData = {
      available: true,
      yearlyStats: [
        { year: 2024, passPercentage: NaN, totalApplicants: 14000, totalPassed: 4620 },
        { year: 2023, passPercentage: 35, totalApplicants: 13000, totalPassed: 4550 },
      ],
      competitionRatio: 10,
    };

    render(<PassChanceIndicator passData={passData} />);

    expect(screen.getByTestId('bar-chart')).toHaveAttribute('data-chart-items', '1');
  });

  it('filters out yearly stats with passPercentage out of range', () => {
    const passData: PassChanceData = {
      available: true,
      yearlyStats: [
        { year: 2024, passPercentage: 150, totalApplicants: 14000, totalPassed: 4620 },
        { year: 2023, passPercentage: -5, totalApplicants: 13000, totalPassed: 4550 },
        { year: 2022, passPercentage: 40, totalApplicants: 12000, totalPassed: 4800 },
      ],
      competitionRatio: 10,
    };

    render(<PassChanceIndicator passData={passData} />);

    expect(screen.getByTestId('bar-chart')).toHaveAttribute('data-chart-items', '1');
  });

  it('renders section with proper aria-label', () => {
    const passData: PassChanceData = {
      available: true,
      yearlyStats: [
        { year: 2024, passPercentage: 33, totalApplicants: 14000, totalPassed: 4620 },
      ],
      competitionRatio: 50,
    };

    render(<PassChanceIndicator passData={passData} />);

    expect(screen.getByLabelText('Pass Chance')).toBeInTheDocument();
  });

  it('renders section heading', () => {
    const passData: PassChanceData = {
      available: true,
      yearlyStats: [
        { year: 2024, passPercentage: 33, totalApplicants: 14000, totalPassed: 4620 },
      ],
      competitionRatio: 50,
    };

    render(<PassChanceIndicator passData={passData} />);

    expect(screen.getByRole('heading', { name: 'Pass Chance', level: 2 })).toBeInTheDocument();
  });
});
