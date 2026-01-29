import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { AIInsight, BusinessProfile, FinancialData, KPI } from '@/types';
import { toast } from 'sonner';

interface UseAIInsightsParams {
  profile: BusinessProfile;
  financialData: FinancialData;
  universalKPIs: KPI[];
  industryKPIs: KPI[];
}

interface UseAIInsightsReturn {
  insights: AIInsight[];
  isLoading: boolean;
  error: string | null;
  generateInsights: () => Promise<void>;
}

export function useAIInsights({
  profile,
  financialData,
  universalKPIs,
  industryKPIs,
}: UseAIInsightsParams): UseAIInsightsReturn {
  const [insights, setInsights] = useState<AIInsight[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generateInsights = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const { data, error: invokeError } = await supabase.functions.invoke('generate-cfo-insights', {
        body: {
          industry: profile.industry,
          businessModel: profile.businessModel,
          revenueRange: profile.revenueRange,
          employeeCount: profile.employeeCount,
          companyName: profile.companyName,
          universalKPIs,
          industryKPIs,
          financialData,
        },
      });

      if (invokeError) {
        throw new Error(invokeError.message);
      }

      if (data?.error) {
        if (data.error.includes('Rate limits')) {
          toast.error('AI rate limit reached. Please try again in a moment.');
        } else if (data.error.includes('Payment required')) {
          toast.error('AI credits exhausted. Please add credits to continue.');
        } else {
          toast.error('Failed to generate insights: ' + data.error);
        }
        throw new Error(data.error);
      }

      if (data?.insights) {
        setInsights(data.insights);
        toast.success('AI CFO insights generated successfully!');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to generate insights';
      setError(errorMessage);
      console.error('Error generating AI insights:', err);
    } finally {
      setIsLoading(false);
    }
  }, [profile, financialData, universalKPIs, industryKPIs]);

  return {
    insights,
    isLoading,
    error,
    generateInsights,
  };
}
