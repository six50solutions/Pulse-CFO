import { useState, useEffect } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BusinessProfile } from '@/types';
import { 
  mockFinancialData, 
  getUniversalKPIs, 
  getIndustryKPIs, 
  mockReadinessScores,
  industryLabels 
} from '@/lib/mockData';
import { DashboardHeader } from './DashboardHeader';
import { ExecutiveSummary } from './ExecutiveSummary';
import { KPICard } from './KPICard';
import { AIInsightsPanel } from './AIInsightsPanel';
import { HealthGauge } from './HealthGauge';
import { ScenarioSimulator } from './ScenarioSimulator';
import { useAIInsights } from '@/hooks/useAIInsights';
import { LayoutGrid, Gauge, Brain, Calculator } from 'lucide-react';

interface DashboardProps {
  profile: BusinessProfile;
  onSignOut?: () => Promise<void>;
  userEmail?: string;
}

export function Dashboard({ profile, onSignOut, userEmail }: DashboardProps) {
  const [activeTab, setActiveTab] = useState('overview');
  
  const universalKPIs = getUniversalKPIs(mockFinancialData);
  const industryKPIs = getIndustryKPIs(profile.industry, mockFinancialData);

  const { insights, isLoading, generateInsights } = useAIInsights({
    profile,
    financialData: mockFinancialData,
    universalKPIs,
    industryKPIs,
  });

  // Auto-generate insights on first load
  useEffect(() => {
    generateInsights();
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader profile={profile} onSignOut={onSignOut} userEmail={userEmail} />
      
      <main className="container mx-auto px-6 py-8">
        <ExecutiveSummary data={mockFinancialData} />

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="bg-secondary/50 p-1">
            <TabsTrigger value="overview" className="gap-2">
              <LayoutGrid className="w-4 h-4" />
              KPIs
            </TabsTrigger>
            <TabsTrigger value="readiness" className="gap-2">
              <Gauge className="w-4 h-4" />
              Readiness
            </TabsTrigger>
            <TabsTrigger value="insights" className="gap-2">
              <Brain className="w-4 h-4" />
              AI CFO
            </TabsTrigger>
            <TabsTrigger value="simulator" className="gap-2">
              <Calculator className="w-4 h-4" />
              Simulator
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-8">
            {/* Universal KPIs */}
            <section>
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-primary" />
                Universal Metrics
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
                {universalKPIs.map((kpi, index) => (
                  <KPICard key={kpi.id} kpi={kpi} delay={index * 50} />
                ))}
              </div>
            </section>

            {/* Industry KPIs */}
            <section>
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-accent" />
                {industryLabels[profile.industry]} Metrics
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
                {industryKPIs.map((kpi, index) => (
                  <KPICard key={kpi.id} kpi={kpi} delay={(index + 10) * 50} />
                ))}
              </div>
            </section>
          </TabsContent>

          <TabsContent value="readiness" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {mockReadinessScores.map((score, index) => (
                <HealthGauge key={score.name} score={score} delay={index * 100} />
              ))}
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <AIInsightsPanel 
                  insights={insights.filter(i => i.type === 'recommendation')} 
                  isLoading={isLoading}
                />
              </div>
              <div>
                <AIInsightsPanel 
                  insights={insights.filter(i => i.type === 'risk')} 
                  isLoading={isLoading}
                />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="insights">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <AIInsightsPanel 
                insights={insights} 
                isLoading={isLoading}
                onRefresh={generateInsights}
                showRefreshButton
              />
              <div className="space-y-6">
                {mockReadinessScores.map((score, index) => (
                  <HealthGauge key={score.name} score={score} delay={index * 100} />
                ))}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="simulator">
            <ScenarioSimulator baseData={mockFinancialData} />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
