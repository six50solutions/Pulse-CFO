import { motion } from 'framer-motion';
import { Card } from '@/components/ui/card';
import { ReadinessScore } from '@/types';
import { cn } from '@/lib/utils';

interface HealthGaugeProps {
  score: ReadinessScore;
  delay?: number;
}

export function HealthGauge({ score, delay = 0 }: HealthGaugeProps) {
  const getScoreColor = (value: number) => {
    if (value >= 80) return 'text-success';
    if (value >= 60) return 'text-primary';
    if (value >= 40) return 'text-warning';
    return 'text-destructive';
  };

  const getGaugeColor = (value: number) => {
    if (value >= 80) return 'bg-success';
    if (value >= 60) return 'bg-primary';
    if (value >= 40) return 'bg-warning';
    return 'bg-destructive';
  };

  return (
    <Card
      variant="glass"
      className="p-5 opacity-0 animate-slide-up"
      style={{ animationDelay: `${delay}ms`, animationFillMode: 'forwards' }}
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-sm">{score.name}</h3>
        <span className={cn('text-2xl font-bold font-mono', getScoreColor(score.score))}>
          {score.score}
        </span>
      </div>

      {/* Main gauge */}
      <div className="relative h-3 bg-secondary rounded-full overflow-hidden mb-4">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${score.score}%` }}
          transition={{ duration: 1, delay: delay / 1000, ease: 'easeOut' }}
          className={cn('h-full rounded-full', getGaugeColor(score.score))}
        />
      </div>

      {/* Factor breakdown */}
      <div className="space-y-2 mb-4">
        {score.factors.map((factor) => (
          <div key={factor.name} className="flex items-center gap-3">
            <span className="text-xs text-muted-foreground w-24 truncate">
              {factor.name}
            </span>
            <div className="flex-1 h-1 bg-secondary rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${factor.value}%` }}
                transition={{ duration: 0.8, delay: delay / 1000 + 0.2 }}
                className={cn('h-full rounded-full', getGaugeColor(factor.value))}
              />
            </div>
            <span className="text-xs font-mono text-muted-foreground w-8 text-right">
              {factor.value}
            </span>
          </div>
        ))}
      </div>

      {/* Recommendation */}
      <p className="text-xs text-muted-foreground border-t border-border pt-3">
        {score.recommendation}
      </p>
    </Card>
  );
}
