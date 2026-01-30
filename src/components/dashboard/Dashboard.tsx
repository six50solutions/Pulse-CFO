import { useState, useEffect } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BusinessProfile, FinancialData } from '@/types';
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
import { LayoutGrid, Gauge, Brain, Calculator, Banknote } from 'lucide-react';
import { CFOAgent } from './CFOAgent';
import { toast } from 'sonner';
import { CashCommandCenter } from '@/components/cash/CashCommandCenter';

import { DataReviewModal } from './DataReviewModal';

interface DashboardProps {
  profile: BusinessProfile;
<<<<<<< HEAD
  initialData?: FinancialData;
}

export function Dashboard({ profile, initialData }: DashboardProps) {
=======
  onSignOut?: () => Promise<void>;
  userEmail?: string;
}

export function Dashboard({ profile, onSignOut, userEmail }: DashboardProps) {
>>>>>>> 453ad4d89de643965e72ad25b0107ffd9f28b2b6
  const [activeTab, setActiveTab] = useState('overview');
  const [financialData, setFinancialData] = useState<FinancialData>(initialData || mockFinancialData);

  // Data Review State
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [pendingData, setPendingData] = useState<FinancialData | null>(null);

  const universalKPIs = getUniversalKPIs(financialData);
  const industryKPIs = getIndustryKPIs(profile.industry, financialData);

  const { insights, isLoading, generateInsights } = useAIInsights({
    profile,
    financialData,
    universalKPIs,
    industryKPIs,
  });

  // Auto-generate insights on first load
  useEffect(() => {
    generateInsights();
  }, [financialData]); // Re-generate when data changes

  // Triggered when CSV or manual entry loads NEW data
  const handleDataUpload = (newData: FinancialData) => {
    setPendingData(newData);
    setIsReviewOpen(true);
  };

  // Triggered when user confirms data in the modal
  const handleDataConfirm = (confirmedData: FinancialData) => {
    setFinancialData(confirmedData);
    toast.success('Dashboard updated successfully');
  };

  return (
    <div className="min-h-screen bg-background">
<<<<<<< HEAD
      <DashboardHeader
        profile={profile}
        financialData={financialData}
        onDataUpload={handleDataUpload}
      />

      {pendingData && (
        <DataReviewModal
          isOpen={isReviewOpen}
          onOpenChange={setIsReviewOpen}
          initialData={pendingData}
          onConfirm={handleDataConfirm}
          profile={profile}
        />
      )}

=======
      <DashboardHeader profile={profile} onSignOut={onSignOut} userEmail={userEmail} />
      
>>>>>>> 453ad4d89de643965e72ad25b0107ffd9f28b2b6
      <main className="container mx-auto px-6 py-8">
        <ExecutiveSummary data={financialData} />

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
            <TabsTrigger value="cash" className="gap-2">
              <Banknote className="w-4 h-4" />
              Cash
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

          <TabsContent value="cash" className="space-y-6">
            <CashCommandCenter financialData={financialData} profile={profile} />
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
            <ScenarioSimulator baseData={financialData} />
          </TabsContent>
        </Tabs>
      </main>
      {/* Floating CFO Agent */}
      <CFOAgent financialData={financialData} profile={profile} />
    </div>
  );
}
