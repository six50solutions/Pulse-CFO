import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Calculator, TrendingUp, TrendingDown, ArrowRight, RefreshCw } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { FinancialData, ScenarioInput } from '@/types';
import { cn } from '@/lib/utils';
import { useScenarioAI } from '@/hooks/useScenarioAI';

interface ScenarioSimulatorProps {
  baseData: FinancialData;
}

export function ScenarioSimulator({ baseData }: ScenarioSimulatorProps) {
  const [scenario, setScenario] = useState<ScenarioInput>({
    revenueChange: 0,
    headcountChange: 0,
    pricingChange: 0,
    marketingSpendChange: 0,
  });

  const calculateImpact = () => {
    const newRevenue = baseData.monthlyRevenue * (1 + scenario.revenueChange / 100) * (1 + scenario.pricingChange / 100);
    const additionalPayroll = (scenario.headcountChange / 24) * baseData.payroll;
    const additionalMarketing = (scenario.marketingSpendChange / 100) * baseData.monthlyRevenue * 0.1;
    const newExpenses = baseData.monthlyExpenses + additionalPayroll + additionalMarketing;

    const newCashFlow = newRevenue - newExpenses;
    const baseCashFlow = baseData.monthlyRevenue - baseData.monthlyExpenses;

    const newRunway = baseData.cashBalance / newExpenses;
    const baseRunway = baseData.cashBalance / baseData.monthlyExpenses;

    const newMargin = ((newRevenue - newExpenses) / newRevenue) * 100;
    const baseMargin = ((baseData.monthlyRevenue - baseData.monthlyExpenses) / baseData.monthlyRevenue) * 100;

    return {
      cashFlow: { before: baseCashFlow, after: newCashFlow },
      runway: { before: baseRunway, after: newRunway },
      margin: { before: baseMargin, after: newMargin },
    };
  };

  const impact = calculateImpact();
  const { insight, isLoading, generateInsight } = useScenarioAI({ baseData });

  // Debounce AI generation
  useEffect(() => {
    const timer = setTimeout(() => {
      generateInsight(scenario, impact);
    }, 1000); // 1 second debounce

    return () => clearTimeout(timer);
  }, [scenario]); // simplified dependency to just scenario as impact is derived

  const sliders = [
    { key: 'revenueChange', label: 'Revenue Change', min: -50, max: 50, unit: '%' },
    { key: 'headcountChange', label: 'New Hires', min: 0, max: 10, unit: ' people' },
    { key: 'pricingChange', label: 'Price Adjustment', min: -20, max: 30, unit: '%' },
    { key: 'marketingSpendChange', label: 'Marketing Spend', min: -50, max: 100, unit: '%' },
  ];

  const resetScenario = () => {
    setScenario({
      revenueChange: 0,
      headcountChange: 0,
      pricingChange: 0,
      marketingSpendChange: 0,
    });
  };

  const formatCurrency = (value: number) => {
    return value >= 0
      ? `+$${(value / 1000).toFixed(0)}K`
      : `-$${(Math.abs(value) / 1000).toFixed(0)}K`;
  };

  const MetricChange = ({ label, before, after, format }: { label: string; before: number; after: number; format: 'currency' | 'months' | 'percentage' }) => {
    const isPositive = after > before;
    const change = after - before;

    const formatValue = (val: number) => {
      switch (format) {
        case 'currency':
          return `$${(val / 1000).toFixed(0)}K`;
        case 'months':
          return `${val.toFixed(1)}mo`;
        case 'percentage':
          return `${val.toFixed(1)}%`;
      }
    };

    return (
      <div className="flex items-center justify-between py-3 border-b border-border/50 last:border-0">
        <span className="text-sm text-muted-foreground">{label}</span>
        <div className="flex items-center gap-3">
          <span className="text-sm font-mono text-muted-foreground">{formatValue(before)}</span>
          <ArrowRight className="w-4 h-4 text-muted-foreground" />
          <span className={cn(
            'text-sm font-mono font-semibold',
            isPositive ? 'text-success' : change < 0 ? 'text-destructive' : 'text-muted-foreground'
          )}>
            {formatValue(after)}
          </span>
          {change !== 0 && (
            isPositive ? (
              <TrendingUp className="w-4 h-4 text-success" />
            ) : (
              <TrendingDown className="w-4 h-4 text-destructive" />
            )
          )}
        </div>
      </div>
    );
  };

  return (
    <Card variant="glass">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
              <Calculator className="w-4 h-4 text-primary" />
            </div>
            <CardTitle className="text-lg">What-If Simulator</CardTitle>
          </div>
          <Button variant="ghost" size="sm" onClick={resetScenario}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Reset
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Sliders */}
          <div className="space-y-6">
            {sliders.map((slider) => (
              <div key={slider.key} className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium">{slider.label}</label>
                  <span className="text-sm font-mono text-primary">
                    {scenario[slider.key as keyof ScenarioInput] > 0 && '+'}
                    {scenario[slider.key as keyof ScenarioInput]}{slider.unit}
                  </span>
                </div>
                <Slider
                  value={[scenario[slider.key as keyof ScenarioInput]]}
                  min={slider.min}
                  max={slider.max}
                  step={1}
                  onValueChange={([value]) =>
                    setScenario({ ...scenario, [slider.key]: value })
                  }
                  className="cursor-pointer"
                />
              </div>
            ))}
          </div>

          {/* Impact Preview */}
          <div className="bg-secondary/30 rounded-xl p-5">
            <h4 className="text-sm font-semibold mb-4 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
              Projected Impact
            </h4>
            <MetricChange
              label="Monthly Cash Flow"
              before={impact.cashFlow.before}
              after={impact.cashFlow.after}
              format="currency"
            />
            <MetricChange
              label="Cash Runway"
              before={impact.runway.before}
              after={impact.runway.after}
              format="months"
            />
            <MetricChange
              label="Net Margin"
              before={impact.margin.before}
              after={impact.margin.after}
              format="percentage"
            />

            {/* AI Commentary */}
            <motion.div
              key={JSON.stringify(scenario)}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 p-4 bg-primary/10 rounded-lg border border-primary/20 relative overflow-hidden"
            >
              {isLoading && (
                <div className="absolute inset-0 bg-background/50 backdrop-blur-[1px] flex items-center justify-center z-10">
                  <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                </div>
              )}

              {insight ? (
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    {insight.status === 'positive' && <TrendingUp className="w-4 h-4 text-success" />}
                    {insight.status === 'negative' && <TrendingDown className="w-4 h-4 text-destructive" />}
                    {insight.status === 'warning' && <TrendingDown className="w-4 h-4 text-warning" />}
                    {insight.status === 'neutral' && <TrendingUp className="w-4 h-4 text-primary" />}
                    <span className={cn(
                      "text-sm font-bold",
                      insight.status === 'positive' ? 'text-success' :
                        insight.status === 'negative' ? 'text-destructive' :
                          insight.status === 'warning' ? 'text-warning' : 'text-primary'
                    )}>
                      {insight.title}
                    </span>
                  </div>
                  <p className="text-sm text-foreground/90 leading-relaxed">
                    {insight.explanation}
                  </p>
                </div>
              ) : (
                <p className="text-sm text-foreground/90 italic">
                  Analyzing scenario impact...
                </p>
              )}
            </motion.div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
