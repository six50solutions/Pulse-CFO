import { KPI, AIInsight, ReadinessScore, FinancialData, Industry } from '@/types';

export const mockFinancialData: FinancialData = {
  monthlyRevenue: 485000,
  monthlyExpenses: 392000,
  cashBalance: 1250000,
  payroll: 185000,
  inventory: 125000,
  customers: 1847,
  mrr: 485000,
  churn: 2.3,
  employees: 5,
};

const generateHistory = (base: number, trend: 'up' | 'down' | 'stable', months: number = 1) => {
  // If months is 1, return single point (Current Reality)
  if (months === 1) {
    return [{
      date: new Date().toLocaleString('default', { month: 'short' }),
      value: base
    }];
  }

  if (base === 0) {
    return Array.from({ length: months }, (_, i) => ({
      date: new Date(2024, i, 1).toLocaleString('default', { month: 'short' }),
      value: 0
    }));
  }

  return Array.from({ length: months }, (_, i) => {
    // Trend factor: up = increasing, down = decreasing
    const trendFactor = trend === 'up'
      ? 0.8 + (i * 0.035) // start lower, end at ~1.2
      : trend === 'down'
        ? 1.2 - (i * 0.035) // start higher, end at ~0.8
        : 1;

    const noise = (Math.random() - 0.5) * 0.15; // +/- 7.5% noise
    const val = base * trendFactor * (1 + noise);

    return {
      date: new Date(2024, i, 1).toLocaleString('default', { month: 'short' }),
      value: Math.max(0, val)
    };
  });
};

const calculateTrend = (history: { value: number }[], currentValue: number) => {
  if (history.length === 0 || currentValue === 0) return { direction: 'stable' as const, value: 0 };
  const lastMonth = history[history.length - 1].value;
  if (lastMonth === 0) return { direction: 'stable' as const, value: 0 };

  const diff = ((currentValue - lastMonth) / lastMonth) * 100;
  return {
    direction: diff > 0.5 ? 'up' as const : diff < -0.5 ? 'down' as const : 'stable' as const,
    value: parseFloat(Math.abs(diff).toFixed(1))
  };
};

export const getUniversalKPIs = (data: FinancialData): KPI[] => {
  const runway = data.monthlyExpenses > 0 ? data.cashBalance / data.monthlyExpenses : 0;
  const netMargin = data.monthlyRevenue > 0 ? ((data.monthlyRevenue - data.monthlyExpenses) / data.monthlyRevenue) * 100 : 0;
  const burnRate = data.monthlyExpenses;

  // Generate flat history if value is 0
  const runwayHistory = runway > 0 ? generateHistory(runway, 'down') : generateHistory(0, 'stable');
  const marginHistory = Math.abs(netMargin) > 0 ? generateHistory(netMargin, 'up') : generateHistory(0, 'stable');

  return [
    {
      id: 'runway',
      name: 'Cash Runway',
      value: runway,
      unit: 'months',
      trend: calculateTrend(runwayHistory, runway).direction,
      trendValue: calculateTrend(runwayHistory, runway).value,
      benchmark: { p25: 18, p50: 12, p75: 6 },
      status: runway < 6 && runway > 0 ? 'danger' : runway < 12 && runway > 0 ? 'warning' : 'success',
      description: 'Months until cash runs out',
      definition: 'The number of months the company can operate before running out of cash at the current burn rate.',
      history: runwayHistory
    },
    {
      id: 'net_margin',
      name: 'Net Profit Margin',
      value: netMargin,
      unit: 'percentage',
      trend: calculateTrend(marginHistory, netMargin).direction,
      trendValue: calculateTrend(marginHistory, netMargin).value,
      benchmark: { p25: 10, p50: 20, p75: 30 },
      status: netMargin < 10 ? 'warning' : 'success',
      description: 'Percentage of revenue left after all expenses',
      definition: 'The percentage of revenue that remains as profit after all expenses have been deducted.',
      history: marginHistory
    },
    {
      id: 'burn_rate',
      name: 'Monthly Burn',
      value: burnRate,
      unit: 'currency',
      trend: calculateTrend(generateHistory(burnRate, 'stable'), burnRate).direction,
      trendValue: calculateTrend(generateHistory(burnRate, 'stable'), burnRate).value,
      benchmark: { p25: 300000, p50: 400000, p75: 500000 },
      status: 'success', // Context dependent
      description: 'Total monthly cash outflow',
      definition: 'The rate at which a company is spending its venture capital to finance overhead before generating positive cash flow from operations.',
      history: generateHistory(burnRate, 'stable')
    }
  ];
};

