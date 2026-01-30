<<<<<<< HEAD
import { Sparkles, Bell, Settings, FileText, LogOut, User, DollarSign, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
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

interface DashboardHeaderProps {
  // ... props
}

export function DashboardHeader({ profile, financialData, onDataUpload }: DashboardHeaderProps) {
  // ... return
  // (inside JSX)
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
    {/* ... rest of comp */}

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
        <DropdownMenuItem className="flex flex-col items-start gap-1 p-3 cursor-pointer">
          <div className="flex items-center gap-2 font-medium text-primary">
            <Shield className="w-4 h-4" />
            Runway Alert
          </div>
          <div className="text-xs text-muted-foreground">
            Cash runway has dropped below 6 months. Consider reducing burn.
          </div>
        </DropdownMenuItem>
        <DropdownMenuItem className="flex flex-col items-start gap-1 p-3 cursor-pointer">
          <div className="flex items-center gap-2 font-medium">
            <DollarSign className="w-4 h-4" />
            Revenue Milestone
          </div>
          <div className="text-xs text-muted-foreground">
            Congratulations! MRR crossed $500k this month.
          </div>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>

    {/* Settings & Profile */}
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon">
          <Settings className="w-5 h-5" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>My Account</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem>
          <User className="w-4 h-4 mr-2" />
          Profile Settings
        </DropdownMenuItem>
        <DropdownMenuItem>
          <FileText className="w-4 h-4 mr-2" />
          Billing & Subscription
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem className="text-destructive focus:text-destructive">
          <LogOut className="w-4 h-4 mr-2" />
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  </div>
      </div >
    </header >
=======
import { Sparkles, Bell, Settings, FileText, LogOut, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { BusinessProfile } from '@/types';
import { industryLabels } from '@/lib/mockData';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { toast } from 'sonner';

interface DashboardHeaderProps {
  profile: BusinessProfile;
  onSignOut?: () => Promise<void>;
  userEmail?: string;
}

export function DashboardHeader({ profile, onSignOut, userEmail }: DashboardHeaderProps) {
  const handleSignOut = async () => {
    if (onSignOut) {
      await onSignOut();
      toast.success('Signed out successfully');
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-xl border-b border-border">
      <div className="container mx-auto px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-primary/20 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-primary" />
            </div>
            <div>
              <span className="font-bold text-lg tracking-tight">Pulse</span>
              <span className="hidden sm:inline text-muted-foreground text-sm ml-2">
                AI CFO
              </span>
            </div>
          </div>
          <div className="hidden md:block h-6 w-px bg-border" />
          <div className="hidden md:block">
            <span className="text-sm text-muted-foreground">
              {industryLabels[profile.industry]}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" className="relative">
            <Bell className="w-5 h-5" />
            <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-primary" />
          </Button>
          <Button variant="ghost" size="icon">
            <FileText className="w-5 h-5" />
          </Button>
          <Button variant="ghost" size="icon">
            <Settings className="w-5 h-5" />
          </Button>
          
          {onSignOut && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="ml-2">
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
                <DropdownMenuItem onClick={handleSignOut} className="text-red-500 focus:text-red-500">
                  <LogOut className="w-4 h-4 mr-2" />
                  Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>
    </header>
>>>>>>> 453ad4d89de643965e72ad25b0107ffd9f28b2b6
  );
}
