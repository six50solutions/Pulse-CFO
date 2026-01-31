import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { DataStrategy, OnboardingWizard } from '@/components/onboarding/OnboardingWizard';
import { Dashboard } from '@/components/dashboard/Dashboard';
import { BusinessProfile, FinancialData } from '@/types';
import { useAuth } from '@/hooks/useAuth';
import { Loader2, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { mockFinancialData } from '@/lib/mockData';

const zeroFinancialData: FinancialData = {
  monthlyRevenue: 0,
  monthlyExpenses: 0,
  cashBalance: 0,
  burnRate: 0,
  runwayMonths: 0,
  payroll: 0,
  marketing: 0,
  software: 0,
  inventory: 0,
  cogs: 0,
  customers: 0,
  churn: 0,
  employees: 0
};

import { formatCompactCurrency } from '@/lib/formatUtils';

const Index = () => {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const [profile, setProfile] = useState<BusinessProfile | null>(null);
  const [availableCompanies, setAvailableCompanies] = useState<any[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [initialData, setInitialData] = useState<FinancialData>(mockFinancialData);
  const [previousData, setPreviousData] = useState<FinancialData | undefined>(undefined);

  // Check for existing company data on load
  useEffect(() => {
    async function loadCompanyData() {
      if (!user) {
        setLoadingData(false);
        return;
      }

      try {
        // Fetch companies with their latest financial record for valid revenue display
        const { data: companies, error } = await supabase
          .from('companies')
          .select('*, financial_records(monthly_revenue, created_at)')
          .eq('user_id', user.id);

        if (error) {
          console.error('Error fetching company:', error);
          setLoadingData(false);
          return;
        }

        if (companies && companies.length > 0) {
          setAvailableCompanies(companies);
          // Do not auto-select profile, let user choose
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoadingData(false);
      }
    }

    loadCompanyData();
  }, [user]);

  const handleSwitchCompany = async (companyId: string) => {
    setLoadingData(true);
    try {
      const { data: company, error } = await supabase
        .from('companies')
        .select('*')
        .eq('id', companyId)
        .single();

      if (company) {
        const bizProfile: BusinessProfile = {
          companyName: company.name,
          industry: company.industry as any,
          businessModel: company.business_model as any,
          revenueRange: company.revenue_range as any,
          employeeCount: company.employee_count as any,
          address: company.address,
          ein: company.ein,
          id: company.id,
        };
        setProfile(bizProfile);

        // Fetch financials
        const { data: financials } = await supabase
          .from('financial_records')
          .select('*')
          .eq('company_id', companyId)
          .order('created_at', { ascending: false })
          .order('created_at', { ascending: false })
          .limit(2);

        if (financials && financials.length > 0) {
          const rec = financials[0];
          setInitialData({
            monthlyRevenue: Number(rec.monthly_revenue),
            monthlyExpenses: Number(rec.monthly_expenses),
            cashBalance: Number(rec.cash_balance),
            payroll: Number(rec.payroll),
            inventory: Number(rec.inventory),
            customers: Number(rec.customers),
            mrr: Number(rec.mrr),
            churn: Number(rec.churn),
            marketing: Number(rec.marketing || 0),
            software: Number(rec.software || 0),
            cogs: Number(rec.cogs || 0),
            employees: Number(rec.monthly_revenue > 0 ? rec.monthly_revenue / 15000 : 5)
          });

          if (financials.length > 1) {
            const prev = financials[1];
            setPreviousData({
              monthlyRevenue: Number(prev.monthly_revenue),
              monthlyExpenses: Number(prev.monthly_expenses),
              cashBalance: Number(prev.cash_balance),
              payroll: Number(prev.payroll),
              inventory: Number(prev.inventory),
              customers: Number(prev.customers),
              mrr: Number(prev.mrr),
              churn: Number(prev.churn),
              marketing: Number(prev.marketing || 0),
              software: Number(prev.software || 0),
              cogs: Number(prev.cogs || 0),
              employees: Number(prev.monthly_revenue > 0 ? prev.monthly_revenue / 15000 : 5)
            });
          } else {
            setPreviousData(undefined);
          }
        } else {
          setInitialData(zeroFinancialData);
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingData(false);
    }
  };

  const handleOnboardingComplete = async (newProfile: BusinessProfile, strategy: DataStrategy) => {
    setProfile(newProfile);
    let startData = mockFinancialData;

    if (strategy === 'fresh' || strategy === 'upload') {
      startData = zeroFinancialData;
    }
    setInitialData(startData);

    // Persist to Supabase
    if (user) {
      try {
        // 1. Create Company
        const { data: company, error: cmdError } = await supabase
          .from('companies')
          .insert({
            user_id: user.id,
            name: newProfile.companyName,
            industry: newProfile.industry,
            business_model: newProfile.businessModel,
            revenue_range: newProfile.revenueRange,
            employee_count: newProfile.employeeCount?.toString(),
            address: newProfile.address,
            ein: newProfile.ein
          })
          .select()
          .single();

        if (cmdError) throw cmdError;

        // Update local available companies list
        setAvailableCompanies(prev => [...prev, company]);

        // 2. Create Initial Financial Record
        if (company) {
          await supabase.from('financial_records').insert({
            company_id: company.id,
            monthly_revenue: startData.monthlyRevenue,
            monthly_expenses: startData.monthlyExpenses,
            cash_balance: startData.cashBalance,
            payroll: startData.payroll,
            inventory: startData.inventory || 0,
            customers: startData.customers || 0,
            mrr: startData.mrr || 0,
            churn: startData.churn || 0,
            marketing: startData.marketing || 0,
            software: startData.software || 0,
          });
        }

        // Auto-select the new profile
        setProfile({ ...newProfile, id: company.id });

      } catch (err) {
        console.error('Error saving onboarding data:', err);
      }
    }
  };

  if (loadingData) {
    return <div className="h-screen w-full flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  // Case 1: No companies -> Onboarding
  if (!profile && availableCompanies.length === 0) {
    return <OnboardingWizard onComplete={handleOnboardingComplete} />;
  }

  // Case 2: Companies exist but none selected -> Selection Screen
  if (!profile && availableCompanies.length > 0) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6">
        <div className="max-w-4xl w-full space-y-8">
          <div className="text-center space-y-2">
            <h1 className="text-4xl font-bold tracking-tight">Welcome Back</h1>
            <p className="text-muted-foreground">Select a company workspace to continue</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {availableCompanies.map((company) => (
              <div
                key={company.id}
                onClick={() => handleSwitchCompany(company.id)}
                className="group relative overflow-hidden rounded-xl border border-border bg-card p-6 hover:shadow-lg transition-all cursor-pointer hover:border-primary/50"
              >
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <span className="text-xl font-bold text-primary">{company.name.charAt(0)}</span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg max-w-[150px] truncate">{company.name}</h3>
                    <p className="text-xs text-muted-foreground capitalize">{company.industry?.replace('_', ' ')}</p>
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Revenue</span>
                    <span className="font-medium">
                      {(() => {
                        // Find latest financial record if available
                        const records = (company.financial_records as any[]) || [];
                        if (records.length > 0) {
                          // Sort by created_at desc just in case (though we could rely on query if we could order nested)
                          // We didn't allow ordering nested in the simple query, so sort here.
                          // Actually, created_at might be needed. I added it to select.
                          const latest = records.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())[0];
                          if (latest && latest.monthly_revenue > 0) {
                            // Use annualized revenue? User asked for "$20M" which implies annual usually for "Revenue". 
                            // But financial_records has "monthly_revenue".
                            // Usually "Revenue" on a summary card implies ARR for SaaS or Annual for others.
                            // If text was "1m_5m" that's usually Annual.
                            // I will multiply by 12 for ARR if the range suggests it, or just show monthly if explicit?
                            // User said "$20M". Monthly $20M is huge. Annual $20M is reasonable. 
                            // Range "1m_5m" is definitely annual.
                            // So I will display Annualized Revenue from the monthly figure.
                            return formatCompactCurrency(latest.monthly_revenue * 12);
                          }
                        }
                        // Fallback to formatting the slug if no/zero data
                        const range = company.revenue_range;
                        if (!range) return '--';
                        if (range === 'under_100k') return '< $100K';
                        if (range === '100k_500k') return '$100K - $500K';
                        if (range === '500k_1m') return '$500K - $1M';
                        if (range === '1m_5m') return '$1M - $5M';
                        if (range === '5m_20m') return '$5M - $20M';
                        if (range === '20m_50m') return '$20M - $50M';
                        if (range === 'over_50m') return '> $50M';
                        return range;
                      })()}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Employees</span>
                    <span className="font-medium">
                      {company.employee_count} {(!isNaN(Number(company.employee_count)) && Number(company.employee_count) === 1) ? 'Employee' : 'Employees'}
                    </span>
                  </div>
                </div>
                <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            ))}

            {/* Add New Company Card */}
            <div
              onClick={() => setAvailableCompanies([])} // Hack to trigger onboarding, better: explicit state
              className="group flex flex-col items-center justify-center gap-4 rounded-xl border border-dashed border-border bg-transparent p-6 hover:bg-accent/50 transition-all cursor-pointer min-h-[200px]"
            >
              <div className="w-12 h-12 rounded-full bg-accent flex items-center justify-center group-hover:scale-110 transition-transform">
                <Plus className="w-6 h-6 text-muted-foreground" />
              </div>
              <span className="font-medium text-muted-foreground">Add New Company</span>
            </div>
          </div>

          <div className="flex justify-center mt-8">
            <Button variant="ghost" onClick={async () => await signOut()}>Sign Out</Button>
          </div>
        </div>
      </div>
    );
  }

  // Case 3: Profile selected -> Dashboard
  return (
    <Dashboard
      profile={profile}
      initialData={initialData}
      previousData={previousData}
      onSignOut={async () => { await signOut(); setProfile(null); }}
      userEmail={user?.email}
      onSwitchCompany={handleSwitchCompany}
      onAddCompany={() => {
        setProfile(null);
        setAvailableCompanies([]); // Force onboarding
      }}
      onUpdateProfile={(updated) => setProfile(updated)}
      onDeleteCompany={() => {
        // After delete, reload available companies
        setProfile(null);
        window.location.reload();
      }}
    />
  );
};

export default Index;
