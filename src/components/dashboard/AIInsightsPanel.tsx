import { AlertTriangle, Lightbulb, TrendingUp, Clock, Zap } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AIInsight } from '@/types';
import { cn } from '@/lib/utils';

interface AIInsightsPanelProps {
  insights: AIInsight[];
}

export function AIInsightsPanel({ insights }: AIInsightsPanelProps) {
  const getIcon = (type: AIInsight['type']) => {
    switch (type) {
      case 'risk':
        return AlertTriangle;
      case 'opportunity':
        return TrendingUp;
      case 'recommendation':
        return Lightbulb;
    }
  };

  const getTypeStyles = (type: AIInsight['type'], severity: AIInsight['severity']) => {
    if (type === 'risk') {
      return severity === 'high'
        ? 'border-destructive/30 bg-destructive/5'
        : 'border-warning/30 bg-warning/5';
    }
    if (type === 'opportunity') {
      return 'border-success/30 bg-success/5';
    }
    return 'border-primary/30 bg-primary/5';
  };

  const getIconColor = (type: AIInsight['type'], severity: AIInsight['severity']) => {
    if (type === 'risk') {
      return severity === 'high' ? 'text-destructive' : 'text-warning';
    }
    if (type === 'opportunity') {
      return 'text-success';
    }
    return 'text-primary';
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy':
        return 'success';
      case 'medium':
        return 'warning';
      case 'hard':
        return 'danger';
      default:
        return 'ghost';
    }
  };

  return (
    <Card variant="glass" className="h-full">
      <CardHeader className="pb-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
            <Zap className="w-4 h-4 text-primary" />
          </div>
          <CardTitle className="text-lg">AI CFO Insights</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="space-y-4 max-h-[600px] overflow-y-auto">
        {insights.map((insight, index) => {
          const Icon = getIcon(insight.type);
          return (
            <div
              key={insight.id}
              className={cn(
                'p-4 rounded-xl border transition-all duration-300 opacity-0 animate-slide-up',
                getTypeStyles(insight.type, insight.severity)
              )}
              style={{ animationDelay: `${index * 100}ms`, animationFillMode: 'forwards' }}
            >
              <div className="flex items-start gap-3">
                <div className={cn('mt-0.5', getIconColor(insight.type, insight.severity))}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <h4 className="font-semibold text-sm">{insight.title}</h4>
                    <Badge
                      variant={
                        insight.severity === 'high'
                          ? 'danger'
                          : insight.severity === 'medium'
                          ? 'warning'
                          : 'ghost'
                      }
                      className="text-[10px] uppercase"
                    >
                      {insight.severity}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mb-3">
                    {insight.description}
                  </p>
                  <div className="flex flex-wrap gap-3 text-xs">
                    <span className="text-foreground/80">
                      <strong>Impact:</strong> {insight.impact}
                    </span>
                    {insight.timeframe && (
                      <span className="flex items-center gap-1 text-muted-foreground">
                        <Clock className="w-3 h-3" />
                        {insight.timeframe}
                      </span>
                    )}
                    {insight.difficulty && (
                      <Badge variant={getDifficultyColor(insight.difficulty)} className="text-[10px]">
                        {insight.difficulty}
                      </Badge>
                    )}
                  </div>
                  {insight.action && (
                    <p className="mt-3 text-sm text-primary font-medium">
                      → {insight.action}
                    </p>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
