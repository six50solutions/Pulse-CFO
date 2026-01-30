import { useState } from 'react';
import { DataStrategy, OnboardingWizard } from '@/components/onboarding/OnboardingWizard';
import { Dashboard } from '@/components/dashboard/Dashboard';
import { BusinessProfile, FinancialData } from '@/types';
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
  churn: 0
};

const Index = () => {
  const [profile, setProfile] = useState<BusinessProfile | null>(null);
  const [initialData, setInitialData] = useState<FinancialData>(mockFinancialData);

  const handleOnboardingComplete = (profile: BusinessProfile, strategy: DataStrategy) => {
    setProfile(profile);
    if (strategy === 'fresh' || strategy === 'upload') {
      setInitialData(zeroFinancialData);
    } else {
      setInitialData(mockFinancialData);
    }
  };

  if (!profile) {
    // Cast to any to bypass strict type check on the older version of OnboardingWizard if HMR is slow
    return <OnboardingWizard onComplete={handleOnboardingComplete} />;
  }

  return <Dashboard profile={profile} initialData={initialData} />;
};

export default Index;
