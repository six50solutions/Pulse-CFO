import { useState } from 'react';
import { OnboardingWizard } from '@/components/onboarding/OnboardingWizard';
import { Dashboard } from '@/components/dashboard/Dashboard';
import { BusinessProfile } from '@/types';

const Index = () => {
  const [profile, setProfile] = useState<BusinessProfile | null>(null);

  if (!profile) {
    return <OnboardingWizard onComplete={setProfile} />;
  }

  return <Dashboard profile={profile} />;
};

export default Index;
