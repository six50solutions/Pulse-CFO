import { motion } from 'framer-motion';
import { DollarSign, Clock, TrendingUp, Activity, AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { FinancialData } from '@/types';
import { cn } from '@/lib/utils';
import { calculateHealthScores } from '@/lib/healthLogic';

interface ExecutiveSummaryProps {
  data: FinancialData;
  previousData?: FinancialData;
}

export function ExecutiveSummary({ data, previousData }: ExecutiveSummaryProps) {
  const cashFlow = data.monthlyRevenue - data.monthlyExpenses;
  const runway = data.monthlyExpenses > 0 ? data.cashBalance / data.monthlyExpenses : 0;
  const netMargin = data.monthlyRevenue > 0 ? ((data.monthlyRevenue - data.monthlyExpenses) / data.monthlyRevenue) * 100 : 0;

  // Use centralized health logic
  const healthScores = calculateHealthScores(data, previousData);
  const financialHealth = healthScores.find(s => s.name === 'Financial Health') || healthScores[0];
  const healthScore = financialHealth.score;

  const calculateTrend = (current: number, previous: number | undefined) => {
    if (previous === undefined || previous === 0) return { value: undefined, label: '--' };
    const change = ((current - previous) / previous) * 100;
    return {
      value: change,
      label: `${change > 0 ? '+' : ''}${change.toFixed(1)}%`
    };
  };

  const cashTrend = calculateTrend(data.cashBalance, previousData?.cashBalance);
  const marginTrend = calculateTrend(netMargin, previousData ?
    (previousData.monthlyRevenue > 0 ? ((previousData.monthlyRevenue - previousData.monthlyExpenses) / previousData.monthlyRevenue) * 100 : 0)
    : undefined);

  // Removed ad-hoc healthScore calculation

  const getHealthColor = (score: number) => {
    if (score >= 80) return 'text-success';
    if (score >= 60) return 'text-primary';
    if (score >= 40) return 'text-warning';
    return 'text-destructive';
  };

  const getHealthBg = (score: number) => {
    if (score >= 80) return 'from-success/20 to-success/5';
    if (score >= 60) return 'from-primary/20 to-primary/5';
    if (score >= 40) return 'from-warning/20 to-warning/5';
    return 'from-destructive/20 to-destructive/5';
  };

  // Helper helper to determine status/color
  const getRunwayStatus = (months: number) => {
    if (months < 3) return { label: 'Critical', color: 'text-destructive', trendUp: false, tooltip: 'Runway is less than 3 months. Immediate action required.' };
    if (months < 6) return { label: 'Low', color: 'text-warning', trendUp: false, tooltip: 'Runway is less than 6 months. Plan fundraising or cost-cutting.' };
    if (months < 12) return { label: 'Healthy', color: 'text-primary', trendUp: true, tooltip: 'Runway is between 6 and 12 months. Sustainable.' };
    return { label: 'Robust', color: 'text-success', trendUp: true, tooltip: 'Runway is greater than 12 months. Strong position.' };
  };

  const getCashFlowStatus = (flow: number, revenue: number) => {
    if (flow > 0) {
      // Positive flow
      const margin = revenue > 0 ? (flow / revenue) : 0;
      if (margin > 0.2) return { label: 'Strong', trendUp: true, tooltip: 'Positive cash flow (>20% of revenue).' };
      return { label: 'Surplus', trendUp: true, tooltip: 'Positive cash flow.' };
    } else {
      // Negative flow (Burn)
      const burnRate = Math.abs(flow);
      const burnToRevenue = revenue > 0 ? (burnRate / revenue) : 0;
      if (burnToRevenue > 0.5) return { label: 'High Burn', trendUp: false, tooltip: 'Burn rate is >50% of revenue. High spending relative to income.' };
      return { label: 'Burn', trendUp: false, tooltip: 'Negative cash flow (Burn).' };
    }
  };

  const runwayStatus = getRunwayStatus(runway);
  const cashFlowStatus = getCashFlowStatus(cashFlow, data.monthlyRevenue);

  const metrics = [
    {
      label: 'Cash Position',
      value: `$${(data.cashBalance / 1000).toFixed(0)}K`,
      trend: cashTrend.label,
      trendUp: (cashTrend.value || 0) >= 0,
      icon: DollarSign,
      tooltip: 'Month-over-month change in cash balance.'
    },
    {
      label: 'Cash Runway',
      value: `${runway.toFixed(1)} mo`,
      trend: runwayStatus.label,
      trendUp: runwayStatus.trendUp,
      icon: Clock,
      tooltip: runwayStatus.tooltip
    },
    {
      label: 'Net Margin',
      value: `${netMargin.toFixed(1)}%`,
      trend: marginTrend.label,
      trendUp: (marginTrend.value || 0) >= 0,
      icon: TrendingUp,
      tooltip: 'Month-over-month change in net margin.'
    },
    {
      label: 'Monthly Cash Flow',
      value: cashFlow > 0 ? `+$${(cashFlow / 1000).toFixed(0)}K` : `-$${(Math.abs(cashFlow) / 1000).toFixed(0)}K`,
      trend: cashFlowStatus.label,
      trendUp: cashFlowStatus.trendUp,
      icon: Activity,
      tooltip: cashFlowStatus.tooltip
    },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 mb-8">
      {/* Health Score Card */}
      <Card
        variant="glass"
        className={cn(
          'lg:col-span-1 p-6 relative overflow-hidden bg-gradient-to-br',
          getHealthBg(healthScore)
        )}
      >
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-2">
            <p className="text-sm text-muted-foreground">Business Health</p>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger><Info className="w-3 h-3 text-muted-foreground cursor-help" /></TooltipTrigger>
                <TooltipContent className="w-64 p-3">
                  <div className="space-y-2">
                    <p className="font-semibold text-xs border-b pb-1">Score Breakdown</p>
                    {financialHealth.factors.map(f => (
                      <div key={f.name} className="flex justify-between text-xs">
                        <span>{f.name}</span>
                        <span>{f.value}/100</span>
                      </div>
                    ))}
                    <div className="pt-1 text-[10px] text-muted-foreground italic">
                      Weighted average of factors.
                    </div>
                  </div>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', duration: 0.5 }}
            className={cn('text-5xl font-bold font-mono', getHealthColor(healthScore))}
          >
            {healthScore}
          </motion.div>
          <p className="text-xs text-muted-foreground mt-2">out of 100</p>
          <div className="flex items-center gap-2 mt-4">
            {healthScore >= 60 ? (
              <CheckCircle2 className="w-4 h-4 text-success" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-warning" />
            )}
            <span className="text-xs font-medium">
              {healthScore >= 80
                ? 'Excellent'
                : healthScore >= 60
                  ? 'Good'
                  : healthScore >= 40
                    ? 'Needs Attention'
                    : 'Critical'}
            </span>
          </div>
        </div>
        {/* Decorative ring */}
        <div className="absolute -right-6 -bottom-6 w-32 h-32 rounded-full border border-white/5" />
        <div className="absolute -right-12 -bottom-12 w-48 h-48 rounded-full border border-white/5" />
      </Card>

      {/* Key Metrics */}
      <div className="lg:col-span-4 grid grid-cols-2 md:grid-cols-4 gap-4">
        {metrics.map((metric, index) => (
          <Card
            key={metric.label}
            variant="glass"
            className="p-5 opacity-0 animate-slide-up"
            style={{ animationDelay: `${index * 100}ms`, animationFillMode: 'forwards' }}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center">
                <metric.icon className="w-5 h-5 text-muted-foreground" />
              </div>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger>
                    <span
                      className={cn(
                        'text-xs font-medium px-2 py-1 rounded-full cursor-help',
                        metric.trendUp
                          ? 'bg-success/20 text-success'
                          : 'bg-warning/20 text-warning'
                      )}
                    >
                      {metric.trend}
                    </span>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>{metric.tooltip}</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
            <p className="text-xs text-muted-foreground mb-1">{metric.label}</p>
            <p className="text-2xl font-bold font-mono">{metric.value}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
