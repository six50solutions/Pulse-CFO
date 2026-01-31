export type Industry =
  | 'retail'
  | 'saas'
  | 'ecommerce'
  | 'agency'
  | 'marketplace'
  | 'professional_services'
  | 'restaurant'
  | 'trades';

export type BusinessModel = 'b2b' | 'b2c' | 'both';

export type RevenueRange =
  | 'under_100k'
  | '100k_500k'
  | '500k_1m'
  | '1m_5m'
  | '5m_10m'
  | '10m_plus';

export type EmployeeRange =
  | '1_5'
  | '6_15'
  | '16_50'
  | '51_100'
  | '100_plus'
  | string
  | number;

export interface BusinessProfile {
  id?: string;
  industry: Industry;
  businessModel: BusinessModel;
  revenueRange: RevenueRange;
  employeeCount: EmployeeRange | number;
  companyName: string;
  address?: string;
  ein?: string;
}

export interface KPI {
  id: string;
  name: string;
  value: number;
  unit: 'currency' | 'percentage' | 'number' | 'months' | 'ratio';
  trend: 'up' | 'down' | 'stable';
  trendValue: number;
  benchmark: {
    p25: number;
    p50: number;
    p75: number;
  };
  status: 'success' | 'warning' | 'danger';
  description: string;
  definition: string;
  history?: { date: string; value: number }[];
}

export interface AIInsight {
  id: string;
  type: 'risk' | 'opportunity' | 'recommendation';
  severity: 'high' | 'medium' | 'low';
  title: string;
  description: string;
  impact: string;
  action?: string;
  timeframe?: string;
  difficulty?: 'easy' | 'medium' | 'hard';
}

export interface ReadinessScore {
  name: string;
  score: number;
  factors: { name: string; value: number; weight: number }[];
  recommendation: string;
}

export interface ScenarioInput {
  revenueChange: number;
  headcountChange: number;
  pricingChange: number;
  marketingSpendChange: number;
}

export interface FinancialData {
  monthlyRevenue: number;
  monthlyExpenses: number;
  cashBalance: number;
  payroll: number;
  inventory: number;
  customers: number;
  mrr?: number;
  churn?: number;
  // Added fields to match mockData usage
  marketing?: number;
  software?: number;
  cogs?: number;
  burnRate?: number;
  runwayMonths?: number;
  employees?: number;
}
