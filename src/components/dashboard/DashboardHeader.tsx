import { useState } from 'react';
import { Sparkles, Bell, Settings, FileText, LogOut, User, DollarSign, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { BusinessProfile, FinancialData } from '@/types';
import { industryLabels } from '@/lib/mockData';
import { FinancialDataUpload } from './FinancialDataUpload';
import { toast } from 'sonner';

import { CompanySwitcher } from './CompanySwitcher';
import { CompanySettingsModal } from './CompanySettingsModal';
import { Six50Logo } from '../Six50Logo';

interface DashboardHeaderProps {
  profile: BusinessProfile;
  financialData: FinancialData;
  onDataUpload: (data: FinancialData) => void;
  onSignOut?: () => void;
  userEmail?: string;
  onSwitchCompany?: (id: string) => void;
  onAddCompany?: () => void;
  onUpdateProfile?: (profile: BusinessProfile) => void;
  onNavigate?: (tab: string) => void;
  onDeleteCompany?: () => void;
}

export function DashboardHeader({
  profile,
  financialData,
  onDataUpload,
  onSignOut,
  userEmail,
  onSwitchCompany,
  onAddCompany,
  onUpdateProfile,
  onDeleteCompany,
  onNavigate
}: DashboardHeaderProps) {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [showNotificationDetails, setShowNotificationDetails] = useState<string | null>(null);

  const handleSignOut = async () => {
    if (onSignOut) {
      await onSignOut();
      toast.success('Signed out successfully');
    }
  };

  const handleNotificationClick = (type: string, targetTab: string, detail: string) => {
    // If onNavigate provided, go to tab
    if (onNavigate) {
      onNavigate(targetTab);
      toast.info("Navigating to relevant section...");
    } else {
      toast.info(detail);
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-xl border-b border-border">
      <div className="container mx-auto px-6 h-64 flex items-center justify-between">
        {/* Left side - Logo and Industry */}
        <div className="flex items-center gap-4">
          <div
            className="flex flex-col items-center cursor-pointer hover:opacity-80 transition-opacity"
            onClick={() => window.location.href = '/'}
          >
            <img src="/pulse-icon-only.png" alt="Pulse CFO" className="h-24 w-auto object-contain" />
            <div className="flex items-center gap-2 -mt-4">
              <span className="text-4xl font-bold text-sky-500 tracking-tight">Pulse</span>
              <span className="text-4xl font-bold text-green-500 tracking-tight">CFO</span>
            </div>
            <div className="flex items-center gap-1.5 opacity-70 mt-1">
              <span className="text-[11px] font-medium text-muted-foreground">A</span>
              <Six50Logo className="h-4 w-auto text-foreground" />
              <span className="text-[11px] font-medium text-muted-foreground">company</span>
            </div>
          </div>

          <div className="h-12 w-px bg-border/50 mx-2" />

          {onSwitchCompany && (
            <CompanySwitcher
              currentCompanyName={profile.companyName}
              onCompanyChange={onSwitchCompany}
              onAddCompany={onAddCompany}
            />
          )}

          <div className="hidden md:block h-6 w-px bg-border" />
          <div className="hidden md:block">
            <span className="text-sm text-muted-foreground">
              {industryLabels[profile.industry]}
            </span>
          </div>
        </div>

        {/* Right side - Actions */}
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="hidden sm:flex"
            onClick={() => onDataUpload(financialData)}
          >
            <Settings className="w-4 h-4 mr-2" />
            Input Data
          </Button>

          <FinancialDataUpload onDataLoaded={onDataUpload} />

          <div className="h-6 w-px bg-border mx-2" />

          {/* Notifications */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="relative">
                <Bell className="w-5 h-5" />
                <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-primary" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80">
              <DropdownMenuLabel>Notifications</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="flex flex-col items-start gap-1 p-3 cursor-pointer hover:bg-accent focus:bg-accent"
                onClick={() => handleNotificationClick('runway', 'cash', 'Cash runway is low (under 6 months). Review expenses in the Cash Tab.')}
              >
                <div className="flex items-center gap-2 font-medium text-destructive">
                  <Shield className="w-4 h-4" />
                  Runway Alert
                </div>
                <div className="text-xs text-muted-foreground">
                  Cash runway has dropped below 6 months. Tap to review Cash flow.
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem
                className="flex flex-col items-start gap-1 p-3 cursor-pointer hover:bg-accent focus:bg-accent"
                onClick={() => handleNotificationClick('revenue', 'overview', 'Revenue target hit! Check the Overview tab for details.')}
              >
                <div className="flex flex-col items-start gap-1 p-3 cursor-pointer">
                  <div className="flex items-center gap-2 font-medium text-green-600">
                    <DollarSign className="w-4 h-4" />
                    Revenue Milestone
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Congratulations! MRR crossed $500k this month. View KPIs.
                  </div>
                </div>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Settings & Profile */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon">
                <User className="w-5 h-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              {userEmail && (
                <>
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium">Account</p>
                      <p className="text-xs text-muted-foreground truncate">
                        {userEmail}
                      </p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                </>
              )}
              <DropdownMenuItem onClick={() => setIsSettingsOpen(true)}>
                <User className="w-4 h-4 mr-2" />
                Profile Settings
              </DropdownMenuItem>
              <DropdownMenuItem>
                <FileText className="w-4 h-4 mr-2" />
                Billing & Subscription
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              {onSignOut && (
                <DropdownMenuItem
                  onClick={handleSignOut}
                  className="text-destructive focus:text-destructive"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Sign Out
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {
        onUpdateProfile && onDeleteCompany && (
          <CompanySettingsModal
            isOpen={isSettingsOpen}
            onOpenChange={setIsSettingsOpen}
            profile={profile}
            onUpdate={onUpdateProfile}
            onDelete={onDeleteCompany}
          />
        )
      }
    </header >
  );
}
