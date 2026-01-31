import { useState } from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { KPI, FinancialData } from '@/types';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { KPIDetailModal } from './KPIDetailModal';

import { formatValue } from '@/lib/formatUtils';

interface KPICardProps {
  kpi: KPI;
  delay?: number;
  financialData: FinancialData;
  onUpdate: (updates: Partial<FinancialData>) => void;
}

export function KPICard({ kpi, delay = 0, financialData, onUpdate }: KPICardProps) {
  // Local function removed in favor of utility

  const getBenchmarkPosition = () => {
    const { p25, p50, p75 } = kpi.benchmark;
    const value = kpi.value;

    // Lower is better for certain metrics
    const lowerIsBetter = ['operating_expense_ratio', 'churn', 'cac', 'burn_multiple', 'payback', 'customer_concentration'].includes(kpi.id);

    if (lowerIsBetter) {
      if (value <= p75) return 'top';
      if (value <= p50) return 'good';
      if (value <= p25) return 'below';
      return 'bottom';
    } else {
      if (value >= p75) return 'top';
      if (value >= p50) return 'good';
      if (value >= p25) return 'below';
      return 'bottom';
    }
  };

  const position = getBenchmarkPosition();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const TrendIcon = kpi.trend === 'up' ? TrendingUp : kpi.trend === 'down' ? TrendingDown : Minus;

  return (
    <>
      <KPIDetailModal
        kpi={kpi}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        financialData={financialData}
        onUpdate={onUpdate}
      />
      <Card
        variant={kpi.status === 'success' ? 'success' : kpi.status === 'warning' ? 'warning' : 'danger'}
        className={cn(
          "kpi-card p-5 opacity-0 animate-slide-up hover:scale-[1.02] hover:shadow-lg transition-all cursor-pointer group",
          `delay-${delay}`
        )}
        style={{ animationDelay: `${delay}ms`, animationFillMode: 'forwards' }}
        onClick={() => setIsModalOpen(true)}
      >
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1">
            <Tooltip>
              <TooltipTrigger asChild>
                <p className="text-sm text-muted-foreground font-medium mb-1 flex items-center gap-1 group-hover:text-primary transition-colors">
                  {kpi.name}
                </p>
              </TooltipTrigger>
              <TooltipContent>
                <p className="max-w-xs">{kpi.definition}</p>
              </TooltipContent>
            </Tooltip>
            <p className="text-2xl font-bold font-mono tracking-tight">
              {formatValue(kpi.value, kpi.unit)}
            </p>
          </div>
          <div
            className={cn(
              'flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium',
              kpi.trend === 'up' && kpi.status === 'success' && 'bg-success/20 text-success',
              kpi.trend === 'down' && kpi.status === 'success' && 'bg-success/20 text-success',
              kpi.trend === 'up' && kpi.status === 'warning' && 'bg-warning/20 text-warning',
              kpi.trend === 'down' && kpi.status === 'warning' && 'bg-warning/20 text-warning',
              kpi.trend === 'up' && kpi.status === 'danger' && 'bg-destructive/20 text-destructive',
              kpi.trend === 'down' && kpi.status === 'danger' && 'bg-destructive/20 text-destructive',
              kpi.trend === 'stable' && 'bg-muted text-muted-foreground'
            )}
          >
            <TrendIcon className="w-3 h-3" />
            {kpi.trendValue !== 0 && (
              <span>{kpi.trendValue > 0 ? '+' : ''}{kpi.trendValue}%</span>
            )}
          </div>
        </div>

        {/* Benchmark bar */}
        <div className="space-y-2">
          <div className="relative h-1.5 bg-secondary rounded-full overflow-hidden">
            <div
              className={cn(
                'absolute left-0 top-0 h-full rounded-full transition-all duration-700',
                position === 'top' && 'bg-success',
                position === 'good' && 'bg-primary',
                position === 'below' && 'bg-warning',
                position === 'bottom' && 'bg-destructive'
              )}
              style={{
                width: `${Math.min(100, (kpi.value / kpi.benchmark.p75) * 100)}%`,
              }}
            />
            {/* Benchmark markers */}
            <div className="absolute left-[33%] top-0 h-full w-px bg-white/20" />
            <div className="absolute left-[66%] top-0 h-full w-px bg-white/20" />
          </div>
          <div className="flex justify-between text-[10px] text-muted-foreground font-mono">
            <span>P25: {formatValue(kpi.benchmark.p25, kpi.unit)}</span>
            <span>P50: {formatValue(kpi.benchmark.p50, kpi.unit)}</span>
            <span>P75: {formatValue(kpi.benchmark.p75, kpi.unit)}</span>
          </div>
        </div>
      </Card>
    </>
  );
}