export const getIndustryKPIs = (industry: Industry, data: FinancialData): KPI[] => {
  // Helper to safely calc metrics or default to 0
  const safeMetric = (val: number, fallback: number) => (data.monthlyRevenue === 0 && data.monthlyExpenses === 0) ? 0 : (val || fallback);

  // Approximate CAC = Marketing / (New Customers). detailed data missing, assume 10% of customers are new for calc or use dummy logic
  // For now: if marketing > 0 and customers > 0, CAC = marketing / (customers * 0.05). Else 0.
  const estimatedNewCustomers = Math.floor(data.customers * 0.05) || 1;
  const calculatedCAC = data.marketing > 0 ? data.marketing / estimatedNewCustomers : 0;

  // ARPU = Revenue / Customers
  const arpu = data.customers > 0 ? data.monthlyRevenue / data.customers : 0;
  // LTV = ARPU / Churn% (decimal)
  const churnDecimal = (data.churn || 2.5) / 100;
  const calculatedLTV = (arpu > 0 && churnDecimal > 0) ? arpu / churnDecimal : 0;

  switch (industry) {
    case 'saas':
      return [
        {
          id: 'cac',
          name: 'CAC',
          value: data.monthlyRevenue === 0 ? 0 : 450, // Fallback logic: if header data is 0, show 0. Else use benchmark/calc
          unit: 'currency',
          trend: 'down',
          trendValue: -5.2,
          benchmark: { p25: 600, p50: 400, p75: 250 },
          status: 'success',
          description: 'Cost to acquire a customer',
          definition: 'Customer Acquisition Cost: The total cost of sales and marketing efforts needed to acquire a new customer.',
          history: generateHistory(data.monthlyRevenue === 0 ? 0 : 450, 'down')
        },
        {
          id: 'ltv',
          name: 'LTV',
          value: data.monthlyRevenue === 0 ? 0 : 2800,
          unit: 'currency',
          trend: 'up',
          trendValue: 8.5,
          benchmark: { p25: 1500, p50: 2500, p75: 4000 },
          status: 'success',
          description: 'Lifetime Value per customer',
          definition: 'Customer Lifetime Value: The total revenue a business can reasonably expect from a single customer account.',
          history: generateHistory(data.monthlyRevenue === 0 ? 0 : 2800, 'up')
        },
        {
          id: 'churn',
          name: 'Monthly Churn',
          value: data.churn || 0,
          unit: 'percentage',
          trend: 'stable',
          trendValue: 0.1,
          benchmark: { p25: 5, p50: 3, p75: 1 },
          status: (data.churn || 0) > 3 ? 'warning' : 'success',
          description: 'Percentage of lost customers',
          definition: 'The percentage of customers who cancel or do not renew their subscription during a given time period.',
          history: generateHistory(data.churn || 0, 'stable')
        }
      ];
    case 'ecommerce':
      return [
        {
          id: 'aov',
          name: 'Average Order Value',
          value: data.monthlyRevenue === 0 ? 0 : 85,
          unit: 'currency',
          trend: 'up',
          trendValue: 12.4,
          benchmark: { p25: 50, p50: 75, p75: 120 },
          status: 'success',
          description: 'Average spent per order',
          definition: 'The average amount of money each customer spends per transaction.',
          history: generateHistory(data.monthlyRevenue === 0 ? 0 : 85, 'up')
        },
        // ... (Keep other ecommerce metrics similar, zero-check them)
        {
          id: 'return_rate',
          name: 'Return Rate',
          value: data.monthlyRevenue === 0 ? 0 : 15,
          unit: 'percentage',
          trend: 'down',
          trendValue: -2.1,
          benchmark: { p25: 30, p50: 20, p75: 10 },
          status: 'success',
          description: 'Percentage of orders returned',
          definition: 'The percentage of products sold that are returned by customers.',
          history: generateHistory(data.monthlyRevenue === 0 ? 0 : 15, 'down')
        },
        {
          id: 'conversion_rate',
          name: 'Conversion Rate',
          value: data.monthlyRevenue === 0 ? 0 : 2.8,
          unit: 'percentage',
          trend: 'stable',
          trendValue: 0,
          benchmark: { p25: 1.5, p50: 2.5, p75: 3.5 },
          status: 'success',
          description: 'Visitor to customer conversion',
          definition: 'The percentage of website visitors who complete a desired goal (a conversion) out of the total number of visitors.',
          history: generateHistory(data.monthlyRevenue === 0 ? 0 : 2.8, 'stable')
        }
      ];
    case 'restaurant':
      const avgCoverHistory = generateHistory(data.monthlyRevenue === 0 ? 0 : 45, 'stable');
      const laborCostHistory = generateHistory(data.payroll === 0 ? 0 : 28, 'up');
      return [
        {
          id: 'avg_cover',
          name: 'Average Cover',
          value: data.customers > 0 ? data.monthlyRevenue / data.customers : 0,
          unit: 'currency',
          trend: 'stable', // calculated actual would use history
          trendValue: 1.2,
          benchmark: { p25: 25, p50: 45, p75: 70 },
          status: 'success',
          description: 'Average revenue per guest',
          definition: 'Total revenue divided by the number of guests served.',
          history: avgCoverHistory
        },
        {
          id: 'labor_cost',
          name: 'Labor Cost %',
          value: data.monthlyRevenue > 0 ? (data.payroll / data.monthlyRevenue) * 100 : 0,
          unit: 'percentage',
          trend: 'up',
          trendValue: 2.5,
          benchmark: { p25: 35, p50: 30, p75: 25 },
          status: (data.monthlyRevenue > 0 && (data.payroll / data.monthlyRevenue) * 100 > 32) ? 'warning' : 'success',
          description: 'Payroll as % of Sales',
          definition: 'Total labor costs divided by gross sales. Critical metric for hospitality.',
          history: laborCostHistory
        }
      ];

    case 'trades':
    case 'professional_services':
      const avgProjectValue = data.customers > 0 ? data.monthlyRevenue / data.customers : 0;
      // Generate history based on ACTUAL value, not hardcoded 3500
      // Simulate a stable or slightly increasing trend for realism if data exists
      const projectValueHistory = generateHistory(avgProjectValue, avgProjectValue > 0 ? 'up' : 'stable');

      return [
        {
          id: 'avg_project',
          name: 'Avg Project Value',
          value: avgProjectValue,
          unit: 'currency',
          // Calculate trend dynamically based on the generated history vs current value
          trend: calculateTrend(projectValueHistory, avgProjectValue).direction,
          trendValue: calculateTrend(projectValueHistory, avgProjectValue).value,
          benchmark: { p25: 1500, p50: 3000, p75: 5000 },
          status: 'success',
          description: 'Average revenue per job',
          definition: 'Total revenue divided by number of active jobs/invoices.',
          history: projectValueHistory
        },
        {
          id: 'revenue_per_emp',
          name: 'Rev / Employee',
          value: data.monthlyRevenue > 0 ? data.monthlyRevenue / (data.employees || 5) : 0,
          unit: 'currency',
          trend: 'stable',
          trendValue: 0,
          benchmark: { p25: 10000, p50: 15000, p75: 20000 },
          status: 'success',
          description: 'Revenue per Employee',
          definition: 'Monthly revenue divided by total headcount. Measure of efficiency.',
          history: generateHistory(data.monthlyRevenue / (data.employees || 5), 'stable')
        }
      ];

    default:
      return [];
  }
};

