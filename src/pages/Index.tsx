import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { OnboardingWizard } from '@/components/onboarding/OnboardingWizard';
import { Dashboard } from '@/components/dashboard/Dashboard';
import { BusinessProfile } from '@/types';
import { useAuth } from '@/hooks/useAuth';
import { Loader2 } from 'lucide-react';

const Index = () => {
  const navigate = useNavigate();
  const { isAuthenticated, isLoading, user, signOut } = useAuth();
  const [profile, setProfile] = useState<BusinessProfile | null>(null);

  // Redirect to auth if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate('/auth', { replace: true });
    }
  }, [isAuthenticated, isLoading, navigate]);

  // Show loading while checking auth
  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // Don't render anything if not authenticated (will redirect)
  if (!isAuthenticated) {
    return null;
  }

  if (!profile) {
    return <OnboardingWizard onComplete={setProfile} />;
  }

  const handleSignOut = async () => {
    await signOut();
  };

  return <Dashboard profile={profile} onSignOut={handleSignOut} userEmail={user?.email} />;
};

export default Index;
