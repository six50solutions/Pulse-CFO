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
};

const generateHistory = (base: number, trend: 'up' | 'down' | 'stable') => {
  return Array.from({ length: 12 }, (_, i) => {
    const noise = (Math.random() - 0.5) * 0.1;
    const factor = trend === 'up' ? 1 + (i * 0.02) : trend === 'down' ? 1 - (i * 0.02) : 1;
    return {
      date: new Date(2024, i, 1).toLocaleString('default', { month: 'short' }),
      value: base * factor * (1 + noise)
    };
  });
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
      trend: 'down',
      trendValue: -0.5,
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
      trend: 'up',
      trendValue: 2.1,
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
      trend: 'stable',
      trendValue: 0,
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
