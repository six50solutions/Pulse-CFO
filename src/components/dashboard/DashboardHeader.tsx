import { Sparkles, Bell, Settings, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { BusinessProfile, Industry } from '@/types';
import { industryLabels } from '@/lib/mockData';

interface DashboardHeaderProps {
  profile: BusinessProfile;
}

export function DashboardHeader({ profile }: DashboardHeaderProps) {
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
        </div>
      </div>
    </header>
  );
}
