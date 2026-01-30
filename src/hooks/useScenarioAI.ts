import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { FinancialData, ScenarioInput } from '@/types';
import { toast } from 'sonner';

interface AIResponse {
    status: 'positive' | 'negative' | 'neutral' | 'warning';
    title: string;
    explanation: string;
}

interface UseScenarioAIParams {
    baseData: FinancialData;
}

export function useScenarioAI({ baseData }: UseScenarioAIParams) {
    const [insight, setInsight] = useState<AIResponse | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const generateInsight = useCallback(async (scenario: ScenarioInput, impact: any) => {
        setIsLoading(true);
        try {
            const { data, error } = await supabase.functions.invoke('generate-scenario-impact', {
                body: {
                    scenario,
                    impact,
                    baseData,
                },
            });

            if (error) throw error;
            setInsight(data);
        } catch (error) {
            console.error('Error generating scenario insight:', error);
            toast.error('Failed to analyze scenario');
        } finally {
            setIsLoading(false);
        }
    }, [baseData]);

    return {
        insight,
        isLoading,
        generateInsight,
    };
}