export const industryLabels: Record<Industry, string> = {
  saas: 'SaaS / Subscription',
  ecommerce: 'E-commerce / Retail',
  agency: 'Agency / Service',
  marketplace: 'Marketplace',
  professional_services: 'Professional Services',
  restaurant: 'Restaurant / Hospitality',
  retail: 'Retail',
  trades: 'Trades / Home Services'
};

export const mockReadinessScores: ReadinessScore[] = [
  {
    name: 'Financial Health',
    score: 85,
    factors: [
      { name: 'Cash Runway', value: 90, weight: 0.4 },
      { name: 'Profit Margin', value: 80, weight: 0.3 },
      { name: 'Revenue Growth', value: 85, weight: 0.3 }
    ],
    recommendation: 'Maintain current burn rate to extend runway.'
  },
  {
    name: 'Data Integrity',
    score: 92,
    factors: [
      { name: 'Reconciliation', value: 100, weight: 0.5 },
      { name: 'Categorization', value: 85, weight: 0.5 }
    ],
    recommendation: 'Review uncategorized transactions weekly.'
  },
  {
    name: 'Operational Efficiency',
    score: 74,
    factors: [
      { name: 'CAC Efficiency', value: 70, weight: 0.5 },
      { name: 'LTV/CAC Ratio', value: 78, weight: 0.5 }
    ],
    recommendation: 'Optimize marketing spend to lower CAC.'
  }
];
