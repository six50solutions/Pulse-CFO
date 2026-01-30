import { useState } from 'react';
import { DataStrategy, OnboardingWizard } from '@/components/onboarding/OnboardingWizard';
import { Dashboard } from '@/components/dashboard/Dashboard';
import { BusinessProfile, FinancialData } from '@/types';
import { mockFinancialData } from '@/lib/mockData';
import { useAuth } from '@/contexts/AuthContext';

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
  const { session, signOut } = useAuth();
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
    return <OnboardingWizard onComplete={handleOnboardingComplete} />;
  }

  return (
    <Dashboard 
      profile={profile} 
      initialData={initialData}
      onSignOut={signOut}
      userEmail={session?.user?.email}
    />
  );
};

export default Index;
