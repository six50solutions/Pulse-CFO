import { motion } from 'framer-motion';
import { DollarSign, Clock, TrendingUp, Activity, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { FinancialData } from '@/types';
import { cn } from '@/lib/utils';

interface ExecutiveSummaryProps {
  data: FinancialData;
}

export function ExecutiveSummary({ data }: ExecutiveSummaryProps) {
  const cashFlow = data.monthlyRevenue - data.monthlyExpenses;
  const runway = data.cashBalance / data.monthlyExpenses;
  const netMargin = ((data.monthlyRevenue - data.monthlyExpenses) / data.monthlyRevenue) * 100;
  
  // Calculate overall health score (simplified)
  const healthScore = Math.round(
    (Math.min(runway / 6, 1) * 30) +
    (Math.min(netMargin / 20, 1) * 30) +
    (cashFlow > 0 ? 25 : 0) +
    15 // Base score
  );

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

  const metrics = [
    {
      label: 'Cash Position',
      value: `$${(data.cashBalance / 1000).toFixed(0)}K`,
      trend: '+12%',
      trendUp: true,
      icon: DollarSign,
    },
    {
      label: 'Cash Runway',
      value: `${runway.toFixed(1)} mo`,
      trend: runway > 6 ? 'Healthy' : 'Monitor',
      trendUp: runway > 6,
      icon: Clock,
    },
    {
      label: 'Net Margin',
      value: `${netMargin.toFixed(1)}%`,
      trend: '+3.2%',
      trendUp: true,
      icon: TrendingUp,
    },
    {
      label: 'Monthly Cash Flow',
      value: cashFlow > 0 ? `+$${(cashFlow / 1000).toFixed(0)}K` : `-$${(Math.abs(cashFlow) / 1000).toFixed(0)}K`,
      trend: cashFlow > 0 ? 'Positive' : 'Negative',
      trendUp: cashFlow > 0,
      icon: Activity,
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
          <p className="text-sm text-muted-foreground mb-2">Business Health</p>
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
              <span
                className={cn(
                  'text-xs font-medium px-2 py-1 rounded-full',
                  metric.trendUp
                    ? 'bg-success/20 text-success'
                    : 'bg-warning/20 text-warning'
                )}
              >
                {metric.trend}
              </span>
            </div>
            <p className="text-xs text-muted-foreground mb-1">{metric.label}</p>
            <p className="text-2xl font-bold font-mono">{metric.value}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
