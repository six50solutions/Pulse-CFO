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
import { calculateHealthScores } from '@/lib/healthLogic';
import { supabase } from '@/integrations/supabase/client';
import { DashboardHeader } from './DashboardHeader';
import { ExecutiveSummary } from './ExecutiveSummary';
import { KPICard } from './KPICard';
import { AIInsightsPanel } from './AIInsightsPanel';
import { HealthGauge } from './HealthGauge';
import { ScenarioSimulator } from './ScenarioSimulator';
import { useAIInsights } from '@/hooks/useAIInsights';
import { LayoutGrid, Gauge, Brain, Calculator, Banknote, TrendingUp } from 'lucide-react';
import { CFOAgent } from './CFOAgent';
import { toast } from 'sonner';
import { CashCommandCenter } from '@/components/cash/CashCommandCenter';
import { DataReviewModal } from './DataReviewModal';
import { ForecastView } from './ForecastView';

interface DashboardProps {
  profile: BusinessProfile;
  initialData?: FinancialData;
  previousData?: FinancialData;
  onSignOut?: () => Promise<void>;
  userEmail?: string;
  onSwitchCompany?: (id: string) => void;
  onAddCompany?: () => void;
  onUpdateProfile?: (profile: BusinessProfile) => void;
  onDeleteCompany?: () => void;
}

export function Dashboard({
  profile,
  initialData,
  previousData,
  onSignOut,
  userEmail,
  onSwitchCompany,
  onAddCompany,
  onUpdateProfile,
  onDeleteCompany
}: DashboardProps) {
  // ...
  const [financialData, setFinancialData] = useState<FinancialData>(initialData || mockFinancialData);
  const [activeTab, setActiveTab] = useState('overview');

  // Data Review State
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [pendingData, setPendingData] = useState<FinancialData | null>(null);

  const universalKPIs = getUniversalKPIs(financialData);
  const industryKPIs = getIndustryKPIs(profile.industry, financialData);

  // Dynamic Health Scores
  const readinessScores = calculateHealthScores(financialData, previousData);

  const { insights, isLoading, generateInsights } = useAIInsights({
    profile,
    financialData,
    universalKPIs,
    industryKPIs,
  });

  // Auto-generate insights on first load - DISABLED per user request
  // useEffect(() => {
  //   generateInsights();
  // }, [financialData]);

  // Triggered when CSV or manual entry loads NEW data
  const handleDataUpload = (newData: FinancialData) => {
    setPendingData(newData);
    setIsReviewOpen(true);
  };

  // Triggered when user confirms data in the modal
  const handleDataConfirm = async (confirmedData: FinancialData) => {
    setFinancialData(confirmedData);

    // Persist employee count if changed
    if (profile.id) {
      try {
        // Update company employees
        if (confirmedData.employees !== profile.employeeCount) {
          await supabase.from('companies').update({
            employee_count: confirmedData.employees.toString()
          }).eq('id', profile.id);

          // Update local profile state
          if (onUpdateProfile) {
            onUpdateProfile({ ...profile, employeeCount: confirmedData.employees });
          }
        }

        // Save financial record
        const { error } = await supabase.from('financial_records').insert({
          company_id: profile.id,
          period_start: new Date().toISOString(), // Use current date for now, or add period selection later
          monthly_revenue: confirmedData.monthlyRevenue,
          monthly_expenses: confirmedData.monthlyExpenses,
          cash_balance: confirmedData.cashBalance,
          payroll: confirmedData.payroll,
          inventory: confirmedData.inventory,
          customers: confirmedData.customers,
          mrr: confirmedData.mrr,
          churn: confirmedData.churn,
          marketing: confirmedData.marketing,
          software: confirmedData.software,
          cogs: confirmedData.cogs,
        });

        if (error) throw error;

        // If success, we could refresh data, but we already set local state.
        // But we should update previousData if we want trends to be accurate next time?
        // Actually, for this session, just saving is enough.

      } catch (e: any) {
        console.error("Failed to save data", e);
        toast.error("Failed to save changes: " + e.message);
        return; // Stop success toast if failed
      }
    }

    toast.success('Dashboard updated successfully');
  };

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader
        profile={profile}
        financialData={financialData}
        onDataUpload={handleDataUpload}
        onSignOut={onSignOut}
        userEmail={userEmail}
        onSwitchCompany={onSwitchCompany}
        onAddCompany={onAddCompany}
        onUpdateProfile={onUpdateProfile}
        onDeleteCompany={onDeleteCompany}
        onNavigate={setActiveTab}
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

      <main className="container mx-auto px-6 py-8">
        <ExecutiveSummary data={financialData} previousData={previousData} />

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
            <TabsTrigger value="forecast" className="gap-2">
              <TrendingUp className="w-4 h-4" />
              Forecast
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
                  <KPICard
                    key={kpi.id}
                    kpi={kpi}
                    delay={index * 50}
                    financialData={financialData}
                    onUpdate={(updates) => {
                      const newData = { ...financialData, ...updates };
                      handleDataConfirm(newData);
                    }}
                  />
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
                  <KPICard
                    key={kpi.id}
                    kpi={kpi}
                    delay={(index + 10) * 50}
                    financialData={financialData}
                    onUpdate={(updates) => {
                      const newData = { ...financialData, ...updates };
                      handleDataConfirm(newData);
                    }}
                  />
                ))}
              </div>
            </section>
          </TabsContent>

          <TabsContent value="cash" className="space-y-6">
            <CashCommandCenter financialData={financialData} profile={profile} />
          </TabsContent>

          <TabsContent value="forecast" className="space-y-6">
            <ForecastView baseData={financialData} />
          </TabsContent>

          <TabsContent value="readiness" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {readinessScores.map((score, index) => (
                <HealthGauge
                  key={score.name}
                  score={score}
                  delay={index * 100}
                  onClick={() => setIsReviewOpen(true)}
                />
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
                {readinessScores.map((score, index) => (
                  <HealthGauge
                    key={score.name}
                    score={score}
                    delay={index * 100}
                    onClick={() => setIsReviewOpen(true)}
                  />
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
